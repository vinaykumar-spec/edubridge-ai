import dotenv from 'dotenv';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import app from './app.js';

const serverDir = dirname(fileURLToPath(import.meta.url));
const projectEnvPath = resolve(serverDir, '../../.env');
const clientEnvPath = resolve(serverDir, '../../client/.env');
dotenv.config({ path: projectEnvPath });

// Local development may keep Vite settings in client/.env. Parse it locally;
// only explicitly selected variables below are copied into the server process.
let clientEnv = {};
try {
  clientEnv = dotenv.parse(readFileSync(clientEnvPath));
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
}
const isConfigured = (value) => Boolean(value?.trim() && !/your[-_ ]|placeholder|replace[-_ ]/i.test(value));
for (const name of ['VITE_SUPABASE_URL', 'VITE_SUPABASE_ANON_KEY']) {
  if (!isConfigured(process.env[name]) && isConfigured(clientEnv[name])) process.env[name] = clientEnv[name];
}
// Non-VITE keys in client/.env are read only by this Node process; Vite does
// not expose them to browser code. This keeps the current local setup usable
// while production should still provide these secrets in the backend host.
for (const name of ['GEMINI_API_KEY', 'AI_PROVIDER', 'GEMINI_MODEL']) {
  if (!isConfigured(process.env[name]) && isConfigured(clientEnv[name])) process.env[name] = clientEnv[name];
}
if (isConfigured(process.env.GEMINI_API_KEY) && !isConfigured(process.env.AI_PROVIDER)) process.env.AI_PROVIDER = 'gemini';
// These public values allow user-scoped REST requests. The service-role key
// remains backend-only and must come from the root .env or host environment.
if (!isConfigured(process.env.SUPABASE_URL) && isConfigured(process.env.VITE_SUPABASE_URL)) process.env.SUPABASE_URL = process.env.VITE_SUPABASE_URL;
if (!isConfigured(process.env.SUPABASE_ANON_KEY) && isConfigured(process.env.VITE_SUPABASE_ANON_KEY)) process.env.SUPABASE_ANON_KEY = process.env.VITE_SUPABASE_ANON_KEY;

const port = Number(process.env.PORT || 4000);
app.listen(port, () => console.log(`EduBridge API listening on port ${port}`));
