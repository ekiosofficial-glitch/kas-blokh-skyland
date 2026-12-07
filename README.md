# Kas Blok H Skyland
React + Vite + Tailwind (Vercel) · Supabase (PostgreSQL, Auth, Storage)

## Setup lokal
1. `npm install`
2. Buat project di supabase.com, buka **SQL Editor**, jalankan `001_schema.sql`, lalu `002` sampai `005` (berurutan)
3. **Authentication > Users > Add user** (email + sandi), lalu jalankan:
   `update profiles set role='admin' where full_name='email-anda';`
4. Salin `.env.example` ke `.env`, isi URL dan anon key (Project Settings > API)
5. `npm run dev` → warga: `/`, admin: `/admin`

## Deploy
Push ke GitHub → Vercel > Import → tambah 2 env var `VITE_SUPABASE_*` → Deploy. `vercel.json` sudah menangani routing SPA.

## Cara pakai admin
Masuk `/admin` → "Buat tagihan bulan ini" → "Tandai lunas" per rumah (otomatis tercatat sebagai pemasukan kas) → catat pengeluaran + foto nota.
Menu **Agenda**: buat agenda, isi rincian kebutuhan, ketuk kode rumah untuk menandai iuran agenda (masuk otomatis ke Kas Agenda). Menu **Riwayat**: log aktivitas admin.
