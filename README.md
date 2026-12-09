# Rozabhyas

Free daily practice and mock tests for Himachal Pradesh government exams
(HPRCA Patwari, Clerk, JOA IT; JOA Accounts coming soon). Mobile-first, English UI.

## Features

- Email login with role-based access (student / admin)
- Onboarding: pick an exam, optional exam date, daily time, weak subjects
- Dashboard with exam summary, quick-start mocks and recent results
- Mock exam screen: server-anchored timer with auto-submit, question palette,
  mark for review, answers kept across page refresh, submit confirmation
- Result page: score with negative marking, accuracy, subject-wise table,
  answer review with explanations and a wrong/skipped filter
- Admin question bank: debounced search, subject/status filters, pagination,
  filters stored in the URL
- Loading, empty and error (with retry) states on every data screen

## Stack

React 19, TypeScript (strict, `noUncheckedIndexedAccess`), Vite, React Router,
TanStack Query, Zustand, React Hook Form + Zod, Tailwind CSS v4, MSW,
Vitest + Testing Library, Playwright, ESLint (typescript-eslint, react-hooks,
jsx-a11y) + Prettier.

## Setup

Needs Node 22 (`nvm use`).

```bash
npm install
npm run dev        # http://localhost:5173 with the mock api
```

Demo login: any email with a 6+ character password. An email starting with
`admin@` (e.g. `admin@rozabhyas.in`) is an admin and lands on the question bank.

## Scripts

| Script                  | What it does                                   |
| ----------------------- | ---------------------------------------------- |
| `npm run dev`           | Dev server, MSW mock api on                    |
| `npm run build`         | Typecheck and production build to `dist/`      |
| `npm run preview`       | Serve the production build                     |
| `npm run lint`          | ESLint                                         |
| `npm run format`        | Prettier write                                 |
| `npm run format:check`  | Prettier check (used in CI)                    |
| `npm run typecheck`     | `tsc -b`                                       |
| `npm test`              | Unit and integration tests (Vitest)            |
| `npm run test:coverage` | Tests with a v8 coverage report in `coverage/` |
| `npm run e2e`           | Playwright, desktop and mobile Chrome          |

## Architecture

```
src/
  api/          client.ts (fetch wrapper, ApiError), contracts.ts (zod schemas + types)
  app/          routes, layout, query client, app providers
  features/
    auth/       login page, auth store, route guards, session wiring
    onboarding/ form, schema, api
    dashboard/  dashboard page
    exams/      exam list query
    mock-exam/  mock list, instructions, exam screen, timer, palette, results, attempt store
    admin-questions/ question bank page and query
  shared/       ui components (Button, TextField, states, PageHeader) and lib (formatters, debounce)
  mocks/        msw handlers, in-memory db, seed data
  test/         test setup, render helper, journey tests
e2e/            playwright specs
```

Each feature owns its pages, hooks and api calls. Features may import from
`api/` and `shared/`; `shared/` never imports from features.

Data flows in one direction:

```
page  ->  hook (useQuery / useMutation)  ->  service (features/*/api.ts)  ->  api/client.ts  ->  backend or MSW
```

- **page**: renders states, no fetch calls
- **hook**: caching, invalidation, loading/error state (TanStack Query)
- **service**: one small function per endpoint with its zod schema
- **client**: base URL, token, envelope, error normalisation, contract check

Server state lives in TanStack Query. Client-only state lives in Zustand:
the auth session and in-progress exam answers, both persisted to `localStorage`.

## API contract

All responses use an envelope: `{ "data": ... }` on success,
`{ "error": { "code", "message" } }` on failure. Auth is `Authorization: Bearer <token>`.

| Method | Path                         | Body / query                                       | Returns                                                 |
| ------ | ---------------------------- | -------------------------------------------------- | ------------------------------------------------------- |
| POST   | `/auth/login`                | `{ email, password }`                              | `{ token, user }`                                       |
| GET    | `/exams`                     |                                                    | `Exam[]`                                                |
| POST   | `/onboarding`                | `{ examId, examDate, dailyMinutes, weakSubjects }` | `User`                                                  |
| GET    | `/mocks?examId=`             |                                                    | `MockSummary[]`                                         |
| POST   | `/mocks/:mockId/start`       |                                                    | `StartMockResponse` (no answers)                        |
| POST   | `/mocks/sessions/:id/submit` | `{ answers: [{ questionId, chosen, marked }] }`    | `MockResult`                                            |
| GET    | `/mocks/sessions/:id/review` |                                                    | `MockResult`                                            |
| GET    | `/admin/questions`           | `search, subject, status, page, pageSize`          | `{ items, page, pageSize, total }` (403 for non-admins) |

Schemas and types are in `src/api/contracts.ts`. Two behaviours the frontend relies on:

- `start` returns the same open session for the same user and mock (this is what makes refresh resume)
- `submit` is idempotent: a second submit returns the first result

## Environments

| File               | `VITE_API_BASE_URL`        | `VITE_ENABLE_MOCKS` |
| ------------------ | -------------------------- | ------------------- |
| `.env.development` | `/api`                     | `true`              |
| `.env.production`  | `https://api.rozabhyas.in` | `false`             |

See `.env.example`. Put local overrides in `.env.local` (git-ignored).
MSW is loaded with a dynamic import behind a literal env check, so it is not in the production bundle.

## Connecting the real backend

1. Set `VITE_API_BASE_URL` to the backend URL and `VITE_ENABLE_MOCKS=false`
   (in `.env.local` for local work).
2. Make sure the backend follows the envelope and the contract table above,
   and allows CORS from the frontend origin.
3. Any field mismatch shows up as an `INVALID_RESPONSE` error and is logged in
   dev with the zod issues, so contract drift is easy to spot.
4. A `401` from any endpoint logs the user out and clears cached data.

## Testing

- **Unit**: api client (envelope, token, errors, invalid response, 401, network),
  formatters, onboarding schema, attempt store, timer hook (fake timers), question palette.
- **Integration**: the full student journey through the real routes with MSW in Node
  (login validation, onboarding, sectional mock with q1 right and q2 wrong, score 0.75 / 5),
  admin filtering and pagination, students blocked from the admin page.
- **E2E**: Playwright on desktop and Pixel 7, including a page reload in the middle of an exam.

```bash
npm test
npm run test:coverage
npx playwright install chromium   # first time only
npm run e2e
```

Stop any running `npm run dev` before `npm run e2e`; Vite allows only one dev server per project.

CI (`.github/workflows/ci.yml`) runs format check, lint, typecheck, tests with
coverage and build, then the Playwright job.
