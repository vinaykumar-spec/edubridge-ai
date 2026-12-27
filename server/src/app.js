import express from 'express';
import cors from 'cors';
import { rateLimit } from 'express-rate-limit';
import { createClient } from '@supabase/supabase-js';
import { profileSchema, roadmapRequestSchema, progressSchema, recommendationSchema, roadmapOutputSchema } from './validators.js';

const app = express();
app.disable('x-powered-by');
const allowedClientOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173').split(',').map((x) => x.trim()).filter(Boolean);
const developmentMode = process.env.NODE_ENV !== 'production';
function isLocalDevelopmentOrigin(origin) {
  try {
    const parsed = new URL(origin);
    return ['http:', 'https:'].includes(parsed.protocol) && ['localhost', '127.0.0.1', '::1', '[::1]'].includes(parsed.hostname);
  } catch { return false; }
}
app.use(cors({
  origin(origin, callback) {
    const allowed = !origin || allowedClientOrigins.includes(origin) || (developmentMode && isLocalDevelopmentOrigin(origin));
    callback(null, allowed);
  },
  allowedHeaders: ['Content-Type', 'Authorization'],
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'OPTIONS'],
}));
app.use(express.json({ limit: '64kb' }));
app.use('/api', rateLimit({ windowMs: 60_000, limit: 90, standardHeaders: 'draft-8', legacyHeaders: false }));
const aiRateLimit = rateLimit({
  windowMs: 60_000,
  limit: 6,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'Too many AI requests. Wait a moment before trying again.' },
});

const hasDb = () => process.env.SUPABASE_URL && process.env.SUPABASE_ANON_KEY;
function dbFor(token) { return createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY, { global: { headers: { Authorization: `Bearer ${token}` } }, auth: { persistSession: false } }); }
async function requireAuth(req, res, next) {
  const token = req.headers.authorization?.match(/^Bearer\s+(.+)$/i)?.[1];
  if (!token) return res.status(401).json({ error: 'Sign in to continue.' });
  if (!hasDb()) return res.status(503).json({ error: 'Supabase is not configured. Add the backend environment values and restart the API.' });
  try {
    const client = dbFor(token);
    const { data, error } = await client.auth.getUser(token);
    if (error || !data.user) return res.status(401).json({ error: 'Your session is invalid or has expired. Please sign in again.' });
    req.user = data.user; req.db = client; next();
  } catch { res.status(401).json({ error: 'Could not verify your session.' }); }
}
const asyncRoute = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
function sendDbError(res, error, fallback = 'Could not complete this request.') {
  if (error?.code === '42P01' || error?.code === 'PGRST205') return res.status(503).json({ error: 'Database setup is incomplete. Apply the migration in supabase/migrations, then try again.' });
  console.error('Database request failed:', error?.code || 'unknown');
  return res.status(500).json({ error: fallback });
}
function parseBody(schema, body, res) { const parsed = schema.safeParse(body); if (!parsed.success) { res.status(400).json({ error: parsed.error.issues.map((x) => x.message).join(' ') }); return null; } return parsed.data; }


