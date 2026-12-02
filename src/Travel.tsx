import { useEffect,useRef,useState } from 'react'
import { Car, TrainFront, Search, ExternalLink, Ticket, CableCar, BedDouble, Leaf } from 'lucide-react'
import { BUDGET_ACCOMMODATIONS,CABLE_CARS } from './data/dolomitesData'
import { origins,estimate,names,places,interchange,type Origin } from './atlas'
import PartyComparison from './PartyComparison'
export function Out({href,children}:{href:string;children:React.ReactNode}) {return <a className="out" href={href} target="_blank" rel="noopener noreferrer">{children}<ExternalLink size={14}/></a>}
export function GuestPass(){return <div className="notice"><Ticket/><div><strong>€0 fare on included South Tyrol services</strong><p>Ask a participating host for the Südtirol Guest Pass. It covers regional buses, trains and selected public cableways. Private lifts, reservation fees, special shuttles and travel outside the region may cost extra.</p></div></div>}
export function Directory({stays}:{stays:boolean}){return <section className="section"><span className="eyebrow">FIELD GUIDE / {stays?'SLEEP':'ASCEND'}</span><h2>{stays?'Budget stays':'Mountain lifts'}</h2><p className="muted">Indicative rates from the planning brief. Confirm current prices, dates and conditions with the operator.</p>{stays&&<GuestPass/>}
  <div className="info-grid">{stays?BUDGET_ACCOMMODATIONS.map(a=><article className="info-card" key={a.id}><BedDouble/><small>{a.type}</small><h3>{a.name}</h3><p>{a.town}</p><strong>{a.pricePerNight}</strong><p>{a.bookingNote}</p>{a.guestPassIncluded&&<p className="tag">Ask host about Guest Pass</p>}<Out href={a.bookingUrl}>Booking information</Out></article>):Object.values(CABLE_CARS).map(c=><article className="info-card" key={c.name}><CableCar/><small>Mountain cableway</small><h3>{c.name}</h3><p>{c.valleyStation} → {c.mountainStation}</p><dl><dt>Return estimate</dt><dd>{c.roundTripPrice}</dd><dt>One way</dt><dd>{c.oneWayPrice}</dd><dt>Typical season</dt><dd>{c.season}</dd></dl><p>Discount to confirm: {c.discountNote}</p><Out href={c.bookingUrl}>Operator booking</Out></article>)}</div></section>}

type Geocode = {name:string;latitude:number;longitude:number;country?:string}
export type TravelSelection={destination:string;originIndex?:number}
export function Travel({selection}:{selection:TravelSelection|null}) {
  const [destination,setDestination]=useState(places[0].id),[origin,setOrigin]=useState(origins[0]),[input,setInput]=useState(''),[results,setResults]=useState<Geocode[]>([]),[feedback,setFeedback]=useState('')
  const controller=useRef<AbortController|null>(null)
  const [count,setCount]=useState(2)
  useEffect(()=>()=>controller.current?.abort(),[])
  useEffect(()=>{if(selection){controller.current?.abort();setResults([]);setFeedback('');setDestination(selection.destination);if(selection.originIndex!==undefined)setOrigin(origins[selection.originIndex])}},[selection])
  const dest=places.find(p=>p.id===destination)??places[0], e=estimate(origin,dest)
  async function find(ev:React.FormEvent){ev.preventDefault();controller.current?.abort();setResults([]);const q=input.trim();if(!q)return
    const known=origins.find(o=>o.name.toLowerCase().includes(q.toLowerCase()));if(known){setOrigin(known);setFeedback('');return}
    const c=new AbortController();controller.current=c;setFeedback('Searching towns…')
    try {const response=await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=5&language=en`,{signal:c.signal});if(!response.ok)throw Error();const json=await response.json();const rows:Geocode[]=(json.results??[]).filter((r:Geocode)=>typeof r.name==='string'&&Number.isFinite(r.latitude)&&Number.isFinite(r.longitude));if(!c.signal.aborted){setResults(rows);setFeedback(rows.length?'Choose a matching origin:':'No matching town. Try a nearby city or a preset.')}}
    catch{if(!c.signal.aborted)setFeedback('Town search unavailable. Use one of the offline origins below.')}
  }
  const time=(minutes:number)=>`${Math.floor(minutes/60)}h ${minutes%60}m`
  return <section className="section"><span className="eyebrow">FIELD GUIDE / APPROACH</span><h2>Getting there</h2><p className="muted">Compare a driving estimate with a suggested public transport connection.</p>
    <div className="info-card"><form onSubmit={find} className="search-form"><label>Starting town<input value={input} placeholder="Search any town or city" onChange={ev=>setInput(ev.target.value)} required/></label><button className="primary"><Search size={16}/>Find origin</button></form><small>Custom searches send the town name to Open-Meteo Geocoding.</small><p role="status">{feedback}</p><div className="pills">{results.map((r,i)=><button key={i} onClick={()=>{setOrigin({name:`${r.name}, ${r.country??''}`,lat:r.latitude,lon:r.longitude,steps:[`Find a rail or coach connection from ${r.name} to a South Tyrol regional hub`,'Use the regional journey planner for the valley interchange'],toll:'Check motorway and cross-border charges for the chosen approach.'});setResults([]);setFeedback('')}}>{r.name} · {r.country}</button>)}</div>
    <div className="pills">{origins.map(o=><button key={o.name} className={origin===o?'selected':''} onClick={()=>{controller.current?.abort();setOrigin(o);setFeedback('');setResults([])}}>{o.name}</button>)}</div><label>Destination<select value={dest.id} onChange={ev=>setDestination(ev.target.value)}>{places.map(p=><option key={p.id} value={p.id}>{names[p.id]}</option>)}</select></label></div>
    <h3 className="subhead">{origin.name} → {names[dest.id]}</h3><div className="two-col"><article className="info-card"><Car/><h3>By car</h3><strong>≈ {e.km} km · {time(e.minutes)}</strong><p>Fuel allowance: €{e.fuel}. Assumes 6.5 L/100 km at €1.85/L.</p><p><b>Tolls:</b> {origin.toll}</p><p><b>At the trailhead:</b> {dest.parkingCost}. {dest.restrictions}.</p><small>Road estimate uses straight-line distance × 1.45 at 64 km/h; not live routing. Confirm access rules before departure.</small></article>
    <article className="info-card"><TrainFront/><h3>By public transport</h3><ol>{[...origin.steps,interchange[dest.id],dest.busLine].map(s=><li key={s}>{s}</li>)}</ol><p><Leaf size={15}/> Illustrative saving: {e.carbon} kg CO₂ per solo traveller (120 g/km difference).</p><Out href="https://www.suedtirolmobil.info/en/">Check times & connections</Out></article></div><GuestPass/>
    <PartyComparison key={`${origin.lat}:${origin.lon}:${dest.id}`} p={dest} origin={origin} fuel={e.fuel} count={count} setCount={setCount}/></section>
}
