# Database schema

Apply `supabase/migrations/202612260001_initial_edubridge.sql` to a Supabase project. The migration creates `profiles`, `career_reports`, `roadmaps`, and `roadmap_progress`, foreign keys to `auth.users`, owner indexes, status and length constraints, and RLS owner policies.

Each user has one profile. Career reports snapshot the profile used at generation time. Roadmaps belong to both the owning user and their source report. Progress rows belong to both the owner and a roadmap, with a unique activity key. The API also checks ownership and confirms a progress item key belongs to a stage activity in the roadmap JSON.

The API uses each verified user's access token for database operations; normal CRUD does not use the service-role key. Run an access test with two independent Supabase accounts before deployment: each account must be unable to read or mutate the other account's profile, reports, roadmap, or progress.
