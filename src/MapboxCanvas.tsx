import {useEffect,useRef,useState,type ReactNode} from 'react'
import Map,{Layer,Marker,NavigationControl,Popup,Source,type MapRef} from 'react-map-gl/mapbox'
import 'mapbox-gl/dist/mapbox-gl.css'
import type {Point} from './mapPlaces'
import {MapPinButton,type SymbolKind} from './mapSymbols'

export type AtlasPin={id:string;point:Point;name:string;kind:SymbolKind;badge?:string;content?:ReactNode;routeId?:string}
type Props={pins:AtlasPin[];active?:AtlasPin;select:(p:AtlasPin)=>void;close:()=>void;line?:[Point,Point];token:string;onError:()=>void}
export const lngLat=([lat,lng]:Point):[number,number]=>[lng,lat]
export default function MapboxCanvas({pins,active,select,close,line,token,onError}:Props){
  const map=useRef<MapRef>(null),[loaded,ready]=useState(false)
  const coordinates=JSON.stringify(pins.map(p=>lngLat(p.point)))
  useEffect(()=>{
    if(!map.current||!loaded)return
    const pairs:[number,number][]=JSON.parse(coordinates)
    if(!pairs.length)return
    const xs=pairs.map(p=>p[0]),ys=pairs.map(p=>p[1])
    map.current.fitBounds([[Math.min(...xs),Math.min(...ys)],[Math.max(...xs),Math.max(...ys)]],{padding:42,maxZoom:12,duration:0})
  },[coordinates,loaded])
  useEffect(()=>{
    if(!loaded||!map.current)return
    const el=map.current.getContainer(),observer=new ResizeObserver(()=>{if(el.offsetWidth)map.current?.resize()})
    observer.observe(el);return ()=>observer.disconnect()
  },[loaded])
  return <Map ref={map} mapboxAccessToken={token} mapStyle="mapbox://styles/mapbox/outdoors-v12" initialViewState={{latitude:46.62,longitude:11.95,zoom:8}} onLoad={()=>ready(true)} onError={onError} scrollZoom={false} minZoom={3} maxZoom={18}>
    <NavigationControl position="bottom-right" showCompass={false}/>
    {line&&<Source id="approach" type="geojson" data={{type:'Feature',properties:{},geometry:{type:'LineString',coordinates:line.map(lngLat)}}}><Layer id="approach-line" type="line" paint={{'line-color':'#9b572f','line-width':3,'line-dasharray':[2,2]}}/></Source>}
    {pins.map(p=><Marker key={p.id} latitude={p.point[0]} longitude={p.point[1]}><MapPinButton {...p} onClick={()=>select(p)}/></Marker>)}
    {active&&<Popup key={active.id} latitude={active.point[0]} longitude={active.point[1]} closeOnClick={false} onClose={close} offset={18}><div className="atlas-popup">{active.content}</div></Popup>}
  </Map>
}
