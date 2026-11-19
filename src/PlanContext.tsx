import {createContext,useContext,useState} from 'react'
import {hourlyRate,parkingCost,parkingText,type Choices,type ParkingChoice} from './dayPlan'
import {parkingAreas} from './data/parking'
import DriveButton from './DriveButton'

export const PlanContext=createContext<{choices:Choices;saved:string[];assign:(route:string,c:ParkingChoice)=>void;clear:(route:string)=>void}|null>(null)
export function usePlan(){const ctx=useContext(PlanContext);if(!ctx)throw Error('Missing itinerary provider');return ctx}
export function ParkingPicker({id}:{id:string}){
  const {choices,saved,assign}=usePlan()
  const lot=parkingAreas.find(a=>a.id===id)!
  const current=choices[lot.route],chosen=current?.id===id?current:undefined
  const [hours,setHours]=useState(chosen?.hours?.toString()??''),[quote,setQuote]=useState(chosen?.quote?.toString()??'')
  const [checkedOn,setCheckedOn]=useState(chosen?.operatorCheckedOn??'')
  const hourly=hourlyRate(id)!==null,day=saved.indexOf(lot.route)+1
  const draft:ParkingChoice={id,hours:hourly&&hours!==''?Number(hours):null,quote:quote!==''?Number(quote):null,operatorCheckedOn:quote!==''&&checkedOn?checkedOn:undefined}
  const cost=parkingCost(draft)
  return <><DriveButton point={lot.point}/><form className="parking-picker" onSubmit={e=>{e.preventDefault();assign(lot.route,draft)}}>
    {hourly&&<label className="field-label">Parking hours<input type="number" step=".25" min=".25" max="24" required value={hours} onChange={e=>setHours(e.target.value)}/></label>}
    <label className="field-label">Your quoted vehicle total (€), optional<input type="number" min="0" step=".01" value={quote} onChange={e=>{setQuote(e.target.value);setCheckedOn('')}}/></label>
    {quote!==''&&<label className="field-label">Date you checked this operator-published rate (optional)<input type="date" max={new Date().toLocaleDateString('sv-SE')} value={checkedOn} onChange={e=>setCheckedOn(e.target.value)}/></label>}
    <p>{cost===null?'Total unknown until a usable rate is entered.':`€${cost} for one vehicle`}</p>
    <button>{day?`Use for Day ${day}`:`Add route & use for Day ${saved.length+1}`}</button>
    {chosen&&<small role="status">Saved: {parkingText(chosen)}</small>}</form></>
}
