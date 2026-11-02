-- Admin users. Only reachable through is_admin(); no policies on purpose.
create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admins enable row level security;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.admins where user_id = (select auth.uid())
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

-- Moderation flag: excluded reports are kept but left out of model training.
alter table public.reports
  add column excluded boolean not null default false;

-- Admin policies (added on top of the existing user policies)
create policy "admins read all reports"
  on public.reports for select
  to authenticated
  using ((select public.is_admin()));

create policy "admins update reports"
  on public.reports for update
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create policy "admins insert fare_rules"
  on public.fare_rules for insert
  to authenticated
  with check ((select public.is_admin()));

create policy "admins update fare_rules"
  on public.fare_rules for update
  to authenticated
  using ((select public.is_admin()))
  with check ((select public.is_admin()));

create policy "admins delete fare_rules"
  on public.fare_rules for delete
  to authenticated
  using ((select public.is_admin()));
