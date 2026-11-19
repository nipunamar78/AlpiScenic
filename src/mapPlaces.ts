import { BUDGET_ACCOMMODATIONS, CABLE_CARS } from './data/dolomitesData.ts'
import { places } from './atlas.ts'
import { parkingAreas } from './data/parking.ts'
import type { ScenicLocation } from './data/dolomitesData.ts'

export type Point = [number, number]
type Landmark={name:string;point:Point;kind:'peak'|'train'|'bus';detail:string}
export const mapLandmarks:Landmark[]=[
  {name:'Cima Grande / Große Zinne',point:[46.6186,12.3025],kind:'peak',detail:'Central summit of the Tre Cime group. Landmark only, not the hiking trailhead.'},
  {name:'Sassolungo / Langkofel',point:[46.525,11.735],kind:'peak',detail:'Summit overlooking the Sella Pass area. Landmark only, not a walking route.'},
  {name:'Dobbiaco / Toblach station',point:[46.724,12.223],kind:'train',detail:'Rail interchange for the Three Peaks area.'},
  {name:'Bressanone / Brixen station',point:[46.711,11.649],kind:'train',detail:'Rail interchange for Val di Funes.'},
  {name:'Villabassa / Niederdorf station',point:[46.736,12.17],kind:'train',detail:'Rail interchange for the Braies valley.'},
  {name:'Lago di Braies / Pragser Wildsee bus stop',point:[46.699,12.085],kind:'bus',detail:'Lake approach on line 442; confirm seasonal service and reservations.'},
  {name:'Ortisei / St. Ulrich, Piazza S. Antonio',point:[46.5734,11.674],kind:'bus',detail:'Town-centre bus stop for the Val Gardena area.'}
]
const locations: Record<string, Point | undefined> = {
  seceda:[46.58,11.67],seiserAlm:[46.54,11.56],colRaiser:[46.57,11.74],
  'hostel-dobbiaco':[46.72,12.22],'hostel-bressanone':[46.72,11.66],
  'rifugio-locatelli':[46.64,12.31],'camper-prags':[46.7,12.09]
}
export const amenities = [
  ...Object.entries(CABLE_CARS).map(([id,c])=>({id,layer:'Lifts' as const,name:c.name,info:`${c.valleyStation} → ${c.mountainStation}`,price:`Return estimate: ${c.roundTripPrice}`,url:c.bookingUrl,point:locations[id]})),
  ...BUDGET_ACCOMMODATIONS.map(a=>({id:a.id,layer:'Stays' as const,name:a.name,info:a.town,price:a.pricePerNight,url:a.bookingUrl,point:locations[a.id]})),
  ...parkingAreas.map(a=>({...a,layer:'Parking' as const}))
]
export function mapRoutes(items:ScenicLocation[],saved:string[],routesOn:boolean,daysOn:boolean) {
  return places.flatMap(p=>{
    const day=daysOn?saved.indexOf(p.id)+1:0
    return day||routesOn&&items.some(v=>v.id===p.id)?[{p,day}]:[]
  })
}
