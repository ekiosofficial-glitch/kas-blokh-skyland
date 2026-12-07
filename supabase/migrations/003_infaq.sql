-- Jalankan setelah 001 dan 002
alter table cash_transactions add column category text not null default 'umum' check (category in ('umum','infaq','iuran','agenda'));
update cash_transactions set category = 'iuran' where description like 'Iuran kas bulanan%';
update cash_transactions set category = 'agenda' where description like 'Iuran agenda%';

create or replace function on_due_paid() returns trigger language plpgsql security definer set search_path = public as $$
declare tid bigint; code text;
begin
  select h.code into code from monthly_dues d join houses h on h.id = d.house_id where d.id = new.due_id;
  insert into cash_transactions (account_id, type, amount, description, trx_date, category)
  values (1, 'in', new.amount, 'Iuran kas bulanan ' || code, new.paid_at, 'iuran') returning id into tid;
  update monthly_dues_payments set transaction_id = tid where id = new.id;
  return new;
end $$;

create or replace function on_agenda_paid() returns trigger language plpgsql security definer set search_path = public as $$
declare tid bigint; hc text; ttl text;
begin
  select code into hc from houses where id = new.house_id;
  select title into ttl from agendas where id = new.agenda_id;
  insert into cash_transactions (account_id, type, amount, description, trx_date, category)
  values (2, 'in', new.amount, 'Iuran agenda ' || ttl || ' - ' || hc, new.paid_at, 'agenda') returning id into tid;
  update agenda_payments set transaction_id = tid where id = new.id;
  return new;
end $$;
