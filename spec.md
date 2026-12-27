# EDUBRIDGE AI — COMPLETE MASTER SOFTWARE SPECIFICATION AND IMPLEMENTATION PROMPT

Act as a senior software architect, full-stack developer, AI engineer, UI/UX designer, database engineer, cybersecurity engineer and software tester.

Your task is to inspect, complete, integrate and improve my existing project named **EduBridge AI** according to this complete project specification.

The project is being developed for the KronoHack 2027 student hackathon.

You must follow the four development phases in sequence, preserve working code, and produce a functional, responsive, secure and demonstrable application.

Do not merely create a design document or mockup. Implement the actual application in the existing repository.

---

# 1. PROJECT OVERVIEW

Project name: EduBridge AI

Project type: AI-powered career guidance and learning roadmap platform.

Primary purpose:

EduBridge AI helps students and graduates discover suitable career directions based on their education, interests, skills and goals.

The platform uses AI to:
- Analyze student-provided information.
- Recommend suitable career directions.
- Explain why careers may align with the student's profile.
- Identify skills associated with selected careers.
- Generate structured learning roadmaps.
- Suggest practical projects and learning activities.
- Identify possible skill gaps.
- Track student-reported learning progress.

The platform should provide an accessible, responsive and understandable career exploration experience.

AI-generated content must be presented as advisory guidance, not guaranteed educational or employment outcomes.

# 2. DEVELOPMENT RULES

Before making any modifications:

1. Inspect the complete existing repository.
2. Identify the frontend framework and build system.
3. Identify the backend architecture.
4. Inspect package.json and existing dependencies.
5. Inspect index.html, main.jsx, App.jsx and CSS files.
6. Inspect authentication and Supabase configuration.
7. Inspect existing database tables and SQL migrations.
8. Inspect existing API routes and controllers.
9. Inspect existing AI provider integration.
10. Identify completed, incomplete and broken features.

Important:

- Do not delete existing working functionality.
- Do not rebuild the entire application unnecessarily.
- Do not create duplicate database tables.
- Do not replace working authentication without a verified reason.
- Do not hardcode fake production data.
- Do not use mock authentication as a substitute for real authentication.
- Do not expose API keys or service-role credentials.
- Reuse existing components, utilities and services where appropriate.
- Use minimal, maintainable changes.
- Keep frontend, backend, database and AI integration separated.
- Document every database migration.
- Do not claim that something works without testing it.

If a requirement is already implemented correctly, preserve it and verify it instead of implementing it again.

# 3. TECHNOLOGY ARCHITECTURE

Use the existing compatible project configuration.

Preferred technology baseline:

Frontend:
- React.js
- Vite
- JavaScript or TypeScript, consistent with the existing project
- Tailwind CSS
- React Router if required
- Responsive component-based architecture

Backend:
- Node.js
- Express.js
- REST API
- Authentication middleware
- Server-side request validation

Database and authentication:
- Supabase PostgreSQL
- Supabase Authentication
- Row Level Security
- Supabase Storage only if optional file uploads are implemented

AI:
- Use one AI provider for the MVP.
- Preserve the currently configured provider.
- Use the existing AI adapter if available.
- If no provider is configured, document the required configuration before making assumptions.
- Keep provider API keys exclusively on the backend.
- Validate all AI-generated structured responses.

Development and deployment:
- GitHub for source control.
- Vercel as the proposed frontend deployment platform.
- Render as the proposed backend deployment platform.

Do not upgrade or downgrade dependencies without a technical reason.

# 4. APPLICATION ARCHITECTURE

Implement a modular architecture:

Student browser
    |
    v
React frontend
    |
    v
Express REST API
    |
    +------ Authentication middleware
    |
    +------ Request validation
    |
    +------ Business logic
    |
    +------ Supabase database
    |
    +------ AI provider adapter
                 |
                 v
           AI provider
                 |
                 v
        Structured response
                 |
                 v
        Validation and storage
                 |
                 v
          React interface

All private operations must require authentication and ownership validation.

# 5. PHASE 1 — PROJECT FOUNDATION AND UI DESIGN

Milestone: Design baseline approved.

## 5.1 Project setup

Verify:
- Repository structure.
- Frontend and backend separation.
- Package scripts.
- Dependencies.
- Environment configuration.
- Git ignore rules.
- README instructions.

