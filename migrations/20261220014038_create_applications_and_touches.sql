-- NextNudge schema: applications + touch history, per-user via RLS.
-- Written following the AWS Amplify skill (Agent Toolkit, aws-amplify v3):
-- every table carries its grant, RLS enablement and one policy per operation
-- in the same migration; owner_id is text default auth.uid().

create table public.applications (
  id            uuid primary key default gen_random_uuid(),
  owner_id      text not null default auth.uid() references auth."user"(id) on delete cascade,
  company       text not null,
  role          text not null,
  source        text not null default '',
  contact_name  text not null default '',
  contact_email text not null default '',
  stage         text not null default 'applied'
                check (stage in ('applied', 'screening', 'interview', 'offer', 'rejected', 'ghosted')),
  applied_at    date not null,
  last_touch_at date not null,
  notes         text not null default '',
  created_at    timestamptz not null default now()
);

create index applications_owner_idx on public.applications (owner_id);
create index applications_owner_stage_idx on public.applications (owner_id, stage);

alter table public.applications enable row level security;

grant select, insert, update, delete on public.applications to authenticated;

create policy "applications_select_own" on public.applications for select
  to authenticated using ((select auth.uid()) = owner_id);

create policy "applications_insert_own" on public.applications for insert
  to authenticated with check ((select auth.uid()) = owner_id);

create policy "applications_update_own" on public.applications for update
  to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);

create policy "applications_delete_own" on public.applications for delete
  to authenticated using ((select auth.uid()) = owner_id);

create table public.touches (
  id             uuid primary key default gen_random_uuid(),
  owner_id       text not null default auth.uid() references auth."user"(id) on delete cascade,
  application_id uuid not null references public.applications(id) on delete cascade,
  at             date not null,
  kind           text not null check (kind in ('applied', 'follow_up', 'reply', 'note')),
  note           text,
  created_at     timestamptz not null default now()
);

create index touches_owner_idx on public.touches (owner_id);
create index touches_application_idx on public.touches (application_id, at);

alter table public.touches enable row level security;

grant select, insert, update, delete on public.touches to authenticated;

create policy "touches_select_own" on public.touches for select
  to authenticated using ((select auth.uid()) = owner_id);

create policy "touches_insert_own" on public.touches for insert
  to authenticated with check ((select auth.uid()) = owner_id);

create policy "touches_update_own" on public.touches for update
  to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);

create policy "touches_delete_own" on public.touches for delete
  to authenticated using ((select auth.uid()) = owner_id);
