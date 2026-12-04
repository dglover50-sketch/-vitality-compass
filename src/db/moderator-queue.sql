-- Vitality Compass — moderation queue
-- Run this once in the Supabase SQL editor:
--   https://supabase.com/dashboard/project/tizubxhimjmwwqwwayyh/sql/new
-- It assumes src/db/community-schema.sql and android-release/community-report-block.sql
-- have already been applied (public.messages, public.profiles, public.reports).

begin;

-- ── 1. Who is a moderator ────────────────────────────────────────────────────
create table if not exists public.moderators (
  user_id  uuid primary key references auth.users(id) on delete cascade,
  email    text,
  added_at timestamptz not null default now()
);

alter table public.moderators enable row level security;

-- SECURITY DEFINER so the check itself is not filtered by the moderators table's
-- own RLS (which would otherwise recurse inside the reports policies).
create or replace function public.is_moderator()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.moderators m where m.user_id = auth.uid()
  );
$$;

revoke all on function public.is_moderator() from public;
revoke all on function public.is_moderator() from anon;
grant execute on function public.is_moderator() to authenticated;

-- A moderator can read the roster; nobody else can read it at all.
drop policy if exists "moderators_read_roster" on public.moderators;
create policy "moderators_read_roster"
  on public.moderators for select
  to authenticated
  using (public.is_moderator());

revoke all on public.moderators from anon;
grant select on public.moderators to authenticated;

-- ── 2. Reports: moderators read the whole queue ──────────────────────────────
drop policy if exists "reports_select_moderators" on public.reports;
create policy "reports_select_moderators"
  on public.reports for select
  to authenticated
  using (public.is_moderator());

-- ── 3. Reports: resolved / open state, so a report can be closed ─────────────
alter table public.reports
  add column if not exists status text not null default 'open';
alter table public.reports
  add column if not exists resolved_at timestamptz;
alter table public.reports
  add column if not exists resolved_by uuid references auth.users(id) on delete set null;

create index if not exists reports_status_created_idx
  on public.reports (status, created_at desc);

drop policy if exists "reports_update_moderators" on public.reports;
create policy "reports_update_moderators"
  on public.reports for update
  to authenticated
  using (public.is_moderator())
  with check (public.is_moderator());

grant select, insert, update on public.reports to authenticated;

-- ── 4. Messages: moderators can take a message down ──────────────────────────
-- Deleting the message also deletes the report that points at it
-- (reports.message_id ... on delete cascade), which is what the queue expects.
drop policy if exists "messages_delete_moderators" on public.messages;
create policy "messages_delete_moderators"
  on public.messages for delete
  to authenticated
  using (public.is_moderator());

grant delete on public.messages to authenticated;

commit;

-- ── 5. Add the first moderator ───────────────────────────────────────────────
-- Replace the address, run it on its own, then sign in as that user at
-- /admin/reports. Membership is by user id, so the account must exist first
-- (sign up or sign in once on the site).
--
--   insert into public.moderators (user_id, email)
--   select id, email from auth.users where email = 'owner@example.com'
--   on conflict (user_id) do nothing;
--
-- Verify: this must return true for a moderator and false for everyone else.
--   select public.is_moderator();
