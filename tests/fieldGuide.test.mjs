import test from 'node:test'
import assert from 'node:assert/strict'
import {places,landmarks} from '../src/atlas.ts'
import {advice,checks,compareCosts,newNote,routeCard} from '../src/fieldGuide.ts'

test('every route supplies seasonal advice, an official link, and independent unverified checks',()=>{
  for(const p of places){
    const summer=advice(p.id,'2027-07-14'),winter=advice(p.id,'2027-01-14')
    assert.notEqual(summer.items.Access,winter.items.Access)
    assert.ok(new URL(summer.url).protocol==='https:')
    assert.deepEqual(Object.keys(summer.items),checks)
    assert.equal(routeCard(p,'2027-01-14',newNote(),'2027-01-13T21:00:00Z').match(/not yet verified/g).length,3)
  }
})
test('offline card includes personal logistics, timestamp, emergency number and explicit provenance',()=>{
  const p=places[0], note={checked:{Access:true},connection:'16:30 from Auronzo',reference:'ABC-123'}
  const text=routeCard(p,'2027-07-14',note,'2027-07-13T21:00:00Z')
  for(const required of [landmarks[p.id][0],p.busLine,note.reference,note.connection,'Emergency / mountain rescue in Italy: 112','2027-07-13T21:00:00Z','Access — checked by you for 2027-07-14','Reservations — not yet verified'])assert.ok(text.includes(required))
  assert.ok(routeCard(p,'2027-07-15',newNote(),'now').includes('Return connection: Not entered'))
})
test('shared charges count once and each traveller needs their own fare and lift ticket',()=>{
  const fees={parking:8,tolls:4,fare:15,extras:2,lift:30}
  const r=compareCosts(2,20,fees)
  assert.deepEqual(r.car,{subtotal:92,perPerson:46,complete:true})
  assert.deepEqual(r.transit,{subtotal:94,perPerson:47,complete:true})
})
test('missing fees are not free; unknown mode inputs do not invalidate the other mode',()=>{
  const fees={parking:null,tolls:0,fare:0,extras:0,lift:0}
  const r=compareCosts(4,16,fees)
  assert.deepEqual(r.car,{subtotal:16,perPerson:4,complete:false})
  assert.deepEqual(r.transit,{subtotal:0,perPerson:0,complete:true})
  assert.throws(()=>compareCosts(0,16,fees),RangeError)
})
