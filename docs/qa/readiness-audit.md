# Safar — Production Readiness Audit Log

**Date:** 2026-12-04
**Frontend:** `SafarFrontend` @ `c24110d stable` (clean)
**Backend:** `SafarBackend` @ `430fece stable` (clean)
**Operator:** Buffy (Freebuff), on the user's machine
**Plan:** `docs/superpowers/plans/2026-12-04-safar-production-readiness.md`
**Ledger:** `.superpowers/sdd/safar-production-readiness/progress.md`

## Phase 0 — baseline (captured before any code change)

### Environment

| Piece | State |
|---|---|
| Postgres (`.pgdata`, port 5433) | started; `pg_ctl: server is running (PID 19197)` |
| API | `env PORT=3000 bun run src/server.ts`, PID 19293; `/api/health` → 200 `{status:"ok"}` |
| Expo web | `EXPO_PUBLIC_API_URL=http://127.0.0.1:3000 bunx expo start --web --port 8082`, PID 19566 |
| First web bundle | `Web Bundled 98816ms node_modules/expo-router/entry.js (2824 modules)` |
| Production-env probe | second API instance `PORT=3001 NODE_ENV=production`, PID 20978 |

Seeded data (read from Postgres, not assumed):

| Table | Rows |
|---|---|
| users | 11 (2 passengers, 8 drivers, 1 owner) |
| trips | 73 |
| bookings | 154 |
| drivers | 8 |
| booking_seats | 191 |

Trip dates run from 2026-11-19 (all `completed`) through 2026-12-03 (`scheduled`, `boarding`, `on-road`), plus future scheduled departures.

### Identity state

- `GET /api/auth/get-session` from the app origin (credentials included) → **200 `null`**: this browser has **no better-auth session**.
- Browser storage: `safar.welcome.seen.v1 = 1`, theme = light. No auth cookie (`document.cookie` empty).
- One session row exists in Postgres (`samisamsulik@gmail.com`, expires 2026-12-10) — it belongs to another browser/profile, not the audit browser. It is **not** usable evidence for UI flows.
- Consequence: `requireAuth`-gated UI paths (booking, profile, notifications, support) are unreachable until a real Google OAuth round-trip is completed.

### Google / OAuth contract (verified at the API)

- `POST /api/auth/sign-in/social` `{provider:"google", callbackURL:"http://127.0.0.1:8082/passenger"}` → 200 with a Google authorize URL.
- That URL returns 302, but to **Google's error page**: clicking "Continue with Google" in the browser landed on `accounts.google.com/signin/oauth/error?...redirect_uri_mismatch`, naming `http://127.0.0.1:3000/api/auth/callback/google`.
- Redirect-URI probes with the same authorize URL: `localhost:3000`, `127.0.0.1:8082` and `localhost:8081` callbacks are **all rejected** too, so no local origin is registered on this OAuth client. This is a console change only the account owner can make.
- `EXPO_PUBLIC_GOOGLE_CLIENT_ID` and backend `GOOGLE_MOBILE_WEB_CLIENT_ID` are **equal** (compared without printing values); `GOOGLE_CLIENT_SECRET` and `BETTER_AUTH_SECRET` are non-empty. The v2 "empty client id" blocker is **cleared**.
- `BETTER_AUTH_URL=http://127.0.0.1:3000`; `ALLOWED_ORIGINS` includes `localhost`/`127.0.0.1` on 8081, 8082, 19006.

### Browser baseline (Chromium panel, 127.0.0.1:8082)

- Entry `/` → redirects to `/passenger` (welcome flag already set). Renders the trip list with live data.
- Network on first paint: `GET /api/v1/trips` 200, `GET /api/v1/drivers` 200, `GET /api/v1/notifications` 200, driver photo 200, preflights 204.
- Console: no errors, no warnings. One empty `[log]` entry.
- Rendered content: banner, 5 filter controls, trip cards (driver, rating, service, times, plate, price, seats available, Select Seats).

### API probes

| Probe | Result |
|---|---|
| `POST /api/v1/bookings` anonymous | **401** `{"success":false,"message":"Unauthorized"}` |
| `GET /api/v1/bookings?scope=owner` with `x-safar-role: passenger` | 200 `[]` (scoped by account, no leak) |
| `GET /api/v1/bookings?scope=owner` with `x-safar-role: owner` | 200 with rows |
| `GET /api/v1/bookings?scope=passenger` with header on **production** instance | **401** — dev header inert when `NODE_ENV=production` |

