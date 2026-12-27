# EduBridge AI Site Audit

Date: 2026-12-27

## Overall status

**Partially working.** The frontend builds, the API starts, Supabase Auth and Gemini are reachable, and the four database tables accept zero-row schema checks. The authenticated student journey, live RLS isolation, and account deletion were not exercised because no dedicated test account or Supabase service-role credential was available.

## Page review estimates

Scores are estimates based on source inspection; a full browser and assistive-technology review was not available.

| Area | Score | Evidence |
| --- | ---: | --- |
| SEO | 9/10 | Title is 39 characters; description is 73 characters; HTML language and viewport are present. Pages render client-side. |
| Content | 9/10 | Landing page explains the student journey and advisory nature of AI guidance; no lorem ipsum was found. |
| Conversion | 7/10 | Clear registration and exploration actions; no support/contact route or verified trust evidence. |
| Accessibility | 8/10 | Form labels and visible focus styles exist; control contrast and screen-reader behavior were not measured. |
| Technical | 9/10 | React/Vite build passes; responsive CSS has three media breakpoints; runtime browser console and device checks remain untested. |

## Feature status

Statuses use only PASS, FAIL, BLOCKED, and NOT TESTED.

| Feature | Status | Evidence | Problem / limit |
| --- | --- | --- | --- |
| Frontend | PASS | Vite production build succeeds; routes and form actions are present in source. | Browser console and interactive route checks were not run. Styling is custom CSS, not Tailwind as listed in the audit brief. |
| Backend | PASS | API starts on port 4000; `/api/health` returns 200; private routes reject missing sessions. | Authenticated data paths need a test user. |
| Supabase | BLOCKED | Auth settings returned 200; zero-row requests accepted all expected columns for four tables. | RLS metadata, foreign-key/index state, and writes were not verified live. PostgREST schema discovery was not available to the anon role. |
| Authentication | BLOCKED | Supabase reports email authentication enabled; invalid/missing sessions are rejected with 401. | Registration, password login, session persistence, and logout were not exercised with a dedicated account. |
| Google OAuth | NOT TESTED | Supabase Auth settings report Google provider disabled; no Google OAuth flow exists in client source. | Enable/configure Google in Supabase before adding or testing this flow. |
| Gemini AI | NOT TESTED | A read-only lookup for `gemini-2.5-flash` returned 200; the key is not present in the browser bundle. | No generation call was made, so structured model output and quota/rate-limit behavior remain unverified. |
| Student profile | BLOCKED | Profile schema validation tests pass; route is protected. | No authenticated read/write/persistence test. |
| Career recommendations | NOT TESTED | Request and output schemas are validated; AI route is authenticated and rate-limited. | No generation request was made. |
| Career reports | BLOCKED | Ownership filters are present in API source. | Authenticated save/list/detail flow not exercised. |
| Learning roadmap | BLOCKED | Roadmap schema validation and ownership checks are present. | Generation, persistence, and revisit flow not exercised. |
| Progress tracking | BLOCKED | Status schema accepts the three required states; ownership/item checks are present. | No authenticated progress update or refresh-persistence test. |
| Dashboard | BLOCKED | Data aggregation route is present and protected. | No authenticated dashboard response was tested. |
| Security | BLOCKED | Environment ignore patterns are present; no Gemini key was found in built JS; no service-role key is configured in client env. | Live RLS cross-user isolation and Git history could not be inspected. Workspace has no `.git` metadata. |
| Responsive design | NOT TESTED | Three responsive breakpoints are defined in CSS. | Desktop/tablet/mobile browser rendering was not tested. |

## API testing report

| Endpoint | Result | Evidence / limitation |
| --- | --- | --- |
| `GET /api/health` | PASS — 200 | Live local request and automated test. |
| `GET /api/profile` | PASS — 401 without session | Expected auth guard; authenticated read not tested. |
| `PUT /api/profile` | PASS — 401 without session | Expected auth guard; authenticated write not tested. |
| `POST /api/career/recommendations` | PASS — 401 without session | Expected auth guard; generation not tested. |
| `POST /api/career/roadmap` | PASS — 401 without session | Expected auth guard; generation not tested. |
| `GET /api/career/reports` | PASS — 401 without session | Expected auth guard; authenticated list not tested. |
| `GET /api/career/reports/:id` | PASS — 401 without session | Expected auth guard; owned report retrieval not tested. |
| `GET /api/roadmaps/:id` | PASS — 401 without session | Expected auth guard; owned roadmap retrieval not tested. |
| `GET /api/progress` | PASS — 401 without session | Expected auth guard; authenticated list not tested. |
| `PATCH /api/progress/:id` | PASS — 401 without session | Expected auth guard; authenticated update not tested. |
| `GET /api/dashboard` | PASS — 401 without session | Expected auth guard; authenticated aggregation not tested. |
| `POST /api/account/delete` | PASS — 401 without session | Expected auth guard. Authorized deletion is blocked because no service-role key is configured; no deletion was attempted. |