async function generateJson(prompt) {
  if (
    (process.env.AI_PROVIDER || '').toLowerCase() !== 'gemini' ||
    !process.env.GEMINI_API_KEY
  ) {
    const error = new Error(
      'AI guidance is not configured. Check AI_PROVIDER and GEMINI_API_KEY in the backend environment.'
    );
    error.status = 503;
    throw error;
  }

  // Use the model configured in the backend .env.
  const model = (
    process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite'
  ).replace(/^models\//, '');

  const apiKey = process.env.GEMINI_API_KEY;
  const controller = new AbortController();

  const timer = setTimeout(() => controller.abort(), 25000);

  try {
    for (let attempt = 0; attempt < 2; attempt += 1) {
      try {
        const response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
          {
            method: 'POST',
            signal: controller.signal,
            headers: {
              'Content-Type': 'application/json',
              'x-goog-api-key': apiKey
            },
            body: JSON.stringify({
              contents: [
                {
                  role: 'user',
                  parts: [{ text: prompt }]
                }
              ],
              generationConfig: {
                responseMimeType: 'application/json'
              }
            })
          }
        );

        const payload = await response.json().catch(() => ({}));

        if (!response.ok) {
          const providerMessage =
            payload.error?.message || 'Unknown Gemini API error';

          console.error('Gemini API request failed:', {
            status: response.status,
            model,
            message: providerMessage
          });

          if (response.status === 429) {
            const error = new Error(
              'Gemini quota or rate limit reached. Please wait before trying again.'
            );
            error.status = 429;
            throw error;
          }

          if (response.status === 404) {
            const error = new Error(
              `Gemini model "${model}" is unavailable. Check GEMINI_MODEL in the backend .env file.`
            );
            error.status = 502;
            throw error;
          }

          if (response.status === 401 || response.status === 403) {
            const error = new Error(
              'Gemini authentication failed. Check the backend API key and its permissions.'
            );
            error.status = 502;
            throw error;
          }

          if (response.status >= 500 && attempt === 0) {
            await new Promise((resolve) => setTimeout(resolve, 500));
            continue;
          }

          const error = new Error(
            'Gemini could not complete the request. Check the backend logs.'
          );
          error.status = 502;
          throw error;
        }

        const text = payload.candidates?.[0]?.content?.parts
          ?.map((part) => part.text || '')
          .join('');

        if (!text) {
          console.error('Gemini returned no text:', {
            model,
            finishReason: payload.candidates?.[0]?.finishReason,
            promptFeedback: payload.promptFeedback
          });

          const error = new Error(
            'Gemini returned an empty response. Please try again.'
          );
          error.status = 502;
          throw error;
        }

        let result;

        try {
          result = JSON.parse(text);
        } catch {
          console.error('Gemini returned invalid JSON.');
          const error = new Error(
            'Gemini returned an invalid response format. Please try again.'
          );
          error.status = 502;
          throw error;
        }

        return result;
      } catch (error) {
        if (error.name === 'AbortError') {
          const timedError = new Error(
            'The Gemini request timed out. Please try again.'
          );
          timedError.status = 504;
          throw timedError;
        }

        if (error.status) {
          throw error;
        }

        if (attempt === 0) {
          console.error('Gemini network error. Retrying once:', error.message);
          await new Promise((resolve) => setTimeout(resolve, 500));
          continue;
        }

        const networkError = new Error(
          'Could not connect to Gemini. Check your internet connection.'
        );
        networkError.status = 502;
        throw networkError;
      }
    }

    const error = new Error('Gemini request failed.');
    error.status = 502;
    throw error;
  } finally {
    clearTimeout(timer);
  }
}


