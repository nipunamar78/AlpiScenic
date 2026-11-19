import test from 'node:test'
import assert from 'node:assert/strict'
import {mapRoutes,amenities} from '../src/mapPlaces.ts'
import {places} from '../src/atlas.ts'
import {parkingAreas,parkingFor} from '../src/data/parking.ts'
import {routeCard,newNote} from '../src/fieldGuide.ts'

test('saved days keep itinerary order, remain independent of search and do not duplicate routes',()=>{
  const [a,b]=places
  const saved=[b.id,a.id]
  assert.deepEqual(mapRoutes([a],saved,true,true).map(x=>[x.p.id,x.day]),[[a.id,2],[b.id,1]])
  assert.deepEqual(mapRoutes([],saved,false,false),[])
  assert.deepEqual(mapRoutes([a],saved,true,false),[{p:a,day:0}])
})
test('parking layer and offline cards cover every route without converting road tolls into parking fees',()=>{
  assert.equal(amenities.filter(a=>a.layer==='Parking').length,8)
  assert.equal(new Set(parkingAreas.map(a=>a.id)).size,8)
  for(const p of places){
    const lots=parkingFor(p.id),card=routeCard(p,'2027-07-14',newNote(),'now')
    assert.ok(lots.length)
    for(const a of lots){assert.ok(card.includes(`${a.name} — ${a.price}`));assert.ok(a.point.every(Number.isFinite))}
  }
  assert.match(parkingFor('tre-cime')[0].price,/not verified/)
  assert.ok(parkingFor('great-dolomites-road').every(a=>a.price==='€2.50/hour'))
  assert.match(parkingFor('seceda-ridgeline')[0].price,/day/)
})
test('all directory entries represented, region-wide listings intentionally unpinned',()=>{
  assert.equal(amenities.filter(a=>a.layer==='Lifts'&&a.point).length,3)
  assert.equal(amenities.filter(a=>a.layer==='Stays'&&a.point).length,4)
  assert.deepEqual(amenities.filter(a=>!a.point).map(a=>a.id),['farm-roter-hahn'])
})
