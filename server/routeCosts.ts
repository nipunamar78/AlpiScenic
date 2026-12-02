import type {IncomingMessage,ServerResponse} from 'node:http'

type Point={lat:number;lng:number}
type JsonRecord=Record<string,unknown>
const obj=(v:unknown):JsonRecord=>typeof v==='object'&&v!==null&&!Array.isArray(v)?v as JsonRecord:{}
const price=(v:unknown)=>typeof v==='number'&&Number.isFinite(v)&&v>=0?v:null
const point=(p:Point)=>p&&Number.isFinite(p.lat)&&Math.abs(p.lat)<=90&&Number.isFinite(p.lng)&&Math.abs(p.lng)<=180
export function parseQuote(raw:unknown){
  const data=obj(raw),summary=obj(data.summary)
  if(summary.currency!=='EUR')throw Error('Provider did not return a EUR quote.')
  const route=Array.isArray(data.routes)?obj(data.routes[0]):{},s=obj(route.summary),cost=obj(route.costs)
  const fuel=price(cost.fuel)
  if(fuel===null)throw Error('Provider did not return a usable fuel estimate.')
  const cash=price(cost.cash),minimum=price(cost.minimumTollCost)
  const toll=cash??minimum??(s.hasTolls===false?0:null)
  const items=Array.isArray(route.tolls)?route.tolls.map(obj):[]
  const vignetteItems=items.filter(t=>/\bvignett[ae]\b/i.test(`${t.type} ${t.name}`))
  const priced=vignetteItems.map(t=>t.currency==='EUR'?(cash!==null?price(t.cashCost):null):null)
  const vignette=priced.length&&priced.every((n):n is number=>n!==null)?priced.reduce((a,b)=>a+b,0):null
  const italyOnly=Array.isArray(summary.countries)&&summary.countries.length===1&&['ITA','IT','Italy'].includes(String(summary.countries[0]))
  return {fuel,toll,vignette:vignette??(italyOnly&&vignetteItems.length===0?0:null),basis:cash!==null?'cash':minimum!==null?'minimum available rate':'provider route',
    route:typeof s.name==='string'?s.name:'First returned route',quotedAt:new Date().toISOString(),source:'TollGuru'}
}
export type DrivingQuote=ReturnType<typeof parseQuote>
export function quoteHandler(env:Record<string,string|undefined>){
  let windowStart=0,requests=0
  return async(req:IncomingMessage,res:ServerResponse)=>{
    const send=(code:number,data:unknown)=>{res.writeHead(code,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(data))}
    const origin=req.headers.origin
    const local=origin===`http://${req.headers.host}`||origin===`https://${req.headers.host}`
    if(origin&&!local&&origin!==env.QUOTE_ALLOWED_ORIGIN)return send(403,{error:'Origin not allowed.'})
    if(origin){res.setHeader('Access-Control-Allow-Origin',origin);res.setHeader('Vary','Origin')}
    if(req.method==='OPTIONS'){res.setHeader('Access-Control-Allow-Methods','POST');res.setHeader('Access-Control-Allow-Headers','Content-Type');res.writeHead(204);res.end();return}
    if(req.method!=='POST'||!req.headers['content-type']?.startsWith('application/json'))return send(400,{error:'Expected a JSON quote request.'})
    if(!env.TOLLGURU_API_KEY||!env.TOLLGURU_BASE_URL)return send(503,{error:'Online quotes are not activated. Configure the trial key and API base URL on the server.'})
    try{
      let body=''
      for await(const part of req){body+=part;if(body.length>2048)return send(413,{error:'Request too large.'})}
      let input
      try{input=JSON.parse(body)}catch{return send(400,{error:'Invalid JSON.'})}
      if(!input||!point(input.from)||!point(input.to))return send(400,{error:'Invalid route coordinates.'})
      const base=new URL(env.TOLLGURU_BASE_URL)
      if(base.protocol!=='https:'||!/(^|\.)(tollguru\.com|mapup\.ai)$/.test(base.hostname))return send(503,{error:'Set the HTTPS API base URL supplied by TollGuru.'})
      if(Date.now()-windowStart>60_000){windowStart=Date.now();requests=0}
      if(++requests>10)return send(429,{error:'Trial request limit reached. Try again in a minute.'})
      const response=await fetch(`${base.origin}${base.pathname.replace(/\/$/,'')}/origin-destination-waypoints`,{
        method:'POST',redirect:'error',signal:AbortSignal.timeout(15000),headers:{'Content-Type':'application/json','x-api-key':env.TOLLGURU_API_KEY},
        body:JSON.stringify({from:{lat:input.from.lat,lng:input.from.lng},to:{lat:input.to.lat,lng:input.to.lng},units:{currency:'EUR'},vehicle:{type:'2AxlesAuto'}})
      })
      if(!response.ok)return send(502,{error:`TollGuru rejected the request (HTTP ${response.status}). Check the trial key, coverage and quota.`})
      const raw=await response.json()
      try{return send(200,parseQuote(raw))}catch(e){return send(502,{error:e instanceof Error?e.message:'Unusable route quote.'})}
    }catch{return send(502,{error:'Cannot reach the routing service or read its response. No online prices applied.'})}
  }
}
