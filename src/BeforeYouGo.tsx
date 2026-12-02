import { useState } from 'react'
import { Download } from 'lucide-react'
import type { ScenicLocation } from './data/dolomitesData'
import { advice, checks, newNote, routeCard, type DayNote } from './fieldGuide'
import { landmarks } from './atlas'
import { parkingFor } from './data/parking'
import {returnCheck,parkingText,type ReturnPlan} from './dayPlan'
import {usePlan} from './PlanContext'
import {saveGuideFile} from './mobileFiles'

function today(){const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`}
function validDate(s:unknown):s is string{return typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s}
function readNote(key:string):{note:DayNote;warning:string}{
  try{
    const raw=localStorage.getItem(key);if(!raw)return {note:newNote(),warning:''}
    const n=JSON.parse(raw)
    if(!n||typeof n.reference!=='string'||typeof n.connection!=='string'||!n.checked||typeof n.checked!=='object'||checks.some(k=>k in n.checked&&typeof n.checked[k]!=='boolean'))throw Error()
    if(n.returnPlan&&(!['start','minutes','buffer','last'].every(k=>typeof n.returnPlan[k]==='string')||typeof n.returnPlan.confirmed!=='boolean'))throw Error()
    if(n.checkedAt&&(!n.checkedAt||typeof n.checkedAt!=='object'||checks.some(k=>k in n.checkedAt&&typeof n.checkedAt[k]!=='string')))throw Error()
    return {note:n,warning:''}
  }catch{return {note:newNote(),warning:'Could not read the saved notes. Download a card before leaving.'}}
}
function NotePanel({p,date}:{p:ScenicLocation;date:string}) {
  const key=`alpiscenic.field.${p.id}.${date}`
  const [initial]=useState(()=>readNote(key)),[note,setNote]=useState(initial.note),[warning,setWarning]=useState(initial.warning),[message,setMessage]=useState('')
  const guide=advice(p.id,date)
  const {choices}=usePlan()
  const r:ReturnPlan=note.returnPlan??{start:'',minutes:'',buffer:'30',last:'',confirmed:false}
  function schedule(edit:Partial<ReturnPlan>){update({...note,returnPlan:{...r,...edit}})}
  function update(n:DayNote){setNote(n);setMessage('');try{localStorage.setItem(key,JSON.stringify(n));setWarning('')}catch{setWarning('Notes are only in memory. Download the offline card before closing this route.')}}
  async function download(){const stamp=new Date().toISOString()
    try{const saved=await saveGuideFile(new Blob(['\uFEFF',routeCard(p,date,note,stamp,choices[p.id])],{type:'text/plain;charset=utf-8'}),`AlpiScenic-${p.id}-${date}.txt`)
      setMessage(saved?`Card prepared at ${new Date(stamp).toLocaleString()}. Open the text file to use it offline.`:'Save cancelled.')
    }catch{setMessage('Could not save this card. Check available storage and try again.')}}
  return <>{warning&&<p role="alert">{warning}</p>}<a className="out" href={guide.url} target="_blank" rel="noopener noreferrer">{guide.source} ↗</a>{' · '}<a className="out" href="https://www.suedtirolmobil.info/en/" target="_blank" rel="noopener noreferrer">Bus timetable ↗</a>
    <p>These are seasonal planning notes, not live rules. Tick each item only after checking the operator for {date}.</p>
    {checks.map(k=><div className="field-check" key={k}><strong>{k}</strong><p>{guide.items[k]}</p><label><input type="checkbox" checked={!!note.checked[k]} onChange={e=>update({...note,checked:{...note.checked,[k]:e.target.checked},checkedAt:{...note.checkedAt,[k]:e.target.checked?new Date().toISOString():undefined}})}/> {note.checked[k]?'Confirmed by you for this date':'Not yet verified'}<span className="sr-only">: {k}</span></label>{note.checked[k]&&<small>Last checked: {note.checkedAt?.[k]?new Date(note.checkedAt[k]!).toLocaleString():'time not recorded'}</small>}</div>)}
    <h3>Parking near this route</h3><small>Per-vehicle estimates; availability and current prices are not verified.</small>{parkingFor(p.id).map(a=><p key={a.id}><a className="out" href={a.url} target="_blank" rel="noopener noreferrer">{a.name} ↗</a><br/>{a.price}. {a.info}</p>)}
    <h3>Today’s route · offline card</h3><p><b>Start:</b> {landmarks[p.id][0]}<br/><b>Bus:</b> {p.busLine}<br/><b>Emergency / mountain rescue:</b> 112</p>
    <label className="field-label">Booking reference<input maxLength={140} placeholder="Not entered" value={note.reference} onChange={e=>update({...note,reference:e.target.value})}/></label>
    <label className="field-label">Return connection<input maxLength={240} placeholder="Stop, line and last departure" value={note.connection} onChange={e=>update({...note,connection:e.target.value})}/></label>
    {choices[p.id]&&<p>Selected parking: {parkingText(choices[p.id])}</p>}
    <h3>Can I catch the last service?</h3><p>Use local times on {date}. Route guide: {p.estimatedTime}. Include transfers and the walk to the stop in your buffer.</p>
    <label className="field-label">Route start time<input type="time" value={r.start} onChange={e=>schedule({start:e.target.value})}/></label>
    <label className="field-label">Planned route duration (min)<input type="number" min="1" max="1440" value={r.minutes} onChange={e=>schedule({minutes:e.target.value})}/></label>
    <label className="field-label">Connection buffer (min)<input type="number" min="0" max="1440" value={r.buffer} onChange={e=>schedule({buffer:e.target.value})}/></label>
    <label className="field-label">Last bus or downhill lift (same day)<input type="time" value={r.last} onChange={e=>schedule({last:e.target.value,confirmed:false})}/></label>
    <label><input type="checkbox" disabled={!r.last} checked={r.confirmed} onChange={e=>schedule({confirmed:e.target.checked})}/> I checked this departure with the operator for {date}</label><p role="status">{returnCheck(r)}</p>
    <small>Personal notes stay in this browser unless you explicitly save a public GitHub plan. They are also included in the downloaded card.</small><button className="primary" onClick={download}><Download size={16}/>Download offline card</button><p role="status">{message}</p></>
}
export default function BeforeYouGo({p}:{p:ScenicLocation}){
  const key=`alpiscenic.field.date.${p.id}`
  const [initial]=useState(()=>{try{const stored=localStorage.getItem(key);if(stored!==null&&!validDate(stored))throw Error();return {date:stored??today(),warning:''}}catch{return {date:today(),warning:'Could not restore the visit date.'}}})
  const [date,setDate]=useState(initial.date),[warning,setWarning]=useState(initial.warning)
  return <section className="field-panel"><h3>Before you go</h3><label className="field-label">Visit date<input type="date" value={date} onChange={e=>{const value=e.target.value;setDate(value);if(validDate(value)){try{localStorage.setItem(key,value);setWarning('')}catch{setWarning('Visit date could not be saved on this device.')}}}}/></label>{warning&&<p role="alert">{warning}</p>}
    {validDate(date)?<NotePanel key={date} p={p} date={date}/>:<p>Select a valid visit date to view the checklist and offline card.</p>}</section>
}
