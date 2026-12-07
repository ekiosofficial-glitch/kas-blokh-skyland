-- Jalankan setelah 001-004: satu rumah boleh membayar agenda berkali-kali (cicilan / lebih bayar)
alter table agenda_payments drop constraint if exists agenda_payments_agenda_id_house_id_key;
alter table agenda_payments add column if not exists note text;