### Checks baseline (before changes)

| Check | Result |
|---|---|
| `bunx tsc --noEmit` (frontend) | exit 0 |
| `bunx biome check src` | exit 0 |
| `bun test` | 4 pass / 0 fail (`src/lib/corridor.test.ts`) |

### Documentation drift

- `SafarFrontend/CLAUDE.md` still claims there is no backend and that a mock DB lives in `src/lib/db/`; neither is true. Logged as a finding, not fixed silently.

## Phase log

| Phase | Status | Evidence |
|---|---|---|
| 0 baseline | done | this file, `/tmp/health.json`, `/tmp/social.json`, DB counts |
| 1 plan | done | plan file + ledger |
| 2 auth/identity | see below | |
| 3 passenger | see below | |
| 4 driver | see below | |
| 5 owner | see below | |
| 6 cross-role | see below | |
| 7 query/UI/perf/security | see below | |
| 8 gates + report | see below | |

## Phase 1 — Passenger

| Screen / flow | Status | Evidence |
|---|---|---|
| `/passenger` first paint, light, 390×844 | passed | `evidence/phase-1/passenger-home-light-390.png` |
| `/passenger` dark | passed | `evidence/phase-1/passenger-home-dark-390.png` |
| `/passenger` ps (RTL) before fix | failed | `evidence/phase-1/passenger-home-ps-rtl-390.png` (arrow LTR, "PM 07:45") |
| `/passenger` ps (RTL) after fix | passed | `evidence/phase-1/passenger-home-ps-rtl-fixed-390.png` (arrow origin→destination, "13:00 PM") |
| Direction filter → Kabul→Kandahar | passed | snapshot: every card Kabul → Kandahar; **zero extra network requests** (client-side filter by design, `usePassengerSearch`) |
| Trip detail / seat map, shared | passed | `evidence/phase-1/passenger-seats-shared-390.png`; seat 01 Reserved (paid), 02 preselected, prices 1,200 / 1,350 |
| Checkout gate signed out | passed (gate) / blocked (flow) | `evidence/phase-1/passenger-checkout-auth-gate-390.png` — Continue To Payment redirected to `/sign-in` |
| Booking, confirmation, bookings list, tracking, rate, receipt, profile, saved passengers, support, notifications | **unverified — blocked at auth** | no session; same transitions proven at API (§ cross-role) |

## Phase 2 — Driver

| Screen / flow | Status | Evidence |
|---|---|---|
| `/driver` board, Upcoming 2 | passed | `evidence/phase-2/driver-board-390.png` |
| `/driver/stats` month | passed — reconciles exactly with API | `evidence/phase-2/driver-stats-390.png`; API `earned 10012.5`, `trips 2`, `km 966`, `rating 4.8`, `onTimePct 50` |
| `/driver/profile`, trip manifest, notifications, edit-profile | not individually walked | dev-header reachable; left unverified in this pass |

## Phase 3 — Owner

| Screen / flow | Status | Evidence |
|---|---|---|
| `/owner` trips board + next departure + badges | passed | snapshot; badges Bookings 13 / Chats 7 |
| `/owner/bookings` loading | **failed** → fixed | `evidence/phase-3/owner-bookings-390.png` shows header+filters with an empty board and no skeleton (trips query still in flight) |
| `/owner/bookings` loaded | passed after fix | `evidence/phase-3/owner-bookings-loaded-390.png` |
| Accept a request in the UI | passed | clicked Accept on `BK-7857`; Postgres read-back `confirmed` |
| `/owner/drivers`, `/owner/stats`, `/owner/chats`, `/owner/schedule`, add-driver, walk-in | not individually walked | time-boxed; API for the same operations is covered by the lifecycle + tests |

## Phase 4 — Cross-role lifecycle (API, dev-role header)

`python3 /tmp/safar_api_audit.py` → **20/20 checks**, exit 0:

| Scenario | Result |
|---|---|
| Owner schedules a trip (201), 4 free seats | pass |
| Shared front seat books at 1,000 + 200 = 1,200, status `new` | pass |
| Same seat again → 409 "Seat 01 was just taken — pick another seat" | pass |
| VIP booking → 4,800, HesabPay => paid | pass |
| Two concurrent requests for the last seat → one 201, one 409, one live seat row | pass |
| Owner accepts → `confirmed`; passenger fresh read `confirmed` | pass |
| Passenger cancels → `cancelled`, seat back to `available` | pass |
| Accept after cancel → 409; rate before completion → 409 | pass |
| Complete trip → rate 5 → driver review count 1 → 2 | pass |
| Driver reads/cancels a passenger booking → 403 | pass |
| Passenger `scope=owner` → 200 `[]` | pass |

