import { SCENIC_LOCATIONS, type ScenicLocation } from './data/dolomitesData.ts'
import {toCents} from './money.ts'

export const places = SCENIC_LOCATIONS
export const names: Record<string,string> = {
  'tre-cime':'Tre Cime di Lavaredo','lago-di-braies':'Lago di Braies','val-di-funes':'Val di Funes',
  'great-dolomites-road':'Gardena & Sella Passes','alpe-di-siusi':'Alpe di Siusi','seceda-ridgeline':'Seceda Ridgeline'
}
export const categories = { hike:'Day hike', drive:'Scenic drive', combo:'Hike & drive' }
export const landmarks: Record<string,string[]> = {
  'tre-cime':['Rifugio Auronzo','Forcella Lavaredo','Rifugio Locatelli','Langalm','Rifugio Auronzo'],
  'lago-di-braies':['Lakeside boathouse','Eastern shore steps','Southern beach','Western shore chapel'],
  'val-di-funes':['Santa Maddalena village','Panoramaweg viewpoint','Church of Santa Maddalena'],
  'great-dolomites-road':['Selva di Val Gardena','Passo Gardena','Plan de Gralba','Passo Sella'],
  'alpe-di-siusi':['Compatsch','Panoramic meadow paths','Ritsch','Compatsch'],
  'seceda-ridgeline':['Seceda upper station','Ridgeline viewpoint','Pieralongia','Seceda upper station']
}
export const logistics = ['Guest Pass eligible','No route toll','Cable car access','Summer only'] as const
export const interchange:Record<string,string>={
  'tre-cime':'Take the Pusteria line from Fortezza to Dobbiaco / Toblach.',
  'lago-di-braies':'Take the Pusteria line from Fortezza to Villabassa / Niederdorf.',
  'val-di-funes':'Travel by regional train to Bressanone / Brixen station.',
  'great-dolomites-road':'Reach Val Gardena via bus 350, then change for the pass service.',
  'alpe-di-siusi':'Reach the bus interchange in Bolzano or Bressanone.',
  'seceda-ridgeline':'Travel to the Val Gardena bus interchange at Ponte Gardena / Waidbruck.'
}
export function matches(p:ScenicLocation, q:string, cat:string, difficulty:string, flags:string[]) {
  const tags = [!['tre-cime','lago-di-braies'].includes(p.id),p.id!=='tre-cime',!!p.cableCar,p.id==='tre-cime']
  return (cat==='all'||p.category===cat) && (!difficulty||p.difficulty===difficulty)
    && flags.every(x=>tags[logistics.findIndex(t=>t===x)])
    && `${p.nameEn} ${p.nameLocal} ${p.region} ${names[p.id]}`.toLocaleLowerCase().includes(q.trim().toLocaleLowerCase())
}
export const tiers = [
  {name:'Backpacker',range:'€35–55',food:14,lodging:27,transit:5},
  {name:'Budget Explorer',range:'€60–95',food:24,lodging:45,transit:8},
  {name:'Comfort Alpine',range:'€100–150',food:39,lodging:80,transit:10}
]
export function budget(days:ScenicLocation[], tier:number, pass:boolean, tolls:number) {
  const t=tiers[tier]
  return { Lodging:t.lodging*days.length, Food:t.food*days.length, 'Regional transit':pass?0:t.transit*days.length,
    'Cable cars':days.reduce((a,p)=>a+(p.id==='seceda-ridgeline'?49:p.id==='alpe-di-siusi'?30:0),0), Tolls:toCents(tolls)*days.length/100 }
}
export type Origin = {name:string; lat:number; lon:number; steps:string[]; toll:string}
export const origins:Origin[]=[
  {name:'Reutlingen',lat:48.492,lon:9.212,steps:['From Reutlingen Hbf, look for a connection via Stuttgart to Munich','Continue via Innsbruck and the Brenner Pass to South Tyrol'],toll:'If travelling via Austria and the Brenner Pass, check vignette requirements, the Brenner section toll and Italian A22 tolls.'},
  {name:'Venice Marco Polo (VCE)',lat:45.505,lon:12.351,steps:['Airport bus to Mestre','Train via Verona to Bolzano'],toll:'A4 / A22: distance-based motorway tolls.'},
  {name:'Munich Hbf',lat:48.14,lon:11.56,steps:['EuroCity via Innsbruck and Brenner','Change at Fortezza or Bressanone for regional services'],toll:'Check Austrian motorway vignette, separate Brenner section toll and Italian A22.'},
  {name:'Innsbruck Hbf',lat:47.263,lon:11.401,steps:['Train over the Brenner Pass','Change at Fortezza or Bressanone for regional services'],toll:'Brenner section toll and Italian A22; a vignette may apply on approach roads.'},
  {name:'Bolzano / Bozen',lat:46.498,lon:11.355,steps:['Start at Bolzano station','Use regional rail or a valley bus to the local interchange'],toll:'Local roads can avoid the A22; check the chosen approach.'},
  {name:'Milan Centrale',lat:45.486,lon:9.204,steps:['Train to Verona Porta Nuova','Northbound train to Bolzano'],toll:'A4 and A22: distance-based motorway tolls.'},
  {name:'Verona Airport (VRN)',lat:45.395,lon:10.889,steps:['Airport bus to Verona Porta Nuova','Northbound train to Bolzano'],toll:'A22: distance-based motorway tolls.'}
]
export function estimate(o:Origin, p:ScenicLocation) {
  const rad=Math.PI/180, [lat,lon]=p.coordinates
  const a=Math.sin((lat-o.lat)*rad/2)**2+Math.cos(o.lat*rad)*Math.cos(lat*rad)*Math.sin((lon-o.lon)*rad/2)**2
  const km=Math.round(6371*2*Math.asin(Math.sqrt(Math.min(1,a)))*1.45)
  return {km,minutes:Math.round(km/64*60),fuel:Math.round(km*0.065*1.85),carbon:Math.round(km*0.12)}
}
export const packing='Water, snacks, layers, waterproof jacket, offline trail map, charged phone and sturdy footwear.'
