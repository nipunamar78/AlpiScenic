# AlpiScenic

**Android:** [Build the APK and install it on your phone](./ANDROID_SETUP.md).

**GitHub Pages:** deployment runs from `main` on every push via GitHub Actions. Add `VITE_MAPBOX_PUBLIC_TOKEN` as a repository Actions secret to include Mapbox maps in the hosted site. TollGuru credentials are not used in the static build; online price quotes require the separately hosted, authenticated quote API described below.

**Mapbox:** The planning map uses Mapbox GL JS with the Outdoors style. Set `VITE_MAPBOX_PUBLIC_TOKEN` to a public `pk.` token in `.env.local` and restart Vite (rebuild for Android). Without a token, network access or WebGL support, the app offers a local schematic with selectable pins instead of a street map. Android GPS/voice guidance still uses the separate native SDK. See [Mapbox setup](./ANDROID_SETUP.md#optional-mapbox-driving-navigation).

**Online driving quotes:** Register for [TollGuru](https://tollguru.com/), then set `TOLLGURU_API_KEY` and `TOLLGURU_BASE_URL` in the project’s `.env.local` using the versioned HTTPS API base URL from the trial dashboard (do not append `/origin-destination-waypoints`). Restart the dev server. Choose **Getting there → Compare party costs → Get online driving costs**. This requests one car route in EUR. The provider fuel estimate is not a station price. The provider toll total is counted once; a vignette amount is shown only when identifiable, not invented from a border crossing. A request timestamp describes retrieval, not tariff verification.

The dev and preview servers include the quote handler. For Android or static hosting, run `node --env-file=.env.local --experimental-strip-types server/start.ts` behind a private, authenticated HTTPS gateway. Set `QUOTE_ALLOWED_ORIGIN=https://localhost` for the default Android Capacitor origin, and set `VITE_QUOTE_SERVER_URL` to the gateway origin before rebuilding. Restrict access to your own devices (e.g. private network/VPN); CORS and the basic trial limiter are not authentication. Never put the trial key in a `VITE_` variable. Without a configured backend, quotes remain unavailable and offline estimates stay labelled.

A South Tyrol route atlas and itinerary planner built with React, TypeScript, Mapbox GL JS and Vite. Run with Node.js 24 and npm:

```sh
npm ci
npm run dev
```

`npm test` checks the planning calculations and filters. `npm run build` type-checks and produces a static site in `dist`. Use `npm run preview` to serve that build locally.

Bookmark routes from the atlas, then open **My itinerary** to order days, compare budgets and export a workbook, CSV, printable guide, presentation or Markdown. Saved route IDs stay in this browser; atlas filters are shareable through the URL. Workbook exports contain itinerary, budget and reservation sheets. CSV contains only the itinerary; use the print dialog's **Save as PDF** option for a PDF.

## Travel data and connectivity

Every route has a **Before you go** checklist. Choose a visit date, check the linked sources, and mark access, reservation and Guest Pass items independently. Confirmation is by the traveller, not the operator or the app. Notes and confirmations are saved per route and date on this browser. From the atlas or a saved itinerary day, use **Download offline card** to save a standalone text file with the trailhead, bus, personal booking and return details, emergency number and snapshot time. The file works offline; the app itself is not cached for offline use. Store the file privately if it contains booking references.

Under **Getting there → Compare party costs**, enter fees for the selected approach and choose the number of people sharing one vehicle. Parking, fuel and tolls are counted once; fares, shuttle extras and optional route lift tickets are counted per person. Blank amounts are unknown; enter zero for a confirmed free or unused service. Group and per-person estimates are separate from the itinerary’s daily living budget.

The six routes, three lifts and five lodging entries come from the supplied planning brief. Prices, seasons, pass coverage and access restrictions are not live operator data. Confirm details using the linked operators. The itinerary calculator excludes international fares and special shuttles; tolls are an editable allowance. The illustrated map is not a navigation aid; route details show total ascent and ordered landmarks rather than an invented elevation profile.

**Route atlas → Trip planning map:** Toggle filtered routes, numbered saved itinerary days, lift areas, stay areas and an origin-to-destination approach. Select a route pin for its checklist and offline card; select a lift or stay for operator details. South Tyrol-wide farmstays are listed without a fabricated single pin. The approach line is schematic; the cost comparison opens with the selected endpoints.

Mapbox serves the online style and tiles; its standard attribution and logo controls are enabled. Online map loads count toward your Mapbox account usage. Submitting a custom town search requests Open-Meteo Geocoding. Driving figures are estimates, not directions. Consult the operator for current transit times and access rules.
The **Parking** map layer shows eight approximate visitor parking areas serving the six routes. Open a P marker or expand **Compare parking prices** to compare hourly, daily and unspecified-period estimates from the planning brief. A road toll is not treated as a parking price. Route checklists, offline cards and the party-cost comparison use the same parking directory. Parking prices and occupancy are not live; confirm rates and restrictions with the linked operator or local tourism office.
From a parking popup, choose **Use for Day** (or add the associated route). Each saved route holds one parking choice. Hourly estimates use the entered hours; ranges and unknown fees stay unknown unless you enter a vehicle total. Optionally record when you checked a published price on the operator’s site. This never implies space availability. Replacing a lot replaces its charge. Trip budgets, approach comparisons, spreadsheet/CSV, printable guides, Markdown and offline cards use the saved choice. Removing a day removes its selection.

The atlas stays mounted across tab changes, preserving its layers, popup and viewport. On a dated route card, enter a local start time, duration, buffer and last same-day departure to check the return connection. A timetable must be explicitly confirmed by the traveller before the app reports time remaining. Route checklist confirmations also record their check time.

The **Map symbol legend** identifies parking, peaks, train stations, bus stops, lifts, accommodation, route types and approach origins by icon, not just colour. Toggle **Peaks** or **Rail & bus** to see selected regional landmarks and transport stops. Their approximate positions do not identify a trailhead, platform or boarding bay. Number badges match route cards; `D1`, `D2`, etc. indicate saved itinerary days.
