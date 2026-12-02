import test from 'node:test'
import assert from 'node:assert/strict'
import { places, matches, budget, origins, estimate } from '../src/atlas.ts'
test('local names, categories and access flags intersect',()=>{
  assert.deepEqual(places.filter(p=>matches(p,'fermeda','hike','Moderate',['Cable car access'])).map(p=>p.id),['seceda-ridgeline'])
  assert.equal(places.filter(p=>matches(p,'','drive','Easy',[])).length,0)
})
test('budget reflects itinerary length, lift visits, tier, pass and tolls',()=>{
  const days=places.filter(p=>p.cableCar)
  assert.deepEqual(budget(days,1,true,7),{Lodging:90,Food:48,'Regional transit':0,'Cable cars':79,Tolls:14})
  assert.equal(budget(days,0,false,0)['Regional transit'],10)
  assert.ok(Object.values(budget([],2,false,12)).every(v=>v===0))
  assert.equal(budget(places.slice(0,3),1,false,0.1).Tolls,0.3)
  assert.equal(budget(places.slice(0,3),1,false,1.01).Tolls,3.03)
})
test('all offline origins produce destination-specific approach estimates',()=>{
  assert.equal(origins.length,7)
  assert.equal(origins[0].name,'Reutlingen')
  for(const origin of origins){
    const estimates=places.map(p=>estimate(origin,p))
    assert.ok(new Set(estimates.map(e=>e.km)).size>1)
    assert.ok(estimates.every(e=>e.minutes>0 && e.fuel>=0 && e.carbon>=0))
  }
  const [lat,lon]=places[0].coordinates
  assert.equal(estimate({...origins[0],lat,lon},places[0]).km,0)
})
