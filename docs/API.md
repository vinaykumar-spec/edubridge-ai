# EduBridge API

Base URL in local development: `http://localhost:4000`. Private routes require a valid Supabase bearer access token. The server derives the user identity from Supabase Auth and never trusts a browser-supplied `user_id`.

## Payloads

- `PUT /api/profile`: `education`, `study_area`, `academic_background`, `interests`, `skills`, `goals`, `language`, `budget_range`.
- `POST /api/career/recommendations`: empty JSON object; profile is read from the authenticated user's saved record.
- `POST /api/career/roadmap`: `{ "reportId": "uuid", "career": { "title": "career title from that report" } }`.
- `PATCH /api/progress/:id`: `{ "status": "not_started | in_progress | completed" }`.

Responses use JSON. Errors include a safe, user-facing `error` string. Provider request details and secrets are not returned or logged. Route list and behaviors are also in the root README.
