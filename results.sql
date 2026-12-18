-- MOFIT: simplified client interface + archived records + consent-gated client results
-- Run once in Supabase > SQL Editor (project bqxyyrmtufureewxneoe). Additive only:
-- no existing table, row or column is changed or removed.
-- Applied on Dec 18, 2026 for build 20261218-simple1.

-- 1) the per-client interface switch: 'pro' (default, nothing changes) or 'simple'
alter table public.profiles add column if not exists ui_mode text not null default 'pro';

-- 2) archived records stay in the database but disappear from the coach lists
--    (reversible: set archived = false and they come back)
alter table public.profiles add column if not exists archived boolean not null default false;

-- 3) client results for the landing page. Only consent = true rows are readable
--    by the public site; everything else is coach-only.
create table if not exists public.client_results (
  id uuid primary key default gen_random_uuid(),
  client_id uuid references public.profiles(id) on delete set null,
  label text,
  kind text not null default 'photo',   -- photo | numbers | quote
  before_url text,
  after_url text,
  stat text,
  numbers jsonb,
  quote text,
  consent boolean not null default false,
  sort int not null default 0,
  created_at timestamptz not null default now()
);
alter table public.client_results enable row level security;

drop policy if exists cr_coach_all on public.client_results;
create policy cr_coach_all on public.client_results for all to authenticated
  using (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'coach'))
  with check (exists (select 1 from public.profiles p where p.id = auth.uid() and p.role = 'coach'));

drop policy if exists cr_public_consented on public.client_results;
create policy cr_public_consented on public.client_results for select to anon, authenticated
  using (consent = true);

-- 4) public bucket for the before/after photos; only the coach can write to it
insert into storage.buckets (id, name, public) values ('results','results',true) on conflict (id) do nothing;

drop policy if exists results_coach_write on storage.objects;
create policy results_coach_write on storage.objects for insert to authenticated
  with check (bucket_id='results' and exists (select 1 from public.profiles p where p.id=auth.uid() and p.role='coach'));
drop policy if exists results_coach_update on storage.objects;
create policy results_coach_update on storage.objects for update to authenticated
  using (bucket_id='results' and exists (select 1 from public.profiles p where p.id=auth.uid() and p.role='coach'));
drop policy if exists results_coach_delete on storage.objects;
create policy results_coach_delete on storage.objects for delete to authenticated
  using (bucket_id='results' and exists (select 1 from public.profiles p where p.id=auth.uid() and p.role='coach'));

-- 5) the two test records hidden on Dec 18, 2026 (everything else untouched):
--    Instinct Test Client  3d7a66d5-a86f-4755-9dd1-d997b530e390  instinct-test-client@example.com
--    Demo Client Two       1b3bf49e-519c-41d5-a8b2-2bd5a021fe91  demo-client-two@demo.test
-- update public.profiles set archived = true where id in ('3d7a66d5-a86f-4755-9dd1-d997b530e390','1b3bf49e-519c-41d5-a8b2-2bd5a021fe91');
