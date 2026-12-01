-- COLLEGE CONNECT — initial schema
-- Apply only to a dedicated test Supabase project first.
-- Never use real student data until the school's privacy/security review is complete.

create extension if not exists pgcrypto;

do $$ begin
  create type public.app_role as enum (
    'student',
    'alumni',
    'teacher',
    'school_leadership',
    'school_admin',
    'technical_admin'
  );
exception when duplicate_object then null;
end $$;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default '',
  role public.app_role not null default 'student',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- The profile is created with the least-privileged role.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'display_name', ''),
    'student'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

alter table public.profiles enable row level security;

-- A user can read only their own profile. Privileged roles must be assigned
-- out-of-band by a trusted school administrator, never from browser metadata.
drop policy if exists "profile_read_self" on public.profiles;
create policy "profile_read_self"
  on public.profiles for select
  to authenticated
  using (id = (select auth.uid()));

revoke all on public.profiles from anon, authenticated;
grant select on public.profiles to authenticated;
grant update (display_name) on public.profiles to authenticated;

drop policy if exists "profile_update_self" on public.profiles;
create policy "profile_update_self"
  on public.profiles for update
  to authenticated
  using (id = (select auth.uid()))
  with check (id = (select auth.uid()));

-- Class membership and content tables are defined now, but remain inaccessible
-- until their access policies have been reviewed and added.
create table if not exists public.classes (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  school_id uuid not null,
  created_at timestamptz not null default now()
);

create table if not exists public.class_members (
  class_id uuid not null references public.classes(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (class_id, user_id)
);

create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles(id) on delete restrict,
  class_id uuid references public.classes(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 5000),
  created_at timestamptz not null default now()
);

create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete restrict,
  body text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now()
);

create table if not exists public.reactions (
  post_id uuid not null references public.posts(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  reaction text not null check (reaction in ('like', 'support', 'celebrate')),
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);

-- Sensitive safeguarding reports intentionally have no client-facing policies.
-- They must not be exposed through the student/technical-admin application.
create table if not exists public.safeguarding_reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid references public.profiles(id) on delete set null,
  subject_id uuid references public.profiles(id) on delete set null,
  category text not null,
  details text not null,
  status text not null default 'open' check (status in ('open', 'in_review', 'closed')),
  created_at timestamptz not null default now()
);

alter table public.classes enable row level security;
alter table public.class_members enable row level security;
alter table public.posts enable row level security;
alter table public.comments enable row level security;
alter table public.reactions enable row level security;
alter table public.safeguarding_reports enable row level security;

-- No policies are granted yet for these tables. This is intentionally deny-by-default.
revoke all on public.classes, public.class_members, public.posts,
  public.comments, public.reactions, public.safeguarding_reports
  from anon, authenticated;

comment on table public.safeguarding_reports is
  'Highly sensitive. No browser role, including technical_admin, has direct access. Access requires a separately reviewed adult safeguarding workflow.';