-- SkripsiMate - Tahap 4: tabel transaksi + pengaman status Pro
-- Jalankan di Supabase Dashboard > SQL Editor > New query > Run
-- (Jalankan SETELAH 001_init.sql)

-- 1) Tabel transaksi Midtrans
create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  order_id text not null unique,
  amount integer not null default 99000,
  status text not null default 'pending',
  snap_token text,
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists transactions_user_id_created_at_idx
  on public.transactions (user_id, created_at desc);

-- 2) Auto-update updated_at (memakai fungsi dari 001_init.sql)
drop trigger if exists set_transactions_updated_at on public.transactions;
create trigger set_transactions_updated_at
before update on public.transactions
for each row execute function public.set_updated_at();

-- 3) RLS: user hanya bisa LIHAT transaksinya sendiri.
-- Insert/update hanya dilakukan Edge Function memakai service_role.
alter table public.transactions enable row level security;

drop policy if exists "Transactions are viewable by owner" on public.transactions;
create policy "Transactions are viewable by owner"
on public.transactions for select
using (auth.uid() = user_id);

-- Hak akses: Edge Function (service_role) menulis, user login hanya membaca.
grant usage on schema public to service_role;
grant all on public.transactions to service_role;
grant select on public.transactions to authenticated;

-- 4) PENTING: user biasa TIDAK boleh mengubah is_pro lewat API.
-- Hanya webhook Supabase (service_role) yang boleh mengaktifkan Pro.
create or replace function public.guard_pro_status()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.is_pro is distinct from old.is_pro
     and coalesce(auth.role(), '') <> 'service_role' then
    raise exception 'Status Pro hanya bisa diubah oleh sistem pembayaran.';
  end if;
  return new;
end;
$$;

drop trigger if exists guard_pro_status on public.profiles;
create trigger guard_pro_status
before update on public.profiles
for each row execute function public.guard_pro_status();
