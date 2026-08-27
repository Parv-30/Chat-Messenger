-- supabase/migrations/0001_init.sql

create table users (
  id uuid primary key default gen_random_uuid(),
  username text unique not null,
  decoy_hash text not null,
  decoy_salt text not null,
  real_hash text not null,
  real_salt text not null,
  created_at timestamptz not null default now()
);

create table notes (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references users(id) on delete cascade,
  title text not null,
  body text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table messages (
  id uuid primary key default gen_random_uuid(),
  sender_ref text not null,
  ciphertext text not null,
  nonce text not null,
  media_ref uuid,
  created_at timestamptz not null default now()
);

create table reactions (
  id uuid primary key default gen_random_uuid(),
  message_id uuid not null references messages(id) on delete cascade,
  sender_ref text not null,
  ciphertext text not null,
  nonce text not null,
  created_at timestamptz not null default now()
);

alter table users enable row level security;
alter table notes enable row level security;
alter table messages enable row level security;
alter table reactions enable row level security;

-- v1: app uses the Supabase anon key with application-layer access control
-- (single shared couple's room). Policies allow anon read/write; the
-- security boundary is client-side encryption, not RLS multi-tenancy,
-- since this app serves exactly one couple per deployment.
create policy "anon full access users" on users for all using (true) with check (true);
create policy "anon full access notes" on notes for all using (true) with check (true);
create policy "anon full access messages" on messages for all using (true) with check (true);
create policy "anon full access reactions" on reactions for all using (true) with check (true);

insert into storage.buckets (id, name, public) values ('media', 'media', false)
on conflict (id) do nothing;

create policy "anon full access media" on storage.objects for all
  using (bucket_id = 'media') with check (bucket_id = 'media');
