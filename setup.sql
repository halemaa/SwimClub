-- SwimDesk web app: run ONCE in your Supabase project (SQL Editor -> New query -> paste -> Run).
-- One database for every club. Each club sees only its own data.

-- ---------- Subscription settings (shown on the website and in the app) ----------
create table if not exists public.app_settings (
  id int primary key default 1 check (id = 1),
  fee text not null default 'KES 1,500 per month',
  pay_to text not null default 'M-Pesa: send to 07xx xxx xxx (Halima Said)',
  trial_months int not null default 3,
  grace_days int not null default 7
);
insert into public.app_settings (id) values (1) on conflict do nothing;
alter table public.app_settings enable row level security;
create policy "everyone reads subscription settings" on public.app_settings for select to anon, authenticated using (true);

-- ---------- Admins (you) ----------
create table if not exists public.admins (user_id uuid primary key references auth.users on delete cascade);
alter table public.admins enable row level security;
create or replace function public.is_admin() returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- ---------- Clubs ----------
create table if not exists public.clubs (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null check (slug ~ '^[a-z0-9-]{3,40}$'),
  owner uuid not null unique default auth.uid() references auth.users on delete cascade,
  data jsonb not null default '{}'::jsonb,           -- club name, WhatsApp, payment details, time slots, messages
  trial_ends date not null default (current_date + interval '3 months')::date,
  paid_until date,
  created_at timestamptz default now()
);
alter table public.clubs enable row level security;

-- Is this club allowed to work? (trial or paid period, plus grace days)
create or replace function public.club_active(c uuid) returns boolean language sql stable security definer set search_path = public as $$
  select current_date <= greatest(cl.trial_ends, coalesce(cl.paid_until, cl.trial_ends)) + (select grace_days from public.app_settings where id = 1)
  from public.clubs cl where cl.id = c;
$$;
create or replace function public.club_exists(c text) returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.clubs where id::text = c);
$$;
create or replace function public.owns_club(c uuid) returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.clubs where id = c and owner = auth.uid());
$$;

-- ---------- One free trial per coach ----------
-- Every email and WhatsApp number that ever started a trial is remembered here, even if the account is later deleted.
create table if not exists public.trial_history (
  kind text not null check (kind in ('email', 'phone')),
  value text not null,
  first_used timestamptz not null default now(),
  primary key (kind, value)
);
alter table public.trial_history enable row level security;   -- no policies: nobody can read or change it from the website

create or replace function public.norm_email(e text) returns text language sql immutable as $$
  select case when split_part(lower(trim(e)), '@', 2) in ('gmail.com', 'googlemail.com')
    then replace(split_part(split_part(lower(trim(e)), '@', 1), '+', 1), '.', '') || '@gmail.com'
    else split_part(split_part(lower(trim(e)), '@', 1), '+', 1) || '@' || split_part(lower(trim(e)), '@', 2) end;
$$;
create or replace function public.norm_phone(p text) returns text language sql immutable as $$
  select case when d ~ '^0\d{9}$' then '254' || substr(d, 2) when d ~ '^\d{9}$' then '254' || d else d end
  from (select regexp_replace(coalesce(p, ''), '\D', '', 'g') as d) x;
$$;

create or replace function public.set_trial() returns trigger language plpgsql security definer set search_path = public as $$
declare em text; ph text; used boolean;
begin
  new.owner := auth.uid();
  new.paid_until := null;
  select public.norm_email(email) into em from auth.users where id = auth.uid();
  ph := public.norm_phone(new.data->>'phone');
  if length(ph) < 10 then raise exception 'please add your WhatsApp number'; end if;
  select exists (select 1 from public.trial_history where (kind = 'email' and value = em) or (kind = 'phone' and value = ph)) into used;
  if used then
    -- free trial already used by this email or phone: no new trial, subscription needed straight away
    new.trial_ends := current_date - ((select grace_days from public.app_settings where id = 1) + 1);
    new.data := new.data || '{"trialUsed": true}'::jsonb;
  else
    new.trial_ends := (current_date + make_interval(months => (select trial_months from public.app_settings where id = 1)))::date;
  end if;
  insert into public.trial_history (kind, value) values ('email', em), ('phone', ph) on conflict do nothing;
  return new;
