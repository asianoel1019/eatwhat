-- 吃啥 2.0 Phase 3: Supabase PostgreSQL Schema + Row Level Security (RLS)

create table if not exists user_stores (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null,
  store_key text not null,
  payload jsonb not null,
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  unique (user_id, store_key)
);

create table if not exists user_decision_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users not null,
  log_key text not null,
  store_key text not null,
  store_name text not null,
  cuisines text[] default '{}',
  decided_at timestamptz not null default now(),
  unique (user_id, log_key)
);

create table if not exists battle_rooms (
  room_code text primary key,
  host_name text not null,
  mode text not null default 'blind_vote',
  candidates jsonb not null,
  status text not null default 'waiting',
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '24 hours')
);

alter table user_stores enable row level security;
alter table user_decision_logs enable row level security;
alter table battle_rooms enable row level security;

create policy "users_manage_own_stores" on user_stores
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "users_manage_own_logs" on user_decision_logs
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "anyone_read_active_battle_room" on battle_rooms
  for select using (expires_at > now());