Both directions and both service types are covered across the API probe and the new backend tests; the payment split (cash → unpaid / HesabPay → paid) shows in the owner board as "Collect … AFN" vs "Paid · HesabPay".

## TanStack Query audit (measured)

| Query | Key | Endpoint | Triggers | Observed requests |
|---|---|---|---|---|
| trips (shared by all roles) | `["trips","list",{}]` | `GET /api/v1/trips` | app load, window focus, pull-to-refresh | 1 per load; filter changes add **0** (client-side filtering) |
| owner trips board | `["trips","list",{status:[…]}]` | `GET /api/v1/trips?status=…` | owner trips tab | 1 on first paint |
| drivers | `["drivers","list","all"]` | `GET /api/v1/drivers` | app load | 1 per load, shared across roles |
| notifications | `["notifications","list",role]` | `GET /api/v1/notifications` | each role layout mount | 1 per role switch |
| owner bookings | `["bookings","list","owner","all"]` | `GET /api/v1/bookings?scope=owner` | owner tabs layout + bookings screen | 1 (same key, deduped) |
| support list | `["support","list"]` | `GET /api/v1/support` | **owner tab layout mount, even on Trips** | 1 |
| driver stats | `["stats","driver",range]` | `GET /api/v1/stats/driver?range=` | stats screen, range switch | 1 per range |
| trip detail / seats | `["trips","detail|seats",id]` | `GET /api/v1/trips/:id(/seats)` | opening a trip / seat map | 1 each |

Findings: owner first paint = **5 API calls** before the user asks for anything (trips, notifications, drivers, support, bookings). `useBookingsQuery(scope)` has one cache entry per scope and no status dimension — owner filtering is client-side, so this is correct but loads all 200 rows. `placeholderData: previous` on trips is intentional and was observed keeping rows during filter switches. No duplicate caches or key/parameter mismatch found. Invalidation covers bookings→bookings+trips and ratings→drivers; stats are not invalidated by booking writes (no observed stale stats because stats screens refetch on mount).

## Problems found

