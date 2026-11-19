import { useId } from 'react'

const palettes=[
  ['#c5d5d5','#f8dfbf','#9e9d8b','#575f5b','#404c47','#c3ac86','#688575','#304f45'],
  ['#b2d8d6','#f3e7c7','#a1b3ac','#697c72','#4d6058','#b9b8a0','#60a6a1','#254f46'],
  ['#bad6db','#f2dabe','#acaaa0','#6e7774','#45585b','#c4b397','#8aab79','#365b45'],
  ['#d3d9d2','#ffddb5','#b4a694','#83796b','#514f49','#d3c4a4','#989976','#435a4e']
]
export default function Artwork({variant=0,hero=false}:{variant?:number;hero?:boolean}) {
  const id=useId().replace(/:/g,''), c=palettes[variant%4]
  const tops=variant%3===0?[[83,119,106],[135,97,125],[212,70,153],[279,43,134],[338,64,134],[434,103,116],[525,91,146]]:[[70,103,122],[150,70,155],[226,99,125],[310,51,175],[397,84,124],[479,111,118],[548,76,129]]
  return <svg className={hero?'hero-art':'card-art'} viewBox="0 0 600 245" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs><linearGradient id={id+'sky'} x2=".28" y2="1"><stop stopColor={c[0]}/><stop offset="1" stopColor={c[1]}/></linearGradient>
    <pattern id={id+'grain'} width="5" height="6" patternUnits="userSpaceOnUse"><path d="M1 1h1m1 3h.7" stroke="#fff" opacity=".19" strokeWidth=".8"/></pattern></defs>
    <rect width="600" height="245" fill={`url(#${id}sky)`}/><circle cx={hero?458:476} cy="48" r="22" fill="#fff1ca" opacity=".83"/>
    <path d="M0 148 45 97 64 109 98 77 156 135 191 96 217 118 270 78 332 127 395 85 439 118 475 80 494 90 526 57 554 86 578 77 600 95V245H0" fill={c[2]} opacity=".72"/>
    {tops.map(([x,y,w],i)=><g key={x}>
      <path d={`M${x-w} 208l${w*.54} -49 ${w*.22} -32 8 -4 5 -19 L${x-4} ${y+3}l8 -3 4 9 5 -4 9 31 8 -7 10 29 15 13 14 29 ${w*.55} 72Z`} fill={c[5]}/>
      <path d={`M${x+4} ${y}l4 9 5 -4 9 31 8 -7 10 29 15 13 14 29 ${w*.55} 72 -137 19 30 -39 -16 -12 7 -22 -12 -15 4 -14 -7 -12 4 -15Z`} fill={c[3]}/>
      {Array.from({length:8},(_,j)=><path key={j} d={`M${x-6-j*2} ${y+12+j*4}l${-7-j} ${22+j*2} -10 8 -6 15m${32+j+i} -23 5 17 10 10`} stroke={c[4]} opacity=".4" strokeWidth={j%3===0?1.8:.8} fill="none"/>)}
    </g>)}
    <path d="M0 140Q90 148 147 181T300 169Q400 148 478 169T600 158V245H0" fill={c[6]}/>
    {variant%4===1?<><path d="M45 197 Q205 177 311 182 T600 187 V245 H0Z" fill="#71aaa8"/>{[195,201,213,225].map((y,i)=><path key={y} d={`M${60+i*49} ${y}q65 -3 148 0m35 0h66`} stroke="#d0ded1" strokeWidth="2" fill="none"/>)}</>:<path d="M160 246Q182 210 272 202T367 185Q375 181 327 183T350 174Q323 180 354 179T379 187Q362 194 284 205T196 246" fill="#e2c89d"/>}
    {[...Array(54)].map((_,i)=>{const x=i<30?i*5.2:478+(i-30)*5.5,h=9+((i*37)%28);const y=180+Math.sin(x*.021)*14+(i%3)*7;return <path key={i} d={`M${x} ${y-h}l${-h*.21} ${h*.52}h${h*.1}l${-h*.18} ${h*.43}h${h*.23}v5h3v-5h${h*.22}l${-h*.17} ${-h*.43}h${h*.09}Z`} fill={c[7]}/>})}
    <path d="M0 179Q60 178 112 209L174 245H0ZM600 172Q550 180 512 206T449 245H600" fill={c[7]}/>
    <rect width="600" height="245" fill={`url(#${id}grain)`}/>
  </svg>
}
