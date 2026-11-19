export interface CableCarInfo {
  name: string;
  valleyStation: string;
  mountainStation: string;
  roundTripPrice: string;
  oneWayPrice: string;
  season: string;
  bookingUrl: string;
  discountNote: string;
}

export interface ScenicLocation {
  id: string;
  nameEn: string;
  nameLocal: string;
  region: string;
  category: 'drive' | 'hike' | 'combo';
  difficulty: 'Easy' | 'Moderate' | 'Challenging';
  coordinates: [number, number];
  distanceKm: number;
  elevationGainM: number;
  estimatedTime: string;
  hairpinTurns?: number;
  bestTime: string;
  busLine: string;
  transitCostNote: string;
  parkingCost: string;
  restrictions: string;
  description: string;
  budgetTip: string;
  cableCar?: CableCarInfo;
}

export interface OriginRoute {
  id: string;
  name: string;
  driveTime: string;
  driveDistanceKm: number;
  fuelAndTollsEst: string;
  transitSummary: string;
  transitTime: string;
  recommendedMode: 'car' | 'transit';
}

export interface BudgetAccommodation {
  id: string;
  name: string;
  type: 'Hostel' | 'Rifugio / Hut' | 'Campervan Pitch' | 'Budget Farm / B&B';
  town: string;
  pricePerNight: string;
  guestPassIncluded: boolean;
  bookingUrl: string;
  bookingNote: string;
  notes: string;
}

export const CABLE_CARS: Record<string, CableCarInfo> = {
  seceda: {
    name: 'Ortisei–Furnes–Seceda Cable Car',
    valleyStation: 'Ortisei / St. Ulrich (1,245m)',
    mountainStation: 'Seceda Summit (2,518m)',
    roundTripPrice: '€37.00 - €49.00',
    oneWayPrice: '€27.00 - €35.00',
    season: 'Late May to early November',
    bookingUrl: 'https://seceda.axess.shop/en',
    discountNote: '5% early booking discount online; 35% discount with altoadigemobilità pass at ticket desk.'
  },
  seiserAlm: {
    name: 'Cabinovia Siusi–Alpe di Siusi (Seiser Alm Bahn)',
    valleyStation: 'Siusi allo Sciliar / Seis am Schlern',
    mountainStation: 'Compatsch / Alpe di Siusi (1,850m)',
    roundTripPrice: '€30.00',
    oneWayPrice: '€21.00',
    season: 'Mid-May to early November & Dec to April',
    bookingUrl: 'https://www.seiseralmbahn.it',
    discountNote: 'Junior (<18) €18.00 return; Kids under 8 travel free.'
  },
  colRaiser: {
    name: 'Col Raiser Cable Car',
    valleyStation: 'Santa Cristina / St. Christina (1,426m)',
    mountainStation: 'Col Raiser Almhotel (2,107m)',
    roundTripPrice: '€32.00',
    oneWayPrice: '€21.00',
    season: 'Late May to early November',
    bookingUrl: 'https://www.colraiser.it/en/',
    discountNote: '€30.00 return for Alpine Club (CAI/DAV/AVS) members; children under 6 free.'
  }
};

