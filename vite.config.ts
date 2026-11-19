import { defineConfig,loadEnv } from 'vite'
import {quoteHandler} from './server/routeCosts'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'
export default defineConfig(({mode})=>{
  const publicToken=loadEnv(mode,process.cwd(),'VITE_').VITE_MAPBOX_PUBLIC_TOKEN
  if(publicToken&&!publicToken.startsWith('pk.'))throw Error('Use only a public pk. token for VITE_MAPBOX_PUBLIC_TOKEN.')
  const handler=quoteHandler({...process.env,...loadEnv(mode,process.cwd(),'TOLLGURU_')})
  return {base:process.env.GITHUB_PAGES_BASE??'/',plugins:[react(),tailwind(),{name:'personal-driving-quotes',configureServer(server){
    server.middlewares.use('/api/driving-quote',handler)
  },configurePreviewServer(server){server.middlewares.use('/api/driving-quote',handler)}}]}
})
