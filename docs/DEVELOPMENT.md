# Development setup

1. Install Node.js 20.19+ or 22.12+ and npm 10+.
2. Run `npm install` at the root.
3. Copy `.env.example` to `.env` and configure Supabase URL/anon key. Add `GEMINI_API_KEY` and set `AI_PROVIDER=gemini` for AI flows.
4. Apply the Supabase migration and enable email/password authentication.
5. Run `npm run dev`; Vite is on port 5173 and Express is on port 4000.
6. Run `npm test` and `npm run build`.

Vite exposes only `VITE_*` variables to browser code. Never add provider or service-role secrets with a `VITE_` prefix. The server can read the non-prefixed Gemini key from local `client/.env` for development, but root `.env` or backend-host secrets are preferred. In development, CORS accepts localhost, 127.0.0.1, and IPv6 loopback origins on any port; in production, configure exact frontend origins in `CLIENT_ORIGIN`.
