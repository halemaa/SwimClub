-- Halima's licence server: run ONCE in YOUR OWN Supabase project (not the client's).
-- Supabase -> SQL Editor -> New query -> paste -> Run.

create table if not exists public.licenses (
  id          text primary key,          -- secret licence ID given to each client, e.g. coachali-7k2f9q
  club        text not null,             -- client's club name (for you)
  trial_ends  date not null,             -- last day of the free trial
  paid_until  date,                      -- last day covered by the latest payment (empty during trial)
  fee         text,                      -- shown to the client, e.g. 'KES 1,500 per month'
  pay_to      text,                      -- shown to the client, e.g. 'M-Pesa 07xx xxx xxx (Halima Said)'
  note        text,                      -- private note for you, never shown
  updated_at  timestamptz default now()
);
alter table public.licenses enable row level security;
-- No policies: nobody can list or change licences through the public key.

-- Apps ask about ONE licence by its secret ID and get only what they need.
create or replace function public.get_license(p_id text)
returns table (club text, trial_ends date, paid_until date, fee text, pay_to text)
language sql security definer set search_path = public as $$
  select club, trial_ends, paid_until, fee, pay_to from public.licenses where id = p_id;
$$;
revoke all on function public.get_license(text) from public;
grant execute on function public.get_license(text) to anon, authenticated;
