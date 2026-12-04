# Safar production readiness — execution ledger

Plan: `docs/superpowers/plans/2026-12-04-safar-production-readiness.md`
Started: 2026-12-04 · Operator prompt: artifact `01a23fdc-4be4-7350-959a-34b464e2d705` rev 3

## Task log

- [x] Phase 0 baseline — Postgres (5433), API (3000, PID 19293), Expo web (8082, PID 19566) up; `/api/health` 200; counts users 11 / trips 73 / bookings 154 / drivers 8 / seats 191. Identity: no browser session (`get-session` → null); dev-role header is the only identity. `tsc`, `biome`, `bun test` all exit 0 on both repos before edits.
- [x] Task 1 sign-in — attempted end-to-end in the browser: `/sign-in` → "Continue with Google" → Google returns **`redirect_uri_mismatch`** for `http://127.0.0.1:3000/api/auth/callback/google`. Probed `localhost:3000`, `127.0.0.1:8082`, `localhost:8081` callbacks: all rejected. Env agreement is correct (public client id == backend mobile-web id, secret present, `BETTER_AUTH_URL` matches). Blocker is the Google Cloud console allow-list only the user can change.
  - Ruling: no session was fabricated and `requireAuth` was not weakened. Gated UI paths are recorded **unverified — blocked at auth**; the same transitions were proven through the API with the dev header.
- [x] Task 2 passenger public surface — home, filters (direction applied, all rows correct, request count unchanged by design: client-side filter), trip detail, seat map (shared seat 01 price 1,350 = 1,200 + 150), checkout gate redirects to `/sign-in`.
- [x] Task 3 booking lifecycle (API) — 20/20 checks: schedule, front-seat pricing, duplicate 409, VIP 4,800, concurrent one-seat race (201 + 409, one live seat), accept→confirmed, passenger fresh read confirmed, decline releases seat, cancel frees seat, accept-after-cancel 409, rate-before-completion 409, complete-then-rate 200, driver review count 1→2, driver read 403, passenger owner-scope empty, driver cancel 403.
- [x] Task 4 owner UI — bookings board renders grouped by trip with counts and money; UI **Accept** on `BK-7857` persisted (`staff`? no) — DB row `confirmed` read back. Badges (13 bookings, 7 chats) load on tab-layout mount as suspected.
- [x] Task 5 query audit — confirmed suspects: owner tab layout issues bookings+support every mount; `useBookingsQuery` has a single cache entry per scope (no status dimension anywhere), owner filtering is client-side; home filtering is client-side by design (`usePassengerSearch` comment); trips `placeholderData: previous` deliberately keeps rows during filter switches.
- [x] Task 6 devtools — dev-only `ReactQueryDevtools` mounted once in the root layout inside `QueryClientProvider`, gated `__DEV__ && Platform.OS === "web"`.
  - Ruling: `bunx expo export --platform web` still emits the devtools package's two lazy shims (`DevtoolsComponent-*.js`, `DevtoolsPanelComponent-*.js`, ~1.6 KB total) because Metro keeps statically imported modules. The overlay is not mounted in a production build (gate is false); grep for the package name is not absent. Recorded as a documented caveat, not a pass for "absent".
- [x] Task 7 RTL / i18n — en/fa/ps key parity 0 missing / 0 extra. Web RTL defect found: `Icon` mirrored only when `I18nManager.isRTL`, which web never sets, so arrows/chevrons stayed LTR; `RouteStrip` read "PM 07:45" because the time+period row flipped. Fixed at both shared components; re-verified in ps at 390 (arrow now points origin→destination, times read "13:00 PM").
- [x] Task 8 fixes — four confirmed defects fixed:
  1. web RTL directional icons (Icon.tsx).
  2. RTL time/period order (RouteStrip.tsx).
  3. owner bookings blank board while trips query in flight → skeleton now gates on both queries (bookings.tsx).
  4. "1 more bookings" plural → `moreBookings_one/_other` in three locales; "Unavailable · seat reserved" copy on the unsold entire-car option → truthful "Coming soon" copy.
