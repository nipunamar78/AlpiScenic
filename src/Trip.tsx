import { useRef,useState } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import { ArrowDown,ArrowUp,ArrowLeft,ArrowRight,Trash2,X,Clipboard,FileSpreadsheet,Printer,Presentation,Backpack } from 'lucide-react'
import { BUDGET_ACCOMMODATIONS,CABLE_CARS,type ScenicLocation } from './data/dolomitesData'
import {budget,tiers,names,places,packing} from './atlas'
import Artwork from './Artwork'
import {GuestPass} from './Travel'
import {usePlan} from './PlanContext'
import {printGuide,saveGuideFile} from './mobileFiles'
import {parkingCost} from './dayPlan'
import {accessNotice,itineraryRows} from './itineraryExport'
import {formatEuro,toCents} from './money'
import {restoreFocus} from './focus'
import CloudPlan from './CloudPlan.tsx'

export default function Trip({days,change,browse,openRoute}:{days:ScenicLocation[];change:(ids:string[])=>void;browse:()=>void;openRoute:(id:string)=>void}) {
  const [tier,setTier]=useState(1),[pass,setPass]=useState(false),[tolls,setTolls]=useState('0'),[msg,notify]=useState(''),[slide,setSlide]=useState<number|null>(null)
  const presentationTrigger=useRef<HTMLButtonElement|null>(null)
  const {choices,clear}=usePlan()
  const amounts=days.flatMap(p=>choices[p.id]?[parkingCost(choices[p.id]!)]:[])
  const tollAmount=Math.max(0,Math.min(100000,toCents(Number(tolls)||0)))/100
  const costs={...budget(days,tier,pass,tollAmount),'Parking (one vehicle, known charges)':amounts.reduce<number>((s,n)=>s+(n===null?0:toCents(n)),0)/100},total=Object.values(costs).reduce((a,b)=>a+toCents(b),0)/100
  const totalLabel=amounts.includes(null)?'Subtotal (unknown parking excluded)':'Estimated total'
  const rows=itineraryRows(days,choices)
  const reserves=[...BUDGET_ACCOMMODATIONS.map(a=>({Name:a.name,URL:a.bookingUrl,Phone:'See operator contact page'})),...Object.values(CABLE_CARS).map(c=>({Name:c.name,URL:c.bookingUrl,Phone:'See operator contact page'})),{Name:'Emergency / mountain rescue',URL:'',Phone:'112'},{Name:'Medical emergency (Italy)',URL:'',Phone:'118'}]
  async function download(csv:boolean){try{const x=await import('xlsx'),wb=x.utils.book_new()
    x.utils.book_append_sheet(wb,x.utils.json_to_sheet(rows),'Itinerary');if(!csv){
      x.utils.book_append_sheet(wb,x.utils.json_to_sheet([...Object.entries(costs).map(([Item,EUR])=>({Item,EUR})),{Item:totalLabel,EUR:total}]),'Budget')
      x.utils.book_append_sheet(wb,x.utils.json_to_sheet(reserves),'Reservations')}
    const format=csv?'csv':'xlsx'
    const blob=new Blob([x.write(wb,{bookType:format,type:'array'})],{type:csv?'text/csv':'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})
    notify(await saveGuideFile(blob,`AlpiScenic-itinerary.${format}`)?'Export prepared.':'Export cancelled.')
  }catch{notify('Could not generate the download. Try the printable guide instead.')}}
  async function copy(){const markdown=['# South Tyrol itinerary',accessNotice,...days.map((p,i)=>`## Day ${i+1}: ${names[p.id]}\n${p.nameLocal} · ${p.distanceKm} km · +${p.elevationGainM} m · ${p.estimatedTime}\nAccess: ${p.restrictions}\nAccess source: ${rows[i]['Access source']} · ${rows[i]['Access source URL']}\nTransit: ${p.busLine}\nParking: ${rows[i].Parking}`),'## Budget estimate',...Object.entries(costs).map(([k,v])=>`- ${k}: ${formatEuro(v)}`),`${totalLabel}: ${formatEuro(total)}`].join('\n\n')
    try{await navigator.clipboard.writeText(markdown);notify('Itinerary copied as Markdown.')}catch{notify('Clipboard unavailable. Use Excel or Print / PDF instead.')}}
  function move(i:number,j:number){const ids=days.map(p=>p.id);[ids[i],ids[j]]=[ids[j],ids[i]];change(ids)}
  const active=slide===null?undefined:days[slide]
  return <section className="section trip"><span className="eyebrow">PERSONAL FIELD NOTES</span><h2>My itinerary</h2><p className="muted">One route per day, in the order you want to explore.</p>
    {!days.length?<div className="empty"><Backpack/><h3>Your trip starts with a route.</h3><p>Save a route from the atlas to build your day-by-day guide.</p><button className="primary" onClick={browse}>Explore routes</button></div>:<>
    {days.map((p,i)=><div className="day" key={p.id}><span className="day-count">DAY<br/>{String(i+1).padStart(2,'0')}</span><div className="grow"><h3>{names[p.id]}</h3><p>{p.distanceKm} km · +{p.elevationGainM} m · {p.estimatedTime}</p><button onClick={()=>openRoute(p.id)} aria-label={`Checklist and offline card for ${names[p.id]}`}>Checklist & offline card</button></div><button aria-label={`Move ${names[p.id]} up`} disabled={!i} onClick={()=>move(i,i-1)}><ArrowUp/></button><button aria-label={`Move ${names[p.id]} down`} disabled={i===days.length-1} onClick={()=>move(i,i+1)}><ArrowDown/></button><button aria-label={`Remove ${names[p.id]}`} onClick={()=>change(days.filter(d=>d!==p).map(d=>d.id))}><Trash2/></button></div>)}
    <h3 className="subhead">Budget calculator</h3><div className="info-card"><div className="pills">{tiers.map((t,i)=><button className={tier===i?'selected':''} key={t.name} onClick={()=>setTier(i)}>{t.name} ({t.range}/day)</button>)}</div><div className="budget-options"><label><input type="checkbox" checked={pass} onChange={e=>setPass(e.target.checked)}/> Guest Pass included</label><label>Toll allowance per day (€)<input type="number" min="0" max="1000" step=".01" value={tolls} onChange={e=>setTolls(e.target.value)} onBlur={()=>setTolls(String(tollAmount))}/><small>Rounded to cents; range €0–€1,000.</small></label></div>
    {rows.map((r,i)=>choices[days[i].id]&&<p key={days[i].id}>Day {r.Day} parking: {r.Parking} <button onClick={()=>clear(days[i].id)}>Remove parking</button></p>)}
    <dl>{Object.entries(costs).map(([k,v])=><div className="line" key={k}><dt>{k}</dt><dd>{formatEuro(v)}</dd></div>)}<div className="line"><dt><b>{totalLabel} · {days.length} days</b></dt><dd><b>{formatEuro(total)}</b></dd></div></dl><small>One traveller’s daily expenses plus selected parking for one vehicle. Excludes arrival fares, fuel and special shuttle fees.</small></div><GuestPass/>
    <h3 className="subhead">Export & share</h3><div className="pills"><button onClick={()=>download(false)}><FileSpreadsheet/> Excel workbook</button><button onClick={()=>download(true)}>CSV itinerary</button><button onClick={()=>printGuide().catch(()=>notify('Print service unavailable. Try a spreadsheet export instead.'))}><Printer/> Print / PDF</button><button ref={presentationTrigger} onClick={()=>setSlide(0)}><Presentation/> Present</button><button onClick={copy}><Clipboard/> Copy Markdown</button></div><p role="status">{msg}</p></>}
    <CloudPlan/><div className="print-guide"><h1>AlpiScenic · South Tyrol itinerary</h1><p>{accessNotice}</p>{days.map((p,i)=><article key={p.id}><h2>Day {i+1}: {names[p.id]}</h2><p>{p.nameLocal} · {p.distanceKm} km · +{p.elevationGainM} m · {p.estimatedTime}</p><p>{p.busLine}. {p.restrictions}.</p><p>Access source: {rows[i]['Access source']} · {rows[i]['Access source URL']}</p><p>Parking: {rows[i].Parking}</p></article>)}<h2>Budget estimate</h2>{Object.entries(costs).map(([k,v])=><p key={k}>{k}: {formatEuro(v)}</p>)}<b>{totalLabel}: {formatEuro(total)}</b><h2>Before you leave</h2><p>Packing checklist: {packing}</p><p>Emergency / mountain rescue: 112 · Medical emergency: 118.</p></div>
    <Dialog.Root open={!!active} onOpenChange={v=>{if(!v)setSlide(null)}}><Dialog.Portal><Dialog.Overlay className="overlay"/>{active&&slide!==null&&<Dialog.Content className="slides" aria-describedby={undefined} onCloseAutoFocus={e=>{e.preventDefault();restoreFocus(presentationTrigger.current)}} onKeyDown={e=>{if(e.key==='ArrowRight')setSlide(Math.min(slide+1,days.length-1));if(e.key==='ArrowLeft')setSlide(Math.max(0,slide-1))}}><Artwork variant={places.indexOf(active)}/><div className="slide-text"><span className="eyebrow">ALPISCENIC / DAY {slide+1} OF {days.length}</span><Dialog.Title>{names[active.id]}</Dialog.Title><p>{active.description}</p><p>{active.distanceKm} km · +{active.elevationGainM} m · {active.estimatedTime}</p><div className="pills"><button onClick={()=>setSlide(slide-1)} disabled={!slide}><ArrowLeft/> Previous</button><button onClick={()=>setSlide(slide+1)} disabled={slide===days.length-1}>Next <ArrowRight/></button></div></div><Dialog.Close className="close" aria-label="Close presentation"><X/></Dialog.Close></Dialog.Content>}</Dialog.Portal></Dialog.Root>
  </section>
}
