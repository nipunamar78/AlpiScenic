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
