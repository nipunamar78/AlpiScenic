import { defineConfig,loadEnv } from 'vite'
import {quoteHandler} from './server/routeCosts'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'
import {VitePWA} from 'vite-plugin-pwa'
export default defineConfig(({mode})=>{
  const publicToken=loadEnv(mode,process.cwd(),'VITE_').VITE_MAPBOX_PUBLIC_TOKEN
  if(publicToken&&!publicToken.startsWith('pk.'))throw Error('Use only a public pk. token for VITE_MAPBOX_PUBLIC_TOKEN.')
  const handler=quoteHandler({...process.env,...loadEnv(mode,process.cwd(),'TOLLGURU_')})
  return {base:process.env.GITHUB_PAGES_BASE??'/',plugins:[react(),tailwind(),VitePWA({
    injectRegister:null,
    includeAssets:['icons/apple-touch-icon.png'],
    manifest:{
      id:'./',
      name:'AlpiScenic',
      short_name:'AlpiScenic',
      description:'Discover scenic routes and plan your alpine itinerary.',
      lang:'en',
      start_url:'./',
      display:'standalone',
      theme_color:'#183c31',
      background_color:'#183c31',
      icons:[
        {src:'icons/icon-192.png',sizes:'192x192',type:'image/png',purpose:'any'},
        {src:'icons/icon-512.png',sizes:'512x512',type:'image/png',purpose:'any'},
        {src:'icons/icon-maskable-512.png',sizes:'512x512',type:'image/png',purpose:'maskable'},
      ],
    },
    workbox:{
      clientsClaim:true,
      navigateFallbackDenylist:[/\/api(?:\/|$)/],
    },
  }),{name:'personal-driving-quotes',configureServer(server){
    server.middlewares.use('/api/driving-quote',handler)
  },configurePreviewServer(server){server.middlewares.use('/api/driving-quote',handler)}}]}
})