end $$;

drop trigger if exists clubs_set_trial on public.clubs;
create trigger clubs_set_trial before insert on public.clubs for each row execute function public.set_trial();

create policy "owner reads own club" on public.clubs for select to authenticated using (owner = auth.uid() or public.is_admin());
create policy "signed-in coach creates one club" on public.clubs for insert to authenticated with check (owner = auth.uid());
create policy "owner edits own club" on public.clubs for update to authenticated using (owner = auth.uid()) with check (owner = auth.uid());
-- Coaches may change only their club's details, never the subscription dates.
revoke update on public.clubs from authenticated, anon;
grant update (data, slug) on public.clubs to authenticated;

-- Public club info for the sign-up page (no owner, no subscription dates).
create or replace function public.get_club(p_slug text) returns table (id uuid, data jsonb)
language sql stable security definer set search_path = public as $$
  select id, data from public.clubs where slug = p_slug;
$$;

-- ---------- Swimmers and payments ----------
create table if not exists public.clients (
  id text primary key,
  club_id uuid not null references public.clubs on delete cascade,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz default now()
);
create table if not exists public.payments (
  id text primary key,
  club_id uuid not null references public.clubs on delete cascade,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz default now()
);
create index if not exists clients_club on public.clients (club_id);
create index if not exists payments_club on public.payments (club_id);
-- Link to a member account (parent or adult swimmer) and the coach's one-time invite code
alter table public.clients add column if not exists member_id uuid references auth.users on delete set null;
alter table public.clients add column if not exists invite_code text unique;
create index if not exists clients_member on public.clients (member_id);
-- Coaches can change a swimmer's details and invite code, but never who the member account is
revoke update on public.clients from authenticated, anon;
grant update (id, club_id, data, invite_code) on public.clients to authenticated;
alter table public.clients enable row level security;
alter table public.payments enable row level security;

-- Owners can always READ (and download) their data; they can CHANGE it only while the subscription is active.
create policy "owner reads swimmers"  on public.clients  for select to authenticated using (public.owns_club(club_id));
create policy "owner adds swimmers"   on public.clients  for insert to authenticated with check (public.owns_club(club_id) and public.club_active(club_id) and member_id is null);
create policy "owner edits swimmers"  on public.clients  for update to authenticated using (public.owns_club(club_id) and public.club_active(club_id)) with check (public.owns_club(club_id) and public.club_active(club_id));
create policy "owner removes swimmers" on public.clients for delete to authenticated using (public.owns_club(club_id) and public.club_active(club_id));
create policy "owner reads payments"  on public.payments for select to authenticated using (public.owns_club(club_id));
create policy "owner adds payments"   on public.payments for insert to authenticated with check (public.owns_club(club_id) and public.club_active(club_id));
create policy "owner edits payments"  on public.payments for update to authenticated using (public.owns_club(club_id) and public.club_active(club_id)) with check (public.owns_club(club_id) and public.club_active(club_id));
create policy "owner removes payments" on public.payments for delete to authenticated using (public.owns_club(club_id) and public.club_active(club_id));

-- Parents' sign-up page: may only ADD a pending sign-up to an existing club. Never read anything.
create policy "public adds sign-ups" on public.clients for insert to anon
  with check (data->>'status' = 'pending' and member_id is null and invite_code is null and public.club_exists(club_id::text));

create or replace function public.slot_counts(p_club uuid) returns table (slot_id text, taken bigint)
language sql stable security definer set search_path = public as $$
  select data->>'slot', count(*) from public.clients
  where club_id = p_club and coalesce(data->>'status','') <> 'pending'
    and coalesce((data->>'active')::boolean, true) and coalesce(data->>'slot','') <> ''
  group by 1;
$$;

-- ---------- Members (swimmers and parents) ----------
-- A swimmer record can be linked to one member account (the parent, or an adult swimmer).

-- Members can read their own swimmers, and the payments recorded for them. They cannot change anything.
create policy "member reads own swimmers" on public.clients for select to authenticated using (member_id = auth.uid());
create policy "member reads own payments" on public.payments for select to authenticated
  using (exists (select 1 from public.clients c where c.id = payments.data->>'clientId' and c.member_id = auth.uid()));

