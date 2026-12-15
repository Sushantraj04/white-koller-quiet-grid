-- Run this once in your new Supabase project's SQL Editor (Database → SQL Editor → New Query)

create table public.contact_submissions (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null,
  email text not null,
  phone text not null default '',
  company text not null default '',
  service text not null default '',
  message text not null default '',
  notification_status text not null default 'awaiting_email_setup'
);

create index contact_submissions_created_at_idx on public.contact_submissions (created_at desc);

alter table public.contact_submissions enable row level security;

-- Only allow the public website to INSERT new submissions.
-- No one can read, update, or delete rows using the public key — only you,
-- from the Supabase dashboard's Table Editor, can view/manage them.
create policy "Public can submit contact form"
  on public.contact_submissions
  for insert
  to anon, authenticated
  with check (true);
