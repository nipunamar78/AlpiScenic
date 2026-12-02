import test from 'node:test'
import assert from 'node:assert/strict'
import {capturePlan,cloudMetaKey,parseSnapshot,readCloudPlan,readMeta,restorePlan,validatePlanId,writeCloudPlan} from '../src/cloudStorage.ts'

class Storage {
  constructor(entries={}){this.data=new Map(Object.entries(entries));this.failKey=''}
  get length(){return this.data.size}
  key(i){return [...this.data.keys()][i]??null}
  getItem(key){return this.data.get(key)??null}
  setItem(key,value){if(key===this.failKey){this.failKey='';throw Error('quota')}this.data.set(key,String(value))}
  removeItem(key){this.data.delete(key)}
}
const sha='a'.repeat(40)
const data={
  'alpiscenic.days':'["tre-cime"]',
  'alpiscenic.parking.v1':'{"tre-cime":{"id":"auronzo","hours":null,"quote":5}}',
  'alpiscenic.field.date.tre-cime':'2026-07-12',
  'alpiscenic.field.tre-cime.2026-07-12':JSON.stringify({checked:{Access:true},reference:'Rifugio à',connection:'Bus 444'})
}
const snapshot={version:1,savedAt:'2026-07-01T10:00:00.000Z',data}

test('capture and restore preserves plan data and unrelated storage',()=>{
  const source=new Storage({...data,unrelated:'keep', 'alpiscenic.cloud.v1':'secret-ignored'})
  const captured=capturePlan(source)
  assert.deepEqual({...captured.data},data)
  const target=new Storage({'alpiscenic.days':'["lago-di-braies"]','alpiscenic.field.date.lago-di-braies':'2026-06-01',unrelated:'keep'})
  restorePlan(target,captured,{id:'my-trip',sha})
  assert.equal(target.getItem('alpiscenic.field.date.lago-di-braies'),null)
  assert.equal(target.getItem('alpiscenic.field.tre-cime.2026-07-12'),data['alpiscenic.field.tre-cime.2026-07-12'])
  assert.equal(target.getItem('unrelated'),'keep')
  assert.deepEqual(readMeta(target),{id:'my-trip',sha})
})

test('invalid plans and identifiers cannot be imported',()=>{
  for(const id of ['','../x','A trip','ab','x'.repeat(65)])assert.throws(()=>validatePlanId(id))
  assert.doesNotThrow(()=>validatePlanId('my-trip-2026'))
  for(const value of [
    {...snapshot,version:2},
    {...snapshot,data:{'unrelated':'anything'}},
    {...snapshot,data:{'alpiscenic.days':'["not-a-route"]'}},
    {...snapshot,data:{'alpiscenic.field.date.tre-cime':'2026-02-31'}},
    {...snapshot,data:{'alpiscenic.field.tre-cime.2026-07-12':'{"checked":{"Access":"yes"},"reference":"","connection":""}'}}
  ])assert.throws(()=>parseSnapshot(JSON.stringify(value)))
})

test('failed restore rolls back prior local data',()=>{
  const target=new Storage({'alpiscenic.days':'["lago-di-braies"]',unrelated:'keep'})
  target.failKey='alpiscenic.parking.v1'
  assert.throws(()=>restorePlan(target,snapshot,{id:'my-trip',sha}),/previous local data was recovered/)
  assert.equal(target.getItem('alpiscenic.days'),'["lago-di-braies"]')
  assert.equal(target.getItem('alpiscenic.parking.v1'),null)
  assert.equal(target.getItem('unrelated'),'keep')
})

test('GitHub API round-trips unicode and sends revision for conflict protection',async()=>{
  const original=globalThis.fetch
  const calls=[]
  try{
    globalThis.fetch=async(url,options)=>{
      calls.push({url,options})
      if(options.method==='PUT')return new Response(JSON.stringify({content:{sha}}),{status:200})
      return new Response(JSON.stringify({type:'file',encoding:'base64',sha,content:Buffer.from(JSON.stringify(snapshot),'utf8').toString('base64')}),{status:200})
    }
    const remote=await readCloudPlan('my-trip')
    assert.equal(remote.snapshot.data['alpiscenic.field.tre-cime.2026-07-12'],data['alpiscenic.field.tre-cime.2026-07-12'])
    assert.equal(await writeCloudPlan('my-trip','example-token',remote.snapshot,remote.sha),sha)
    const body=JSON.parse(calls[1].options.body)
    assert.equal(body.sha,sha)
    assert.equal(body.branch,'main')
    assert.deepEqual(JSON.parse(Buffer.from(body.content,'base64').toString('utf8')),snapshot)
    assert.equal(calls[1].options.headers.Authorization,'Bearer example-token')
    assert.match(calls[1].url,/^https:\/\/api\.github\.com\/repos\/nipunamar78\/AlpiScenic\/contents\/shared-plans\/my-trip\.json$/)
  }finally{globalThis.fetch=original}
})

test('GitHub missing plan, permission errors, and concurrent writes are explicit',async()=>{
  const original=globalThis.fetch
  try{
    globalThis.fetch=async()=>new Response('',{status:404})
    assert.equal(await readCloudPlan('my-trip'),null)
    globalThis.fetch=async()=>new Response('',{status:403})
    await assert.rejects(()=>readCloudPlan('my-trip'),/rejected/)
    globalThis.fetch=async()=>new Response('',{status:409})
    await assert.rejects(()=>writeCloudPlan('my-trip','example-token',snapshot,sha),/changed/)
  }finally{globalThis.fetch=original}
})
