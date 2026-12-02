import React,{useEffect,useMemo,useRef,useState} from 'react'
import {createRoot} from 'react-dom/client'
import * as Dialog from '@radix-ui/react-dialog'
import {motion,useReducedMotion} from 'framer-motion'
import {MountainSnow,Compass,Signpost,CableCar,BedDouble,Bookmark,Route,Mountain,Clock3,ArrowUpRight,Footprints,Car,SlidersHorizontal,MapPin,Search,X,Check,Navigation} from 'lucide-react'
import {places,names,categories,matches,logistics,landmarks} from './atlas'
import {Directory, Travel,type TravelSelection} from './Travel'
import Trip from './Trip'
import AtlasMap from './AtlasMap'
import Artwork from './Artwork'
import BeforeYouGo from './BeforeYouGo'
import {PlanContext} from './PlanContext'
import {parseChoices,parkingKey,type Choices,type ParkingChoice} from './dayPlan'
import {restoreFocus} from './focus'
import PwaUpdate from './PwaUpdate'
import ItineraryFeedback from './ItineraryFeedback'
import {captureRemoval,restoreRemoval,type RemovedDay} from './itineraryUndo'
import './style.css'
const nav=[{id:'atlas',title:'Route atlas',Icon:Compass},{id:'travel',title:'Getting there',Icon:Signpost},{id:'lifts',title:'Mountain lifts',Icon:CableCar},{id:'stays',title:'Budget stays',Icon:BedDouble}]
const getQuery=()=>new URLSearchParams(location.search)
function readFilter(){const s=getQuery();return {q:s.get('q')??'',cat:['all',...Object.keys(categories)].find(k=>k===s.get('category'))??'all',diff:['Easy','Moderate','Challenging'].find(k=>k===s.get('difficulty'))??'',flags:logistics.filter(v=>s.getAll('logistics').includes(v)) as string[]}}
function loadSaved(){try{const data:unknown=JSON.parse(localStorage.getItem('alpiscenic.days')??'[]');if(!Array.isArray(data))throw Error();return {ids:[...new Set(data.filter((id):id is string=>places.some(p=>p.id===id)))],warning:''}}catch{return {ids:[] as string[],warning:'Saved itinerary could not be read on this device.'}}}
function App(){
  const [tab,setTab]=useState('atlas'),[filters,setFilters]=useState(readFilter),[more,setMore]=useState(()=>!!filters.diff||!!filters.flags.length),[detail,setDetail]=useState<string|null>(null),[travelSelection,setTravelSelection]=useState<TravelSelection|null>(null),[initial]=useState(loadSaved),[saved,setSaved]=useState(initial.ids),[warning,setWarning]=useState(initial.warning)
  const visible=useMemo(()=>places.filter(p=>matches(p,filters.q,filters.cat,filters.diff,filters.flags)),[filters])
  const detailTrigger=useRef<HTMLElement|null>(null),searchInput=useRef<HTMLInputElement|null>(null),filterButton=useRef<HTMLButtonElement|null>(null),removedTrigger=useRef<HTMLElement|null>(null)
  const [parkingInitial]=useState(()=>{try{return {choices:parseChoices(localStorage.getItem(parkingKey)??'{}'),warning:''}}catch{return {choices:{} as Choices,warning:'Saved parking could not be restored.'}}})
  const [choices,setChoices]=useState(parkingInitial.choices),[parkingWarning,setParkingWarning]=useState(parkingInitial.warning)
  const [undo,setUndo]=useState<RemovedDay|null>(null),[feedback,setFeedback]=useState('')
  const savedRef=useRef(saved),choicesRef=useRef(choices),undoRef=useRef(undo)
  const reducedMotion=useReducedMotion()
  function updateUndo(value:RemovedDay|null){undoRef.current=value;setUndo(value)}
  function storeChoices(next:Choices){choicesRef.current=next;setChoices(next);try{localStorage.setItem(parkingKey,JSON.stringify(next));setParkingWarning('')}catch{setParkingWarning('Parking changes are only saved in memory. Export before closing.')}}
  function storeSaved(ids:string[]){savedRef.current=ids;setSaved(ids);try{localStorage.setItem('alpiscenic.days',JSON.stringify(ids));setWarning('')}catch{setWarning('Device storage unavailable. Export your trip before closing this page.')}}
  function clearParking(route:string){if(!choicesRef.current[route])return;const active=document.activeElement;removedTrigger.current=active instanceof HTMLElement&&active!==document.body?active:null;updateUndo(null);const next={...choicesRef.current};delete next[route];storeChoices(next);setFeedback('Parking selection removed.')}
  function assign(route:string,c:ParkingChoice){const added=!savedRef.current.includes(route);updateUndo(null);if(added)change([...savedRef.current,route]);storeChoices({...choicesRef.current,[route]:c});setFeedback(added?`Added ${names[route]} to itinerary and updated its parking selection.`:`Parking selection updated for ${names[route]}.`)}
  const selected=places.find(p=>p.id===detail), days=saved.flatMap(id=>places.filter(p=>p.id===id))
  useEffect(()=>{const onPop=()=>{const f=readFilter();setFilters(f);setMore(Boolean(f.diff||f.flags.length))};addEventListener('popstate',onPop);return ()=>removeEventListener('popstate',onPop)},[])
  useEffect(()=>{const trigger=removedTrigger.current;if(trigger&&!trigger.isConnected)(document.querySelector<HTMLElement>('[data-itinerary-undo]')??document.querySelector<HTMLElement>('.itinerary-feedback[data-visible="true"]'))?.focus();removedTrigger.current=null},[undo,feedback])
  function filter(f:Partial<typeof filters>){const next={...filters,...f};setFilters(next);const s=getQuery();for(const k of ['q','category','difficulty','logistics'])s.delete(k);if(next.q)s.set('q',next.q);if(next.cat!=='all')s.set('category',next.cat);if(next.diff)s.set('difficulty',next.diff);next.flags.forEach(v=>s.append('logistics',v));history.replaceState(null,'',location.pathname+(s.size?'?'+s:'')+location.hash)}
  function resetFilters(){filter({q:'',cat:'all',diff:'',flags:[]});filterButton.current?.focus()}
  function change(ids:string[]){
    const previous=savedRef.current
    if(previous.length===ids.length&&previous.every((id,i)=>id===ids[i]))return
    const removed=captureRemoval(previous,ids,choicesRef.current)
    const added=ids.filter(id=>!previous.includes(id))
    updateUndo(removed)
    if(removed){const active=document.activeElement;removedTrigger.current=active instanceof HTMLElement&&active!==document.body?active:null;setFeedback(`Removed ${names[removed.id]} from itinerary.`)}
    else if(added.length===1)setFeedback(`Added ${names[added[0]]} to itinerary.`)
    else setFeedback('Itinerary updated.')
    storeSaved(ids)
    if(previous.some(id=>!ids.includes(id)&&choicesRef.current[id]))storeChoices(Object.fromEntries(Object.entries(choicesRef.current).filter(([id])=>ids.includes(id))))
  }
  function undoRemoval(){const removed=undoRef.current;if(!removed)return;const restored=restoreRemoval(savedRef.current,choicesRef.current,removed);updateUndo(null);storeSaved(restored.ids);if(removed.parking)storeChoices(restored.choices);setFeedback(`Restored ${names[removed.id]} to itinerary.`)}
  const save=(id:string)=>change(savedRef.current.includes(id)?savedRef.current.filter(v=>v!==id):[...savedRef.current,id])
  const hasFilters=!!filters.q||filters.cat!=='all'||!!filters.diff||!!filters.flags.length
  const navTo=(id:string)=>{setTab(id);window.scrollTo(0,0)}
  const openRoute=(id:string)=>{const active=document.activeElement;detailTrigger.current=active instanceof HTMLElement&&active!==document.body?active:null;setDetail(id)}
  return <><header><div className="top"><button className="brand" onClick={()=>navTo('atlas')}><span className="logo"><MountainSnow size={28}/></span>AlpiScenic<span className="brand-dot">.</span></button><span className="edition">THE ALPINE FIELD GUIDE</span><nav aria-label="Main navigation">{nav.map(({id,title,Icon})=><button key={id} className={id===tab?'active':''} onClick={()=>navTo(id)}><Icon size={16}/>{title}</button>)}</nav><button className="trip-btn" onClick={()=>navTo('trip')}><Bookmark size={16}/>My itinerary <b>{saved.length}</b></button></div></header>
    <PlanContext.Provider value={{choices,saved,assign,clear:clearParking}}><main>{warning&&<p role="alert">{warning}</p>}{parkingWarning&&<p role="alert">{parkingWarning}</p>}{!selected&&<ItineraryFeedback message={feedback} undoName={undo?names[undo.id]:undefined} onUndo={undoRemoval}/>}<motion.div hidden={tab!=='atlas'} initial={reducedMotion?false:{opacity:0}} animate={{opacity:1}}>
    <section className="hero"><Artwork hero/><div className="hero-wash"/><div className="hero-content"><span className="eyebrow light"><i/>ITALY &nbsp;/&nbsp; FIELD GUIDE Nº 01</span><h1>The Dolomites<span>.</span></h1><p>Scenic drives, alpine trails and high mountain passes.<br/>Your field guide to South Tyrol.</p></div><span className="hero-stamp"><Navigation size={12}/> 46°37′ N &nbsp; 12°18′ E</span></section>
    <div className="section-heading"><div><span className="eyebrow"><span className="short-rule"/> EXPLORE THE REGION</span><h2>Route atlas</h2></div><span className="region"><MapPin size={14}/> South Tyrol, Italy</span></div>
    <div className="filterbar"><div className="pills">{[['all','All routes',Compass],['hike','Day hikes',Footprints],['drive','Scenic drives',Car],['combo','Hike & drive',Route]].map(([key,title,icon])=>{const Icon=icon as typeof Compass;return <button key={String(key)} className={filters.cat===key?'selected':''} aria-pressed={filters.cat===key} onClick={()=>filter({cat:String(key)})}><Icon size={15}/>{String(title)}</button>})}</div><div className="filter-actions"><button ref={filterButton} className="filters" aria-expanded={more} onClick={()=>setMore(!more)}><SlidersHorizontal size={15}/> Filters{filters.flags.length||filters.diff?' •':''}</button>{hasFilters&&<button onClick={resetFilters}>Reset filters</button>}</div></div>
    {more&&<div className="extra"><label>Difficulty<select value={filters.diff} onChange={e=>filter({diff:e.target.value})}><option value="">All difficulties</option>{['Easy','Moderate','Challenging'].map(d=><option key={d} value={d}>{d==='Challenging'?'Demanding':d}</option>)}</select></label>{logistics.map(v=><label key={v}><input type="checkbox" checked={filters.flags.includes(v)} onChange={()=>filter({flags:filters.flags.includes(v)?filters.flags.filter(s=>s!==v):[...filters.flags,v]})}/>{v}</label>)}</div>}
    <a className="jump-map" href="#planning-map"><MapPin size={14}/> Jump to planning map</a>
    <div className="atlas-layout"><section><div className="resultbar"><small aria-live="polite">{String(visible.length).padStart(2,'0')} ROUTES</small><div className="search"><Search size={14}/><input ref={searchInput} aria-label="Search routes" placeholder="Search routes…" value={filters.q} onChange={e=>filter({q:e.target.value})}/>{filters.q&&<button className="clear-search" aria-label="Clear search" onClick={()=>{filter({q:''});searchInput.current?.focus()}}><X size={14}/></button>}</div></div><div className="cards">{visible.map(p=>{const i=places.indexOf(p);return <article className="route-card" key={p.id}><div className="artbox"><Artwork variant={i}/><span className="card-id">ROUTE / {String(i+1).padStart(2,'0')}</span><button aria-label={`${saved.includes(p.id)?'Unsave':'Save'} ${names[p.id]}`} aria-pressed={saved.includes(p.id)} className="save" onClick={()=>save(p.id)}><Bookmark size={16} fill={saved.includes(p.id)?'currentColor':'none'}/></button></div><button className="card-body" onClick={()=>openRoute(p.id)}><div className="card-label">{categories[p.category]}<span className={'diff '+p.difficulty}>{p.difficulty==='Challenging'?'Demanding':p.difficulty}</span></div><h3>{names[p.id]}</h3><p>{p.nameLocal}</p><div className="metrics"><span><Route/>{p.distanceKm} km</span><span><Mountain/>+{p.elevationGainM} m</span><ArrowUpRight className="arrow"/></div></button></article>})}</div>{!visible.length&&<div className="empty"><Search/><h3>No matching routes</h3><button onClick={resetFilters}>Reset filters</button></div>}</section>
    <AtlasMap items={visible} saved={saved} open={openRoute} plan={(i,id)=>{setTravelSelection({destination:id,originIndex:i});navTo('travel')}}/></div>
    </motion.div>
    <div hidden={tab!=='travel'}><Travel selection={travelSelection}/></div> {(tab==='lifts'||tab==='stays')&&<Directory stays={tab==='stays'}/>}
    <div hidden={tab!=='trip'}><Trip days={days} change={change} browse={()=>navTo('atlas')} openRoute={openRoute}/></div>
    <footer><MountainSnow size={17}/> AlpiScenic <span>South Tyrol & Dolomites Explorer</span></footer></main>
    <nav className="mobile-nav" aria-label="Mobile navigation">{[...nav,{id:'trip',title:'Itinerary',Icon:Bookmark}].map(({id,title,Icon})=><button className={id===tab?'active':''} key={id} onClick={()=>navTo(id)}><Icon size={18}/>{title}</button>)}</nav>
    <Dialog.Root open={!!selected} onOpenChange={v=>{if(!v)setDetail(null)}}><Dialog.Portal><Dialog.Overlay className="overlay"/>{selected&&<Dialog.Content className="drawer" aria-describedby={undefined} onCloseAutoFocus={e=>{e.preventDefault();restoreFocus(detailTrigger.current)}}><Artwork variant={places.indexOf(selected)}/><Dialog.Close className="close" aria-label="Close route details"><X/></Dialog.Close><div className="drawer-body"><ItineraryFeedback message={feedback} undoName={undo?names[undo.id]:undefined} onUndo={undoRemoval}/>{warning&&<p role="alert">{warning}</p>}{parkingWarning&&<p role="alert">{parkingWarning}</p>}<span className="eyebrow">{selected.region}</span><Dialog.Title>{names[selected.id]}</Dialog.Title><p>{selected.nameLocal}</p><p>{selected.description}</p><div className="metrics"><span><Route/>{selected.distanceKm} km</span><span><Mountain/>+{selected.elevationGainM} m</span><span><Clock3/>{selected.estimatedTime}</span></div>{selected.hairpinTurns&&<p>{selected.hairpinTurns} hairpin turns on the drive.</p>}
    <h3>Route landmarks</h3><ol>{landmarks[selected.id].map((s,i)=><li key={i}>{s}</li>)}</ol><small>Total ascent: +{selected.elevationGainM} m across the route.</small>
    <BeforeYouGo key={selected.id} p={selected}/><h3>Photography</h3><p>{selected.bestTime}</p><h3>Budget tip</h3><p>{selected.budgetTip}</p><div className="pills"><button className="selected" onClick={()=>save(selected.id)}>{saved.includes(selected.id)?<Check/>:<Bookmark/>}{saved.includes(selected.id)?'Saved · remove':'Save to itinerary'}</button><button onClick={()=>{setTravelSelection({destination:selected.id});setDetail(null);navTo('travel')}}><Signpost/>Getting there</button></div></div></Dialog.Content>}</Dialog.Portal></Dialog.Root>
  </PlanContext.Provider></>
}
createRoot(document.getElementById('root')!).render(<><React.StrictMode><App/></React.StrictMode><PwaUpdate/></>)
