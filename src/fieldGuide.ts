import { landmarks, names } from './atlas.ts'
import { parkingFor } from './data/parking.ts'
import {parkingText,returnCheck,type ReturnPlan,type ParkingChoice} from './dayPlan.ts'
import type { ScenicLocation } from './data/dolomitesData.ts'

type Advice = {
  summer: string; other: string; booking: string; pass: string
  source: string; url: string
}
const guides: Record<string, Advice> = {
  'tre-cime': {
    summer:'Check the Auronzo toll-road opening and shuttle 444 operating calendar.',
    other:'Snow can close the upper road and suspend shuttle 444. Do not assume access to Rifugio Auronzo.',
    booking:'Check timed vehicle entry and reserve the Dobbiaco shuttle if required. A seat and road entry are different reservations.',
    pass:'Do not assume the Guest Pass covers the 444 shuttle, its reservation, or the toll road.',
    source:'Three Peaks Dolomites tourism',url:'https://www.dreizinnen.com/en/'
  },
  'lago-di-braies': {
    summer:'Peak-season daytime traffic controls may apply in Valle di Braies. Check this year’s dates and entry hours.',
    other:'Outside peak summer, parking availability, bus frequency and lakeshore path access can still change.',
    booking:'Check whether you need a vehicle entry slot, parking reservation or bus seat for your arrival time.',
    pass:'Check the 442 fare for your date. Parking, booking fees and special shuttle tickets are not guaranteed by the pass.',
    source:'Braies valley access portal',url:'https://www.prags.bz/en'
  },
  'val-di-funes': {
    summer:'Use signed pedestrian paths at Santa Maddalena; respect fenced meadows.',
    other:'Check the village path conditions and the reduced-season bus timetable.',
    booking:'Check visitor parking at the village and opening arrangements for any church visit.',
    pass:'Check regional line 330 eligibility with your host. Parking and church admission are separate.',
    source:'Villnöss tourism',url:'https://www.villnoess.com/en/'
  },
  'great-dolomites-road': {
    summer:'Cycling events and temporary pass closures can affect the Gardena and Sella roads.',
    other:'Check snow closures, winter equipment requirements and whether the pass bus runs.',
    booking:'Check temporary road closures, summit parking and the last 471 departure.',
    pass:'Confirm coverage for your 471 journey and any segments outside South Tyrol; the pass does not pay for parking.',
    source:'Val Gardena tourism',url:'https://www.valgardena.it/en/'
  },
  'alpe-di-siusi': {
    summer:'Private vehicles may be restricted on the road to Compatsch during the day.',
    other:'Confirm seasonal lift operation and whether the meadow walking route is accessible.',
    booking:'Check valley-station parking, road access hours and the last downhill lift.',
    pass:'The private Siusi–Compatsch gondola requires a separate ticket. Confirm bus coverage.',
    source:'Seiser Alm Bahn',url:'https://www.seiseralmbahn.it'
  },
  'seceda-ridgeline': {
    summer:'Check both lift sections and current ridge trail conditions before going up.',
    other:'Winter ski operation does not imply the summer hiking route is open. Check both lifts and trail access.',
    booking:'Check timed ticket availability, the final downhill cabin and any weather suspensions.',
    pass:'The private Seceda lift is not included in the Guest Pass. Confirm the regional bus separately.',
    source:'Seceda lift operator',url:'https://www.seceda.it/en/'
  }
}
export const checks = ['Access','Reservations','Guest Pass'] as const
export type Check = typeof checks[number]
export type DayNote = { checked:Partial<Record<Check,boolean>>; checkedAt?:Partial<Record<Check,string>>;returnPlan?:ReturnPlan; reference:string; connection:string }
export function newNote():DayNote {return {checked:{},reference:'',connection:''}}
export function accessSource(id:string){const {source,url}=guides[id];return {source,url}}
export function advice(id:string,date:string) {
  const g=guides[id], month=Number(date.slice(5,7))
  return {source:g.source,url:g.url,items:{Access:month>=6&&month<=9?g.summer:g.other,Reservations:g.booking,'Guest Pass':g.pass}}
}
export function routeCard(p:ScenicLocation,date:string,note:DayNote,savedAt:string,choice?:ParkingChoice) {
  const guide=advice(p.id,date)
  return [
    'ALPISCENIC · TODAY’S ROUTE',`${names[p.id]} · ${date}`,p.nameLocal,
    `Saved: ${savedAt}`,`Start: ${landmarks[p.id][0]}`,`Approach: ${p.busLine}`,
    `Booking reference: ${note.reference.trim()||'Not entered'}`,
    `Return connection: ${note.connection.trim()||'Not entered — check the last service before departure'}`,
    'Emergency / mountain rescue in Italy: 112',
    ...(choice?[`Selected parking: ${parkingText(choice)}. Availability unknown.`]:parkingFor(p.id).map(a=>`Parking estimate: ${a.name} — ${a.price}. ${a.info} ${a.url}`)),
    ...(note.returnPlan?[`Return check: ${note.returnPlan.start} start + ${note.returnPlan.minutes} min route + ${note.returnPlan.buffer} min buffer. Last departure: ${note.returnPlan.last||'unknown'}. ${returnCheck(note.returnPlan)}`]:[]),
    `Landmarks: ${landmarks[p.id].join(' → ')}`,`Distance: ${p.distanceKm} km · Total ascent: +${p.elevationGainM} m`,
    ...checks.map(k=>`${k} — ${note.checked[k]?'checked by you for '+date+(note.checkedAt?.[k]?` on ${note.checkedAt[k]}`:' (check time not recorded)'):'not yet verified'}: ${guide.items[k]}`),
    `Official source: ${guide.source} · ${guide.url}`, 'Saved snapshot, not live conditions or a navigation map.'
  ].join('\n\n')
}

export function compareCosts(count:number, fuel:number, amounts:{parking:number|null;tolls:number|null;fare:number|null;extras:number|null;lift:number|null}) {
  if(!Number.isInteger(count)||count<1||count>8)throw new RangeError('Choose 1–8 travellers sharing one vehicle.')
  function summary(shared:(number|null)[],personal:(number|null)[]) {
    const values=[...shared,...personal.map(v=>v===null?null:v*count)]
    if(values.some(v=>v!==null&&(!Number.isFinite(v)||v<0)))throw new RangeError('Costs must be non-negative.')
    const subtotal=values.reduce<number>((s,n)=>s+(n??0),0)
    return {subtotal,perPerson:subtotal/count,complete:!values.includes(null)}
  }
  return {car:summary([fuel,amounts.parking,amounts.tolls],[amounts.lift]),transit:summary([],[amounts.fare,amounts.extras,amounts.lift])}
}
