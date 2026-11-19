import {Capacitor,registerPlugin} from '@capacitor/core'
import {useState} from 'react'
const drive=registerPlugin<{preview:(p:{lat:number;lng:number})=>Promise<void>}>('MapboxDrive')
export default function DriveButton({point}:{point:[number,number]}){
  const [message,setMessage]=useState('')
  if(Capacitor.getPlatform()!=='android')return null
  return <div><small>Approximate parking area. Confirm the drivable entrance in the preview before starting.</small>
    <button onClick={async()=>{try{setMessage('');await drive.preview({lat:point[0],lng:point[1]})}catch(e){setMessage(e instanceof Error?e.message:'Could not start navigation.')}}}>Preview drive with Mapbox</button><span role="status">{message}</span></div>
}