Create or improve the folder structure without breaking the existing application.

Suggested structure:

edubridge-ai/
|
|-- client/
|   |-- index.html
|   |-- public/
|   |-- src/
|       |-- assets/
|       |-- components/
|       |-- pages/
|       |   |-- LandingPage.jsx
|       |   |-- Login.jsx
|       |   |-- Register.jsx
|       |   |-- Dashboard.jsx
|       |   |-- Profile.jsx
|       |   |-- AIMentor.jsx
|       |   |-- CareerResults.jsx
|       |   |-- Roadmap.jsx
|       |   |-- CareerReports.jsx
|       |   |-- SkillGap.jsx
|       |-- services/
|       |-- context/
|       |-- hooks/
|       |-- styles/
|       |-- App.jsx
|       |-- main.jsx
|
|-- server/
|   |-- src/
|       |-- routes/
|       |-- controllers/
|       |-- middleware/
|       |-- services/
|       |-- repositories/
|       |-- ai/
|       |-- validators/
|       |-- config/
|       |-- utils/
|       |-- app.js
|       |-- server.js
|
|-- docs/
|-- .env.example
|-- .gitignore
|-- README.md

Adapt this structure to the actual repository.

## 5.2 Frontend entry files

Implement a correct Vite React entry point.

index.html must:
- Declare HTML5.
- Use lang="en".
- Include UTF-8 encoding.
- Include responsive viewport configuration.
- Include an appropriate application title.
- Include a description.
- Contain the React root element.
- Load the correct main.jsx entry script.

main.jsx must:
- Import React.
- Import ReactDOM.
- Import App.
- Import global CSS.
- Mount React into the root element.

App.jsx must:
- Configure application routing.
- Load the correct pages.
- Handle authenticated and unauthenticated routes.
- Include a proper fallback page.

CSS must:
- Establish a consistent visual design system.
- Define typography, colors, spacing and layout.
- Support responsive desktop and mobile screens.
- Avoid overlapping dashboard elements.
- Include visible focus states.

Do not put the entire application inside index.html. Use React components.

## 5.3 UI/UX design

Create a professional education technology interface.

Brand:
EduBridge AI

Design direction:
- Clean modern education SaaS.
- Professional blue and white visual theme.
- Dark navy primary text.
- Subtle gradients for important hero sections.
- Rounded cards.
- Consistent spacing.
- Readable typography.
- Accessible contrast.
- Responsive layouts.
- Consistent button and form styles.

Create these screens:

1. Landing page.
2. Registration page.
3. Login page.
4. Student profile page.
5. Dashboard.
6. AI career mentor.
7. Career recommendation results.
8. Learning roadmap.
9. Saved career reports.
10. Skill-gap analysis.
11. Settings and profile management.

Primary navigation:
- Dashboard
- My Profile
- AI Career Mentor
- Career Reports
- Learning Roadmap
- Skill Gap
- Settings
- Logout

Show optional modules only when they are actually implemented.

The interface must include:
- Loading states.
- Empty states.
- Validation states.
- Success messages.
- Error messages.
- Confirmation messages where appropriate.

## 5.4 Initial database foundation

Inspect the existing Supabase database before writing migrations.

The proposed core tables are:

profiles:
- id
- user_id
- education
- study_area
- interests
- skills
- goals
- language
- budget_range
- updated_at

career_reports:
- id
- user_id
- input_snapshot
- result_json
- provider
- created_at

roadmaps:
- id
- user_id
- career_report_id
- career_title
- roadmap_json
- created_at

roadmap_progress:
- id
- user_id
- roadmap_id
- item_id
- status
- updated_at

Use suitable UUID, JSONB, timestamp and foreign-key types.

Enforce one profile per authenticated user.

Enable RLS for user-owned tables.

Create owner-specific policies.

Test with at least two separate test accounts.

Do not expose the Supabase service-role key to browser code.

## 5.5 Environment variables

Create or update .env.example using placeholders.

Frontend:
- VITE_API_BASE_URL
- VITE_SUPABASE_URL
- VITE_SUPABASE_ANON_KEY