export const SCENIC_LOCATIONS: ScenicLocation[] = [
  {
    id: 'tre-cime',
    nameEn: 'Three Peaks of Lavaredo & Cadini Di Misurina',
    nameLocal: 'Drei Zinnen / Tre Cime di Lavaredo',
    region: 'Sexten Dolomites / Alta Pusteria',
    category: 'combo',
    difficulty: 'Moderate',
    coordinates: [46.6186, 12.2969],
    distanceKm: 10.2,
    elevationGainM: 420,
    estimatedTime: '3.5 - 4 hours',
    hairpinTurns: 14,
    bestTime: 'Sunrise or Late Afternoon',
    busLine: 'Südtirolmobil Bus 444 from Dobbiaco/Toblach',
    transitCostNote: 'Free with Guest Pass or dedicated shuttle ticket (~€10 return)',
    parkingCost: '€30 private vehicle toll road after Misurina',
    restrictions: 'Toll road gets congested early; shuttle reservation mandatory in peak August',
    description: 'Iconic loop circumnavigating the sheer north faces of the Three Peaks with sweeping views of the Cadini di Misurina towers.',
    budgetTip: 'Take Shuttle Bus 444 from Dobbiaco Station to bypass the €30 private car toll gate completely.'
  },
  {
    id: 'lago-di-braies',
    nameEn: 'Lake Braies / Pragser Wildsee',
    nameLocal: 'Pragser Wildsee / Lago di Braies',
    region: 'Val Pusteria / Hochpustertal',
    category: 'hike',
    difficulty: 'Easy',
    coordinates: [46.6946, 12.0854],
    distanceKm: 3.6,
    elevationGainM: 50,
    estimatedTime: '1.5 hours',
    bestTime: 'Before 8:30 AM or after 5:00 PM',
    busLine: 'Bus 442 from Niederdorf/Villabassa or Welsberg/Monguelfo',
    transitCostNote: 'Requires online slot reservation July–September',
    parkingCost: '€7 - €44 (Advance online booking mandatory July 1 - Sept 15)',
    restrictions: 'Road closed to private vehicle traffic 9:00 AM - 4:00 PM without booking pass',
    description: 'World-famous emerald lake nestled beneath the dramatic Seekofel (Croda del Becco) limestone wall.',
    budgetTip: 'Book advance shuttle or parking tickets online via the official portal to guarantee transit permits.'
  },
  {
    id: 'val-di-funes',
    nameEn: 'Val di Funes & Santa Maddalena Viewpoint',
    nameLocal: 'Villnößtal / Santa Maddalena',
    region: 'Eisacktal / Valle Isarco',
    category: 'combo',
    difficulty: 'Easy',
    coordinates: [46.6436, 11.7169],
    distanceKm: 6.5,
    elevationGainM: 210,
    estimatedTime: '2 hours',
    hairpinTurns: 8,
    bestTime: 'Sunset (peaks glow reddish pink / Enrosadira)',
    busLine: 'Bus 330 from Bressanone / Brixen railway station',
    transitCostNote: '100% Free with Südtirol Guest Pass',
    parkingCost: '€4 - €8 at Ranui or Santa Maddalena village',
    restrictions: 'Walking path to San Giovanni church is pedestrianized; respect agricultural fences',
    description: 'Classic postcard setting of St. John and St. Magdalena churches set against the jaw-dropping needles of the Odle/Geisler massif.',
    budgetTip: 'Stay in Bressanone youth hostel and take the direct 35-minute bus 330 for €0.'
  },
  {
    id: 'great-dolomites-road',
    nameEn: 'The Great Dolomites Road (Gardena & Sella Passes)',
    nameLocal: 'Strada delle Dolomiti / Grödner Joch & Sellajoch',
    region: 'Val Gardena & Val Badia',
    category: 'drive',
    difficulty: 'Challenging',
    coordinates: [46.5517, 11.8089],
    distanceKm: 48.0,
    elevationGainM: 1450,
    estimatedTime: '2.5 hours driving',
    hairpinTurns: 36,
    bestTime: 'Mid-morning or Golden Hour',
    busLine: 'Bus 471 (Sella Ronda Bus)',
    transitCostNote: 'Covered by Südtirol Guest Pass in season',
    parkingCost: '€2.50/hour at pass summits',
    restrictions: 'High cycling traffic in summer; winter requires winter tires/chains',
    description: 'Legendary mountain pass road connecting Bolzano to Cortina d’Ampezzo via steep alpine switchbacks with close-up views of the Langkofel and Sella towers.',
    budgetTip: 'Take the scenic Bus 471 circle route around the Sella Group to enjoy the views without dealing with hairpin clutch work and parking fees.'
  },
  {
    id: 'alpe-di-siusi',
    nameEn: 'Alpe di Siusi / Seiser Alm High Plateau',
    nameLocal: 'Seiser Alm / Alpe di Siusi',
    region: 'Sciliar / Schlern',
    category: 'hike',
    difficulty: 'Easy',
    coordinates: [46.5411, 11.6033],
    distanceKm: 8.4,
    elevationGainM: 180,
    estimatedTime: '2.5 - 3 hours',
    bestTime: 'Early morning mist',
    busLine: 'Bus 170 to Siusi cable car station, then local Alm-Bus',
    transitCostNote: 'Local valley buses covered by guest pass; Cable car is €30 return',
    parkingCost: 'Free at cable car valley station; Compatsch upper parking is €15 - €20',
    restrictions: 'Road to Compatsch is closed to private vehicular traffic from 9:00 AM to 5:00 PM',
    description: 'The largest high-altitude alpine pasture in Europe, featuring undulating grassy hills, wooden hay huts, and the towering Schlern peak.',
    budgetTip: 'Park for free at the Siusi cable car valley station, or take the regional bus with your Guest Pass.',
    cableCar: CABLE_CARS.seiserAlm
  },
  {
    id: 'seceda-ridgeline',
    nameEn: 'Seceda Panoramic Ridgeline & Pieralongia',
    nameLocal: 'Seceda / Fermeda',
    region: 'Val Gardena / Gröden',
    category: 'hike',
    difficulty: 'Moderate',
    coordinates: [46.5986, 11.7247],
    distanceKm: 9.0,
    elevationGainM: 490,
    estimatedTime: '3.5 hours',
    bestTime: 'Morning for crisp mountain ridges',
    busLine: 'Bus 350 to Ortisei / St. Ulrich',
    transitCostNote: 'Bus is free with Guest Pass; Seceda cableway is €37 - €49 return',
    parkingCost: '€12 - €15/day in Ortisei lift garages',
    restrictions: 'Cable car booking in 30-min time slots during peak summer',
    description: 'A striking jagged cliff dropping dramatically into the Val di Funes, with rolling alpine pastures on the southern flank.',
    budgetTip: 'Book tickets online ahead of time or take the Col Raiser cable car from Santa Cristina as a cost-effective alternative.',
    cableCar: CABLE_CARS.seceda
  }
];