-- Club details a member needs (name, coach WhatsApp, how to pay, sessions) for the clubs their swimmers belong to.
create or replace function public.my_clubs() returns table (id uuid, slug text, data jsonb)
language sql stable security definer set search_path = public as $$
  select distinct cl.id, cl.slug, cl.data from public.clubs cl join public.clients c on c.club_id = cl.id where c.member_id = auth.uid();
$$;

-- A member links a swimmer to their account with the invite code the coach sent.
create or replace function public.claim_swimmer(p_code text) returns text
language plpgsql security definer set search_path = public as $$
declare n text;
begin
  if auth.uid() is null then raise exception 'please sign in first'; end if;
  update public.clients set member_id = auth.uid(), invite_code = null
    where invite_code = upper(trim(p_code)) and member_id is null
    returning data->>'name' into n;
  if n is null then raise exception 'this invite code is not valid or was already used'; end if;
  return n;
end $$;

-- What the signed-in person is: a coach (owns a club), a member (has swimmers), or both.
create or replace function public.whoami() returns table (is_coach boolean, swimmers bigint)
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.clubs where owner = auth.uid()), (select count(*) from public.clients where member_id = auth.uid());
$$;

-- ---------- Members edit their own swimmer's details (not sessions, fees or payments) ----------
create or replace function public.member_update_swimmer(p_id text, p_contact text, p_phone text, p_dob text, p_notes text, p_photo text default null)
returns void language plpgsql security definer set search_path = public as $$
declare cid uuid;
begin
  if auth.uid() is null then raise exception 'please sign in first'; end if;
  select club_id into cid from public.clients where id = p_id and member_id = auth.uid();
  if cid is null then raise exception 'this swimmer is not linked to your account'; end if;
  if length(regexp_replace(coalesce(p_phone, ''), '\D', '', 'g')) < 9 or length(p_phone) > 20 then raise exception 'please check the WhatsApp number'; end if;
  if length(coalesce(p_contact, '')) > 80 or length(coalesce(p_notes, '')) > 500 then raise exception 'some details are too long'; end if;
  if coalesce(p_dob, '') <> '' and (p_dob !~ '^\d{4}-\d{2}-\d{2}$' or p_dob::date > current_date) then raise exception 'please check the date of birth'; end if;
  if coalesce(p_photo, '') <> '' and p_photo !~ ('^' || cid::text || '/members/[A-Za-z0-9-]+\.jpg$') then raise exception 'photo not accepted'; end if;
  update public.clients set data = data
      || jsonb_build_object('contact', trim(coalesce(p_contact, '')), 'phone', trim(p_phone), 'dob', coalesce(p_dob, ''),
                            'memberNotes', trim(coalesce(p_notes, '')), 'memberUpdated', to_char(now(), 'YYYY-MM-DD'))
      || case when coalesce(p_photo, '') <> '' then jsonb_build_object('photo', p_photo) else '{}'::jsonb end
    where id = p_id and member_id = auth.uid();
end $$;
revoke all on function public.member_update_swimmer(text, text, text, text, text, text) from public, anon;
grant execute on function public.member_update_swimmer(text, text, text, text, text, text) to authenticated;

-- Members may upload a new photo of their own swimmer into <club id>/members/
create policy "member uploads swimmer photo" on storage.objects for insert to authenticated
  with check (bucket_id = 'photos' and (storage.foldername(name))[2] = 'members'
              and exists (select 1 from public.clients c where c.member_id = auth.uid() and c.club_id::text = (storage.foldername(name))[1]));

-- ---------- Subscription payments (coach reports M-Pesa code, you confirm) ----------
create table if not exists public.sub_payments (
  id uuid primary key default gen_random_uuid(),
  club_id uuid not null references public.clubs on delete cascade,
  code text not null check (length(code) between 4 and 40),
  amount text,
  status text not null default 'pending' check (status in ('pending','confirmed','rejected')),
  created_at timestamptz default now()
);
alter table public.sub_payments enable row level security;
create policy "owner reports payment" on public.sub_payments for insert to authenticated with check (public.owns_club(club_id) and status = 'pending');
create policy "owner and admin read payments" on public.sub_payments for select to authenticated using (public.owns_club(club_id) or public.is_admin());

