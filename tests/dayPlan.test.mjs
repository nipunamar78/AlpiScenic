import test from 'node:test'
import assert from 'node:assert/strict'
import {parkingCost,parkingText,parseChoices,returnCheck} from '../src/dayPlan.ts'
import {routeCard,newNote} from '../src/fieldGuide.ts'
import {places} from '../src/atlas.ts'
test('four hours at Gardena travels with the day as one vehicle charge',()=>{
  const c={id:'gardena',hours:4,quote:null},route='great-dolomites-road'
  const saved=parseChoices(JSON.stringify({[route]:c}))[route]
  assert.equal(parkingCost(saved),10)
  const text=routeCard(places.find(p=>p.id===route),'2027-07-14',newNote(),'now',saved)
  assert.equal(text.match(/€10 per vehicle/g).length,1)
  assert.ok(text.includes(parkingText(saved)))
  assert.equal(parkingCost({...c,quote:0}),0)
  assert.equal(parkingCost({id:'auronzo',hours:null,quote:null}),null)
  assert.throws(()=>parseChoices(JSON.stringify({'tre-cime':c})))
})
test('same-day return needs confirmation and includes route and transfer buffer',()=>{
  const r={start:'11:00',minutes:'240',buffer:'30',last:'16:00',confirmed:false}
  assert.match(returnCheck(r),/15:30.*not confirmed/)
  assert.match(returnCheck({...r,confirmed:true}),/30 min before/)
  assert.match(returnCheck({...r,last:'15:10',confirmed:true}),/Misses.*20 min/)
  assert.match(returnCheck({...r,start:'23:00',confirmed:true}),/next day.*Misses/)
  assert.match(returnCheck({...r,start:'23:00',minutes:'1440',buffer:'1440',confirmed:true}),/23:00 \(2 days later\).*Misses/)
  assert.match(returnCheck({...r,start:'00:00',minutes:'1440',buffer:'0'}),/00:00 \(next day\)/)
})