Backend:
- PORT
- CLIENT_ORIGIN
- SUPABASE_URL
- SUPABASE_ANON_KEY
- SUPABASE_SERVICE_ROLE_KEY, only if genuinely needed server-side
- AI_PROVIDER
- GEMINI_API_KEY or the existing provider's server-side secret
- GEMINI_MODEL or the existing provider's model configuration

Never put actual secrets in source code, README examples or Git.

PHASE 1 ACCEPTANCE:
- Application starts.
- Frontend renders.
- CSS loads.
- Routing works.
- Landing page displays.
- Repository is organized.
- Database structure is verified.
- No credentials are committed.

# 6. PHASE 2 — AUTHENTICATION AND STUDENT PROFILE

Milestone: Authenticated student profile is stored securely.

## 6.1 Authentication

Implement or verify Supabase Authentication.

Required:
- Account registration.
- Login.
- Logout.
- Session persistence.
- Session restoration after refresh.
- Protected routes.
- Authenticated API requests.
- Authentication error handling.

If Google OAuth is already configured, verify the complete OAuth provider and redirect configuration.

Do not assume Google authentication is enabled merely because a Google button exists.

For email/password authentication, implement the provider-supported flow.

## 6.2 Student profile

Collect:

- Education level or qualification.
- Area of study.
- Academic background.
- Career interests.
- Existing skills.
- Career goals.
- Preferred language.
- Approximate learning budget.

Validation:
- Education: 2–100 characters.
- Study area: 2–120 characters.
- Interests: 1–8 entries, each 1–60 characters.
- Skills: up to 12 entries, each 1–60 characters.
- Goals: 1–5 entries, each 1–120 characters.

Provide:
- Create profile.
- View profile.
- Edit profile.
- Save profile.
- Profile validation.
- Loading indicators.
- Success and failure messages.

Do not send empty or malformed profile data to the AI service.

## 6.3 Backend endpoints

Implement or verify:

GET /api/profile
PUT /api/profile

All private requests must validate the authenticated user.

Never trust a user_id supplied by the browser as proof of ownership.

Use the authenticated identity from the validated session.

## 6.4 Authentication and profile testing

Test:
- Registration.
- Login.
- Logout.
- Session persistence.
- Protected routes.
- Invalid credentials.
- Missing profile fields.
- Valid profile submission.
- Profile update.
- Profile persistence after refresh.
- Cross-user profile access.

PHASE 2 ACCEPTANCE:
A student can authenticate, complete a profile, update it and retrieve their own saved information securely.

# 7. PHASE 3 — AI CAREER MENTOR AND LEARNING ROADMAP

Milestone: Core AI career guidance flow works.

## 7.1 AI career mentor

Use the authenticated student's saved profile.

Send only relevant profile information to the backend.

The backend must:
1. Validate the profile.
2. Build a controlled AI prompt.
3. Call the configured AI provider.
4. Parse the response.
5. Validate its structure.
6. Reject malformed output.
7. Save valid results where persistence is enabled.
8. Return safe structured JSON.

Generate up to three suitable career suggestions.

Each career should contain:

- title
- explanation
- skillsToBuild
- firstSteps

Provide a concise advisory note.

The explanation must relate to supplied student information.

Do not make unsupported claims about a student's ability, guaranteed employment or guaranteed salary.

## 7.2 Career recommendation interface

Display:
- Career title.
- Career explanation.
- Relevant profile factors.
- Skills to build.
- Suggested first steps.
- Select career button.
- Generate roadmap button.

Include a visible label:

"AI-assisted career guidance. Recommendations are advisory and should be independently verified."

## 7.3 Learning roadmap generation

After selecting a career, generate a staged roadmap.

Each stage must contain:
- Stage name.
- Relevant topics.
- Learning activities.
- Suggested practical project where appropriate.
- Advice.

Generate three or four stages.

The roadmap should be structured, understandable and relevant to the selected career.

## 7.4 Learning resources

Recommend free or low-cost resources when reliable information is available.

Never invent URLs.

Clearly distinguish:
- Verified resource links.
- AI-generated learning suggestions.
- Unverified opportunities.

Do not present scholarship eligibility or current job information as verified without reliable supporting data.

## 7.5 Career report persistence

Use the existing career_reports and roadmaps tables.

Provide:
- Save recommendation.
- List saved reports.
- View individual report.
- Revisit roadmap.

