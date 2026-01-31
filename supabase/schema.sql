-- Supabase schema for Personal AI Promises Tracker

-- Extensions
create extension if not exists "pgcrypto";

-- Enums (with safe creation)
do $$ 
begin
  if not exists (select 1 from pg_type where typname = 'tone_preference') then
    create type public.tone_preference as enum ('coach', 'friendly', 'brutal', 'auto');
  end if;
  
  if not exists (select 1 from pg_type where typname = 'check_in_status') then
    create type public.check_in_status as enum ('kept', 'broke');
  end if;
end $$;

-- Tables
create table public.promises (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  reminder_time time not null,
  tone_preference public.tone_preference not null default 'auto',
  duration_days int not null default 30,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.check_ins (
  id uuid primary key default gen_random_uuid(),
  promise_id uuid not null references public.promises(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  date date not null,
  status public.check_in_status not null,
  check_in_time timestamptz not null default now(),
  broken_at_time timestamptz null,
  created_at timestamptz not null default now()
);

create table public.reminder_logs (
  id uuid primary key default gen_random_uuid(),
  promise_id uuid not null references public.promises(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  reminder_time timestamptz not null,
  escalation_level int not null default 1,
  created_at timestamptz not null default now()
);

create table public.weekly_insights (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  insight text not null,
  week_start date not null,
  created_at timestamptz not null default now()
);

create table public.calendar_subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  token uuid not null default gen_random_uuid(),
  created_at timestamptz not null default now()
);

-- Indexes
create index if not exists idx_promises_user_id on public.promises(user_id);
create index if not exists idx_check_ins_user_id on public.check_ins(user_id);
create index if not exists idx_check_ins_promise_id on public.check_ins(promise_id);
create index if not exists idx_check_ins_date on public.check_ins(date);
create unique index if not exists idx_check_ins_unique_day
  on public.check_ins(promise_id, user_id, date);
create index if not exists idx_reminder_logs_user_id on public.reminder_logs(user_id);
create index if not exists idx_reminder_logs_promise_id on public.reminder_logs(promise_id);
create index if not exists idx_weekly_insights_user_id on public.weekly_insights(user_id);
create unique index if not exists idx_weekly_insights_unique_week
  on public.weekly_insights(user_id, week_start);
create unique index if not exists idx_calendar_subscriptions_user_id
  on public.calendar_subscriptions(user_id);
create unique index if not exists idx_calendar_subscriptions_token
  on public.calendar_subscriptions(token);

-- Row Level Security
alter table public.promises enable row level security;
alter table public.check_ins enable row level security;
alter table public.reminder_logs enable row level security;
alter table public.weekly_insights enable row level security;
alter table public.calendar_subscriptions enable row level security;

-- Policies: promises
create policy "promises_select_own" on public.promises
  for select
  using (auth.uid() = user_id);

create policy "promises_insert_own" on public.promises
  for insert
  with check (auth.uid() = user_id);

create policy "promises_update_own" on public.promises
  for update
  using (auth.uid() = user_id);

create policy "promises_delete_own" on public.promises
  for delete
  using (auth.uid() = user_id);

-- Policies: check_ins
create policy "check_ins_select_own" on public.check_ins
  for select
  using (auth.uid() = user_id);

create policy "check_ins_insert_own" on public.check_ins
  for insert
  with check (auth.uid() = user_id);

create policy "check_ins_update_own" on public.check_ins
  for update
  using (auth.uid() = user_id);

create policy "check_ins_delete_own" on public.check_ins
  for delete
  using (auth.uid() = user_id);

-- Policies: reminder_logs
create policy "reminder_logs_select_own" on public.reminder_logs
  for select
  using (auth.uid() = user_id);

create policy "reminder_logs_insert_own" on public.reminder_logs
  for insert
  with check (auth.uid() = user_id);

create policy "reminder_logs_update_own" on public.reminder_logs
  for update
  using (auth.uid() = user_id);

create policy "reminder_logs_delete_own" on public.reminder_logs
  for delete
  using (auth.uid() = user_id);

-- Policies: weekly_insights
create policy "weekly_insights_select_own" on public.weekly_insights
  for select
  using (auth.uid() = user_id);

create policy "weekly_insights_insert_own" on public.weekly_insights
  for insert
  with check (auth.uid() = user_id);

create policy "weekly_insights_update_own" on public.weekly_insights
  for update
  using (auth.uid() = user_id);

create policy "weekly_insights_delete_own" on public.weekly_insights
  for delete
  using (auth.uid() = user_id);

create policy "calendar_subscriptions_select_own" on public.calendar_subscriptions
  for select
  using (auth.uid() = user_id);

create policy "calendar_subscriptions_insert_own" on public.calendar_subscriptions
  for insert
  with check (auth.uid() = user_id);

create policy "calendar_subscriptions_update_own" on public.calendar_subscriptions
  for update
  using (auth.uid() = user_id);

create policy "calendar_subscriptions_delete_own" on public.calendar_subscriptions
  for delete
  using (auth.uid() = user_id);
