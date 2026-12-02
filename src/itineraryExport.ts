import {names} from './atlas.ts'
import {parkingText,type Choices} from './dayPlan.ts'
import {accessSource} from './fieldGuide.ts'
import type {ScenicLocation} from './data/dolomitesData.ts'

export const accessNotice='Access information is an unverified, possibly seasonal planning estimate. Confirm current rules with the linked operator before travel.'
export function itineraryRows(days:ScenicLocation[],choices:Choices){
  return days.map((p,i)=>{
    const source=accessSource(p.id)
    return {Day:i+1,Route:names[p.id],Local:p.nameLocal,Km:p.distanceKm,'Gain (m)':p.elevationGainM,Duration:p.estimatedTime,Access:p.restrictions,'Access notice':accessNotice,'Access source':source.source,'Access source URL':source.url,Bus:p.busLine,Parking:parkingText(choices[p.id])}
  })
}