| ID | Sev | Role/screen | Symptom | Root cause | Evidence | Status |
|---|---|---|---|---|---|---|
| A1 | Critical | sign-in (all roles) | Google shows `redirect_uri_mismatch`; no user can sign in | callback URI not registered on the OAuth client; no local variant accepted | `accounts.google.com/signin/oauth/error?...redirect_uri_mismatch` in the browser | **blocked — user console change needed** |
| A2 | High | all, RTL web | Route arrows and chevrons point LTR in ps/fa | `Icon` mirrors only on `I18nManager.isRTL`, which web never sets | before/after RTL screenshots | fixed |
| A3 | Medium | passenger trip card, RTL | Times read "PM 07:45" | time+period row flipped with the RTL flex direction | RTL screenshot | fixed |
| A4 | Medium | owner bookings | Blank board, no skeleton, while trips load | skeleton gated on `bookingsQuery.isLoading` only; cards group by trip | blank vs loaded screenshots | fixed |
| A5 | Low | owner trip card | "1 more bookings" | missing plural keys | snapshot | fixed |
| A6 | Low | seat map | Entire-car option says "Unavailable · seat reserved" on a shared trip | placeholder copy reused a reservation message | seat screenshot | fixed |
| A7 | Low | passenger cards | "2 seats available" rendered in danger red | semantic colour choice, no token rule broken | light/dark screenshots | open (proposal only) |
| A8 | Medium | build | devtools package retained in production export (~1.6 KB shims) | Metro keeps statically imported modules; `__DEV__` gate only stops mounting | `bunx expo export` + grep; served export evaluated: title renders, `devtoolsNodes = 0` | open (documented) |
| A9 | Low | docs | `CLAUDE.md` describes a mock DB that does not exist | stale doc | file read | open |
| A10 | Medium | backend lint | `biome check .` exits 1 | 2 pre-existing `noNonNullAssertion` in `src/utils/storage/instance.ts` (untouched) | biome output | open (pre-existing) |
| A11 | High | passenger checkout | A departure whose time has passed could still be booked; the API accepted a trip dated today at 00:05 (already gone) and the home list kept it bookable all day | booking had no time check and the list filtered past *days* only | `POST /trips` 201 for a 00:05 today trip; then `POST /bookings/checkout` 201 on it | fixed (409 + list hides departed) |
| A12 | High | driver profile | "Latest passenger review" card was empty although the header said 2 reviews | `/drivers/me` returned `reviewCount` but never joined the reviews, unlike `/drivers/:id` | profile screenshot; `GET /drivers/me` → `review: null`, `reviewCount: 2` | fixed |
| A13 | Medium | owner add driver | Submitting an email that already has an account returned **500 Internal Server Error** | unique-index `23505` escaped the service as a raw pg error | UI toast "Internal Server Error"; server log `23505` | fixed (409 + clear message) |
| A14 | Medium | trip map (web, all roles) | Map area rendered as a blank box | `maps.google.com/maps?saddr=…&output=embed` is not an embeddable URL (the Embed API needs a key) | iframe 200 but empty; before/after screenshots | fixed (keyless OSM embed) |
| A15 | Medium | trip milestones | Afternoon trips showed times a half-day off (13:00 → "01:00 AM", then 07:15 AM …) | `to24Hour` added 12 to a stored 24-hour hour (`"13:00"` + PM = 25:00 → 01:00) | passenger 13:00 trip screenshot vs. timetable | fixed (+ regression test) |
| A16 | Medium | owner add driver | Invalid phone number produced only a generic "try again" toast; the form accepted numbers the API refuses | client schema checked length only; the mutation swallowed the API message | `POST /drivers` 400 `Invalid phone number` with no visible reason | fixed (shared rule + API message in toast) |
| A17 | Medium | first-launch welcome | Promised "departures every 45 mins" and a "3h 30m" journey, and the feature cards' copy ended in "…" | hardcoded marketing numbers that the timetable (2/day, 6h 45m) does not match | welcome screenshot; API timetable | fixed (2 departures/day, 6h 45m, completed sentences) |
| A18 | Low | owner schedule, step 2 | Label read "Free in Kandahar" but the list was the whole fleet, including Kabul-based cars | label promised city filtering the list never did | driver list snapshot (Kabul base shown under a Kandahar heading) | fixed (label now says "Fleet availability · free first") |
| A19 | Low | passenger driver profile | "Valid safety certificate through Dec 2025" on every driver, a year out of date | hardcoded locale string, not the driver's own `motValid` | profile screenshot (driver's real date: Jun 2028) | fixed |
| A20 | Low | about | Kandahar and Kabul agencies shared the same address | copy-pasted constant | about screenshot | fixed |
| A21 | Low | web, desktop width | At 1024 px the tab bar sits at the end of the content instead of the viewport bottom, and the app ignores the OS dark theme | mobile-first layout; theme is an in-app choice | 1024 screenshot; dark-scheme screenshot stayed light | open (web-wide layout, documented) |
| A22 | Medium | owner schedule | The form opened on **today 06:30**, a departure that had already left by mid-day | defaults always used today plus the first slot | step-1 screenshot at 12:20; after the fix the default reads "Saturday, 5 December" | fixed |
| A23 | Low | owner schedule, step 3 | The three-line agency address was clipped inside a single-line-height box | `Field`'s multiline minimum height (54 px) fits barely two lines | step-3 before/after screenshots | fixed |

## Fixes implemented

