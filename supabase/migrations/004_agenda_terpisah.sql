-- Jalankan setelah 001, 002, 003
-- 1) Iuran agenda tidak lagi otomatis masuk kas
drop trigger if exists trg_agenda_paid on agenda_payments;
drop trigger if exists trg_agenda_unpaid on agenda_payments;
delete from cash_transactions where category = 'agenda' and description like 'Iuran agenda%';

-- 2) Rincian pembelian agenda: status dibeli + harga sebenarnya
alter table agenda_budget_items add column bought boolean not null default false, add column actual_amount numeric, add column bought_at date;

-- 3) Penanda sisa dana agenda yang sudah dipindah ke kas
alter table agendas add column transfer_tx bigint references cash_transactions on delete set null;