Verify ownership for every database operation.

## 7.6 API endpoints

Implement or verify:

POST /api/career/recommendations
POST /api/career/roadmap
GET /api/career/reports
GET /api/career/reports/:id
GET /api/roadmaps/:id

Validate all requests and responses.

## 7.7 AI reliability

Implement:
- Request timeouts.
- Bounded retry for transient errors.
- Provider error handling.
- Structured output validation.
- Safe response parsing.
- Request limits where appropriate.
- Clear frontend loading and failure states.

Treat AI output as untrusted text.

PHASE 3 ACCEPTANCE:
An authenticated student can submit a valid profile, receive career recommendations, select a career, generate a staged roadmap and revisit saved reports.

# 8. PHASE 4 — DASHBOARD, PROGRESS TRACKING AND ERROR HANDLING

Milestone: MVP feature complete.

## 8.1 Student dashboard

Build a complete dashboard using actual authenticated user data.

Display:
- Welcome message.
- Student profile summary.
- Saved career recommendations.
- Number of saved reports.
- Selected career.
- Active roadmap.
- Roadmap progress summary.
- Recent activity.
- Quick navigation actions.

Use empty states when no information exists.

Never use static example numbers as real student statistics.

## 8.2 Roadmap progress tracking

Support:
- not_started
- in_progress
- completed

Allow users to update activity status.

Save progress to roadmap_progress.

Requirements:
- Verify authenticated user.
- Verify roadmap ownership.
- Verify item belongs to the roadmap.
- Validate status.
- Save changes.
- Refresh dashboard data.
- Preserve progress after browser refresh.

Label all completion values as student-reported progress.

## 8.3 Skill-gap analysis

Compare:
- Skills listed in the student's profile.
- Skills associated with the selected career.
- Skills not listed in the profile.
- Suggested learning actions.

Display useful and understandable comparisons.

Important:
A skill missing from the student's profile must be described as "Not listed in your profile", not as proof that the student does not possess that skill.

Use career skill requirements generated in Phase 3 or another verified source.

## 8.4 Dashboard APIs

Implement or verify:

GET /api/dashboard
GET /api/progress
PATCH /api/progress/:id

Add other endpoints only when necessary and consistent with the existing API design.

Do not introduce duplicate or conflicting endpoints.

## 8.5 Error handling

Handle:

- Backend unavailable.
- Network errors.
- AI provider timeout.
- AI provider rate limit.
- Invalid AI response.
- Database errors.
- Unauthorized access.
- Missing profile.
- Empty reports.
- Unsupported uploads.
- Oversized uploads.

Show understandable recovery actions.

Do not expose:
- Raw stack traces.
- API credentials.
- Authentication secrets.
- Internal database credentials.
- Sensitive resume content.

Do not display malformed or partial AI output as a completed report.

Record operational error details without logging sensitive resume content or authentication secrets.

## 8.6 Optional modules

Only if the complete core MVP is stable, consider one optional priority feature.

Potential extensions:
- Resume analyzer.
- Interview coach.
- Scholarship matching.
- Richer learning resource catalogue.
- Multilingual voice mentor.

Do not make every optional extension mandatory.

Any resume module must use explicit supported file types, size limits, private storage and a clear retention/deletion policy.

PHASE 4 ACCEPTANCE:
- Dashboard displays real user data.
- Saved reports are accessible.
- Roadmap progress updates persist.
- Skill-gap analysis works.
- Loading, empty and error states work.
- Authorization is enforced.
- RLS protects user-owned records.
- AI-generated guidance is labelled.
- Progress is clearly identified as user-reported.

# 9. SECURITY AND PRIVACY REQUIREMENTS

Implement security across all four phases.

Requirements:
- HTTPS in deployed environments.
- Secure authentication.
- Server-side authorization.
- Database RLS.
- Request validation.
- Safe output rendering.
- CORS allowlist.
- File upload restrictions if uploads exist.
- Secret environment variables.
- No service-role key in frontend.
- No secrets in Git.
- No sensitive information in logs.
- Privacy notice.
- Data minimization.
- Practical account and data deletion path.

