-- Safarnama Initial Schema (Zero-Cost Supabase PostgreSQL + RLS)
-- Follows Supabase security & Postgres best practices:
--   * UUID primary keys, foreign keys with ON DELETE CASCADE
--   * Explicit indexes on foreign keys and query paths
--   * Row Level Security enabled on all public tables
--   * Policies use TO authenticated + (select auth.uid()) + WITH CHECK on updates

create schema if not exists private;

-- Shared updated_at trigger function
create or replace function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

-- 1. PROFILES
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  email text,
  phone text,
  city text default 'Mumbai',
  age integer check (age is null or (age >= 13 and age <= 120)),
  avatar_url text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

alter table public.profiles enable row level security;

create policy "profiles_select_own"
  on public.profiles for select
  to authenticated
  using ((select auth.uid()) = id);

create policy "profiles_insert_own"
  on public.profiles for insert
  to authenticated
  with check ((select auth.uid()) = id);

create policy "profiles_update_own"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function private.set_updated_at();

-- 2. USER PREFERENCES
create table if not exists public.user_preferences (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  mood text not null default 'Culture & Heritage',
  budget_tier text not null default 'Balanced',
  weather_pref text not null default 'Crisp & Mild',
  preferred_currency text not null default 'INR',
  interests text[] not null default '{}',
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

alter table public.user_preferences enable row level security;

create policy "user_preferences_select_own"
  on public.user_preferences for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "user_preferences_insert_own"
  on public.user_preferences for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "user_preferences_update_own"
  on public.user_preferences for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "user_preferences_delete_own"
  on public.user_preferences for delete
  to authenticated
  using ((select auth.uid()) = user_id);

create trigger trg_user_preferences_updated_at
  before update on public.user_preferences
  for each row execute function private.set_updated_at();

-- 3. TRIPS
create table if not exists public.trips (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  client_trip_id text,
  destination text not null,
  country text,
  departure text,
  start_date date,
  end_date date,
  days_count integer not null default 3 check (days_count >= 1 and days_count <= 21),
  travellers integer not null default 2 check (travellers >= 1 and travellers <= 30),
  travel_type text not null default 'Couple',
  preferences text[] not null default '{}',
  budget_tier text not null default 'Balanced',
  budget_amount_usd numeric(10, 2) not null default 0,
  estimated_total_usd numeric(10, 2) not null default 0,
  currency text not null default 'INR',
  accommodation text,
  transport text,
  hero_image text,
  status text not null default 'upcoming' check (status in ('upcoming', 'past', 'draft')),
  used_live_ai boolean not null default false,
  itinerary jsonb not null default '[]'::jsonb,
  weather_snapshot jsonb,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_trips_user_created
  on public.trips (user_id, created_at desc);

create unique index if not exists idx_trips_user_client_id
  on public.trips (user_id, client_trip_id)
  where client_trip_id is not null;

alter table public.trips enable row level security;

create policy "trips_select_own"
  on public.trips for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "trips_insert_own"
  on public.trips for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "trips_update_own"
  on public.trips for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "trips_delete_own"
  on public.trips for delete
  to authenticated
  using ((select auth.uid()) = user_id);

create trigger trg_trips_updated_at
  before update on public.trips
  for each row execute function private.set_updated_at();

-- 4. SAVED DESTINATIONS
create table if not exists public.saved_destinations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  destination_id text not null,
  destination_name text,
  country text,
  image_url text,
  notes text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (user_id, destination_id)
);

create index if not exists idx_saved_destinations_user
  on public.saved_destinations (user_id, created_at desc);

alter table public.saved_destinations enable row level security;

create policy "saved_destinations_select_own"
  on public.saved_destinations for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "saved_destinations_insert_own"
  on public.saved_destinations for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "saved_destinations_update_own"
  on public.saved_destinations for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "saved_destinations_delete_own"
  on public.saved_destinations for delete
  to authenticated
  using ((select auth.uid()) = user_id);

create trigger trg_saved_destinations_updated_at
  before update on public.saved_destinations
  for each row execute function private.set_updated_at();

-- 5. CHAT HISTORY
create table if not exists public.chat_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  trip_id uuid references public.trips(id) on delete set null,
  destination text,
  role text not null check (role in ('user', 'assistant')),
  message text not null,
  is_fallback boolean not null default false,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_chat_history_user_created
  on public.chat_history (user_id, created_at desc);

alter table public.chat_history enable row level security;

create policy "chat_history_select_own"
  on public.chat_history for select
  to authenticated
  using ((select auth.uid()) = user_id);

create policy "chat_history_insert_own"
  on public.chat_history for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

create policy "chat_history_delete_own"
  on public.chat_history for delete
  to authenticated
  using ((select auth.uid()) = user_id);

create trigger trg_chat_history_updated_at
  before update on public.chat_history
  for each row execute function private.set_updated_at();

-- 6. AI FREE-TIER RATE LIMITS (Per-user daily cap to guarantee ₹0 cost protection)
create table if not exists public.ai_rate_limits (
  user_id uuid not null references auth.users(id) on delete cascade,
  usage_date date not null default (timezone('utc', now()))::date,
  itinerary_count integer not null default 0 check (itinerary_count >= 0),
  chat_count integer not null default 0 check (chat_count >= 0),
  updated_at timestamptz not null default timezone('utc', now()),
  primary key (user_id, usage_date)
);

alter table public.ai_rate_limits enable row level security;

create policy "ai_rate_limits_select_own"
  on public.ai_rate_limits for select
  to authenticated
  using ((select auth.uid()) = user_id);

create trigger trg_ai_rate_limits_updated_at
  before update on public.ai_rate_limits
  for each row execute function private.set_updated_at();

-- Auto-bootstrap profile & preferences on new auth.users signup (in private schema)
create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, email, city)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(coalesce(new.email, 'Explorer'), '@', 1)),
    new.email,
    coalesce(new.raw_user_meta_data ->> 'city', 'Mumbai')
  )
  on conflict (id) do nothing;

  insert into public.user_preferences (user_id)
  values (new.id)
  on conflict (user_id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();

-- Explicit schema/table privileges for PostgREST Data API
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.profiles, public.user_preferences, public.trips, public.saved_destinations, public.chat_history to authenticated;
grant select on public.ai_rate_limits to authenticated;