app.get('/api/health', (_req, res) => res.json({ ok: true, service: 'edubridge-api' }));
app.get('/api/profile', requireAuth, asyncRoute(async (req, res) => {
  const { data, error } = await req.db.from('profiles').select('id,user_id,education,study_area,academic_background,interests,skills,goals,language,budget_range,updated_at').eq('user_id', req.user.id).maybeSingle();
  if (error) return sendDbError(res, error); res.json({ profile: data });
}));
app.put('/api/profile', requireAuth, asyncRoute(async (req, res) => {
  const body = parseBody(profileSchema, req.body, res); if (!body) return;
  const { data, error } = await req.db.from('profiles').upsert({ user_id: req.user.id, ...body, updated_at: new Date().toISOString() }, { onConflict: 'user_id' }).select().single();
  if (error) return sendDbError(res, error, 'Could not save your profile.'); res.json({ profile: data });
}));
app.post('/api/career/recommendations', requireAuth, aiRateLimit, asyncRoute(async (req, res) => {
  const { data: profile, error: profileError } = await req.db.from('profiles').select('*').eq('user_id', req.user.id).maybeSingle();
  if (profileError) return sendDbError(res, profileError); if (!profile) return res.status(400).json({ error: 'Complete your profile before asking for career guidance.' });
  const result = await generateJson(`You are an inclusive career exploration assistant. Use only the profile facts below. Do not infer sensitive traits, promise employment or salary, or claim certainty about ability. Return JSON exactly matching {"advisoryNote":"string","careers":[{"title":"string","explanation":"string tied to profile","skillsToBuild":["string"],"firstSteps":["string"]}]}. Suggest up to 3 directions and explain uncertainty. Profile: ${JSON.stringify({ education: profile.education, study_area: profile.study_area, academic_background: profile.academic_background, interests: profile.interests, skills: profile.skills, goals: profile.goals, language: profile.language, budget_range: profile.budget_range })}`);
  const checked = recommendationSchema.safeParse(result); if (!checked.success) return res.status(502).json({ error: 'The AI response did not meet the expected format. Please try again.' });
  const { data: report, error } = await req.db.from('career_reports').insert({ user_id: req.user.id, input_snapshot: profile, result_json: checked.data, provider: 'gemini' }).select().single();
  if (error) return sendDbError(res, error, 'Recommendations were generated but could not be saved.'); res.json({ report });
}));
app.post('/api/career/roadmap', requireAuth, aiRateLimit, asyncRoute(async (req, res) => {
  const body = parseBody(roadmapRequestSchema, req.body, res); if (!body) return;
  const { data: report, error: reportError } = await req.db.from('career_reports').select('id,user_id,result_json,input_snapshot').eq('id', body.reportId).eq('user_id', req.user.id).maybeSingle();
  if (reportError) return sendDbError(res, reportError); if (!report) return res.status(404).json({ error: 'Career report not found.' });
  const career = report.result_json?.careers?.find((item) => item.title === body.career.title); if (!career) return res.status(400).json({ error: 'Choose a career from this report.' });
  const result = await generateJson(`Create a practical, accessible career learning roadmap. Return JSON exactly matching {"stages":[{"name":"string","topics":["string"],"activities":["string"],"project":"string or null","advice":"string"}]}. Include 3 or 4 progressive stages, realistic low-cost steps, and do not invent resource URLs. Career: ${career.title}. Relevant skills to build: ${JSON.stringify(career.skillsToBuild)}. Learner profile: ${JSON.stringify({ education: report.input_snapshot.education, study_area: report.input_snapshot.study_area, budget_range: report.input_snapshot.budget_range, goals: report.input_snapshot.goals })}`);
  const checked = roadmapOutputSchema.safeParse(result); if (!checked.success) return res.status(502).json({ error: 'The AI roadmap did not meet the expected format. Please try again.' });
  const { data: roadmap, error } = await req.db.from('roadmaps').insert({ user_id: req.user.id, career_report_id: report.id, career_title: career.title, roadmap_json: checked.data }).select().single();
  if (error) return sendDbError(res, error, 'The roadmap was generated but could not be saved.');
  const items = checked.data.stages.flatMap((stage, si) => stage.activities.map((_activity, ai) => ({ user_id: req.user.id, roadmap_id: roadmap.id, item_id: `${si}-${ai}`, status: 'not_started' })));
  const { error: progressError } = await req.db.from('roadmap_progress').insert(items);
  if (progressError) return sendDbError(res, progressError, 'Roadmap saved, but progress tracking could not be initialized.');
  res.json({ roadmap });
}));
app.get('/api/career/reports', requireAuth, asyncRoute(async (req, res) => {
  const { data, error } = await req.db.from('career_reports').select('id,created_at,result_json').eq('user_id', req.user.id).order('created_at', { ascending: false }).limit(50);
  if (error) return sendDbError(res, error); res.json({ reports: data || [] });
}));
app.get('/api/career/reports/:id', requireAuth, asyncRoute(async (req, res) => {
  const { data, error } = await req.db.from('career_reports').select('*').eq('id', req.params.id).eq('user_id', req.user.id).maybeSingle();
  if (error) return sendDbError(res, error); if (!data) return res.status(404).json({ error: 'Career report not found.' }); res.json({ report: data });
}));
app.get('/api/roadmaps/:id', requireAuth, asyncRoute(async (req, res) => {
  const { data, error } = await req.db.from('roadmaps').select('*').eq('id', req.params.id).eq('user_id', req.user.id).maybeSingle();
  if (error) return sendDbError(res, error); if (!data) return res.status(404).json({ error: 'Roadmap not found.' });
  const { data: progress, error: progressError } = await req.db.from('roadmap_progress').select('id,item_id,status,updated_at').eq('roadmap_id', data.id).eq('user_id', req.user.id);
  if (progressError) return sendDbError(res, progressError); res.json({ roadmap: data, progress: progress || [] });
}));
app.get('/api/progress', requireAuth, asyncRoute(async (req, res) => {
  const { data, error } = await req.db.from('roadmap_progress').select('id,roadmap_id,item_id,status,updated_at,roadmaps(career_title)').eq('user_id', req.user.id).order('updated_at', { ascending: false });
  if (error) return sendDbError(res, error); res.json({ progress: data || [] });
}));
app.patch('/api/progress/:id', requireAuth, asyncRoute(async (req, res) => {
  const body = parseBody(progressSchema, req.body, res); if (!body) return;
  const { data: current, error: lookupError } = await req.db.from('roadmap_progress').select('id,roadmap_id,item_id').eq('id', req.params.id).eq('user_id', req.user.id).maybeSingle();
  if (lookupError) return sendDbError(res, lookupError); if (!current) return res.status(404).json({ error: 'Progress item not found.' });
  const { data: roadmap, error: roadmapError } = await req.db.from('roadmaps').select('roadmap_json').eq('id', current.roadmap_id).eq('user_id', req.user.id).maybeSingle();
  if (roadmapError) return sendDbError(res, roadmapError); if (!roadmap) return res.status(404).json({ error: 'Roadmap not found.' });
  const belongs = (roadmap.roadmap_json?.stages || []).some((stage, si) => stage.activities?.some((_activity, ai) => `${si}-${ai}` === current.item_id));
  if (!belongs) return res.status(400).json({ error: 'That activity does not belong to this roadmap.' });
  const { data, error } = await req.db.from('roadmap_progress').update({ status: body.status, updated_at: new Date().toISOString() }).eq('id', current.id).eq('user_id', req.user.id).select().single();
  if (error) return sendDbError(res, error); res.json({ progress: data });
}));
app.post('/api/account/delete', requireAuth, asyncRoute(async (req, res) => {
  if (!process.env.SUPABASE_SERVICE_ROLE_KEY) return res.status(503).json({ error: 'Account deletion is not configured yet. Ask the project administrator to configure the server-side deletion key.' });
  const admin = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
  const { error } = await admin.auth.admin.deleteUser(req.user.id);
  if (error) return sendDbError(res, error, 'Your account could not be deleted. Please contact the project administrator.');
  res.json({ ok: true });
}));
app.get('/api/dashboard', requireAuth, asyncRoute(async (req, res) => {
  const [profileResult, reportsResult, roadmapsResult, progressResult] = await Promise.all([
    req.db.from('profiles').select('*').eq('user_id', req.user.id).maybeSingle(),
    req.db.from('career_reports').select('id,created_at,result_json').eq('user_id', req.user.id).order('created_at', { ascending: false }).limit(10),
    req.db.from('roadmaps').select('id,career_title,career_report_id,roadmap_json,created_at').eq('user_id', req.user.id).order('created_at', { ascending: false }).limit(10),
    req.db.from('roadmap_progress').select('roadmap_id,item_id,status,updated_at').eq('user_id', req.user.id),
  ]);
  const failed = [profileResult, reportsResult, roadmapsResult, progressResult].find((x) => x.error); if (failed) return sendDbError(res, failed.error);
  res.json({ profile: profileResult.data, reports: reportsResult.data || [], roadmaps: roadmapsResult.data || [], progress: progressResult.data || [] });
}));

app.use((err, _req, res, _next) => {
  if (err?.type === 'entity.too.large') {
    return res.status(413).json({
      error: 'Request is too large.'
    });
  }

  if (process.env.NODE_ENV !== 'production') {
    console.error('Unhandled API error:', {
      name: err?.name,
      message: err?.message,
      stack: err?.stack
    });
  } else {
    console.error('Unhandled API error:', err?.name || 'unknown');
  }

  res.status(err.status || 500).json({
    error: err.status
      ? err.message
      : 'Something went wrong. Please try again.'
  });
});
export default app;
