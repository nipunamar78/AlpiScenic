import type {Choices,ParkingChoice} from './dayPlan.ts'

export type RemovedDay={id:string;index:number;parking:ParkingChoice|undefined}

export function captureRemoval(previous:string[],next:string[],choices:Choices):RemovedDay|null{
  const removed=previous.filter(id=>!next.includes(id))
  if(removed.length!==1||next.some(id=>!previous.includes(id)))return null
  const id=removed[0]
  return {id,index:previous.indexOf(id),parking:choices[id]}
}

export function restoreRemoval(saved:string[],choices:Choices,removed:RemovedDay){
  if(saved.includes(removed.id))return {ids:saved,choices}
  const ids=[...saved]
  ids.splice(Math.min(removed.index,ids.length),0,removed.id)
  return {ids,choices:removed.parking?{...choices,[removed.id]:removed.parking}:choices}
}
