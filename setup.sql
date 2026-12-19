-- Swim club: run this once in Supabase -> SQL Editor -> New query -> paste -> Run.

-- 1. Tables
create table if not exists public.settings (id text primary key, data jsonb not null default '{}'::jsonb);
create table if not exists public.clients  (id text primary key, data jsonb not null default '{}'::jsonb, created_at timestamptz default now());
create table if not exists public.payments (id text primary key, data jsonb not null default '{}'::jsonb, created_at timestamptz default now());

insert into public.settings (id, data) values ('club', '{"club":"Coach Ali Swim Club","currency":"KES","slots":[]}') on conflict (id) do nothing;

alter table public.settings enable row level security;
alter table public.clients  enable row level security;
alter table public.payments enable row level security;

-- 2. Who can do what
-- The signed-in coach can do everything.
create policy "coach settings" on public.settings for all to authenticated using (true) with check (true);
create policy "coach clients"  on public.clients  for all to authenticated using (true) with check (true);
create policy "coach payments" on public.payments for all to authenticated using (true) with check (true);

-- The public sign-up page can read the club name, time slots and payment details...
create policy "public reads club info" on public.settings for select to anon using (id = 'club');

-- ...and can add a NEW sign-up only (it can never read, change or delete swimmers).
create policy "public adds sign-ups" on public.clients for insert to anon
  with check (data->>'status' = 'pending');

-- Places taken per time slot (numbers only, no names) for the sign-up page.
create or replace function public.slot_counts()
returns table (slot_id text, taken bigint)
language sql security definer set search_path = public as $$
  select data->>'slot', count(*) from public.clients
  where coalesce(data->>'status','') <> 'pending'
    and coalesce((data->>'active')::boolean, true)
    and coalesce(data->>'slot','') <> ''
  group by 1;
$$;
revoke all on function public.slot_counts() from public;
grant execute on function public.slot_counts() to anon, authenticated;

-- 3. Photo storage (private: only the coach can view photos)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('photos', 'photos', false, 2097152, array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;

create policy "public uploads sign-up photo" on storage.objects for insert to anon
  with check (bucket_id = 'photos' and (storage.foldername(name))[1] = 'signups');
create policy "coach manages photos" on storage.objects for all to authenticated
  using (bucket_id = 'photos') with check (bucket_id = 'photos');
