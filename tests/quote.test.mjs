import test from 'node:test'
import assert from 'node:assert/strict'
import {parseQuote} from '../server/routeCosts.ts'

const response=(more={})=>({summary:{currency:'EUR',countries:['AUT','ITA']},routes:[{costs:{cash:27,fuel:15},...more}]})
test('EUR quote preserves one route toll total and never adds its itemized vignette twice',()=>{
  const q=parseQuote(response({tolls:[{type:'vignette',currency:'EUR',cashCost:10}]}))
  assert.deepEqual([q.fuel,q.toll,q.vignette],[15,27,10])
  assert.equal(parseQuote(response()).vignette,null)
})
test('incomplete and foreign currency costs are not silently free or relabelled',()=>{
  assert.equal(parseQuote(response({costs:{fuel:15}})).toll,null)
  assert.throws(()=>parseQuote({...response(),summary:{currency:'USD'}}))
  assert.throws(()=>parseQuote(response({costs:{fuel:null}})))
})
test('an unpriced vignette stays unknown even for an Italy-only route',()=>{
  const italy={...response(),summary:{currency:'EUR',countries:['ITA']}}
  assert.equal(parseQuote(italy).vignette,0)
  assert.equal(parseQuote({...italy,routes:[{costs:{cash:27,fuel:15},tolls:[{type:'vignette',currency:'EUR'}]}]}).vignette,null)
  assert.equal(parseQuote({...italy,routes:[{costs:{cash:27,fuel:15},tolls:[{type:'vignette',currency:'USD',cashCost:10}]}]}).vignette,null)
  assert.equal(parseQuote({...italy,routes:[{costs:{fuel:15,minimumTollCost:27},tolls:[{type:'vignette',currency:'EUR',cashCost:10}]}]}).vignette,null)
  assert.equal(parseQuote({...italy,routes:[{costs:{cash:27,fuel:15},tolls:[{type:'vignette',currency:'EUR',cashCost:0}]}]}).vignette,0)
  assert.equal(parseQuote({...italy,routes:[{costs:{cash:27,fuel:15},tolls:[{type:'vignette',currency:'EUR',cashCost:10}]}]}).vignette,10)
})
