import test from 'node:test'
import assert from 'node:assert/strict'
import {captureRemoval,restoreRemoval} from '../src/itineraryUndo.ts'

test('undo restores the removed route at its original position with parking',()=>{
  const saved=['tre-cime','great-dolomites-road','lago-di-braies']
  const parking={id:'gardena',hours:4,quote:12,operatorCheckedOn:'2026-07-01'}
  const removed=captureRemoval(saved,['tre-cime','lago-di-braies'],{'great-dolomites-road':parking})
  assert.deepEqual(removed,{id:'great-dolomites-road',index:1,parking})
  const restored=restoreRemoval(['tre-cime','lago-di-braies'],{'tre-cime':{id:'auronzo',hours:null,quote:5}},removed)
  assert.deepEqual(restored.ids,saved)
  assert.deepEqual(restored.choices['great-dolomites-road'],parking)
  assert.equal(restored.choices['tre-cime'].quote,5)
})

test('capture ignores additions, reorders and multi-route changes',()=>{
  assert.equal(captureRemoval(['a'],['a','b'],{}),null)
  assert.equal(captureRemoval(['a','b'],['b','a'],{}),null)
  assert.equal(captureRemoval(['a','b'],[],{}),null)
  assert.equal(captureRemoval(['a','b'],['b','c'],{}),null)
})

test('undo without parking leaves other parking untouched',()=>{
  const choices={b:{id:'braies',hours:null,quote:7}}
  const removed=captureRemoval(['a','b'],['b'],choices)
  assert.deepEqual(restoreRemoval(['b'],choices,removed),{ids:['a','b'],choices})
  assert.deepEqual(restoreRemoval(['a','b'],choices,removed),{ids:['a','b'],choices})
})
