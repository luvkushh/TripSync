-- ============================================================================
-- Cold Feet — Adventure Decision Intelligence
-- Supabase PostgreSQL Initial Schema & Row Level Security
-- ============================================================================

create extension if not exists "pgcrypto";

-- 1. experiences
create table if not exists public.experiences (
  id text primary key,
  name text not null,
  category text not null,
  description text not null,
  image_url text not null,
  source_url text,
  verified_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

-- 2. sessions
create table if not exists public.sessions (
  id uuid primary key default gen_random_uuid(),
  anonymous_session_id text not null,
  experience_id text references public.experiences(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists idx_sessions_anonymous_id on public.sessions(anonymous_session_id);
create index if not exists idx_sessions_experience_id on public.sessions(experience_id);
create index if not exists idx_sessions_created_at on public.sessions(created_at desc);

-- 3. check_responses
create table if not exists public.check_responses (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.sessions(id) on delete cascade,
  dimension text not null check (dimension in ('wallet', 'comfort', 'date', 'priority')),
  question_id text not null,
  answer text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_check_responses_session_id on public.check_responses(session_id);
create index if not exists idx_check_responses_dimension on public.check_responses(dimension);
create index if not exists idx_check_responses_created_at on public.check_responses(created_at desc);

-- 4. insights
create table if not exists public.insights (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.sessions(id) on delete cascade,
  primary_hesitation text not null,
  result_type text not null check (
    result_type in (
      'budget_clarity',
      'more_information',
      'scheduling_conflict',
      'group_decision'
    )
  ),
  created_at timestamptz not null default now()
);

create unique index if not exists idx_insights_session_unique on public.insights(session_id);
create index if not exists idx_insights_result_type on public.insights(result_type);
create index if not exists idx_insights_created_at on public.insights(created_at desc);

-- 5. shares
create table if not exists public.shares (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.sessions(id) on delete cascade,
  share_method text not null check (share_method in ('web_share', 'copy_link', 'copy_text')),
  created_at timestamptz not null default now()
);

create index if not exists idx_shares_session_id on public.shares(session_id);
create index if not exists idx_shares_created_at on public.shares(created_at desc);

-- 6. outbound_clicks
create table if not exists public.outbound_clicks (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.sessions(id) on delete cascade,
  destination text not null,
  campaign_tag text,
  created_at timestamptz not null default now()
);

create index if not exists idx_outbound_clicks_session_id on public.outbound_clicks(session_id);
create index if not exists idx_outbound_clicks_created_at on public.outbound_clicks(created_at desc);

-- 7. analytics_events (anonymous funnel & event telemetry)
create table if not exists public.analytics_events (
  id uuid primary key default gen_random_uuid(),
  anonymous_session_id text not null,
  session_id uuid references public.sessions(id) on delete set null,
  event_name text not null check (
    event_name in (
      'landing_viewed',
      'check_started',
      'experience_selected',
      'question_answered',
      'check_completed',
      'result_viewed',
      'receipt_generated',
      'receipt_shared',
      'outbound_handoff_attempted',
      'outbound_handoff_completed'
    )
  ),
  properties jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_analytics_events_name on public.analytics_events(event_name);
create index if not exists idx_analytics_events_anon on public.analytics_events(anonymous_session_id);
create index if not exists idx_analytics_events_created_at on public.analytics_events(created_at desc);

-- ============================================================================
-- Row Level Security (RLS)
-- All writes and private dashboard reads go through Next.js server routes
-- using the service-role key, so public anon users cannot read individual
-- responses or inject arbitrary records directly.
-- ============================================================================

alter table public.experiences enable row level security;
alter table public.sessions enable row level security;
alter table public.check_responses enable row level security;
alter table public.insights enable row level security;
alter table public.shares enable row level security;
alter table public.outbound_clicks enable row level security;
alter table public.analytics_events enable row level security;

-- Experiences catalog is publicly readable
drop policy if exists "Public can read experiences" on public.experiences;
create policy "Public can read experiences"
  on public.experiences
  for select
  to anon, authenticated
  using (true);

-- All other tables remain locked down to service_role (no anon select/insert/update/delete policies)

-- ============================================================================
-- Seed sample catalog (clearly labeled as sample data until verified)
-- ============================================================================
insert into public.experiences (id, name, category, description, image_url, source_url, verified_at)
values
  (
    'tandem-skydiving',
    'Tandem Skydiving',
    'Air',
    'A partnered parachute descent from altitude with a licensed instructor. Frequently discussed in friend groups, often paused over cost clarity and official participation details.',
    '/images/skydiving.jpg',
    null,
    '2026-12-12T00:00:00Z'
  ),
  (
    'whitewater-rafting',
    'Whitewater River Rafting',
    'Water',
    'A guided multi-person river run navigating natural currents and rapids together. Commonly coordinated as a weekend group outing where schedules and expectations vary.',
    '/images/rafting.jpg',
    null,
    '2026-12-12T00:00:00Z'
  ),
  (
    'scuba-discovery',
    'Scuba Diving Discovery',
    'Underwater',
    'An introductory underwater breathing and reef exploration session led by an operator. Groups often pause to review official eligibility guidelines and what the session entails.',
    '/images/scuba.jpg',
    null,
    '2026-12-12T00:00:00Z'
  ),
  (
    'canyon-bungee',
    'Canyon Bungee Jump',
    'Heights',
    'A harnessed jump from an elevated platform above a gorge or valley. Often sparks intense curiosity alongside personal comfort questions and group hesitation.',
    '/images/bungee.svg',
    null,
    '2026-12-12T00:00:00Z'
  ),
  (
    'tandem-paragliding',
    'Tandem Paragliding Flight',
    'Air',
    'A foot-launched non-motorized glide over valleys and ridges flown with a pilot. Frequently considered for group trips where weather windows and timing require alignment.',
    '/images/paragliding.svg',
    null,
    '2026-12-12T00:00:00Z'
  ),
  (
    'mountain-ridge-trek',
    'Guided Mountain Ridge Trek',
    'Trail',
    'A structured multi-hour or multi-day mountain hike with a trail leader. Groups often stall while aligning fitness expectations, shared budgets, and free weekends.',
    '/images/trekking.svg',
    null,
    '2026-12-12T00:00:00Z'
  )
on conflict (id) do nothing;
