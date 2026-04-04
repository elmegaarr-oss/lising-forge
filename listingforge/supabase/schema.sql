-- Run this in Supabase SQL Editor

-- Profiles (extends auth.users, auto-created on signup)
create table if not exists profiles (
  id uuid references auth.users on delete cascade primary key,
  credits int not null default 5,
  created_at timestamptz default now()
);

-- Auto-create profile with 5 free credits on signup
create or replace function handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into profiles (id) values (new.id);
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();

-- Generations history
create table if not exists generations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users on delete cascade not null,
  platform text not null,
  language text not null,
  input jsonb not null,
  output jsonb not null,
  created_at timestamptz default now()
);

-- Payments
create table if not exists payments (
  id uuid primary key,
  user_id uuid references auth.users on delete cascade not null,
  package_id text not null,
  credits int not null,
  amount_usd numeric not null,
  status text not null default 'pending',
  created_at timestamptz default now()
);

-- Row Level Security
alter table profiles enable row level security;
alter table generations enable row level security;
alter table payments enable row level security;

create policy "own profile" on profiles for all using (auth.uid() = id);
create policy "own generations" on generations for all using (auth.uid() = user_id);
create policy "own payments" on payments for select using (auth.uid() = user_id);

-- Indexes
create index if not exists idx_generations_user on generations(user_id, created_at desc);
create index if not exists idx_payments_user on payments(user_id);
