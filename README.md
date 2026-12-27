# EduBridge AI

EduBridge AI is a career exploration and learning roadmap app for students and graduates. It connects student-provided education, interests, skills, and goals to advisory AI career suggestions, then helps students explore those directions through staged learning activities. Recommendations are not guarantees of ability, admission, employment, or salary.

## Features

- Supabase email/password registration, login, session restoration, and logout.
- Private student profile editing and validation.
- Gemini-backed career suggestions and career-specific learning roadmaps.
- Saved reports, roadmap activity progress, and skill comparison.
- Per-user Supabase Row Level Security (RLS), authenticated API requests, CORS allowlist, request validation, request limits, and structured AI response validation.
- Responsive desktop and mobile interface with loading, empty, success, and error states.
- Account deletion from Settings when the server-only Supabase service-role key is configured.

## Stack and structure

- `client/`: React 19, Vite, React Router, Supabase browser Auth client.
- `server/`: Express 5 REST API, Zod request/AI validation, Supabase user-scoped database client.
- `supabase/migrations/`: schema, indexes, foreign keys, and owner policies.
- `docs/`: API, database, and development setup notes.

The browser uses the Supabase anon key and the signed-in user's access token. The server verifies each token with Supabase Auth and performs database queries with that token, so database RLS applies. The service-role key is only used for the explicit account deletion action and must stay on the server.

## Requirements

- Node.js 20.19+ or 22.12+ and npm 10+.
- A Supabase project with email/password authentication enabled.
- A Gemini API key for career recommendations and roadmap generation.

## Local setup

1. Install dependencies from the repository root:

   ```powershell
   npm install
   ```

2. Recommended: copy `.env.example` to `.env` in the repository root and fill the Supabase URL and anon key in both frontend and backend variables. Vite also reads `client/.env`; if you use that location, put `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, and `VITE_API_BASE_URL` there. During local development the API reuses the public Supabase values from `client/.env`. A non-`VITE_` `GEMINI_API_KEY` in `client/.env` is read only by the Node backend and is not bundled for browsers, though the root `.env` is preferred for server secrets. Keep `SUPABASE_SERVICE_ROLE_KEY` in the root `.env` or backend host environment only.

3. Apply `supabase/migrations/202612260001_initial_edubridge.sql` to the Supabase project using the SQL editor or Supabase CLI.

4. In Supabase Authentication, enable email/password sign-in and set local site URL to `http://localhost:5173`. If email confirmation is enabled, users must confirm their email before signing in.

5. Start the API and web client:

   ```powershell
   npm run dev
   ```

   - Frontend: `http://localhost:5173`
   - API health: `http://localhost:4000/api/health`

For separate terminals, use `npm run dev --workspace server` and `npm run dev --workspace client`.

## Environment variables

See `.env.example`. `VITE_*` values are browser-visible; only the Supabase project URL and anon key belong there. Never put AI or service-role credentials in a `VITE_*` variable. `CLIENT_ORIGIN` may contain a comma-separated list of exact allowed frontend origins. AI setup currently supports `AI_PROVIDER=gemini` and `GEMINI_MODEL`.

## API

All routes except `/api/health` require `Authorization: Bearer <Supabase access token>`.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Liveness check |
| GET, PUT | `/api/profile` | Read or save the signed-in user's profile |
| POST | `/api/career/recommendations` | Generate and save up to three directions |
| POST | `/api/career/roadmap` | Generate and save a 3–4 stage roadmap for a report career |
| GET | `/api/career/reports` | List owned career reports |
| GET | `/api/career/reports/:id` | Read an owned report |
| GET | `/api/roadmaps/:id` | Read an owned roadmap and progress items |
| GET | `/api/dashboard` | Read profile, reports, roadmaps, and progress summary |
| GET | `/api/progress` | List owned progress records |
| PATCH | `/api/progress/:id` | Update an owned activity to `not_started`, `in_progress`, or `completed` |
| POST | `/api/account/delete` | Delete the authenticated account (requires server service-role key) |

## Tests and build

```powershell
npm test
npm run build
```

Tests currently cover API health and unauthenticated access controls, profile/progress/recommendation/roadmap validation. Full authenticated workflows, RLS isolation, AI generation, and browser interaction tests need a dedicated test account and are not simulated as passed.

## Deployment notes

- Deploy the Vite client as a static site (for example Vercel) with the three `VITE_*` variables set at build time.
- Deploy the Express server (for example Render) with the backend environment variables and `CLIENT_ORIGIN` set to the deployed frontend origin.
- Use HTTPS in production. Keep the service-role and Gemini keys in the backend's secret manager.
- Configure Supabase redirect URLs for the deployed site and verify RLS with two real test accounts before launch.
- This workspace does not include a verified hosted Supabase project, production provider key, deployment, or live two-account RLS verification.

## Privacy and known limits

The in-app privacy note describes saved data, external AI processing, advisory limitations, and account deletion. The project owner must review provider retention terms and applicable school/local requirements before public use. There is no resource catalogue, current jobs data, file upload, or scholarship matching; the AI is instructed not to invent resource URLs. AI requests currently have a 25-second timeout, one bounded retry for transient network/provider errors, and user-facing provider error handling. Recommendations are not professional counseling or a formal hiring assessment.
