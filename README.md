# Rozabhyas

[![CI](https://github.com/Shubhamgarg1072/rozabhyas-web/actions/workflows/ci.yml/badge.svg)](https://github.com/Shubhamgarg1072/rozabhyas-web/actions/workflows/ci.yml)
![React](https://img.shields.io/badge/React-19-61dafb)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6)
![Vite](https://img.shields.io/badge/Vite-8-646cff)
![Node](https://img.shields.io/badge/Node-%3E%3D22-339933)

**Rozabhyas** (रोज़ अभ्यास, "daily practice") is a free, mobile-first web app for
daily practice and mock tests for Himachal Pradesh government exams:
**HPRCA Patwari, Clerk and JOA IT** (JOA Accounts is listed as _coming soon_).

This repository is the **frontend**. It runs on its own today against a built-in
mock backend (MSW), and is ready to point at a real API with one env change.

---

## Contents

- [Features](#features)
- [Quick start](#quick-start)
- [Demo accounts](#demo-accounts)
- [How the app works](#how-the-app-works)
- [Pages and routes](#pages-and-routes)
- [Tech stack](#tech-stack)
- [Project structure](#project-structure)
- [Architecture](#architecture)
- [API contract](#api-contract)
- [Mock backend and seed data](#mock-backend-and-seed-data)
- [Environments](#environments)
- [Connecting the real backend](#connecting-the-real-backend)
- [Scripts](#scripts)
- [Testing](#testing)
- [CI](#ci)
- [Deployment](#deployment)
- [Performance](#performance)
- [Accessibility](#accessibility)
- [Troubleshooting](#troubleshooting)
- [Known limitations and roadmap](#known-limitations-and-roadmap)
- [Git workflow and contributing](#git-workflow-and-contributing)
- [Further reading](#further-reading)

---

## Features

**For students**

- Email login with role-based access (student / admin)
- Onboarding: pick an exam, optional exam date, daily study time and weak subjects
- Dashboard with exam summary, exam countdown, quick-start mocks and recent results
- Mock list per exam: full mocks and sectional mocks, with the last score
- Instructions page before every mock (questions, duration, marking scheme)
- Mock exam screen
  - countdown timer anchored to the server's start time, with auto-submit at zero
  - question palette showing answered / not answered / marked for review / current
  - mark for review, clear, previous, and save & next
  - answers kept on the device, so a page refresh or flaky network loses nothing
  - warnings at 5 minutes and 1 minute left
  - submit confirmation dialog showing how many questions are answered
- Result page: score with negative marking, accuracy, correct / wrong / skipped counts,
  subject-wise table, and a full answer review with explanations and a
  "wrong / skipped only" filter

**For admins**

- Question bank: debounced search, subject and status filters, pagination
- Filters are stored in the URL, so a filtered view can be bookmarked or shared
- Students who open the admin page get a "not allowed" screen

**Everywhere**

- Loading skeletons, empty states, and error states with a retry button on every data screen
- Works on small phones first, scales up to desktop
- Keyboard and screen-reader friendly (see [Accessibility](#accessibility))

---

## Quick start

Requirements: **Node 22** (there is an `.nvmrc`) and npm.

```bash
git clone https://github.com/Shubhamgarg1072/rozabhyas-web.git
cd rozabhyas-web
nvm use            # switches to Node 22
npm install
npm run dev        # http://localhost:5173
```

The dev server starts with the **mock API turned on**, so no backend is needed.

---

## Demo accounts

There are no fixed accounts. The mock backend accepts **any email with a password of
6 or more characters**.

| Role    | Example login                     | Where you land                                |
| ------- | --------------------------------- | --------------------------------------------- |
| Student | `student@example.com` / `secret1` | Onboarding the first time, then the dashboard |
| Admin   | `admin@rozabhyas.in` / `secret1`  | Admin question bank                           |

Any email that starts with `admin@` is treated as an admin.

---

## How the app works

```
Login ─► Onboarding (first time) ─► Dashboard ─► Mock list ─► Instructions ─► Exam ─► Result
                                                                                     └─► Answer review
Admin login ─► Question bank
```

1. **Login.** The server returns a token and the user. The session is saved in
   `localStorage`, so a refresh keeps you logged in.
2. **Onboarding.** New students choose their exam and preferences once. Until that is
   done, every student page redirects to onboarding.
3. **Starting a mock.** `POST /mocks/:mockId/start` returns the questions **without the
   correct answers** and a `startedAt` time. Starting the same mock again while a session
   is open returns the same session, which is how a refresh resumes the test.
4. **During the test.** Answers and "marked for review" flags are kept in a persisted
   store on the device. No request is sent per click.
5. **Submit.** All answers go to the server in one request. The server scores them and
   returns the result. Submit is idempotent: sending it twice returns the first result,
   so retrying after a network error is safe. When the timer hits zero the test is
   submitted automatically.
6. **Result.** Score, accuracy, subject breakdown and review with explanations, loaded
   from `GET /mocks/sessions/:id/review`.

### Scoring

| Answer  | Marks |
| ------- | ----- |
| Correct | +1    |
| Wrong   | −0.25 |
| Skipped | 0     |

Example: 1 right and 1 wrong out of 5 gives `1 − 0.25 = 0.75 / 5`.
Scoring happens on the server only; the browser never sees the answer key before submitting.

---

## Pages and routes

| Route                    | Page              | Who can open it                    |
| ------------------------ | ----------------- | ---------------------------------- |
| `/login`                 | Login             | Everyone                           |
| `/onboarding`            | Onboarding form   | Logged-in users                    |
| `/`                      | Dashboard         | Logged-in, onboarded               |
| `/mocks`                 | Mock list         | Logged-in, onboarded               |
| `/mocks/:mockId`         | Instructions      | Logged-in, onboarded               |
| `/mocks/:mockId/attempt` | Exam screen       | Logged-in, onboarded (no main nav) |
| `/results/:sessionId`    | Result and review | Logged-in, onboarded               |
| `/admin/questions`       | Question bank     | Admins only                        |
| `*`                      | Not found         | Logged-in users                    |

Route guards live in `src/features/auth/guards.tsx`:
`RequireAuth` → `RequireOnboarding` / `RequireAdmin`. The exam screen is rendered
outside the main layout so there are fewer ways to leave a test by accident.

---

## Tech stack

| Area                     | Choice                                                       |
| ------------------------ | ------------------------------------------------------------ |
| UI                       | React 19, Tailwind CSS v4                                    |
| Language                 | TypeScript (strict, `noUncheckedIndexedAccess`)              |
| Build / dev              | Vite 8                                                       |
| Routing                  | React Router (data router, lazy routes)                      |
| Server state             | TanStack Query v5                                            |
| Client state             | Zustand (with `persist`)                                     |
| Forms                    | React Hook Form + Zod                                        |
| API contracts            | Zod schemas, TypeScript types inferred from them             |
| Mock backend             | MSW (browser in dev, Node in tests)                          |
| Unit / integration tests | Vitest + Testing Library + jsdom                             |
| E2E tests                | Playwright (desktop Chrome and Pixel 7)                      |
| Lint / format            | ESLint (typescript-eslint, react-hooks, jsx-a11y) + Prettier |
| CI                       | GitHub Actions                                               |

---

## Project structure

```
.
├── .github/
│   ├── workflows/ci.yml          # format, lint, typecheck, tests, build, e2e
│   └── pull_request_template.md
├── docs/
│   └── decisions.md              # why things are built the way they are
├── e2e/
│   ├── journey.spec.ts           # Playwright: full student journey incl. reload mid-exam
│   └── a11y.spec.ts              # Playwright + axe: accessibility scan of every screen
├── public/
│   ├── mockServiceWorker.js      # MSW service worker (dev only)
│   └── robots.txt
├── src/
│   ├── main.tsx                  # entry: starts MSW in dev if enabled, mounts the app
│   ├── index.css                 # Tailwind entry and theme
│   ├── api/
│   │   ├── client.ts             # fetch wrapper: base URL, token, envelope, ApiError, zod check
│   │   ├── client.test.ts
│   │   └── contracts.ts          # zod schemas and inferred types for every endpoint
│   ├── app/
│   │   ├── App.tsx               # providers (Query client, router)
│   │   ├── Layout.tsx            # header, nav, skip link, main landmark
│   │   ├── routes.tsx            # route tree, guards, lazy pages
│   │   ├── session.ts            # sign-out and auth wiring for the api client (spans features)
│   │   ├── queryClient.ts        # Query defaults (staleTime, retry rules)
│   │   └── RouteError.tsx        # route error and 404 screens
│   ├── features/
│   │   ├── auth/                 # LoginPage, authStore, guards, api
│   │   ├── onboarding/           # OnboardingPage, zod schema (+ tests), api
│   │   ├── dashboard/            # DashboardPage
│   │   ├── exams/                # exam list query
│   │   ├── mock-exam/            # MockList, Instructions, Exam, Result pages,
│   │   │                         # QuestionCard, QuestionPalette, TimerBar,
│   │   │                         # useMockTimer, attemptStore (+ tests), api
│   │   └── admin-questions/      # QuestionBankPage, api
│   ├── shared/
│   │   ├── components/           # Button, TextField, PageHeader, TableScroll, loading/empty/error states
│   │   └── lib/                  # formatters (+ tests), useDebouncedValue
│   ├── mocks/
│   │   ├── handlers.ts           # MSW request handlers, server-side scoring
│   │   ├── db.ts                 # in-memory db (persisted to localStorage in the browser)
│   │   ├── data.ts               # seed exams, questions and mocks
│   │   ├── browser.ts            # MSW worker for dev
│   │   └── server.ts             # MSW server for Vitest
│   └── test/
│       ├── setup.ts              # jest-dom, MSW server lifecycle
│       ├── renderApp.tsx         # renders the real router for integration tests
│       ├── helpers.ts            # shared test steps (log in, mark onboarded)
│       ├── journey.test.tsx      # integration tests through real routes
│       └── screenStates.test.tsx # loading/error/empty states, session expiry, 404
├── .env.development / .env.production / .env.example
├── lighthouserc.json             # Lighthouse CI score minimums and size budgets
├── playwright.config.ts
├── vite.config.ts                # Vite + Vitest config, `@/` path alias
└── eslint.config.js
```

**Folder rules**

- `features/<name>` owns its pages, hooks and api calls.
- Features import from `api/` and `shared/`. Using another feature's clearly shared piece is
  fine (the dashboard uses `mock-exam/api` and `MockCard`), but not its page internals.
- `shared/` has no business logic and never imports from features.
- `app/` wires routes, layout and providers.
- Import with the `@/` alias, e.g. `import { Button } from "@/shared/components/Button"`.

---

## Architecture

Data flows in one direction:

```
page  ─►  hook (useQuery / useMutation)  ─►  service (features/*/api.ts)  ─►  api/client.ts  ─►  backend or MSW
```

| Layer   | Responsibility                                                                |
| ------- | ----------------------------------------------------------------------------- |
| page    | Renders loading / empty / error / data states. No fetch calls.                |
| hook    | Caching, invalidation, loading and error state (TanStack Query).              |
| service | One small function per endpoint, paired with its zod schema.                  |
| client  | Base URL, auth token, response envelope, error normalisation, contract check. |

**State**

- **Server state** (exams, mocks, results, question bank) lives only in TanStack Query.
- **Client state** lives in Zustand and is persisted to `localStorage`:
  - `rozabhyas-auth`: the session (token and user)
  - `rozabhyas-attempts`: in-progress exam answers and review marks

**Errors**

Every failure (network down, HTTP error, response that doesn't match the contract) becomes
one `ApiError(status, code, message)`, so components handle a single error type.
A `401` from any endpoint logs the user out and clears cached data. The client receives the
token and the 401 handler through `configureAuth()` instead of importing the auth store,
which keeps dependencies one-way and the client easy to test.

---

## API contract

Every response uses an envelope:

```jsonc
// success
{ "data": { /* ... */ } }

// failure
{ "error": { "code": "UNAUTHORIZED", "message": "Please log in again" } }
```

Authenticated requests send `Authorization: Bearer <token>`.

| Method | Path                         | Body / query                                       | Returns                                                 |
| ------ | ---------------------------- | -------------------------------------------------- | ------------------------------------------------------- |
| POST   | `/auth/login`                | `{ email, password }`                              | `{ token, user }`                                       |
| GET    | `/exams`                     |                                                    | `Exam[]`                                                |
| POST   | `/onboarding`                | `{ examId, examDate, dailyMinutes, weakSubjects }` | `User`                                                  |
| GET    | `/mocks?examId=`             |                                                    | `MockSummary[]`                                         |
| POST   | `/mocks/:mockId/start`       |                                                    | `StartMockResponse` (questions without answers)         |
| POST   | `/mocks/sessions/:id/submit` | `{ answers: [{ questionId, chosen, marked }] }`    | `MockResult`                                            |
| GET    | `/mocks/sessions/:id/review` |                                                    | `MockResult`                                            |
| GET    | `/admin/questions`           | `search, subject, status, page, pageSize`          | `{ items, page, pageSize, total }` (403 for non-admins) |

All schemas and types are in [`src/api/contracts.ts`](src/api/contracts.ts).

Two behaviours the frontend depends on:

- `start` returns the **same open session** for the same user and mock (this is what makes refresh resume work).
- `submit` is **idempotent**: a second submit returns the first result.

---

## Mock backend and seed data

In development and in tests, [MSW](https://mswjs.io) intercepts real `fetch` calls and answers
them from `src/mocks/`. The app and the tests talk to it exactly as they would to a real server:
real URLs, real status codes.

**Seed data** (`src/mocks/data.ts`)

| Exam               | Status      | Exam date  |
| ------------------ | ----------- | ---------- |
| HPRCA Patwari      | active      | 2027-03-14 |
| HPRCA Clerk        | active      | not set    |
| HPRCA JOA IT       | active      | 2027-05-09 |
| HPRCA JOA Accounts | coming soon | not set    |

- Subjects: HP GK, General Knowledge, Reasoning, Maths, English, Hindi, Computer
- Each active exam has two mocks:
  - **Demo Full Mock 1**: 20 questions, 20 minutes
  - **HP GK Sectional 1**: 5 questions, 5 minutes
- The question bank has questions in `draft`, `in_review` and `published` status for admin filtering
- The exam pattern (100 questions, 120 minutes, −0.25) is demo data, not the official notification

**Persistence:** in the browser the fake database is saved to `localStorage` under
`rozabhyas-mock-db`, so a refresh behaves like a real server. In tests it starts fresh each time.

---

## Environments

| File               | `VITE_API_BASE_URL`        | `VITE_ENABLE_MOCKS` |
| ------------------ | -------------------------- | ------------------- |
| `.env.development` | `/api`                     | `true`              |
| `.env.production`  | `https://api.rozabhyas.in` | `false`             |

- See `.env.example` for what each variable means.
- Put local overrides in `.env.local` (git-ignored).
- MSW is loaded with a dynamic import behind a literal env check, so it is **not included in
  the production bundle**.
- These files hold no secrets. Anything starting with `VITE_` ends up in the browser bundle,
  so never put secrets in them.

---

## Connecting the real backend

1. Set `VITE_API_BASE_URL` to the backend URL and `VITE_ENABLE_MOCKS=false`
   (in `.env.local` for local work).
2. Make sure the backend follows the envelope and the [contract table](#api-contract),
   and allows CORS from the frontend's origin.
3. Any field mismatch shows up as an `INVALID_RESPONSE` error and is logged in dev with the
   zod issues, so contract drift is easy to spot.
4. A `401` from any endpoint logs the user out and clears cached data.

---

## Scripts

| Script                  | What it does                                                                             |
| ----------------------- | ---------------------------------------------------------------------------------------- |
| `npm run dev`           | Dev server on port 5173, MSW mock API on                                                 |
| `npm run build`         | Typecheck and production build to `dist/`                                                |
| `npm run preview`       | Serve the production build locally                                                       |
| `npm run lint`          | ESLint                                                                                   |
| `npm run format`        | Prettier, write changes                                                                  |
| `npm run format:check`  | Prettier, check only (used in CI)                                                        |
| `npm run typecheck`     | `tsc -b`                                                                                 |
| `npm test`              | Unit and integration tests (Vitest)                                                      |
| `npm run test:coverage` | Tests with a v8 coverage report in `coverage/`                                           |
| `npm run e2e`           | Playwright, desktop and mobile Chrome                                                    |
| `npm run lighthouse`    | Production build + Lighthouse CI (mobile), fails below the limits in `lighthouserc.json` |

---

## Testing

| Level       | What is covered                                                                                                                                                                                                                                                                                                                      |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Unit        | API client (envelope, token, errors, invalid response, 401, network failure), query retry rule, formatters, onboarding schema, attempt store, timer hook and timer warnings (fake timers), question palette, route error screen                                                                                                      |
| Integration | Full student journey through the real routes with MSW in Node: login validation, onboarding, a sectional mock with q1 right and q2 wrong (score 0.75 / 5); admin filtering and pagination; students blocked from the admin page; mock list loading, error with retry, and empty states; logout on an expired session (401); 404 page |
| E2E         | Playwright on desktop Chrome and Pixel 7, including a page reload in the middle of an exam, plus axe accessibility scans of every screen                                                                                                                                                                                             |

`npm run test:coverage` fails if coverage drops below 90% statements and lines, 85% branches
and functions (set in `vite.config.ts`). `src/mocks/` is left out: it is the stand-in backend
that the real API replaces.

```bash
npm test
npm run test:coverage
npx playwright install chromium   # first time only
npm run e2e
```

Stop any running `npm run dev` before `npm run e2e`: Playwright starts its own dev server
and Vite allows only one per project.

---

## CI

[`.github/workflows/ci.yml`](.github/workflows/ci.yml) runs on every push to `main` and on every pull request:

1. **checks**: `npm ci` → format check → lint → typecheck → tests with coverage → build
   (coverage is uploaded as an artifact)
2. **e2e** (after checks pass): installs Chromium and runs Playwright
   (the report is uploaded if it fails)
3. **lighthouse** (after checks pass): builds for production and runs Lighthouse CI on a
   throttled mobile profile. Fails if performance, accessibility, best practices or SEO drop
   below their minimums, or if the JavaScript or page size goes over budget (see
   `lighthouserc.json`). The reports are uploaded as an artifact

Pull requests use the template in `.github/pull_request_template.md`.

---

## Deployment

The app builds to static files, so it can be hosted on any static host or CDN
(Netlify, Vercel, Cloudflare Pages, S3 + CloudFront, GitHub Pages, nginx).

```bash
npm run build     # output in dist/
npm run preview   # check the build locally
```

Two things to set up on the host:

- **SPA fallback**: serve `index.html` for unknown paths, so deep links like
  `/results/abc` work on refresh.
- **Env at build time**: `VITE_*` values are baked in during `npm run build`, so set them
  in the host's build settings (or edit `.env.production`).

---

## Performance

Lighthouse on the production build, mobile profile (checked in CI on every PR):

| Performance | Accessibility | Best practices | SEO | JavaScript | Total page |
| ----------- | ------------- | -------------- | --- | ---------- | ---------- |
| 100         | 100           | 100            | 100 | 159 kB     | 166 kB     |

- Every page is a lazy route chunk; the exam screen chunk is about 7 kB
- MSW and the seed data are behind a dynamic import and not in the production build
- Libraries are split into their own chunks (`react`, `router`, `query`, `zod`, `forms`), set in
  `vite.config.ts`. App code at startup is about 12 kB, so a deploy that only changes app code
  doesn't make users re-download about 135 kB (gzipped) of libraries. `forms` (React Hook Form)
  loads only on the login and onboarding pages
- The timer lives in its own `TimerBar` component, so only it re-renders every second
- `QuestionPalette` is memoised and gets stable props
- Admin search is debounced (300 ms) and uses `keepPreviousData`, so paging doesn't flash
- No retries on 4xx, a 30 s default `staleTime`, and the exam list is cached for the session
- No images or web fonts (SVG favicon, system fonts); content-hashed file names for long caching

---

## Accessibility

- Skip link and labelled landmarks
- Real radio inputs for answer options
- `aria-describedby` for field hints and errors
- `aria-current` on the current question in the palette
- `aria-live` announcements at 5 minutes and 1 minute left
- Native `<dialog>` for the submit confirmation
- 44 px minimum touch targets
- Wide tables scroll inside a labelled, keyboard-focusable region (`TableScroll`)
- `eslint-plugin-jsx-a11y` in lint
- Automated [axe](https://github.com/dequelabs/axe-core) checks in Playwright (`e2e/a11y.spec.ts`):
  every screen, including error, empty and dialog states, must have no serious or critical
  WCAG 2.1 A/AA violations on desktop and mobile

---

## Troubleshooting

| Problem                                     | Fix                                                                                                                                                                          |
| ------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Demo data looks stale or broken             | In DevTools → Application → Local Storage, delete `rozabhyas-mock-db` (fake server), `rozabhyas-attempts` (in-progress answers) and `rozabhyas-auth` (session), then reload. |
| Requests fail with "Failed to fetch" in dev | Check `VITE_ENABLE_MOCKS=true` and that `public/mockServiceWorker.js` exists. Regenerate it with `npx msw init public`.                                                      |
| `npm run e2e` says the port is in use       | Stop `npm run dev` first.                                                                                                                                                    |
| Playwright can't find a browser             | Run `npx playwright install chromium`.                                                                                                                                       |
| Wrong Node version errors                   | Run `nvm use` (Node 22).                                                                                                                                                     |
| `INVALID_RESPONSE` errors                   | The backend's response doesn't match `src/api/contracts.ts`. The zod issues are logged in the dev console.                                                                   |

---

## Known limitations and roadmap

Current limitations (by design for this version):

- The backend is mocked; there is no real API yet
- Login is email + password only: no signup, password reset or token refresh
- The token is stored in `localStorage`; with a real backend an httpOnly cookie is safer
- The timer trusts the device clock against the server's `startedAt`; a large clock skew would be off
- Exam patterns and questions are demo values
- The UI is English only (exam names also carry Hindi labels in the data)

Possible next steps:

- Connect the real backend
- Signup, password reset and token refresh
- Daily practice sets and progress tracking over time
- Hindi UI
- Server-rendered public pages (exam info, free question sets) for SEO, if needed
- Admin: create and edit questions, publish workflow

---

## Git workflow and contributing

Every change goes through its own branch and a pull request. `main` is protected: it only
accepts merges from pull requests whose CI jobs (`checks`, `e2e`, `lighthouse`) have passed.

**Branches** are named by the kind of change:

| Prefix                   | For                                | Example                        |
| ------------------------ | ---------------------------------- | ------------------------------ |
| `feature/`               | new user-facing functionality      | `feature/mock-exam`            |
| `fix/`                   | bug fixes                          | `fix/timer-skew`               |
| `perf/`                  | performance                        | `perf/vendor-chunks`           |
| `test/`                  | tests only                         | `test/coverage-and-thresholds` |
| `refactor/`              | code changes without new behaviour | `refactor/app-session-wiring`  |
| `docs/`, `ci/`, `chore/` | docs, pipeline, tooling            | `docs/git-workflow`            |

**Commits** follow [Conventional Commits](https://www.conventionalcommits.org):
`type(scope): what changed`, e.g. `fix(a11y): make scrollable tables keyboard-focusable`.

**Steps**

1. Branch from an up-to-date `main`: `git checkout -b feature/<short-name>`
2. Make the change, following the [folder rules](#project-structure)
3. Before pushing, run:
   ```bash
   npm run format && npm run lint && npm run typecheck && npm run test:coverage
   ```
4. Open a pull request. Fill in the template (what, how to test, checklist)
5. Merge with a merge commit once CI passes. Merged branches are kept, so each feature's branch
   stays visible next to its pull request; do not commit to a branch after it is merged

**History note.** This repository's history was rebuilt on 2026-12-09 so that each feature
lands through its own pull request. PRs #1–#12 were recreated that day from the original
commits, which keep their original dates (2026-12-04 to 2026-12-09); each of those PRs names the
commit it came from. PRs #10–#12 had first been merged as pull requests, after CI passed, in the
original repository, which is archived. From PR #13 on, pull requests were opened as the work
was done.

---

## Further reading

- [`docs/decisions.md`](docs/decisions.md): why it is built this way (Vite SPA vs Next.js,
  Query + Zustand, zod contracts, MSW, server-side scoring, folder rules, assumptions)
