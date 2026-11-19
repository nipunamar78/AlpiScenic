import {createServer} from 'node:http'
import {quoteHandler} from './routeCosts.ts'
const handler=quoteHandler(process.env)
const port=Number(process.env.PORT??5190)
createServer((req,res)=>{
  if(req.url==='/api/driving-quote')void handler(req,res)
  else{res.writeHead(404);res.end()}
}).listen(port,'127.0.0.1',()=>console.log(`Quote service listening on 127.0.0.1:${port}`))