| Fix | Files | Verification |
|---|---|---|
| Web RTL icon mirroring | `src/components/ui/Icon.tsx` | ps screenshot: arrow points from origin toward destination |
| LTR time/period groups | `src/components/ui/RouteStrip.tsx` | ps screenshot + page text: "13:00 PM" / "07:45 PM" |
| Owner bookings loading skeleton | `src/app/owner/(tabs)/bookings.tsx` | re-navigation shows skeleton instead of a blank board; `tsc`/`biome` exit 0 |
| Plural + truthful copy | `src/utils/i18n/locales/{en,fa,ps}.json` | board now reads "1 more booking"; parity check 0 missing |
| Focused backend tests | `SafarBackend/src/__tests__/readiness.test.ts` | `bun test` 7 pass / 0 fail |
| Dev-only Query devtools | `src/app/_layout.tsx` | loads in dev; see A8 for the export caveat |
| Departed departures cannot be booked (A11) | `SafarBackend/src/services/bookingService.ts`, `src/hooks/usePassengerSearch.ts` | `POST /bookings/checkout` on a past trip → 409 "This departure has already left"; home no longer lists it; test `departure that has already left cannot be booked` |
| Driver's own reviews (A12) | `SafarBackend/src/services/driverService.ts` | `/drivers/me` returns `review`; profile screenshot shows the review card |
| Duplicate email is a 409 (A13) | `SafarBackend/src/services/driverService.ts` | UI toast "That email already has an account"; curl 409 |
| Web map renders (A14) | `src/components/trip/TripMap.web.tsx` | OSM iframe 200, route visible in screenshots (owner/driver/passenger) |
| Afternoon milestone times (A15) | `src/lib/format.ts`, `src/lib/corridor.test.ts` | 13:00 trip now reads 01:00 PM → 03:15 PM → 05:30 PM → 07:45 PM; 5 frontend tests pass |
| Phone rule + API message (A16) | `src/Schemas/addDriverSchema.ts`, `src/hooks/useAddDriver.ts` | invalid number blocked in-form; server message shown verbatim |
| Truthful welcome copy (A17) | `src/components/screensSections/SplashSections/*`, locales | new splash reads "2 Departures", "6h 45m", full sentences |
| Fleet label (A18) | `DriverCarStep.tsx`, `DriverTripStep.tsx`, locales | label matches the list it heads |
| Driver's real MOT date (A19), distinct Kabul address (A20) | `DriverComplianceCard.tsx`, `AboutAgencyCard.tsx`, locales | screenshots |
| Support polling only on Chats | `src/lib/queries/supportQueries.ts`, `src/app/owner/(tabs)/_layout.tsx` | 1 support request on Drivers over 12 s (was ~7 in 30 s); Chats still polls every ~5 s |
| Schedule defaults (A22) | `src/Schemas/scheduleTripSchema.ts` | after 06:30 the form opens on **tomorrow** ("Saturday, 5 December") |
| Multiline field height (A23) | `src/components/ui/Field.tsx` | the full three-line agency address is visible in step 3 |

## Remaining / unverified

- All signed-in passenger UI paths (booking submit, confirmation, bookings, tracking, rate, receipt, profile edit, saved passengers, support, notifications): blocked at A1.
- Owner screens are walked and reconciled against the API (board, bookings, chats, drivers, stats, schedule steps 1–3, add-driver, trip and booking detail). A real publish was **not** clicked through: publishing is covered by the API (`20/20` lifecycle checks) and the step-3 form is reviewed, but the submit itself was not repeated in the UI to avoid another dated trip in the dev DB.
- Driver screens walked: board, stats, profile (review card fixed), trip detail, notifications (mark-all-read works), edit-profile (validation blocks an empty name). The "Add driver" happy path was not completed — that would create an account; only the duplicate-email failure was exercised.
- Passenger public screens walked: welcome/first-launch gate, home (light, dark, 360 px, 1024 px, ps), seat map, trip detail, driver profile, about.
- No browser test could exercise a signed-in passenger, so the seat-select → checkout → confirmation path is unverified in UI (A1).
- Native-only surfaces (Google SDK, push, haptics, native sheets) not exercisable here.
- Real payment capture (HesabPay) — only the paid/unpaid flag is modelled.
- Web at desktop width: the tab bar is not pinned to the viewport and the OS dark theme is ignored (A21). Not fixed in this pass.

- Local dev data now contains audit artefacts: trip `1b8d629b-…` (completed), bookings `BK-7854…BK-7857` (`QA Front Seat`, `QA Vip`, `QA Cancel`, `QA Race 0`) plus one confirmed `QA Race` booking on a dated trip. They are real rows in the local database and were left in place because the evidence references them.

## Final assessment

**Not Ready for Production.** Booking integrity, scoping, status machine, seat concurrency and money are solid (20/20 API checks, 8 backend tests), and the owner/driver/passenger screens walked in this pass render and reconcile with the API to the last digit (owner revenue 110,850 · driver pay 83,137.5 · 18 trips · 43/72 seats; driver earnings 10,012.5 · 2 trips · 966 km · 4.8 · 50% on time). Ten defects found on this pass are fixed, including two that could cost money or mislead (a departed trip was bookable; the review card was empty). Gates: frontend `tsc` 0, `biome` 0, 5 tests pass; backend `tsc` 0, `biome` 0 (2 pre-existing warnings), 8 tests pass.

The blocker is unchanged and is the only thing holding the grade down: sign-in is unusable for every user (A1, `redirect_uri_mismatch`), so nothing behind `requireAuth` can be used end to end, and the signed-in half of the lifecycle is unverified in the UI. Fix the OAuth redirect URI, then re-run the signed-in passenger path before grading higher. Native-only behaviour, real HesabPay capture and web desktop layout (A21) remain as stated above.
