-- Pathway AI: initial Supabase schema
-- Paste this entire file into Supabase Dashboard > SQL Editor > New query, then click Run.
-- This creates data structure and security rules only. It does not yet add course content.

create extension if not exists pgcrypto;

-- Reusable timestamp helper.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

-- One private profile is created automatically when a person signs up with Supabase Auth.
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  job_title text,
  industry text,
  years_experience numeric(4,1),
  location text,
  weekly_learning_hours numeric(4,1),
  resume_storage_path text,
  career_context jsonb not null default '{}'::jsonb,
  onboarding_completed boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''));
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- A learner can hold more than one career goal over time.
create table if not exists public.career_goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  target_role text,
  target_industry text,
  motivation text,
  target_date date,
  priority smallint not null default 1 check (priority between 1 and 5),
  is_active boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

-- Shared, reusable course content. Add and publish this from an admin workflow later.
create table if not exists public.courses (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  description text,
  duration_weeks smallint not null default 8 check (duration_weeks between 1 and 52),
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.course_modules (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  week_number smallint not null check (week_number between 1 and 52),
  title text not null,
  description text,
  position smallint not null,
  unique (course_id, week_number),
  unique (course_id, position)
);

-- A lesson can contain text, infographics/slides, and two learning tracks.
create table if not exists public.lessons (
  id uuid primary key default gen_random_uuid(),
  module_id uuid not null references public.course_modules(id) on delete cascade,
  slug text not null,
  title text not null,
  summary text,
  estimated_minutes smallint check (estimated_minutes between 1 and 240),
  position smallint not null,
  is_published boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (module_id, slug),
  unique (module_id, position)
);

-- Each lesson holds ordered blocks: explanation, infographic/slide, tool steps, or assignment.
create table if not exists public.lesson_activities (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null references public.lessons(id) on delete cascade,
  track text not null check (track in ('mindset', 'technical', 'assignment')),
  activity_type text not null check (activity_type in ('text', 'infographic', 'slide_deck', 'tool_steps', 'simulation', 'assignment')),
  title text,
  body jsonb not null default '{}'::jsonb,
  position smallint not null,
  is_required boolean not null default true,
  unique (lesson_id, position)
);

-- This is the personalised roadmap generated for one learner.
create table if not exists public.learning_paths (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  goal_id uuid references public.career_goals(id) on delete set null,
  base_course_id uuid references public.courses(id) on delete set null,
  title text not null,
  rationale text,
  status text not null default 'active' check (status in ('draft', 'active', 'completed', 'archived')),
  started_at timestamptz,
  target_end_date date,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

-- A path item is a learner-specific copy/adjustment of a lesson.
-- personalisation stores the profession-specific examples, tools, and AI-generated explanation.
create table if not exists public.learning_path_items (
  id uuid primary key default gen_random_uuid(),
  path_id uuid not null references public.learning_paths(id) on delete cascade,
  lesson_id uuid references public.lessons(id) on delete set null,
  week_number smallint not null check (week_number between 1 and 52),
  position smallint not null,
  title text not null,
  unlock_after_item_id uuid references public.learning_path_items(id) on delete set null,
  personalisation jsonb not null default '{}'::jsonb,
  is_required boolean not null default true,
  created_at timestamptz not null default timezone('utc', now()),
  unique (path_id, position)
);

-- Completion state belongs to the learner, not the reusable lesson library.
create table if not exists public.lesson_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  path_item_id uuid not null references public.learning_path_items(id) on delete cascade,
  status text not null default 'locked' check (status in ('locked', 'available', 'in_progress', 'submitted', 'completed')),
  started_at timestamptz,
  completed_at timestamptz,
  last_activity_at timestamptz,
  unique (user_id, path_item_id)
);

-- Evidence for the mindset assignment and the practical tool assignment.
create table if not exists public.assignment_submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  path_item_id uuid not null references public.learning_path_items(id) on delete cascade,
  assignment_track text not null check (assignment_track in ('mindset', 'technical')),
  response_text text,
  evidence_url text,
  evidence jsonb not null default '{}'::jsonb,
  status text not null default 'draft' check (status in ('draft', 'submitted', 'reviewed', 'needs_revision')),
  coach_feedback text,
  submitted_at timestamptz,
  reviewed_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (user_id, path_item_id, assignment_track)
);

