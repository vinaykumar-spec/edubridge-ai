-- EduBridge AI initial user-owned data model. Apply once in the Supabase SQL editor.
create extension if not exists pgcrypto;

create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  education text not null check (char_length(education) between 2 and 100),
  study_area text not null check (char_length(study_area) between 2 and 120),
  academic_background text not null default '',
  interests jsonb not null default '[]'::jsonb,
  skills jsonb not null default '[]'::jsonb,
  goals jsonb not null default '[]'::jsonb,
  language text not null default 'English',
  budget_range text not null default 'Free resources preferred',
  updated_at timestamptz not null default now()
);

create table if not exists public.career_reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  input_snapshot jsonb not null,
  result_json jsonb not null,
  provider text not null default 'gemini',
  created_at timestamptz not null default now()
);

create table if not exists public.roadmaps (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  career_report_id uuid not null references public.career_reports(id) on delete cascade,
  career_title text not null,
  roadmap_json jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists public.roadmap_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  roadmap_id uuid not null references public.roadmaps(id) on delete cascade,
  item_id text not null,
  status text not null default 'not_started' check (status in ('not_started', 'in_progress', 'completed')),
  updated_at timestamptz not null default now(),
  unique (roadmap_id, item_id)
);

create index if not exists career_reports_owner_created_idx on public.career_reports(user_id, created_at desc);
create index if not exists roadmaps_owner_created_idx on public.roadmaps(user_id, created_at desc);
create index if not exists roadmap_progress_owner_roadmap_idx on public.roadmap_progress(user_id, roadmap_id);

alter table public.profiles enable row level security;
alter table public.career_reports enable row level security;
alter table public.roadmaps enable row level security;
alter table public.roadmap_progress enable row level security;

drop policy if exists "profiles_owner_all" on public.profiles;
create policy "profiles_owner_all" on public.profiles for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "career_reports_owner_all" on public.career_reports;
create policy "career_reports_owner_all" on public.career_reports for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
drop policy if exists "roadmaps_owner_all" on public.roadmaps;
create policy "roadmaps_owner_all" on public.roadmaps for all to authenticated using (auth.uid() = user_id and exists (select 1 from public.career_reports r where r.id = career_report_id and r.user_id = auth.uid())) with check (auth.uid() = user_id and exists (select 1 from public.career_reports r where r.id = career_report_id and r.user_id = auth.uid()));
drop policy if exists "roadmap_progress_owner_all" on public.roadmap_progress;
create policy "roadmap_progress_owner_all" on public.roadmap_progress for all to authenticated using (auth.uid() = user_id and exists (select 1 from public.roadmaps r where r.id = roadmap_id and r.user_id = auth.uid())) with check (auth.uid() = user_id and exists (select 1 from public.roadmaps r where r.id = roadmap_id and r.user_id = auth.uid()));

grant select, insert, update, delete on public.profiles, public.career_reports, public.roadmaps, public.roadmap_progress to authenticated;