export const ORIGIN_ROUTES: Record<string, OriginRoute> = {
  venice: {
    id: 'venice',
    name: 'Venice Marco Polo Airport (VCE)',
    driveTime: '2h 30m',
    driveDistanceKm: 165,
    fuelAndTollsEst: '€32 - €40 (A27 + SS51)',
    transitSummary: 'Cortina Express or ATVO Bus to Cortina d’Ampezzo, then SAD Bus to Dobbiaco',
    transitTime: '3h 15m',
    recommendedMode: 'transit'
  },
  munich: {
    id: 'munich',
    name: 'Munich Hbf (Germany)',
    driveTime: '3h 45m',
    driveDistanceKm: 285,
    fuelAndTollsEst: '€55 - €65 (Austrian Vignette + Brenner Toll + A22)',
    transitSummary: 'DB/ÖBB EuroCity direct train to Franzensfeste/Fortezza, switch to local Pusteria line',
    transitTime: '3h 30m',
    recommendedMode: 'transit'
  },
  innsbruck: {
    id: 'innsbruck',
    name: 'Innsbruck Hbf (Austria)',
    driveTime: '1h 30m',
    driveDistanceKm: 110,
    fuelAndTollsEst: '€22 - €28 (Brenner Pass Toll €11 + fuel)',
    transitSummary: 'ÖBB S-Bahn or EuroCity train across the Brenner Pass directly into South Tyrol',
    transitTime: '1h 20m',
    recommendedMode: 'transit'
  },
  bolzano: {
    id: 'bolzano',
    name: 'Bolzano / Bozen (Regional Hub)',
    driveTime: '45m - 1h 15m',
    driveDistanceKm: 45,
    fuelAndTollsEst: '€6 - €10',
    transitSummary: 'High-frequency regional buses (Lines 180, 350) and direct regional trains right to valley trailheads',
    transitTime: '50m',
    recommendedMode: 'transit'
  },
  milan: {
    id: 'milan',
    name: 'Milan Centrale',
    driveTime: '3h 40m',
    driveDistanceKm: 310,
    fuelAndTollsEst: '€48 - €60 (A4 + A22 Motorway tolls)',
    transitSummary: 'Frecciarossa train to Verona Porta Nuova, switch to regional EuroCity up the Adige Valley to Bolzano',
    transitTime: '3h 15m',
    recommendedMode: 'transit'
  }
};

