import {useEffect,useRef,useState} from 'react'
import {Capacitor} from '@capacitor/core'
import type {DrivingQuote} from '../server/routeCosts'
import {compareCosts} from './fieldGuide'
import {parkingFor} from './data/parking'
import {usePlan} from './PlanContext'
import {parkingCost,parkingText} from './dayPlan'
import type {ScenicLocation} from './data/dolomitesData'
const money=new Intl.NumberFormat('en-IE',{style:'currency',currency:'EUR'})
export default function PartyComparison({p,fuel,count,setCount,origin}:{p:ScenicLocation;fuel:number;count:number;setCount:(n:number)=>void;origin:{lat:number;lon:number}}){
  const [quote,setQuote]=useState<DrivingQuote|null>(null),[message,status]=useState(''),[busy,setBusy]=useState(false)
  const request=useRef<AbortController|null>(null)
  useEffect(()=>()=>request.current?.abort(),[])
  async function getQuote(){
    const base=import.meta.env.VITE_QUOTE_SERVER_URL||''
    if(Capacitor.isNativePlatform()&&!/^https:\/\//.test(base)){status('This APK needs a configured HTTPS quote server.');return}
    const c=new AbortController();request.current=c;setBusy(true);setQuote(null);status('Requesting route prices…')
    try{
      const res=await fetch(`${base.replace(/\/$/,'')}/api/driving-quote`,{method:'POST',signal:c.signal,headers:{'Content-Type':'application/json'},body:JSON.stringify({from:{lat:origin.lat,lng:origin.lon},to:{lat:p.coordinates[0],lng:p.coordinates[1]}})})
      if(!res.headers.get('content-type')?.includes('application/json'))throw Error('Quote backend unavailable. No provider prices applied.')
      const data=await res.json()
      if(!res.ok)throw Error(typeof data.error==='string'?data.error:'Quote failed.')
      if(data.source!=='TollGuru'||!Number.isFinite(data.fuel)||data.fuel<0||![data.toll,data.vignette].every(v=>v===null||Number.isFinite(v)&&v>=0)||typeof data.route!=='string'||!Number.isFinite(Date.parse(data.quotedAt)))throw Error('Invalid quote response.')
      setQuote(data);status('')
    }catch(e){if(!c.signal.aborted)status(e instanceof Error?e.message:'Quote unavailable.')}
    finally{if(!c.signal.aborted)setBusy(false)}
  }
  const {choices}=usePlan(),choice=choices[p.id]
  const [fees,setFees]=useState({parking:choice?String(parkingCost(choice)??''):'',tolls:'',fare:'',extras:'',lift:''})
  const [invalid,setInvalid]=useState<Record<string,boolean>>({})
  const amount=(k:keyof typeof fees)=>fees[k].trim()!==''&&!invalid[k]&&Number.isFinite(Number(fees[k]))&&Number(fees[k])>=0?Number(fees[k]):null
  const totals=compareCosts(count,quote?.fuel??fuel,{parking:amount('parking'),tolls:quote?quote.toll:amount('tolls'),fare:amount('fare'),extras:amount('extras'),lift:p.cableCar?amount('lift'):0})
  if(quote?.vignette===null)totals.car.complete=false
  function field(key:keyof typeof fees,label:string){return <label className="field-label">{label}<input type="number" step=".01" min="0" placeholder="Unknown" value={fees[key]} onChange={e=>{setInvalid({...invalid,[key]:!e.target.validity.valid});setFees({...fees,[key]:e.target.value})}}/>{invalid[key]&&<small>Enter a non-negative euro amount in cents.</small>}</label>}
  function result(mode:'car'|'transit'){const r=totals[mode];return <div className="cost-result" aria-live="polite"><b>{r.complete?'Estimated group total':'Known group subtotal'}: {money.format(r.subtotal)}</b><br/>{money.format(r.perPerson)} per person{!r.complete&&' · unknown fees excluded'}</div>}
  return <section className="party"><h3 className="subhead">Compare party costs</h3><p>One-way approach, one shared vehicle and one day at the destination. Enter amounts for this journey; use 0 only for a charge you know does not apply.</p>
    <div className="info-card"><h3>Online driving quote</h3><p>Send the two map coordinates to TollGuru for a one-way passenger-car quote. One request may use trial quota.</p><button disabled={busy} onClick={getQuote}>Get online driving costs</button><p role="status">{message}</p>
    {quote&&<><p>{quote.source} · {quote.route} · retrieved {new Date(quote.quotedAt).toLocaleString()}</p><p>Route fuel estimate: {money.format(quote.fuel)} (not a live pump price). Provider toll total ({quote.basis}): {quote.toll===null?'Not quoted':money.format(quote.toll)}. Vignette breakdown: {quote.vignette===null?'Not confirmed — check before departure':money.format(quote.vignette)}.</p><small>The vignette breakdown is not added again to the provider toll total.</small><button onClick={()=>setQuote(null)}>Use offline estimate instead</button></>}</div>
    <label className="field-label">Travellers sharing one vehicle<select value={count} onChange={e=>setCount(Number(e.target.value))}>{Array.from({length:8},(_,i)=><option key={i+1}>{i+1}</option>)}</select></label>
    {p.cableCar&&field('lift','Lift ticket per person (€) · applies to both modes')}
    {choice&&<p>Parking from your saved day: {parkingText(choice)}. Edits here compare alternatives without changing the saved day.</p>}
    <div className="two-col"><div className="info-card"><h3>One car</h3><p>{quote?'Provider':'Offline'} fuel estimate per vehicle: {money.format(quote?.fuel??fuel)}</p>{!quote&&field('tolls','Tolls & vignette per vehicle (€)')}<details><summary>Parking estimates for this destination</summary>{parkingFor(p.id).map(a=><p key={a.id}><a className="out" href={a.url} target="_blank" rel="noopener noreferrer">{a.name} ↗</a><br/>{a.price}</p>)}<small>Confirm the tariff and enter the total for your stay below.</small></details>{field('parking','Parking per vehicle (€)')}{result('car')}</div>
    <div className="info-card"><h3>Public transport</h3>{field('fare','Rail & bus fare per person (€)')}{field('extras','Shuttle & booking extras per person (€)')}{result('transit')}</div></div></section>
}
