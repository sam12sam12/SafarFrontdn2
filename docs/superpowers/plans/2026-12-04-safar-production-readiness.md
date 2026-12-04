# Safar Production Readiness Implementation Plan

> **For agentic workers:** execute inline (user pre-authorized; no approval gate). Steps use checkbox tracking.

**Goal:** Repair what the baseline proved is broken, and produce an evidence-backed readiness verdict for Passenger, Driver, Owner and the booking lifecycle.

**Architecture:** Expo Router app with TanStack Query over a Bun/Hono API and Postgres. Fixes stay in the existing layers (route → section → hook → query → api → backend service).

**Tech Stack:** Expo SDK 58 / RN 0.88 / Uniwind / TanStack Query v5 / better-auth; Bun + Hono + Drizzle + Postgres.

**Spec:** `docs/qa/readiness-audit.md` (Phase 0 baseline) plus the operator prompt v3.

## Global Constraints

- No new dependencies (TanStack devtools is already installed).
- Never weaken `requireAuth`, the dev-role header, or any guard to make testing easier.
- No redesign of working screens; tokens only; i18n key parity across `en`/`fa`/`ps`.
- No commit/push unless asked; no production data.
- Every "passed" needs evidence in `docs/qa/evidence/` or the audit log.

## Review Focus

- A gated action that silently does nothing when signed out (no redirect, no message).
- A mutation that reports success while the other role's view stays stale.
- Seat races that create two live bookings.
- RTL/dark-mode layout where a label clips or a control leaves the viewport.
- Filters that show the previous filter's rows as if current.

---

### Task 1: Prove or block the sign-in path end to end

**Files:** read `src/lib/auth/authClient.ts`, `src/app/(auth)/sign-in.tsx`, `src/hooks/useAuth.ts`.

**Interfaces:** consumes `authClient.signIn.social`; produces a verdict: session obtained, or blocked with the exact gate.

- [ ] Step 1: Load `/sign-in` signed out; confirm it renders and its Google action starts OAuth (network shows the authorize redirect).
- [ ] Step 2: If Google requires the user's account, stop and ask them to complete it in the shared browser; do not enter credentials.
- [ ] Step 3: On return, verify `get-session` returns a user and the app leaves the sign-in screen.
- [ ] Step 4: Write the verdict (session or blocked-at-Google) to the audit log with the observed status codes.

**Expected:** either a session row + cookie, or a documented blocker naming the exact step that needs the user.

### Task 2: Public passenger surface (signed-out)

**Files:** none (read-only audit); log to `docs/qa/readiness-audit.md`.

- [ ] Step 1: Visit `/passenger`, trip detail, seat map, about, driver profile; capture snapshot + console + network per screen.
- [ ] Step 2: Exercise every filter combination (direction, service, seats, date, sort) and clearing.
- [ ] Step 3: Force an error state (stop API) on the home screen; confirm error/empty handling and no blank screen.
- [ ] Step 4: Verify the welcome gate: first launch shows it, after Continue a reload does not; `safar.welcome.seen.v1` governs it.

**Expected:** no console errors, loading skeletons instead of blank flashes, filters return matching rows.

### Task 3: Booking lifecycle and seat integrity at the API

**Files:** none expected; backend tests only if a defect is found (Task 7).

- [ ] Step 1: Create a Kabul→Kandahar shared booking on a trip with a free seat; assert 201/200, seats, amount, `new` status, DB `booking_seats` row.
- [ ] Step 2: Create the reverse direction and a VIP booking; assert pricing differs correctly and front-seat price applies to seat 01.
- [ ] Step 3: Race the same seat with two concurrent requests; assert exactly one booking and a clear error for the loser.
- [ ] Step 4: Owner accepts a `new` booking; assert `confirmed` and that a fresh passenger read reflects it. Decline another; assert `cancelled` and the seat released (`released_at`).
- [ ] Step 5: Cancel a booking; assert the seat returns to the map. Rate a completed booking; assert the review appears on the driver and stats move.
- [ ] Step 6: Attempt an invalid transition (accept a non-`new` booking, rate before completion); assert a clean 4xx, no corruption.

**Expected:** one live seat per seat, derived amounts correct, no invalid transition accepted.

### Task 4: Role scoping matrix

- [ ] Step 1: For each role header, read passenger bookings, owner bookings, driver trips; assert 200 + only own rows.
- [ ] Step 2: Attempt a cross-role mutation (passenger cancels another's booking, driver mutates owner data); assert 403/404 without existence leak.
- [ ] Step 3: Re-run the production-env probe and record it.

**Expected:** every scoped read returns only its own data; unauthorized mutations are rejected.

### Task 5: TanStack Query evidence + devtools

**Files:** `src/app/_layout.tsx`.

- [ ] Step 1: Record key/endpoint/trigger/request count for the 10 main queries from the network panel.
- [ ] Step 2: Mount `ReactQueryDevtools` dev-only on web in the root layout.
- [ ] Step 3: Verify the overlay appears in dev and is absent from a production web export.
- [ ] Step 4: Decide the `useBookingsQuery(scope)` status-key question with evidence (client-side filtering is intended or not); change only if data is wrong.

**Expected:** dev-only devtools, no duplicate cache entries, no requests with undefined ids.

### Task 6: UI/UX at target viewports

- [ ] Step 1: Capture 390×844 and 360×800, light and dark, `en` and `ps` for home, trip, seats, bookings, owner board.
- [ ] Step 2: Fix only concrete defects found (clipping, overlap, contrast, touch target <44, RTL mirroring), tokens only.
- [ ] Step 3: Re-capture the fixed screens as before/after evidence.

**Expected:** no clipped labels, no tab-bar overlap, mirrored RTL controls.

### Task 7: i18n parity and backend tests for fixed defects

- [ ] Step 1: Compare key sets of `en.json`, `fa.json`, `ps.json`; list missing/extra keys.
- [ ] Step 2: Fix real parity gaps.
- [ ] Step 3: For any backend defect fixed, add a `bun test` that failed first.

### Task 8: Gates and report

- [ ] Step 1: `bunx tsc --noEmit`, `bunx biome check src`, `bun test`; backend equivalents if touched.
- [ ] Step 2: Re-walk every flow changed at its entry point.
- [ ] Step 3: Write the A–I report and the readiness verdict, with the unverified list.
