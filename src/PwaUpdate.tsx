import {useEffect,useRef,useState} from 'react'
import {Capacitor} from '@capacitor/core'

export default function PwaUpdate(){
  const [ready,setReady]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState('')
  const update=useRef<null|((reloadPage?:boolean)=>Promise<void>)>(null)
  const timer=useRef<ReturnType<typeof setTimeout>|null>(null)
  useEffect(()=>{
    let active=true
    let removeControllerListener=()=>{}
    if(import.meta.env.PROD&&!Capacitor.isNativePlatform()&&'serviceWorker' in navigator){
      let controller=navigator.serviceWorker.controller
      const onControllerChange=()=>{
        const previous=controller
        controller=navigator.serviceWorker.controller
        if(previous&&controller!==previous)window.location.reload()
      }
      navigator.serviceWorker.addEventListener('controllerchange',onControllerChange)
      removeControllerListener=()=>navigator.serviceWorker.removeEventListener('controllerchange',onControllerChange)
      const failed=(reason:unknown)=>{
        console.error('Could not enable AlpiScenic offline support.',reason)
        if(active)setError('Offline support could not be enabled. Reload when you have a connection to try again.')
      }
      void import('virtual:pwa-register').then(({registerSW})=>{
        if(active)update.current=registerSW({onNeedRefresh:()=>{if(active)setReady(true)},onRegisterError:failed})
      }).catch(failed)
    }
    return ()=>{active=false;removeControllerListener();if(timer.current)clearTimeout(timer.current)}
  },[])
  async function applyUpdate(){
    if(!update.current)return
    setBusy(true);setError('')
    try{
      await update.current(true)
      timer.current=setTimeout(()=>{setBusy(false);setError('The update has not activated. Close other AlpiScenic tabs and try again.')},10000)
    }catch(reason){
      console.error('Could not update AlpiScenic.',reason)
      setBusy(false);setError('Could not apply the update. Check your connection and try again.')
    }
  }
  if(!ready&&!error)return null
  return <aside className="pwa-update" aria-label="App update">
    {ready&&<><p role="status">An AlpiScenic update is ready. Updating reloads this app and may reload other open tabs; export or finish unsaved comparison inputs first.</p><button className="primary" disabled={busy} onClick={applyUpdate}>{busy?'Updating…':'Update and reload'}</button></>}
    {error&&<p role="alert">{error}</p>}
  </aside>
}
