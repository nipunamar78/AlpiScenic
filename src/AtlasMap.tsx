import { lazy,Suspense,useMemo,useState } from 'react'
import type {AtlasPin} from './MapboxCanvas'
import { Layers, MapPin, Mountain } from 'lucide-react'
import type { ScenicLocation } from './data/dolomitesData'
import { names, places, origins } from './atlas'
import { amenities, mapLandmarks, mapRoutes, type Point } from './mapPlaces'
import {MapPinButton,SymbolLegend} from './mapSymbols'
import {ParkingPicker} from './PlanContext'
import {rateStatus} from './dayPlan'

const mapboxToken=import.meta.env.VITE_MAPBOX_PUBLIC_TOKEN
const MapboxCanvas=lazy(()=>import('./MapboxCanvas'))
const relief=`<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="780" viewBox="0 0 1000 780"><rect width="1000" height="780" fill="#e7eddf"/>${Array.from({length:65},(_,i)=>{const x=(i*167)%1080-40,y=(i*113)%880-50;return Array.from({length:6},(_,j)=>`<ellipse cx="${x}" cy="${y}" rx="${25+j*7}" ry="${10+j*5}" fill="${j===0?'#d2dfc8':'none'}" stroke="#bfd1b8" stroke-width="1" transform="rotate(-32 ${x} ${y})"/>`).join('')}).join('')}<g fill="none" stroke-linecap="round"><path d="M75 800 Q160 705 185 625T270 470 272 295 383 225 620 228 826 183 1020 152" stroke="#afcdd0" stroke-width="6"/><path d="M75 795 Q170 715 194 625T280 470 280 295 386 232 620 236 826 189 1020 159M234 550 Q322 515 368 467T490 425 600 450 650 512M820 190 Q755 255 850 420T859 660" stroke="#d7bb8d" stroke-width="5"/><path d="M75 795 Q170 715 194 625T280 470 280 295 386 232 620 236 826 189 1020 159M234 550 Q322 515 368 467T490 425 600 450 650 512M820 190 Q755 255 850 420T859 660" stroke="#fff9dc" stroke-width="3"/></g><text x="400" y="350" fill="#80947f" font-family="sans-serif" letter-spacing="6" font-size="18">DOLOMITI</text></svg>`
const image=`data:image/svg+xml;charset=UTF-8,${encodeURIComponent(relief)}`
const layerNames=['Routes','Saved days','Lifts','Stays','Parking','Peaks','Rail & bus','Approach'] as const
export default function AtlasMap({items,open,saved,plan}:{items:ScenicLocation[];open:(id:string)=>void;saved:string[];plan:(origin:number,destination:string)=>void}) {
  const [street,setStreet]=useState(!!mapboxToken),[error,setError]=useState(false),[selected,setSelected]=useState('')
  const [layers,setLayers]=useState({Routes:true,'Saved days':true,Lifts:false,Stays:false,Parking:false,Peaks:false,'Rail & bus':false,Approach:false})
  const [origin,setOrigin]=useState(0),[destId,setDestId]=useState(places[0].id)
  const dest=places.find(p=>p.id===destId)??places[0],start=origins[origin]
  const routes=useMemo(()=>mapRoutes(items,saved,layers.Routes,layers['Saved days']),[items,saved,layers.Routes,layers['Saved days']])
  const extras=useMemo(()=>amenities.filter(a=>layers[a.layer]),[layers.Lifts,layers.Stays,layers.Parking])
  const landmarks=useMemo(()=>mapLandmarks.filter(a=>a.kind==='peak'?layers.Peaks:layers['Rail & bus']),[layers.Peaks,layers['Rail & bus']])
  const from=useMemo<Point>(()=>[start.lat,start.lon],[start])
  const pins:AtlasPin[]=routes.map(({p,day})=>({id:p.id,routeId:p.id,point:p.coordinates,name:names[p.id],kind:p.category,badge:day?`D${day}`:String(places.indexOf(p)+1).padStart(2,'0')}))
  for(const a of extras)if(a.point)pins.push({id:`${a.layer}-${a.id}`,point:a.point,name:a.name,kind:a.layer,content:<><strong>{a.name}</strong><p>{a.price} · check current rates.</p><p>{a.info}<br/>Approximate area, not an exact entrance.</p><a href={a.url} target="_blank" rel="noopener noreferrer">{a.layer==='Parking'?'Check parking & access':'Operator & booking'} ↗</a>{a.layer==='Parking'&&<><small>{rateStatus}</small><ParkingPicker id={a.id}/><button onClick={()=>{setDestId(a.route);plan(origin,a.route)}}>Compare this approach</button></>}</>})
  for(const a of landmarks)pins.push({id:a.name,point:a.point,kind:a.kind,name:a.name,content:<><strong>{a.name}</strong><p>{a.detail}</p><small>Approximate location; not for navigation.</small>{a.kind!=='peak'&&<p><a href="https://www.suedtirolmobil.info/en/" target="_blank" rel="noopener noreferrer">Check stop and timetable ↗</a></p>}</>})
  if(layers.Approach){
    pins.push({id:'origin',point:from,name:start.name,kind:/VCE|VRN/.test(start.name)?'airport':/Hbf|Centrale/.test(start.name)?'train':'origin',badge:'A',content:<p>{start.name} → {names[dest.id]}</p>})
    if(!pins.some(p=>p.id===dest.id))pins.push({id:dest.id,routeId:dest.id,point:dest.coordinates,name:names[dest.id],kind:dest.category,badge:'B'})
  }
  const active=pins.find(p=>p.id===selected)
  function select(p:AtlasPin){if(p.routeId)open(p.routeId);else setSelected(p.id)}
  const line:[Point,Point]|undefined=layers.Approach?[from,dest.coordinates]:undefined
  const xs=pins.map(p=>p.point[1]),ys=pins.map(p=>p.point[0])
  const west=Math.min(11.55,...xs)-.05,east=Math.max(12.31,...xs)+.05,north=Math.max(46.74,...ys)+.02,south=Math.min(46.50,...ys)-.02
  const x=(lng:number)=>100*(lng-west)/(east-west),y=(lat:number)=>100*(north-lat)/(north-south)
  return <aside id="planning-map" className="map-panel"><div className="map-title"><span><MapPin size={16}/> Trip planning map</span>{mapboxToken&&<button className="map-mode" onClick={()=>{setStreet(!street);setError(false)}}><Layers size={15}/>{street?'Use illustration':'Use Mapbox Outdoors'}</button>}</div>
    <fieldset className="map-layers"><legend>Map layers</legend>{layerNames.map(k=><label key={k}><input type="checkbox" checked={layers[k]} onChange={e=>setLayers({...layers,[k]:e.target.checked})}/>{k}{k==='Saved days'?` (${saved.length})`:''}</label>)}</fieldset>
    {layers.Approach&&<div className="map-approach"><label>Approach origin<select value={origin} onChange={e=>setOrigin(Number(e.target.value))}>{origins.map((o,i)=><option key={o.name} value={i}>{o.name}</option>)}</select></label><label>Approach destination<select value={dest.id} onChange={e=>setDestId(e.target.value)}>{places.map(p=><option key={p.id} value={p.id}>{names[p.id]}</option>)}</select></label><button onClick={()=>plan(origin,dest.id)}>Compare car & transit costs</button><small>Dashed line connects endpoints; it is not a road or transit track.</small></div>}
    <div className="atlas-canvas">{street?<Suspense fallback={<p>Loading Mapbox…</p>}><MapboxCanvas pins={pins} active={active} select={select} close={()=>setSelected('')} line={line} token={mapboxToken} onError={()=>{setStreet(false);setError(true)}}/></Suspense>:<>
      <img alt="" className="atlas-relief" src={image} style={{left:`${x(10.96)}%`,top:`${y(47.04)}%`,width:`${x(12.76)-x(10.96)}%`,height:`${y(46.15)-y(47.04)}%`}}/>
      {line&&<svg className="atlas-join" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><line x1={x(from[1])} y1={y(from[0])} x2={x(dest.coordinates[1])} y2={y(dest.coordinates[0])} stroke="#9b572f" strokeWidth="3" vectorEffect="non-scaling-stroke" strokeDasharray="7 7"/></svg>}
      {pins.map(p=><div key={p.id} className="illustration-pin" style={{left:`${x(p.point[1])}%`,top:`${y(p.point[0])}%`}}><MapPinButton {...p} onClick={()=>select(p)}/></div>)}</>}</div>
    {!street&&active&&<div className="atlas-popup illustrated-details" key={active.id}><button onClick={()=>setSelected('')} aria-label="Close map details">×</button>{active.content}</div>}
    <div className="map-caption" role="status"><Mountain size={15}/>{error?'Mapbox could not load · showing illustration':street?'Mapbox Outdoors · planning locations, not trail directions':mapboxToken?'Regional illustration · not for navigation':'Regional illustration · set VITE_MAPBOX_PUBLIC_TOKEN to enable Mapbox Outdoors'}</div>
    <div className="map-key">{pins.length===0?'No mapped places. Enable a layer or change route filters.':'Route badges match the atlas cards; D1, D2… mark saved days. Select a symbol for details.'}
    {pins.length>0&&<label className="field-label">Find a map pin<select value={active?.id??''} onChange={e=>{const p=pins.find(v=>v.id===e.target.value);if(p)select(p);else setSelected('')}}><option value="">Select a place</option>{pins.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label>}
    <details><summary>Map symbol legend</summary><SymbolLegend/></details>
    {layers.Parking&&<details><summary>Compare parking prices ({extras.filter(a=>a.layer==='Parking').length} areas)</summary><small>Planning estimates per vehicle, not live tariffs or space availability.</small><ul>{extras.filter(a=>a.layer==='Parking').map(a=><li key={a.id}><a href={a.url} target="_blank" rel="noopener noreferrer">{a.name}</a> — {a.price}</li>)}</ul></details>}
    {extras.filter(a=>!a.point).map(a=><p key={a.id}>Regional listing (no single location): <a href={a.url} target="_blank" rel="noopener noreferrer">{a.name} ↗</a></p>)}</div></aside>
}
