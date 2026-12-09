# Decisions

Short notes on the main choices and why.

## Vite SPA, not Next.js (for now)

Everything useful in the app is behind a login and is highly interactive (timer,
answers, palette). Server rendering would add a server to run and little SEO value.
A static SPA can be hosted on any CDN. If public, indexable pages (exam pages,
free question sets) become important, a Next.js or SSR layer for those pages is
the next step; the feature folders and api layer would move over largely as-is.

## TanStack Query for server state, Zustand for client state

Exams, mocks, results and the question bank are server data: they need caching,
loading/error states, retries and invalidation, which Query handles. Zustand holds
only what the server doesn't own: the auth session and the in-progress exam answers.
Keeping the two apart avoids copying server data into a global store.

## Zod contracts at the edge

Every response is parsed with a zod schema in `api/client.ts`, and the TypeScript
types are inferred from the same schemas. A backend change shows up as one clear
`INVALID_RESPONSE` error instead of `undefined` errors deep in the UI. Login and
onboarding forms reuse zod for validation.

## One request function, normalised errors

All failures (network down, HTTP error, broken contract) become `ApiError(status, code, message)`,
so components handle one error type. The client gets the token and the 401 handler
through `configureAuth()` instead of importing the auth store, which keeps the
dependency one-way and the client easy to test.

## MSW as the mock backend

The same handlers serve the browser in dev and Node in tests, so the app and the
tests talk to the "backend" exactly the way they will talk to the real one: real
fetch calls, real URLs, real status codes. Switching to the real api is an env change.
In the browser the fake db is saved to `localStorage` so a refresh behaves like a real server.

## Server-side scoring, local answers

Questions are sent without correct answers and the server scores the submit
(+1 / −0.25), so answers can't be read from the network tab. While the test is
running, answers live in a persisted Zustand store on the device: no request per click,
works on a flaky connection, and survives a refresh. The timer counts down from the
server's `startedAt`, so reloading doesn't reset the clock. Submit is idempotent,
so a retry after a network error is safe.

## Folder rules

- `features/<name>` owns its pages, hooks and api calls
- features import from `api/` and `shared/`; using another feature's file is fine when it
  is clearly shared (the dashboard uses `mock-exam/api` and `MockCard`), but not page internals
- `shared/` has no business logic and never imports from features
- `app/` wires routes, layout and providers, and owns anything that spans features
  (sign-out clears both the auth session and in-progress exam answers, so it lives in `app/session.ts`)
- feature dependencies point one way, towards the core `auth` (who is logged in) and `exams`
  (the exam list); `auth` and `exams` import no other feature

## Performance

- Every page is a lazy route chunk; the exam screen chunk is ~7 kB
- MSW and the seed data are behind a dynamic import and not in the production build
- Libraries are split into their own chunks (`react`, `router`, `query`, `zod`, `forms`), set in
  `vite.config.ts`. App code at startup is about 12 kB, so a deploy that only changes app code
  doesn't make users re-download about 135 kB (gzipped) of libraries. `forms` (React Hook Form)
  loads only on the login and onboarding pages
- The timer lives in its own `TimerBar` component, so only it re-renders every second
- `QuestionPalette` is memoised and gets stable props
- Admin search is debounced (300 ms) and uses `keepPreviousData`, so paging doesn't flash
- No retries on 4xx, a 30 s default `staleTime`, and the exam list is cached for the session

## Assets and loading

- No images or web fonts: the only asset is an SVG favicon and the UI uses the system font stack,
  so there is nothing to download before text shows
- Tailwind generates only the classes the code uses (22 kB CSS, 5 kB gzipped)
- File names carry a content hash, so hosts can cache JS and CSS for a year and a deploy only
  replaces what changed
- Lighthouse CI checks the production build on a throttled mobile profile in every PR: performance,
  accessibility, best practices and SEO must stay at 90–95+, total JavaScript under 175 kB and the
  whole page under 245 kB. Current: 100 in all four, 159 kB JS, 166 kB in total

## Accessibility

Skip link, labelled landmarks, real radio inputs for options, `aria-describedby`
for field hints and errors, `aria-current` in the palette, `aria-live` warnings at
5 minutes and 1 minute, native `<dialog>` for the submit confirmation, 44 px touch targets,
and jsx-a11y in lint.

## Assumptions

- Exam patterns (100 questions, 120 minutes, −0.25) are demo values, not the official notification
- Demo mocks: a 20-question full mock (20 min) and a 5-question HP GK sectional per exam
- Login is email + password only; a real backend would add signup, password reset and token refresh
- The token is stored in `localStorage`; with a real backend an httpOnly cookie is safer
- The timer trusts the device clock against the server's `startedAt`; a large clock skew would be off
- If the time ran out while the user was away, the next start creates a new attempt
