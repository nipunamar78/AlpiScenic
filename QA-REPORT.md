# AlpiScenic QA audit

Audit date: 2026-12-02  
Scope: current local working tree, including uncommitted changes

## Remediation

All nine findings below have been addressed in the current working tree. The original findings and audit results are retained as a historical record.

- `npm test`: 17 passed, including regression cases for quote parsing, return times, money and export metadata.
- Production type-check and builds passed for both `/` and `/AlpiScenic/`.
- Isolated Chromium checks covered a 320 px viewport, dialog focus, preserved travel inputs, repeated map selections, CSV/XLSX/Markdown/print content, decimal input, PWA update activation and offline reload on the production subpath.
- Physical Android/iOS device testing and live third-party provider checks remain outside the verified coverage. Existing installations of the earlier PWA may need all app tabs closed and reopened once to receive the new update prompt.

## Summary

At the time of the audit, nine issues were reproduced or confirmed with deterministic fixtures: seven medium and two low severity. The findings are ordered by impact and practical priority, not by an assertion that all possible defects have been found.

| ID | Severity | Area | Finding |
|---|---|---|---|
| QA-01 | Medium | PWA | An installed update waits without a prompt or an in-app way to activate it |
| QA-02 | Medium | Travel / UX | Leaving Getting there discards the selected route, origin and comparison inputs |
| QA-03 | Medium | Mobile UI | Bottom navigation overflows a 320 px viewport and clips Itinerary |
| QA-04 | Medium | Accessibility | Closing route details loses keyboard focus |
| QA-05 | Medium | Backend | A missing vignette amount can be reported as zero |
| QA-06 | Medium | Export / travel safety | Exported itinerary presents unverified access restrictions without a qualification |
| QA-07 | Medium | CI | Existing test suite fails after a seventh origin was added |
| QA-08 | Low | Return connection | A two-day offset is displayed as “next day” |
| QA-09 | Low | Budget / export | Floating-point artifacts are displayed and written to the workbook |

### Severity guide

- **Medium:** a material workflow, accessibility, data accuracy or delivery problem with a workaround or bounded impact.
- **Low:** a narrower or less likely correctness/presentation problem.

## Historical findings before remediation

### QA-01 — PWA updates wait silently