- [x] Task 9 backend tests — new `src/__tests__/readiness.test.ts`: 7 tests (seat pricing, concurrent seat race, cancel→accept 409 with seat release, completed-trip booking 409, anonymous 401, driver 403, passenger owner-scope empty). `bun test` 7 pass.
- [x] Task 10 gates — frontend `tsc` 0 / `biome` 0 / `bun test` 4 pass; backend `tsc` 0 / `bun test` 7 pass; backend `biome` reports 2 pre-existing `noNonNullAssertion` errors in `src/utils/storage/instance.ts` (untouched file, present before this audit).

## Deviations

- Ruling: Google OAuth verification stopped at the provider error because the redirect URI is not registered. Continuing with API-level proof avoids fabricating a session.
- Ruling: screenshots are captured through the browser panel, which injects the Freebuff pill over the header's top-left corner; the app's own header is obscured in captures but was verified in the accessibility tree.
- Ruling: native-only surfaces (Google SDK sign-in, push, haptics, native sheets) were not exercised — no emulator/device on this machine.
- [x] Task 11 auth-free walk (user asked to skip sign-in and authorization, then solve auth at the end) — every remaining screen walked and fixed:
  1. owner support badge polled `support` on every owner tab (7 calls / ~30 s on Drivers) → `live` flag, polling only on Chats: 1 call on Drivers over 12 s, ~5 s cadence on Chats (measured via resource timings).
  2. departed trip could be booked: API accepted a 00:05-today trip (201) and checkout sold a seat on it (201). Fixed in `bookingService` (`status === 'on-road'` or departure time passed → 409) and in the passenger list (today's departures before "now" are filtered out). Proof: `POST /bookings/checkout` → 409 "This departure has already left — pick a later one"; home no longer contains the code. Test added.
  3. `/drivers/me` returned `reviewCount: 2` with `review: null` → profile card blank. `me()` now returns `getById`, review renders.
  4. duplicate driver email → 500 (`23505`). Pre-check → 409 "That email already has an account"; add-driver toast now prints the API message (it printed a generic line before), and the form validates local/international phone shapes so the API's 400 is no longer reachable from the UI.
  5. web map was blank (Google `maps?saddr=…&output=embed` is not embeddable) → keyless OSM bbox embed with both endpoints; chip moved to top so attribution stays readable.
  6. afternoon milestones were half a day off (`to24Hour("13:00","PM")` = 25:00): fixed the helper, regression test added; 13:00 trip now 01:00 PM → 03:15 PM → 05:30 PM → 07:45 PM.
  7. welcome screen promised 45-min frequency / 3h30m; truth is 2/day and 6h45m → copy fixed (en/fa/ps), feature cards allowed a third line so titles stop truncating.
  8. "Free in {city}" label on schedule step 2 headed an unfiltered fleet → "Fleet availability · free first".
  9. compliance card hardcoded "through Dec 2025" → real `motValid`; about page's Kabul agency no longer shows the Kandahar address.
  - Gates after: frontend tsc 0 / biome 0 / 5 tests; backend tsc 0 / biome 0 (same 2 pre-existing warnings) / 8 tests. `expo export` not re-run this pass (only TS/JS edits; last export exit 0).
  - Open: A21 web desktop tab bar not pinned, OS dark theme ignored; schedule step 3 + a real publish not driven through the UI; add-driver happy path not exercised (would create an account).
  - Follow-ups found while finishing the schedule flow: the form opened on today 06:30 (a departed slot) → defaults now roll to tomorrow after the first departure (`scheduleTripSchema.ts`); step 3's 3-line agency address was clipped at 54 px → multiline field min height 84 px (`Field.tsx`). Both re-checked on screen.
  - Housekeeping: deleting the two past-departure probe trips with SQL left three drivers' `status_note` pointing at "00:05 AM Kabul → Kandahar" (the projection only runs on schedule/edit). Their rows were recomputed from the real today trips; the API now reports "13:00 PM …" / "06:30 AM …" matching the board. No product delete endpoint exists, so this was an audit artefact, not an app path.
