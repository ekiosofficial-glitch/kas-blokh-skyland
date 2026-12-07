-- Kas Blok H Skyland: jalankan di Supabase > SQL Editor
create table profiles (id uuid primary key references auth.users on delete cascade, full_name text, role text not null default 'viewer' check (role in ('admin','viewer')), created_at timestamptz default now());
create table houses (id serial primary key, code text unique not null, sort_order int not null, active boolean default true);
create table cash_accounts (id serial primary key, name text not null, kind text not null check (kind in ('umum','agenda')));
create table monthly_dues (id bigserial primary key, house_id int not null references houses, period date not null, amount numeric not null, unique (house_id, period));
create table cash_transactions (id bigserial primary key, account_id int not null references cash_accounts default 1, type text not null check (type in ('in','out')), amount numeric not null check (amount > 0), description text not null, trx_date date not null default current_date, note_url text, created_by uuid default auth.uid(), created_at timestamptz default now());
create table monthly_dues_payments (id bigserial primary key, due_id bigint not null unique references monthly_dues on delete cascade, amount numeric not null, paid_at date default current_date, transaction_id bigint references cash_transactions on delete set null, recorded_by uuid default auth.uid());
create table agendas (id bigserial primary key, title text not null, dues_per_house numeric not null default 0, status text not null default 'rencana' check (status in ('rencana','berjalan','selesai')), created_at timestamptz default now());
create table agenda_budget_items (id bigserial primary key, agenda_id bigint not null references agendas on delete cascade, name text not null, amount numeric not null default 0);
create table agenda_payments (id bigserial primary key, agenda_id bigint not null references agendas on delete cascade, house_id int not null references houses, amount numeric not null, paid_at date default current_date, unique (agenda_id, house_id));
create table attachments (id bigserial primary key, ref_table text not null, ref_id bigint not null, url text not null, kind text default 'nota', created_at timestamptz default now());
create table audit_logs (id bigserial primary key, user_id uuid default auth.uid(), action text not null, table_name text not null, row_id text, detail jsonb, created_at timestamptz default now());
create table settings (key text primary key, value text not null);

-- Data awal: 15 unit (H1-H17, H8-H9 digabung, H11 tidak ikut)
insert into houses (code, sort_order) values ('H1',1),('H2',2),('H3',3),('H4',4),('H5',5),('H6',6),('H7',7),('H8-H9',8),('H10',10),('H12',12),('H13',13),('H14',14),('H15',15),('H16',16),('H17',17);
insert into cash_accounts (name, kind) values ('Kas Umum','umum'),('Kas Agenda','agenda');
insert into settings values ('monthly_dues_amount','10000'),('block_name','Kas Blok H Skyland');

-- Helper
create function is_admin() returns boolean language sql stable security definer set search_path = public as
$$ select exists (select 1 from profiles where id = auth.uid() and role = 'admin') $$;

create function generate_monthly_dues(p_period date) returns void language plpgsql security definer set search_path = public as $$
begin
  if not is_admin() then raise exception 'Hanya admin'; end if;
  insert into monthly_dues (house_id, period, amount)
  select id, date_trunc('month', p_period)::date, (select value::numeric from settings where key='monthly_dues_amount')
  from houses where active on conflict do nothing;
end $$;

-- Pembayaran lunas otomatis mencatat pemasukan kas; batal lunas menghapusnya
create function on_due_paid() returns trigger language plpgsql security definer set search_path = public as $$
declare tid bigint; code text;
begin
  select h.code into code from monthly_dues d join houses h on h.id = d.house_id where d.id = new.due_id;
  insert into cash_transactions (account_id, type, amount, description, trx_date)
  values (1, 'in', new.amount, 'Iuran kas bulanan ' || code, new.paid_at) returning id into tid;
  update monthly_dues_payments set transaction_id = tid where id = new.id;
  return new;
end $$;
create trigger trg_due_paid after insert on monthly_dues_payments for each row execute function on_due_paid();
create function on_due_unpaid() returns trigger language plpgsql security definer set search_path = public as $$
begin delete from cash_transactions where id = old.transaction_id; return old; end $$;
create trigger trg_due_unpaid after delete on monthly_dues_payments for each row execute function on_due_unpaid();

-- Audit log otomatis untuk perubahan data
create function log_audit() returns trigger language plpgsql security definer set search_path = public as $$
begin insert into audit_logs (action, table_name, row_id, detail) values (tg_op, tg_table_name, coalesce(new.id, old.id)::text, to_jsonb(coalesce(new, old))); return null; end $$;
create trigger aud1 after insert or update or delete on cash_transactions for each row execute function log_audit();
create trigger aud2 after insert or update or delete on monthly_dues_payments for each row execute function log_audit();
create trigger aud3 after insert or update or delete on agendas for each row execute function log_audit();

-- RLS: warga (anon) baca saja, admin tulis
do $$ declare t text; begin
  foreach t in array array['houses','cash_accounts','monthly_dues','monthly_dues_payments','cash_transactions','agendas','agenda_budget_items','agenda_payments','attachments','settings'] loop
    execute format('alter table %I enable row level security', t);
    execute format('create policy "baca publik" on %I for select using (true)', t);
    execute format('create policy "admin tulis" on %I for all using (is_admin()) with check (is_admin())', t);
  end loop; end $$;
alter table profiles enable row level security;
create policy "profil sendiri" on profiles for select using (id = auth.uid());
alter table audit_logs enable row level security;
create policy "admin baca log" on audit_logs for select using (is_admin());

-- Storage bukti nota (publik dibaca, admin unggah)
insert into storage.buckets (id, name, public) values ('attachments','attachments',true);
create policy "nota baca" on storage.objects for select using (bucket_id = 'attachments');
create policy "nota unggah" on storage.objects for insert with check (bucket_id = 'attachments' and is_admin());

-- Buat profil otomatis saat admin mendaftar (default viewer)
create function handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
begin insert into profiles (id, full_name) values (new.id, new.email); return new; end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function handle_new_user();
-- Jadikan admin (ganti email):
-- update profiles set role='admin' where full_name = 'email-anda@gmail.com';
