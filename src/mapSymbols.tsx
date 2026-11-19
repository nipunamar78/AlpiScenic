
// Use the same vector paths for the interactive pins and their legend.
export const symbols={
  Parking:{label:'Parking',color:'#254f83',path:'M6 3h12q3 0 3 3v12q0 3-3 3H6q-3 0-3-3V6q0-3 3-3z M9 17V7h4a3 3 0 0 1 0 6H9'},
  peak:{label:'Mountain peak',color:'#775442',path:'M2 20 9 7l3 5 3-9 7 17z M12 12l3 1 2-3'},
  train:{label:'Train station',color:'#633e88',path:'M7 3h10q2 0 2 2v10q0 2-2 2H7q-2 0-2-2V5q0-2 2-2z M5 10h14m-7-7v7m-4 4h1m6 0h1m-7 3-4 5m10-5 4 5m-12-2h10'},
  bus:{label:'Bus stop',color:'#985416',path:'M6 3h12q2 0 2 2v13H4V5q0-2 2-2z M4 11h16M8 6h8m-9 9h1m8 0h1M6 18v3m12-3v3'},
  Lifts:{label:'Cable car',color:'#77599f',path:'M2 7 22 2m-9 3v5m-6 0h10l3 5v5H4v-5z M5 16h14m-9-6v6m4-6v6'},
  Stays:{label:'Accommodation',color:'#24668a',path:'M3 5v15m18-6v6M3 16h18v-4q0-2-2-2h-7v6 M6 9h3v3H6z'},
  hike:{label:'Day hike',color:'#295942',path:'M14 4a1.5 1.5 0 1 0 3 0 1.5 1.5 0 0 0-3 0z M12 8l-3 6 4 3 1 5m-5-8-4 7m7-13 3 4 4 1m0-3-2 12M9 8 7 7l-2 5'},
  drive:{label:'Scenic drive',color:'#405875',path:'M3 12l3-6h12l3 6v6H3z M3 12h18m-14 3h1m8 0h1M5 18v2m14-2v2'},
  combo:{label:'Hike & drive',color:'#396b52',path:'M5 16a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z M19 3a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z M8 18h8a3 3 0 0 0 0-6H8a3 3 0 0 1 0-6h8'},
  airport:{label:'Airport',color:'#476777',path:'m2 13 8 1 8-9q2-2 3-1t-1 4l-6 6 3 7-2 1-5-6-4 3-3-1 3-4z'},
  origin:{label:'Journey origin',color:'#855618',path:'M5 21V3m0 1q4-3 8 0t7 0v9q-3 3-7 0t-8 0'}
} as const
export type SymbolKind=keyof typeof symbols
export function SymbolLegend(){
  return <ul className="symbol-legend" aria-label="Map symbols">{Object.entries(symbols).map(([k,s])=><li key={k}><span style={{background:s.color}}><svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true"><path d={s.path}/></svg></span>{s.label}</li>)}</ul>
}
export function MapPinButton({kind,name,badge,onClick}:{kind:SymbolKind;name:string;badge?:string;onClick:()=>void}){
  const s=symbols[kind]
  return <button type="button" className={`atlas-pin pin-${kind}`} style={{backgroundColor:s.color,position:'relative',padding:0}} title={name} aria-label={`${s.label}: ${name}${badge?`, ${badge}`:''}`} onClick={onClick}><svg aria-hidden="true" viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={s.path}/></svg>{badge&&<b className="pin-badge">{badge}</b>}</button>
}
