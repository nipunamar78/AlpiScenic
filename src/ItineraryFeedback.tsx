import {useRef} from 'react'

export default function ItineraryFeedback({message,undoName,onUndo}:{message:string;undoName?:string;onUndo:()=>void}){
  const container=useRef<HTMLDivElement>(null)
  return <div ref={container} className="itinerary-feedback" data-visible={!!message} tabIndex={-1}>
    <p role="status" aria-live="polite" aria-atomic="true">{message}</p>
    {undoName&&<button data-itinerary-undo aria-label={`Undo removal of ${undoName}`} onClick={()=>{container.current?.focus();onUndo()}}>Undo</button>}
  </div>
}
