type ParkingArea = {
  id:string; route:string; name:string; point:[number,number]; price:string; info:string; url:string
}

// Area centres, not surveyed entrances. Prices are planning-brief figures, not operator quotes.
export const parkingAreas:ParkingArea[] = [
  {id:'auronzo',route:'tre-cime',name:'Rifugio Auronzo upper parking',point:[46.612,12.296],
    price:'Parking fee not verified',info:'The brief lists €30 for the access road, not a standalone parking tariff. Check what your vehicle reservation includes before adding a separate charge.',url:'https://www.dreizinnen.com/en/'},
  {id:'braies',route:'lago-di-braies',name:'Braies valley visitor lots (P1–P4)',point:[46.709,12.09],
    price:'€7–44 depending on lot and booking',info:'Valley-wide range, not a quote for a particular lot or duration. Check seasonal vehicle-entry and reservation requirements.',url:'https://www.prags.bz/en'},
  {id:'ranui',route:'val-di-funes',name:'Ranui / Santa Maddalena visitor parking',point:[46.636,11.721],
    price:'€4–8; charging period not verified',info:'Check the tariff at your chosen village lot. Use signed visitor spaces and continue on foot.',url:'https://www.villnoess.com/en/'},
  {id:'gardena',route:'great-dolomites-road',name:'Passo Gardena summit parking',point:[46.55,11.809],
    price:'€2.50/hour',info:'Pass-summit estimate. Check posted charges, time limits and road closures.',url:'https://www.valgardena.it/en/'},
  {id:'sella',route:'great-dolomites-road',name:'Passo Sella summit parking',point:[46.509,11.758],
    price:'€2.50/hour',info:'Pass-summit estimate. Check posted charges, time limits and road closures.',url:'https://www.valgardena.it/en/'},
  {id:'siusi',route:'alpe-di-siusi',name:'Siusi cableway valley-station parking',point:[46.541,11.559],
    price:'Free surface parking reported; confirm on arrival',info:'Do not assume the garage or a lift ticket is included. Check the operator’s current conditions.',url:'https://www.seiseralmbahn.it'},
  {id:'compatsch',route:'alpe-di-siusi',name:'Compatsch upper parking',point:[46.542,11.617],
    price:'€15–20; charging period not verified',info:'Private vehicle access is time-restricted. Check permitted arrival hours before driving up.',url:'https://www.seiseralm.it/en/'},
  {id:'ortisei',route:'seceda-ridgeline',name:'Ortisei lift-station garages',point:[46.578,11.675],
    price:'€12–15/day',info:'Area estimate for lift garages. Check vehicle height, closing time and the tariff for your chosen garage.',url:'https://www.seceda.it/en/'}
]
export const parkingFor=(route:string)=>parkingAreas.filter(a=>a.route===route)