AI safeguards:
- Do not infer sensitive personal attributes.
- Do not make discriminatory career recommendations.
- Do not guarantee employment, admission or scholarships.
- Do not claim AI feedback is a formal hiring assessment.
- Allow students to correct their profile and regenerate recommendations.
- Disclose external AI processing where applicable.

# 10. QUALITY ASSURANCE AND TESTING

Create and run tests for:

AUTHENTICATION:
- Registration.
- Login.
- Logout.
- Session persistence.
- Protected routes.

PROFILE:
- Missing fields.
- Invalid fields.
- Valid profile.
- Profile update.
- Database persistence.

AI:
- Valid recommendation.
- Malformed AI JSON.
- Provider timeout.
- Rate limiting.
- Invalid roadmap output.

DATABASE:
- Save report.
- Retrieve report.
- Update progress.
- Cross-user access denial.
- RLS policies.

FRONTEND:
- Navigation.
- Forms.
- Dashboard.
- Career cards.
- Roadmap.
- Loading state.
- Empty state.
- Error state.

RESPONSIVENESS:
- Desktop.
- Tablet.
- Mobile.

SECURITY:
- No frontend secrets.
- No unauthorized private API access.
- No cross-user record access.

Do not report tests as passing unless they were actually executed.

# 11. PERFORMANCE AND MAINTAINABILITY

- Keep components reusable.
- Avoid unnecessary duplicate requests.
- Use efficient database queries.
- Use appropriate loading indicators.
- Handle API errors consistently.
- Keep business logic out of presentation components.
- Avoid unnecessary dependencies.
- Use readable naming.
- Add useful comments where required.
- Keep environment configuration documented.
- Ensure the application can be started from a clean setup.

# 12. DOCUMENTATION

Update README.md.

Include:
- Project overview.
- Features.
- Technology stack.
- Repository structure.
- Prerequisites.
- Installation instructions.
- Frontend startup.
- Backend startup.
- Environment configuration.
- Supabase setup.
- Database migration instructions.
- AI provider setup.
- API endpoints.
- Testing commands.
- Known limitations.

Create or update technical documents:
- Database schema documentation.
- API documentation.
- Environment configuration guide.
- Development setup guide.

# 13. DEVELOPMENT EXECUTION STRATEGY

Execute the work in this order:

STEP 1:
Inspect the complete repository and prepare an implementation audit.

STEP 2:
Verify and complete Phase 1 foundation and interface.

STEP 3:
Verify and complete Phase 2 authentication and profile functionality.

STEP 4:
Verify and complete Phase 3 AI career recommendations and roadmap.

STEP 5:
Verify and complete Phase 4 dashboard, progress tracking and error handling.

STEP 6:
Run integration tests across the entire application.

STEP 7:
Fix confirmed defects.

STEP 8:
Update documentation.

Do not skip a phase's acceptance checks.

If an existing phase has missing functionality, complete it before depending on it in a later phase.

Do not silently replace working components.

# 14. FINAL PROJECT COMPLETION REPORT

When implementation is complete, provide a detailed report:

A. PROJECT AUDIT
- Original repository structure.
- Existing working functionality.
- Missing functionality.
- Detected issues.

B. PHASE COMPLETION
- Phase 1 results.
- Phase 2 results.
- Phase 3 results.
- Phase 4 results.

C. IMPLEMENTATION
- Files created.
- Files modified.
- Files removed, with reasons.
- Database migrations.
- API endpoints.
- UI components.
- AI integrations.

D. SECURITY
- Authentication verification.
- Authorization verification.
- RLS verification.
- Environment variable security.
- Privacy safeguards.

E. TEST RESULTS
- Tests executed.
- Passed tests.
- Failed tests.
- Unresolved issues.

F. RUNNING THE PROJECT
- Exact installation commands.
- Exact frontend startup command.
- Exact backend startup command.
- Local development URL.
- Required environment variables.

G. REMAINING WORK
- Incomplete requirements.
- Known limitations.
- Optional features not implemented.
- Recommended next steps.

# FINAL INSTRUCTION

Build a functional EduBridge AI application, not just a static dashboard or visual prototype.

Preserve the existing project and implement the missing features in a controlled, testable way.

Do not begin Phase 5 deployment or claim hackathon readiness until the four phases have been verified.

Prioritize a complete, secure and reliable student journey over adding many incomplete optional features.