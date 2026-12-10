create extension if not exists pgcrypto;

create table if not exists public.guestbook_entries (
  id uuid primary key default gen_random_uuid(),
  name varchar(20) not null check (char_length(name) between 1 and 20),
  message varchar(300) not null check (char_length(message) between 1 and 300),
  password_salt text not null,
  password_hash text not null,
  is_hidden boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.guestbook_entries enable row level security;
revoke all on public.guestbook_entries from public, anon, authenticated;

-- The browser cannot access the table directly. Only the guestbook Edge
-- Function, which uses a server-side secret key, receives table privileges.
grant usage on schema public to service_role;
grant select, insert, update, delete
on public.guestbook_entries
to service_role;

create index if not exists guestbook_created_at_idx on public.guestbook_entries(created_at desc);
