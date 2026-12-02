# AlpiScenic

**Android:** [Build the APK and install it on your phone](./ANDROID_SETUP.md).

**Web hosting:** The site is deployed at [nipunamar78.github.io/AlpiScenic](https://nipunamar78.github.io/AlpiScenic/) using GitHub Pages. Pushes to `main` run tests and deploy automatically; the deployment can also be started manually from the Actions tab. To enable Mapbox on this deployment, set the repository Actions variable `VITE_MAPBOX_PUBLIC_TOKEN` to a public `pk.` token. Without it, the local schematic map is used. TollGuru credentials are not used in this static deployment; online price quotes require the separately hosted, authenticated quote API described below.

For other HTTPS hosting, serve `dist`. When building for a subpath, set `GITHUB_PAGES_BASE` to that path with leading and trailing slashes (for example, `/AlpiScenic/`).

**Mapbox:** The planning map uses Mapbox GL JS with the Outdoors style. Set `VITE_MAPBOX_PUBLIC_TOKEN` to a public `pk.` token in `.env.local` and restart Vite (rebuild for Android). Without a token, network access or WebGL support, the app offers a local schematic with selectable pins instead of a street map. Android GPS/voice guidance still uses the separate native SDK. See [Mapbox setup](./ANDROID_SETUP.md#optional-mapbox-driving-navigation).

**Online driving quotes:** Register for [TollGuru](https://tollguru.com/), then set `TOLLGURU_API_KEY` and `TOLLGURU_BASE_URL` in the project’s `.env.local` using the versioned HTTPS API base URL from the trial dashboard (do not append `/origin-destination-waypoints`). Restart the dev server. Choose **Getting there → Compare party costs → Get online driving costs**. This requests one car route in EUR. The provider fuel estimate is not a station price. The provider toll total is counted once; a vignette amount is shown only when identifiable, not invented from a border crossing. A request timestamp describes retrieval, not tariff verification.

The dev and preview servers include the quote handler. For Android or static hosting, run `node --env-file=.env.local --experimental-strip-types server/start.ts` behind a private, authenticated HTTPS gateway. Set `QUOTE_ALLOWED_ORIGIN=https://localhost` for the default Android Capacitor origin, and set `VITE_QUOTE_SERVER_URL` to the gateway origin before rebuilding. Restrict access to your own devices (e.g. private network/VPN); CORS and the basic trial limiter are not authentication. Never put the trial key in a `VITE_` variable. Without a configured backend, quotes remain unavailable and offline estimates stay labelled.

A South Tyrol route atlas and itinerary planner built with React, TypeScript, Mapbox GL JS and Vite. Run with Node.js 24 and npm:

```sh
npm ci
npm run dev
```

`npm test` checks the planning calculations and filters. `npm run build` type-checks and produces a static site in `dist`. Use `npm run preview` to serve that build locally.

## Install on your phone

Open the deployed **HTTPS** site on your phone. The PWA is enabled in the production build, not in `npm run dev`. `npm run preview` works for testing on the same computer via `localhost`; opening a plain HTTP LAN IP on a phone does not enable service workers.

- **Android (Chrome):** Open the browser menu and choose **Install app** or **Add to Home screen**, then confirm.
- **iPhone (Safari):** Tap **Share → Add to Home Screen**, leave **Open as Web App** enabled if shown, then tap **Add**.

Open AlpiScenic online once before travelling so it can download the app files. After that, the route atlas, saved itinerary and local planning tools can open offline. Live maps, online quotes, town search and external operator links still need a connection. For native Android driving guidance, use the [Android APK](./ANDROID_SETUP.md).

When an app update is ready, choose **Update and reload** after finishing or exporting any in-progress comparison inputs. The update reloads this app and may reload other open app tabs; saved itinerary days, parking and checklist notes remain in browser storage. If you installed an earlier version without an update prompt, close all open AlpiScenic tabs and the installed app, then reopen it online to receive this update.

Bookmark routes from the atlas, then open **My itinerary** to order days, compare budgets and export a workbook, CSV, printable guide, presentation or Markdown. Saved route IDs stay in this browser; atlas filters are shareable through the URL. Clear the search independently or use **Reset filters** to clear all active atlas filters. After removing a route, **Undo** restores its original position and parking choice; it remains available until the next itinerary or parking change or a page reload. Workbook exports contain itinerary, budget and reservation sheets. CSV contains only the itinerary; use the print dialog's **Save as PDF** option for a PDF. Exports label access information as unverified and include route-specific operator sources; check current rules before travel.

### Save a plan across devices

Under **My itinerary → Save or load across devices**, choose a unique plan name and save a snapshot to GitHub. Saving requires a GitHub fine-grained personal access token for this repository with **Contents: read and write** permission; this permission can modify repository files, so keep the token private and use an expiration. It is held in page memory only, never stored by the app. Loading a public plan on another device normally only requires its name; if GitHub rate-limits public requests, enter a token to load. Load replaces that device's itinerary, parking, visit dates and checklist notes; export local data first if needed and close other app tabs before loading. Saving and loading are manual and require internet access; normal local/offline use is unchanged. If a cloud plan changes on another device, load it before saving again. Each save is a commit to `shared-plans/` and does not redeploy the app; pull those commits before pushing other changes from a local checkout.

**Cloud snapshots and their Git history are public.** They include checklist notes and booking references. Do not upload sensitive information; deleting a snapshot does not remove its history. Travel comparison inputs are not included.

The public `example-plan` snapshot contains no personal data. Loading it replaces the current device's saved plan with an empty plan.

## Travel data and connectivity

Every route has a **Before you go** checklist. Choose a visit date, check the linked sources, and mark access, reservation and Guest Pass items independently. Confirmation is by the traveller, not the operator or the app. Notes and confirmations are saved per route and date on this browser unless explicitly uploaded as a public plan. From the atlas or a saved itinerary day, use **Download offline card** to save a standalone text file with the trailhead, bus, personal booking and return details, emergency number and snapshot time. The file works offline even without the app. Store the file privately if it contains booking references.

Under **Getting there → Compare party costs**, enter fees for the selected approach and choose the number of people sharing one vehicle. Parking, fuel and tolls are counted once; fares, shuttle extras and optional route lift tickets are counted per person. Blank amounts are unknown; enter zero for a confirmed free or unused service. Group and per-person estimates are separate from the itinerary’s daily living budget.
Selections and comparison inputs stay available while switching sections, but are not saved across a page reload. Changing the approach resets its comparison inputs.

The six routes, three lifts and five lodging entries come from the supplied planning brief. Prices, seasons, pass coverage and access restrictions are not live operator data. Confirm details using the linked operators. The itinerary calculator excludes international fares and special shuttles; tolls are an editable allowance. The illustrated map is not a navigation aid; route details show total ascent and ordered landmarks rather than an invented elevation profile.

**Route atlas → Trip planning map:** Toggle filtered routes, numbered saved itinerary days, lift areas, stay areas and an origin-to-destination approach. Reutlingen is the default starting town in both the map and **Getting there**; you can choose a different origin. Select a route pin for its checklist and offline card; select a lift or stay for operator details. South Tyrol-wide farmstays are listed without a fabricated single pin. The approach line is schematic; the cost comparison opens with the selected endpoints.

Mapbox serves the online style and tiles; its standard attribution and logo controls are enabled. Online map loads count toward your Mapbox account usage. Submitting a custom town search requests Open-Meteo Geocoding. Driving figures are estimates, not directions. Consult the operator for current transit times and access rules.
The **Parking** map layer shows eight approximate visitor parking areas serving the six routes. Open a P marker or expand **Compare parking prices** to compare hourly, daily and unspecified-period estimates from the planning brief. A road toll is not treated as a parking price. Route checklists, offline cards and the party-cost comparison use the same parking directory. Parking prices and occupancy are not live; confirm rates and restrictions with the linked operator or local tourism office.
From a parking popup, choose **Use for Day** (or add the associated route). Each saved route holds one parking choice. Hourly estimates use the entered hours; ranges and unknown fees stay unknown unless you enter a vehicle total. Optionally record when you checked a published price on the operator’s site. This never implies space availability. Replacing a lot replaces its charge. Trip budgets, approach comparisons, spreadsheet/CSV, printable guides, Markdown and offline cards use the saved choice. Removing a day removes its selection.

The atlas stays mounted across tab changes, preserving its layers, popup and viewport. On a dated route card, enter a local start time, duration, buffer and last same-day departure to check the return connection. A timetable must be explicitly confirmed by the traveller before the app reports time remaining. Route checklist confirmations also record their check time.

The **Map symbol legend** identifies parking, peaks, train stations, bus stops, lifts, accommodation, route types and approach origins by icon, not just colour. Toggle **Peaks** or **Rail & bus** to see selected regional landmarks and transport stops. Their approximate positions do not identify a trailhead, platform or boarding bay. Number badges match route cards; `D1`, `D2`, etc. indicate saved itinerary days.
