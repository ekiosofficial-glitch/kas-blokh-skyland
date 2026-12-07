-- Jalankan setelah 001_schema.sql
alter table agenda_payments add column transaction_id bigint references cash_transactions on delete set null;

-- Iuran agenda dibayar -> otomatis pemasukan di Kas Agenda (account_id = 2)
create function on_agenda_paid() returns trigger language plpgsql security definer set search_path = public as $$
declare tid bigint; hc text; ttl text;
begin
  select code into hc from houses where id = new.house_id;
  select title into ttl from agendas where id = new.agenda_id;
  insert into cash_transactions (account_id, type, amount, description, trx_date)
  values (2, 'in', new.amount, 'Iuran agenda ' || ttl || ' - ' || hc, new.paid_at) returning id into tid;
  update agenda_payments set transaction_id = tid where id = new.id;
  return new;
end $$;
create trigger trg_agenda_paid after insert on agenda_payments for each row execute function on_agenda_paid();

create function on_agenda_unpaid() returns trigger language plpgsql security definer set search_path = public as $$
begin delete from cash_transactions where id = old.transaction_id; return old; end $$;
create trigger trg_agenda_unpaid after delete on agenda_payments for each row execute function on_agenda_unpaid();

create trigger aud4 after insert or update or delete on agenda_payments for each row execute function log_audit();
create trigger aud5 after insert or update or delete on agenda_budget_items for each row execute function log_audit();