- **Severity:** Medium
- **Affected:** [service worker registration](src/PwaUpdate.tsx), [PWA configuration](vite.config.ts#L11).
- **Steps:** Open a production build and wait for its service worker to control the page. Deploy an updated service worker while leaving the app open, then trigger an update check. Refresh the page.
- **Actual:** The new worker enters `waiting`; there is no update notification or action. In the test it was still waiting after a normal reload.
- **Expected:** Notify the user and offer to activate/reload, or use a deliberate automatic-update strategy that handles state safely.
- **Impact and evidence:** Installed users can continue using an older release, including stale travel information or an old bug, until all controlled clients close and the waiting worker can activate. Reproduced in isolated Chromium by changing only the session build's worker and calling `registration.update()`. The registration does not supply an update callback or invoke the update function. Actual update timing depends on the browser and open clients.

### QA-02 — Travel comparison is reset when changing tabs

- **Severity:** Medium
- **Affected:** [Travel rendering](src/main.tsx#L47), [travel state](src/Travel.tsx#L14), [comparison state](src/PartyComparison.tsx#L10).
- **Steps:** Open **Getting there**, choose **Munich Hbf** and **Seceda Ridgeline**, and enter a fare, parking or other comparison amounts. Open **Budget stays**, then return to **Getting there**.
- **Actual:** The heading changes from `Munich Hbf → Seceda Ridgeline` to `Reutlingen → Tre Cime di Lavaredo`; the entered amounts are blank.
- **Expected:** Retain the selected approach and in-progress comparison when switching sections, or warn before discarding them.
- **Impact and evidence:** Travellers comparing a route with accommodation, lifts or the atlas lose their work and can accidentally read costs for a different route. Reproduced in the production build at a mobile viewport. The travel component is unmounted on tab changes and its state is reinitialized.

### QA-03 — Itinerary navigation is clipped on narrow phones

- **Severity:** Medium
- **Affected:** [mobile navigation styling](src/style.css#L21).
- **Steps:** Open the route atlas at a viewport of **320 × 640 CSS pixels**.
- **Actual:** The page scroll width is 351 px for a 320 px viewport. The fixed **Itinerary** button spans approximately x=299–349 px, placing most of it outside the visible viewport.
- **Expected:** All five mobile navigation controls should fit and remain fully visible and usable without horizontal clipping.
- **Impact and evidence:** Users of narrow phones, split-screen windows or magnified layouts can have difficulty identifying and tapping the itinerary. Measured in Chromium mobile emulation; the same production build fits at 390 px.

### QA-04 — Closing route details loses keyboard focus

- **Severity:** Medium
- **Affected:** [route details dialog](src/main.tsx#L51).
- **Steps:** On desktop, focus a route card with the keyboard, activate it with Space, and press Escape to close the route details.
- **Actual:** Focus moves into the dialog on open, but after closing the active element is `BODY`, not the originating route control.
- **Expected:** Restore focus to the control that opened the dialog, or to a meaningful fallback if that control no longer exists.
- **Impact and evidence:** Keyboard and assistive-technology users lose their place and must navigate back through the page. Reproduced with Chromium keyboard events. The controlled dialog has no associated Radix trigger for its default focus restoration.

### QA-05 — Unknown vignette price becomes a confirmed zero

- **Severity:** Medium
- **Affected:** [quote parsing](server/routeCosts.ts#L17), [quote display and completeness](src/PartyComparison.tsx#L34).
- **Steps:** Call `parseQuote` with an EUR response whose `summary.countries` is `['ITA']`, whose first route has `costs: { fuel: 15, cash: 27 }`, and whose `tolls` includes `{ type: 'vignette', currency: 'EUR' }` without a `cashCost`.
- **Actual:** The parsed result contains `vignette: 0`, although the vignette item was identified but not priced.
- **Expected:** Preserve the missing amount as unknown (`null`), not as a confirmed zero.
- **Impact and evidence:** The UI can display a €0 vignette breakdown and treat this aspect of the quote as complete despite missing provider data. Reproduced directly against `parseQuote` with a synthetic provider response; no live provider response was inspected, so the frequency of this payload in production is unknown.

### QA-06 — Exported access restrictions lack their verification context

- **Severity:** Medium
- **Affected:** [itinerary export rows](src/itineraryExport.ts#L7), [Markdown and print output](src/Trip.tsx#L33), [source restrictions](src/data/dolomitesData.ts#L124).
- **Steps:** Save **Lago di Braies** and export the CSV or workbook itinerary.
- **Actual:** The exported Access field states `Road closed to private vehicle traffic 9:00 AM - 4:00 PM without booking pass` as an unqualified rule. The CSV has no visit date, source, check time or notice that access restrictions are planning estimates requiring confirmation.
- **Expected:** Detached exports should clearly identify these statements as unverified, potentially seasonal planning information and direct the traveller to confirm current rules.
- **Impact and evidence:** A shared or offline file can be read independently of the app's caveats and mistaken for current access guidance. The CSV was generated and inspected in the browser; this finding concerns missing context, not a claim that the stated restriction is currently correct or incorrect.

### QA-07 — Existing origin-count test fails

- **Severity:** Medium
- **Affected:** [origin list](src/atlas.ts#L44), [test assertion](tests/atlas.test.mjs#L16), [CI workflow](.github/workflows/ci.yml).
- **Steps:** Run `npm test` on this working tree.
- **Actual:** 13 tests pass and one fails: `six offline origins produce destination-specific approach estimates` expects 6 origins but receives 7.
- **Expected:** The test suite should reflect the current intended list and pass while still testing all origins.
- **Impact and evidence:** The configured CI workflow runs this test command before building, so this working-tree state would fail that CI step if committed unchanged. Reutlingen is present as the additional local origin. This is a test/baseline defect, not evidence that the extra origin itself is wrong.

### QA-08 — Return calculation labels a two-day offset as next day

- **Severity:** Low
- **Affected:** [return-time formatting](src/dayPlan.ts#L32), [route checklist](src/BeforeYouGo.tsx#L43).
- **Steps:** On a route's checklist, enter a start of `23:00`, duration `1440` minutes and buffer `1440` minutes.
- **Actual:** The status begins `Ready at 23:00 (next day)`, although the result is 23:00 **two days later**.
- **Expected:** Show the correct day offset, or reject durations/buffers that cannot be represented accurately.
- **Impact and evidence:** The displayed arrival date is misleading for valid inputs at the supported limits. The same-day departure comparison still reports a missed service when confirmed; this finding is about the displayed day, not the sign of that comparison.

### QA-09 — Budget shows and exports floating-point artifacts

- **Severity:** Low
- **Affected:** [budget calculation](src/atlas.ts#L38), [budget display and workbook](src/Trip.tsx#L20).
- **Steps:** Save three routes, open **My itinerary**, and enter `0.1` as the toll allowance per day.
- **Actual:** The toll line shows `€0.30000000000000004`; the workbook's raw Budget value is also `0.30000000000000004`.
- **Expected:** Show and export currency values rounded consistently to cents, for example `€0.30` and numeric `0.3`.
- **Impact and evidence:** Estimates appear inaccurate and exported numerical data contains binary floating-point residue. Reproduced in the UI and by reading the generated workbook. Other inputs can produce similar artifacts.

## Original audit coverage and results

| Area | Work performed | Result / limitations |
|---|---|---|
| Baseline | `npm test`; production build and TypeScript check via `npm run build` with session output | Build passed. Tests: 13 passed, 1 failed (QA-07). Vite also reported a large-chunk warning. |
| Desktop web | Chromium 158, 1280 × 800; route search, URL persistence across reload and keyboard route dialog | Search and reload worked; focus issue QA-04. This was not a comprehensive assistive-technology audit. |
| Mobile web | Chromium mobile emulation at 390 × 844 and 320 × 640; navigation, saving/reordering routes, date-specific notes, parking, budget and presentation slides | Main tested workflows worked; QA-02, QA-03, QA-08 and QA-09 apply. No physical phone was used. |
| Comparison | Offline estimates and a mocked EUR online quote with two travellers, lift, parking and fares | Group totals matched the supplied fixture; missing backend configuration showed an explicit error. No live quote was requested. |
| Exports | Inspected CSV content, parsed generated workbook sheets and budget values, and generated a PDF via Chromium's print protocol | Itinerary, Budget and Reservations sheets existed; QA-06 and QA-09. Print layout contained three days and a nonempty PDF was generated, but its rendered pages were not visually inspected. Browser reported a successful workbook export offline. Native sharing and native printing were not executed. |
| PWA | Production manifest and service-worker registration; offline reload and workbook export after a successful online visit; simulated worker update; subpath build and manifest inspection | Saved itinerary reappeared offline; QA-01. `/AlpiScenic/` manifest scope and assets were present, but a full hosted subpath install was not tested. No actual Android/iOS installation or iOS Safari test was performed. |
| Storage | Separate date entries and a simulated `localStorage.setItem` failure | Notes were isolated by date and restored; a storage failure displayed a warning. Storage eviction, multi-tab conflicts and full migration coverage were not tested. |
| Backend and integrations | Local HTTP handler with a fake provider: valid quote, forbidden origin, invalid JSON/coordinates, oversized body, provider failure, malformed provider JSON and rate limit; blocked geocoding in the UI | Responses were respectively 200, 403, 400, 413, 502 and 429 as applicable; town search showed its offline fallback. QA-05 was reproduced with a synthetic parsing fixture. No live API or gateway authentication was tested. |
| Android | Reviewed Android manifests, build configuration, native navigation and file plugins | No Android SDK, `adb`, emulator or connected device was available; installed Java was version 8 while setup calls for JDK 21. Native APK builds, permission flows, GPS, lifecycle, share/save and printing remain unverified. |

## Audit boundaries

- Browser tests used a disposable Chrome profile, local production server, synthetic itinerary data and blocked external network requests. Provider success was simulated; live Mapbox, Open-Meteo and TollGuru behavior, operator rules and prices were not verified.
- Existing user changes and data were preserved. The report is the only repository file created by this audit.
- No exhaustive security, load, cross-browser, localization or real-device certification was performed. These gaps should not be interpreted as passing results.
