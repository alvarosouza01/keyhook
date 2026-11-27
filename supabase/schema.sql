-- Keyhook database. Paste everything into the Supabase SQL Editor and click Run.
-- Row Level Security is on and there are no policies: only the server (secret key) can read or write.

create table if not exists settings (
  key text primary key,
  value text,
  updated_at timestamptz default now()
);

create table if not exists events (
  id bigserial primary key,
  created_at timestamptz default now(),
  kind text,
  payload jsonb
);

create table if not exists automations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  keyword text not null,
  message text not null,
  button_title text not null default 'Open',
  link_url text not null,
  media_id text,
  active boolean not null default true,
  created_at timestamptz default now()
);

create table if not exists deliveries (
  id uuid primary key default gen_random_uuid(),
  automation_id uuid references automations(id) on delete set null,
  comment_id text unique not null,
  ig_user_id text,
  username text,
  media_id text,
  sent_ok boolean default false,
  created_at timestamptz default now(),
  clicked_at timestamptz
);
create index if not exists deliveries_automation_idx on deliveries(automation_id);

alter table settings enable row level security;
alter table events enable row level security;
alter table automations enable row level security;
alter table deliveries enable row level security;

notify pgrst, 'reload schema';
