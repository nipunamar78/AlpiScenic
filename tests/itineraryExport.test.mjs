import test from 'node:test'
import assert from 'node:assert/strict'
import {places} from '../src/atlas.ts'
import {accessNotice,itineraryRows} from '../src/itineraryExport.ts'
import {toCents,formatEuro} from '../src/money.ts'

test('each exported route carries its own access warning and source',()=>{
  const rows=itineraryRows(places,{})
  assert.equal(rows.length,places.length)
  for(const row of rows){
    assert.equal(row['Access notice'],accessNotice)
    assert.match(row['Access notice'],/unverified.*Confirm current rules/)
    assert.ok(row['Access source'])
    assert.equal(new URL(row['Access source URL']).protocol,'https:')
  }
})
test('money amounts round to cents and render consistently',()=>{
  assert.equal(toCents(0.1)*3/100,0.3)
  assert.equal(toCents(1.005),101)
  assert.equal(toCents(10.075),1008)
  assert.equal(toCents(999.995),100000)
  assert.equal((toCents(0.1)+toCents(0.2))/100,0.3)
  assert.equal(formatEuro(0.3),'€0.30')
})
