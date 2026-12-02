const euro=new Intl.NumberFormat('en-IE',{style:'currency',currency:'EUR'})
export const toCents=(amount:number)=>Math.round((amount+Number.EPSILON*Math.max(1,Math.abs(amount)))*100)
export const formatEuro=(amount:number)=>euro.format(amount)
