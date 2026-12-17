-- SkripsiMate - Perbaikan hak akses tabel transactions
-- Jalankan di Supabase Dashboard > SQL Editor > New query > Run
-- Karena error: "permission denied for table transactions"

-- Edge Function memakai service_role untuk membuat/update order.
grant usage on schema public to service_role;
grant all on public.transactions to service_role;

-- User login boleh melihat transaksinya sendiri (RLS tetap berlaku).
grant select on public.transactions to authenticated;

-- Pastikan RLS tetap aktif.
alter table public.transactions enable row level security;
