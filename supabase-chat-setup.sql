-- Run this once in the Supabase SQL Editor (same project as supabase-setup.sql)

create table public.chat_leads (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null,
  email text not null,
  phone text not null default ''
);

alter table public.chat_leads enable row level security;

create policy "Public can create a chat lead"
  on public.chat_leads
  for insert
  to anon, authenticated
  with check (true);

create table public.appointment_requests (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  lead_id uuid not null references public.chat_leads (id),
  service text not null default '',
  preferred_time text not null default '',
  notes text not null default ''
);

alter table public.appointment_requests enable row level security;

create policy "Public can create an appointment request"
  on public.appointment_requests
  for insert
  to anon, authenticated
  with check (true);