-- Admin actions (only work for users in public.admins)
create or replace function public.admin_clubs() returns table (id uuid, slug text, name text, phone text, owner_email text, trial_ends date, paid_until date, created_at timestamptz, swimmers bigint)
language sql stable security definer set search_path = public as $$
  select c.id, c.slug, c.data->>'club', c.data->>'phone', u.email::text, c.trial_ends, c.paid_until, c.created_at,
         (select count(*) from public.clients x where x.club_id = c.id)
  from public.clubs c join auth.users u on u.id = c.owner
  where public.is_admin() order by c.created_at desc;
$$;
create or replace function public.admin_confirm(p_payment uuid, p_months int default 1) returns date
language plpgsql security definer set search_path = public as $$
declare c uuid; newdate date;
begin
  if not public.is_admin() then raise exception 'not allowed'; end if;
  update public.sub_payments set status = 'confirmed' where id = p_payment and status = 'pending' returning club_id into c;
  if c is null then raise exception 'payment not found or already handled'; end if;
  update public.clubs set paid_until = (greatest(current_date, trial_ends, coalesce(paid_until, current_date)) + make_interval(months => p_months))::date
    where id = c returning paid_until into newdate;
  return newdate;
end $$;
create or replace function public.admin_reject(p_payment uuid) returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'not allowed'; end if;
  update public.sub_payments set status = 'rejected' where id = p_payment and status = 'pending';
end $$;
create or replace function public.admin_set_paid(p_club uuid, p_until date) returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'not allowed'; end if;
  update public.clubs set paid_until = p_until where id = p_club;
end $$;

create or replace function public.admin_update_settings(p_fee text, p_pay_to text) returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'not allowed'; end if;
  update public.app_settings set fee = p_fee, pay_to = p_pay_to where id = 1;
end $$;

-- Lock down function access
revoke all on function public.admin_clubs(), public.admin_confirm(uuid,int), public.admin_reject(uuid), public.admin_set_paid(uuid,date), public.admin_update_settings(text,text) from public, anon;
grant execute on function public.admin_clubs(), public.admin_confirm(uuid,int), public.admin_reject(uuid), public.admin_set_paid(uuid,date), public.admin_update_settings(text,text) to authenticated;
revoke all on function public.get_club(text), public.slot_counts(uuid) from public;
grant execute on function public.get_club(text), public.slot_counts(uuid) to anon, authenticated;
revoke all on function public.my_clubs(), public.claim_swimmer(text), public.whoami() from public, anon;
grant execute on function public.my_clubs(), public.claim_swimmer(text), public.whoami() to authenticated;
grant execute on function public.is_admin(), public.club_active(uuid), public.owns_club(uuid), public.club_exists(text) to anon, authenticated;

-- ---------- Photos (private) ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('photos', 'photos', false, 2097152, array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;
-- Path: <club id>/signups/<file> (from parents) or <club id>/coach/<file> (from the coach)
create policy "public uploads sign-up photo" on storage.objects for insert to anon
  with check (bucket_id = 'photos' and (storage.foldername(name))[2] = 'signups'
              and public.club_exists((storage.foldername(name))[1]));
create policy "member sees own swimmer photo" on storage.objects for select to authenticated
  using (bucket_id = 'photos' and exists (select 1 from public.clients c where c.member_id = auth.uid() and c.data->>'photo' = storage.objects.name));
create policy "owner manages own photos" on storage.objects for all to authenticated
  using (bucket_id = 'photos' and exists (select 1 from public.clubs where id::text = (storage.foldername(name))[1] and owner = auth.uid()))
  with check (bucket_id = 'photos' and exists (select 1 from public.clubs where id::text = (storage.foldername(name))[1] and owner = auth.uid()));

-- ---------- LAST STEP: make yourself the admin ----------
-- 1. Create your own account on the website (app.html -> Create a new account), OR in Authentication -> Users -> Add user.
-- 2. Then run this line with YOUR email:
-- insert into public.admins (user_id) select id from auth.users where email = 'you@example.com';
