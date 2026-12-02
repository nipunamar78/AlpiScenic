import {parkingAreas} from './data/parking.ts'

export type ParkingChoice={id:string;hours:number|null;quote:number|null;operatorCheckedOn?:string}
export type Choices=Record<string,ParkingChoice|undefined>
export const parkingKey='alpiscenic.parking.v1'
export const rateStatus='Planning estimate from the route brief · operator rate not verified · availability unknown.'
export const hourlyRate=(id:string)=>id==='gardena'||id==='sella'?2.5:null
export function parkingCost(choice:ParkingChoice):number|null {
  if(choice.quote!==null)return choice.quote
  const rate=hourlyRate(choice.id)
  return rate!==null&&choice.hours!==null?Math.round(rate*choice.hours*100)/100:null
}
export function parkingText(c:ParkingChoice|undefined){
  if(!c)return 'No parking selected'
  const a=parkingAreas.find(v=>v.id===c.id),cost=parkingCost(c)
  return `${a?.name??c.id}${c.hours!==null?` · ${c.hours} h`:''} · ${cost===null?'total unknown':`€${cost} per vehicle (${c.operatorCheckedOn?`operator-published rate, checked by you ${c.operatorCheckedOn}`:c.quote!==null?'entered total':'estimate'})`}`
}
export function parseChoices(raw:string):Choices{
  const parsed:unknown=JSON.parse(raw)
  if(!parsed||Array.isArray(parsed)||typeof parsed!=='object')throw Error('Invalid parking plan')
  const result:Choices={}
  for(const [route,v] of Object.entries(parsed)){
    if(!v||!parkingAreas.some(a=>a.route===route&&a.id===v.id)||
      !(v.hours===null||Number.isFinite(v.hours)&&v.hours>0&&v.hours<=24)||
      !(v.quote===null||Number.isFinite(v.quote)&&v.quote>=0))throw Error('Invalid saved parking choice')
    if(v.operatorCheckedOn!==undefined&&(typeof v.operatorCheckedOn!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(v.operatorCheckedOn)||v.quote===null))throw Error('Invalid tariff check date')
    result[route]={id:v.id,hours:v.hours,quote:v.quote,operatorCheckedOn:v.operatorCheckedOn}
  }
  return result
}
export type ReturnPlan={start:string;minutes:string;buffer:string;last:string;confirmed:boolean}
export function returnCheck(r:ReturnPlan) {
  const clock=(s:string)=>/^([01]\d|2[0-3]):[0-5]\d$/.test(s)?Number(s.slice(0,2))*60+Number(s.slice(3)):null
  const start=clock(r.start),last=clock(r.last),duration=Number(r.minutes),buffer=Number(r.buffer)
  if(start===null||!r.minutes.trim()||!r.buffer.trim()||!Number.isInteger(duration)||duration<=0||duration>1440||!Number.isInteger(buffer)||buffer<0||buffer>1440)return 'Enter a start time, route duration and connection buffer (up to 1440 minutes each).'
  const end=start+duration+buffer
  const daysLater=Math.floor(end/1440)
  const time=`${String(Math.floor(end/60)%24).padStart(2,'0')}:${String(end%60).padStart(2,'0')}${daysLater===1?' (next day)':daysLater>1?` (${daysLater} days later)`:''}`
  if(!r.confirmed||last===null)return `Ready at ${time}. Last service not confirmed for this date.`
  const slack=last-end
  return `Ready at ${time}. ${slack<0?`Misses the entered last service by ${-slack} min.`:`${slack} min before the entered last service.`}`
}