export const BUDGET_ACCOMMODATIONS: BudgetAccommodation[] = [
  {
    id: 'hostel-dobbiaco',
    name: 'Jugendherberge Dobbiaco (Grand Hotel)',
    type: 'Hostel',
    town: 'Dobbiaco / Toblach',
    pricePerNight: 'From €39 / person (dorm) or €58 / night (double)',
    guestPassIncluded: true,
    bookingUrl: 'https://www.youth-hostel.bz/en/dobbiaco/youth-hostel/rooms/',
    bookingNote: 'Direct online booking via Youth Hostel network or Südtirol Info portal.',
    notes: 'Located in the historic Grand Hotel right by the train station; breakfast included, 2 min walk to rail & bus stops.'
  },
  {
    id: 'hostel-bressanone',
    name: 'Jugendherberge Kassianeum',
    type: 'Hostel',
    town: 'Bressanone / Brixen',
    pricePerNight: 'From €27 / person (dorm) or €54 / night (2 guests)',
    guestPassIncluded: true,
    bookingUrl: 'https://www.jugendherberge.bz/en/bressanone/youth-hostel/',
    bookingNote: 'Reserve online; family and student preferential booking available.',
    notes: 'Historic town center next to the cathedral; 10 min walk to station; direct bus connection (Line 330) into Val di Funes.'
  },
  {
    id: 'rifugio-locatelli',
    name: 'Dreizinnenhütte / Rifugio Antonio Locatelli',
    type: 'Rifugio / Hut',
    town: 'Tre Cime Plateau (2,405m)',
    pricePerNight: 'From €38 - €50 (Alpine Club member dorm) to €80+ (Half-Board)',
    guestPassIncluded: false,
    bookingUrl: 'http://dreizinnenhuette.com/',
    bookingNote: 'Reservations open each winter for the upcoming summer season via official web form / email.',
    notes: 'Sleep directly opposite the famous north faces of Tre Cime. Weekend reservations require half-board.'
  },
  {
    id: 'camper-prags',
    name: 'Parking & Campervan Pitches Braies (P1 - P4)',
    type: 'Campervan Pitch',
    town: 'Prags / Valle di Braies',
    pricePerNight: '€20 - €44 (Includes valley access permits)',
    guestPassIncluded: false,
    bookingUrl: 'https://www.prags.bz/en/agb',
    bookingNote: 'Compulsory online pre-booking from July to mid-September to enter the valley.',
    notes: 'Official reservation system for parking and campervans; includes gastronomy voucher in combined tickets.'
  },
  {
    id: 'farm-roter-hahn',
    name: 'Roter Hahn (Red Rooster) Farm Holidays',
    type: 'Budget Farm / B&B',
    town: 'Across South Tyrol (over 1,600 farms)',
    pricePerNight: '€45 - €70 / person (approx. €0.85 - €2.50 local tourist tax)',
    guestPassIncluded: true,
    bookingUrl: 'https://www.roterhahn.it/en/book-a-holiday-in-south-tyrol',
    bookingNote: 'Search availability across certified farms and send instant booking inquiries.',
    notes: 'Authentic agriturismo farmstays with homemade breakfast and complimentary Südtirol Guest Pass for all regional transit.'
  }
];