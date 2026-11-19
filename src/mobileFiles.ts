import {Capacitor,registerPlugin} from '@capacitor/core'

const files=registerPlugin<{
  save(options:{name:string;mime:string;data:string}):Promise<{saved:boolean}>
  printGuide():Promise<void>
}>('GuideFiles')

export async function saveGuideFile(blob:Blob,name:string):Promise<boolean>{
  if(Capacitor.getPlatform()==='android'){
    const data=await new Promise<string>((resolve,reject)=>{
      const reader=new FileReader()
      reader.onload=()=>resolve(String(reader.result).split(',')[1])
      reader.onerror=()=>reject(reader.error)
      reader.readAsDataURL(blob)
    })
    return (await files.save({name,mime:blob.type.split(';')[0],data})).saved
  }
  const url=URL.createObjectURL(blob),a=document.createElement('a')
  a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove()
  setTimeout(()=>URL.revokeObjectURL(url),30000)
  return true
}
export async function printGuide(){
  if(Capacitor.getPlatform()==='android')await files.printGuide()
  else window.print()
}
