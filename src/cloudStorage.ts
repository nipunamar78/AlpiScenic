import {places} from './atlas.ts'
import {parkingKey,parseChoices} from './dayPlan.ts'
import {checks} from './fieldGuide.ts'

const daysKey='alpiscenic.days'
export const cloudMetaKey='alpiscenic.cloud.v1'
const routeIds=new Set(places.map(p=>p.id))
const datePattern=/^\d{4}-\d{2}-\d{2}$/
const idPattern=/^[a-z0-9][a-z0-9-]{2,63}$/
const api='https://api.github.com/repos/nipunamar78/AlpiScenic/contents/shared-plans'
type Snapshot={version:1;savedAt:string;data:Record<string,string>}
type CloudMeta={id:string;sha:string}

function validDate(value:string){return datePattern.test(value)&&Number.isFinite(Date.parse(value))&&new Date(value).toISOString().slice(0,10)===value}
function isRecord(value:unknown):value is Record<string,unknown>{return !!value&&typeof value==='object'&&!Array.isArray(value)}
function fieldKey(key:string){
  for(const id of routeIds){
    if(key===`alpiscenic.field.date.${id}`)return 'date'
    if(key.startsWith(`alpiscenic.field.${id}.`)&&validDate(key.slice(`alpiscenic.field.${id}.`.length)))return 'note'
  }
  return null
}
function validateData(data:unknown):Record<string,string>{
  if(!isRecord(data)||Object.keys(data).length>2000)throw Error('Invalid cloud plan data.')
  const result:Record<string,string>=Object.create(null)
  for(const [key,value] of Object.entries(data)){
    if(typeof value!=='string'||value.length>100000)throw Error('Invalid cloud plan value.')
    if(key===daysKey){
      const ids:unknown=JSON.parse(value)
      if(!Array.isArray(ids)||ids.some(id=>typeof id!=='string'||!routeIds.has(id))||new Set(ids).size!==ids.length)throw Error('Invalid itinerary in cloud plan.')
    }else if(key===parkingKey){
      parseChoices(value)
    }else{
      const type=fieldKey(key)
      if(type==='date'){if(!validDate(value))throw Error('Invalid visit date in cloud plan.')}
      else if(type==='note'){
        const note:unknown=JSON.parse(value)
        if(!isRecord(note)||typeof note.reference!=='string'||typeof note.connection!=='string'||!isRecord(note.checked))throw Error('Invalid checklist in cloud plan.')
        const checked=note.checked,checkedAt=note.checkedAt,returnPlan=note.returnPlan
        if(checks.some(k=>k in checked&&typeof checked[k]!=='boolean'))throw Error('Invalid checklist in cloud plan.')
        if(checkedAt!==undefined&&(!isRecord(checkedAt)||checks.some(k=>k in checkedAt&&typeof checkedAt[k]!=='string')))throw Error('Invalid checklist dates in cloud plan.')
        if(returnPlan!==undefined&&(!isRecord(returnPlan)||!['start','minutes','buffer','last'].every(k=>typeof returnPlan[k]==='string')||typeof returnPlan.confirmed!=='boolean'))throw Error('Invalid return plan in cloud plan.')
      }else throw Error('Cloud plan contains an unsupported field.')
    }
    result[key]=value
  }
  return result
}
function isPlanKey(key:string){return key===daysKey||key===parkingKey||fieldKey(key)!==null}
export function capturePlan(storage:Storage):Snapshot{
  const data:Record<string,string>=Object.create(null)
  for(let i=0;i<storage.length;i++){
    const key=storage.key(i)
    if(key&&isPlanKey(key)){const value=storage.getItem(key);if(value!==null)data[key]=value}
  }
  return {version:1,savedAt:new Date().toISOString(),data:validateData(data)}
}
export function parseSnapshot(raw:string):Snapshot{
  if(raw.length>1000000)throw Error('Cloud plan is too large.')
  const value:unknown=JSON.parse(raw)
  if(!isRecord(value)||value.version!==1||typeof value.savedAt!=='string'||!Number.isFinite(Date.parse(value.savedAt)))throw Error('Unsupported or invalid cloud plan.')
  return {version:1,savedAt:value.savedAt,data:validateData(value.data)}
}
export function validatePlanId(id:string){if(!idPattern.test(id))throw Error('Plan name must be 3–64 lowercase letters, numbers or hyphens.')}
export function readMeta(storage:Storage):CloudMeta|null{
  const raw=storage.getItem(cloudMetaKey)
  if(!raw)return null
  const parsed:unknown=JSON.parse(raw)
  if(!isRecord(parsed)||typeof parsed.id!=='string'||typeof parsed.sha!=='string'||!idPattern.test(parsed.id)||!/^[a-f0-9]{40}$/.test(parsed.sha))throw Error('Cloud sync metadata is invalid.')
  return {id:parsed.id,sha:parsed.sha}
}
export function restorePlan(storage:Storage,snapshot:Snapshot,meta:CloudMeta){
  const data=validateData(snapshot.data),previous:Record<string,string>=Object.create(null)
  for(let i=0;i<storage.length;i++){
    const key=storage.key(i)
    if(key&&(isPlanKey(key)||key===cloudMetaKey)){const value=storage.getItem(key);if(value!==null)previous[key]=value}
  }
  try{
    for(const key of Object.keys(previous))storage.removeItem(key)
    for(const [key,value] of Object.entries(data))storage.setItem(key,value)
    storage.setItem(cloudMetaKey,JSON.stringify(meta))
  }catch(error){
    try{
      for(const key of [...Object.keys(data),cloudMetaKey])storage.removeItem(key)
      for(const [key,value] of Object.entries(previous))storage.setItem(key,value)
    }catch{throw Error('Restore failed and the previous local data could not be fully recovered. Do not close this page; export any remaining information.')}
    throw new Error('Restore failed; the previous local data was recovered.',{cause:error})
  }
}
function bytesToBase64(text:string){const bytes=new TextEncoder().encode(text);let binary='';for(const byte of bytes)binary+=String.fromCharCode(byte);return btoa(binary)}
function base64ToText(value:string){const bytes=Uint8Array.from(atob(value.replace(/\s/g,'')),char=>char.charCodeAt(0));return new TextDecoder('utf-8',{fatal:true}).decode(bytes)}
function headers(token:string){return {Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28',...(token?{Authorization:`Bearer ${token}`}:{})}}
async function githubError(response:Response){
  if(response.status===401||response.status===403)throw Error('GitHub rejected the request. Check the token permissions or API rate limit.')
  if(response.status===409||response.status===422)throw Error('The cloud plan changed or cannot be written. Load the latest version before saving again.')
  throw Error(`GitHub request failed (HTTP ${response.status}). Check your connection and try again.`)
}
export async function readCloudPlan(id:string,token=''){
  validatePlanId(id)
  const response=await fetch(`${api}/${id}.json?ref=main`,{headers:headers(token),cache:'no-store',redirect:'error'})
  if(response.status===404)return null
  if(!response.ok)return githubError(response)
  const body:unknown=await response.json()
  if(!isRecord(body)||body.type!=='file'||body.encoding!=='base64'||typeof body.sha!=='string'||!/^[a-f0-9]{40}$/.test(body.sha)||typeof body.content!=='string')throw Error('GitHub returned an invalid cloud plan.')
  return {sha:body.sha,snapshot:parseSnapshot(base64ToText(body.content))}
}
export async function writeCloudPlan(id:string,token:string,snapshot:Snapshot,expectedSha:string|null){
  validatePlanId(id)
  if(!token.trim())throw Error('Enter a GitHub token to save.')
  const content=JSON.stringify(snapshot,null,2)
  parseSnapshot(content)
  const response=await fetch(`${api}/${id}.json`,{method:'PUT',headers:{...headers(token),'Content-Type':'application/json'},redirect:'error',body:JSON.stringify({message:`Save shared plan ${id}`,content:bytesToBase64(content),branch:'main',...(expectedSha?{sha:expectedSha}:{})})})
  if(!response.ok)return githubError(response)
  const body:unknown=await response.json()
  if(!isRecord(body)||!isRecord(body.content)||typeof body.content.sha!=='string'||!/^[a-f0-9]{40}$/.test(body.content.sha))throw Error('GitHub saved the plan but returned an invalid response. Load the plan before saving again.')
  return body.content.sha
}
