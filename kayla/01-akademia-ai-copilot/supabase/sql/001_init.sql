-- SkripsiMate - Tahap 2: schema + RLS
-- Jalankan di Supabase Dashboard > SQL Editor > New query > Run

-- 1) Tabel profil (1 baris per user)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  display_name text,
  is_pro boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2) Tabel log revisi (milik tiap user)
create table if not exists public.revision_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade default auth.uid(),
  bab text not null,
  note text not null,
  is_done boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists revision_logs_user_id_created_at_idx
  on public.revision_logs (user_id, created_at desc);

-- 3) Tabel hitung pemakaian AI per hari (dipakai Tahap 3)
create table if not exists public.usage_daily (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  usage_date date not null default (now() at time zone 'utc')::date,
  ai_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, usage_date)
);

-- 4) Auto-update updated_at
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_profiles_updated_at on public.profiles;
create trigger set_profiles_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

drop trigger if exists set_revision_logs_updated_at on public.revision_logs;
create trigger set_revision_logs_updated_at
before update on public.revision_logs
for each row execute function public.set_updated_at();

drop trigger if exists set_usage_daily_updated_at on public.usage_daily;
create trigger set_usage_daily_updated_at
before update on public.usage_daily
for each row execute function public.set_updated_at();

-- 5) Buat profile otomatis saat user daftar
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, display_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'display_name', '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- 6) Aktifkan Row Level Security (RLS)
alter table public.profiles enable row level security;
alter table public.revision_logs enable row level security;
alter table public.usage_daily enable row level security;

-- 7) Policy profiles: user hanya boleh lihat & ubah profilnya sendiri
drop policy if exists "Profiles are viewable by owner" on public.profiles;
create policy "Profiles are viewable by owner"
on public.profiles for select
using (auth.uid() = id);

drop policy if exists "Profiles are updatable by owner" on public.profiles;
create policy "Profiles are updatable by owner"
on public.profiles for update
using (auth.uid() = id)
with check (auth.uid() = id);

-- 8) Policy revision_logs: user hanya boleh CRUD miliknya sendiri
drop policy if exists "Revision logs are viewable by owner" on public.revision_logs;
create policy "Revision logs are viewable by owner"
on public.revision_logs for select
using (auth.uid() = user_id);

drop policy if exists "Revision logs are insertable by owner" on public.revision_logs;
create policy "Revision logs are insertable by owner"
on public.revision_logs for insert
with check (auth.uid() = user_id);

drop policy if exists "Revision logs are updatable by owner" on public.revision_logs;
create policy "Revision logs are updatable by owner"
on public.revision_logs for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

drop policy if exists "Revision logs are deletable by owner" on public.revision_logs;
create policy "Revision logs are deletable by owner"
on public.revision_logs for delete
using (auth.uid() = user_id);

-- 9) Policy usage_daily: user hanya boleh lihat miliknya sendiri
-- (insert/update akan dilakukan oleh Edge Function dengan service role di Tahap 3)
drop policy if exists "Usage is viewable by owner" on public.usage_daily;
create policy "Usage is viewable by owner"
on public.usage_daily for select
using (auth.uid() = user_id);