-- Useful indexes for both app queries and RLS policies.
create index if not exists career_goals_user_id_idx on public.career_goals(user_id);
create index if not exists course_modules_course_id_idx on public.course_modules(course_id);
create index if not exists lessons_module_id_idx on public.lessons(module_id);
create index if not exists lesson_activities_lesson_id_idx on public.lesson_activities(lesson_id);
create index if not exists learning_paths_user_id_idx on public.learning_paths(user_id);
create index if not exists learning_path_items_path_id_idx on public.learning_path_items(path_id);
create index if not exists lesson_progress_user_id_idx on public.lesson_progress(user_id);
create index if not exists assignment_submissions_user_id_idx on public.assignment_submissions(user_id);

-- Keep modification timestamps current.
drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at before update on public.profiles for each row execute procedure public.set_updated_at();
drop trigger if exists career_goals_set_updated_at on public.career_goals;
create trigger career_goals_set_updated_at before update on public.career_goals for each row execute procedure public.set_updated_at();
drop trigger if exists courses_set_updated_at on public.courses;
create trigger courses_set_updated_at before update on public.courses for each row execute procedure public.set_updated_at();
drop trigger if exists lessons_set_updated_at on public.lessons;
create trigger lessons_set_updated_at before update on public.lessons for each row execute procedure public.set_updated_at();
drop trigger if exists learning_paths_set_updated_at on public.learning_paths;
create trigger learning_paths_set_updated_at before update on public.learning_paths for each row execute procedure public.set_updated_at();
drop trigger if exists assignment_submissions_set_updated_at on public.assignment_submissions;
create trigger assignment_submissions_set_updated_at before update on public.assignment_submissions for each row execute procedure public.set_updated_at();

-- API permissions and Row Level Security.
revoke all on table public.profiles, public.career_goals, public.courses, public.course_modules, public.lessons, public.lesson_activities, public.learning_paths, public.learning_path_items, public.lesson_progress, public.assignment_submissions from anon, authenticated;
grant select, update on public.profiles to authenticated;
grant select, insert, update, delete on public.career_goals, public.learning_paths, public.learning_path_items, public.lesson_progress, public.assignment_submissions to authenticated;
grant select on public.courses, public.course_modules, public.lessons, public.lesson_activities to authenticated;

alter table public.profiles enable row level security;
alter table public.career_goals enable row level security;
alter table public.courses enable row level security;
alter table public.course_modules enable row level security;
alter table public.lessons enable row level security;
alter table public.lesson_activities enable row level security;
alter table public.learning_paths enable row level security;
alter table public.learning_path_items enable row level security;
alter table public.lesson_progress enable row level security;
alter table public.assignment_submissions enable row level security;

create policy "Users read own profile" on public.profiles for select to authenticated using ((select auth.uid()) = id);
create policy "Users update own profile" on public.profiles for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

create policy "Users manage own goals" on public.career_goals for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

create policy "Authenticated users read published courses" on public.courses for select to authenticated using (status = 'published');
create policy "Authenticated users read published modules" on public.course_modules for select to authenticated using (exists (select 1 from public.courses c where c.id = course_id and c.status = 'published'));
create policy "Authenticated users read published lessons" on public.lessons for select to authenticated using (is_published and exists (select 1 from public.course_modules m join public.courses c on c.id = m.course_id where m.id = module_id and c.status = 'published'));
create policy "Authenticated users read activities of published lessons" on public.lesson_activities for select to authenticated using (exists (select 1 from public.lessons l join public.course_modules m on m.id = l.module_id join public.courses c on c.id = m.course_id where l.id = lesson_id and l.is_published and c.status = 'published'));

create policy "Users manage own learning paths" on public.learning_paths for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Users manage items on own paths" on public.learning_path_items for all to authenticated using (exists (select 1 from public.learning_paths p where p.id = path_id and p.user_id = (select auth.uid()))) with check (exists (select 1 from public.learning_paths p where p.id = path_id and p.user_id = (select auth.uid())));
create policy "Users manage own progress" on public.lesson_progress for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "Users manage own submissions" on public.assignment_submissions for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- Important: content generation, AI feedback, and marking an assignment as reviewed
-- should be done by a Supabase Edge Function with the service-role key. Never put
-- that key in the Expo app.