Local CORS preflight checks passed for `localhost:5173` and `127.0.0.1:5174`; an unapproved remote origin was denied. In production, set `NODE_ENV=production` and configure `CLIENT_ORIGIN`. Global API limiting is 90 requests/minute; AI generation routes are limited to 6 requests/minute per IP.

## Database report

Read-only Supabase checks returned 200 for zero-row requests using the expected columns:

- `profiles`: `id`, `user_id`, `education`, `study_area`, `academic_background`, `interests`, `skills`, `goals`, `language`, `budget_range`, `updated_at`.
- `career_reports`: `id`, `user_id`, `input_snapshot`, `result_json`, `provider`, `created_at`.
- `roadmaps`: `id`, `user_id`, `career_report_id`, `career_title`, `roadmap_json`, `created_at`.
- `roadmap_progress`: `id`, `user_id`, `roadmap_id`, `item_id`, `status`, `updated_at`.

The migration defines UUID primary keys, cascading auth/user relationships, one profile per user, report/roadmap/progress foreign keys, three owner-oriented indexes, and RLS owner policies on all four tables. Those policies and relationships were inspected in source but not independently verified against `pg_policies` or through two authenticated accounts. No user rows were requested or printed.

## Security report

- `.env` and nested `.env` files match ignore rules; `.env.example` is explicitly unignored and contains placeholders.
- The root `.env` is absent. The existing `client/.env` has the public Supabase variables and a non-prefixed Gemini key; the backend now reads the Gemini key locally without putting it in browser code.
- The configured public Supabase URL/anon key are present in the browser bundle as expected. The Gemini key is not present in built JS.
- The client `.env` contains a non-`VITE_` Gemini variable. The server reads it locally; Vite only exposes `VITE_*` values.
- No service-role key is configured. Account deletion therefore returns a configuration error for an authenticated request.
- API operations use the verified user identity and user-scoped Supabase client; source queries also include owner filters. The migration’s RLS behavior remains a live verification blocker.
- No raw credentials are included in this report. Git history could not be checked because the workspace is not a Git repository.

## Fixes made during audit

- Server startup now reads the non-prefixed Gemini key from local `client/.env` without exposing it through Vite; when a key exists and provider is unset, Gemini is selected.
- Skill-gap analysis now follows the career attached to the latest selected roadmap instead of always comparing against the first recommendation.
- Added a separate 6/minute AI-route limit to reduce accidental quota use.
- Added API smoke tests for liveness and authentication gates across all private routes.
- Kept CORS development access limited to loopback origins and production access limited to configured origins.

## Verification run

- `npm.cmd test`: 6 passed, 0 failed.
- `npm.cmd run build`: passed; Vite produced split production chunks.
- `npm.cmd ls --depth=0`: passed; workspace dependencies resolved.
- Supabase Auth settings: 200; email enabled, Google disabled.
- Supabase four-table zero-row schema checks: 200.
- Gemini model lookup: 200; no generation request made.
- Secret scan: Gemini key absent from browser bundle; no service-role key configured.
- Lint: not configured in package scripts.
- Browser automation, responsive viewport screenshots, authenticated user journeys, and console-error checks: not run.

## Remaining issues and verdict

- **Local development:** PASS for startup/build and service connectivity. Authenticated workflows still need a dedicated test account.
- **Hackathon demonstration:** BLOCKED until an authenticated profile/report/roadmap journey is exercised and the database RLS policies are verified.
- **Production deployment:** BLOCKED until two-account RLS tests, HTTPS/origin configuration, account-deletion service-key setup, and browser/device checks are completed.
- Do not use a real student account for audit testing; create a dedicated test account and test records before exercising writes.
