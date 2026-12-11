# Survei Kepuasan Orang Tua Murid — Qiza Education

Aplikasi web *mobile-first* untuk **Survei Kepuasan Orang Tua Murid Qiza Education ("Cerdas, Ceria & Berakhlak")**, dibangun dengan Next.js (App Router), TypeScript, Tailwind CSS, dan **Neon PostgreSQL** (`@neondatabase/serverless`) sehingga siap di-deploy ke Vercel tanpa native module.

## Menjalankan Secara Lokal

1. Instal dependensi:

```bash
npm install
```

2. Salin `.env.example` menjadi `.env.local` dan isi `DATABASE_URL` (connection string Neon PostgreSQL) serta `ADMIN_PASSCODE`:

```env
DATABASE_URL="postgresql://user:password@ep-xxx.aws.neon.tech/neondb?sslmode=require"
ADMIN_PASSCODE="ganti-password-admin"
```

3. Jalankan server pengembangan:

```bash
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000) untuk mengisi survei, dan [http://localhost:3000/admin](http://localhost:3000/admin) untuk melihat hasil survei serta melakukan Export CSV.

## Deploy ke Vercel + Neon

1. Buat project database baru di [Neon](https://neon.tech) dan salin **Connection String** (`DATABASE_URL`).
2. Push repository ini ke GitHub/GitLab/Bitbucket, lalu impor project di [Vercel](https://vercel.com).
3. Pada **Project Settings → Environment Variables** di Vercel, tambahkan:
   - `DATABASE_URL`: connection string Neon (`postgresql://...?sslmode=require`)
   - `ADMIN_PASSCODE`: passcode rahasia untuk halaman `/admin` dan `GET /api/responses`
4. Klik **Deploy**. Tabel `survey_responses` akan dibuat otomatis saat request API pertama kali masuk (tidak perlu migrasi manual).

## Penempatan Logo Resmi Qiza Education

Logo utama dimuat dari `./public/qiza-logo.png`. Jika ingin mengganti logo, simpan file gambar ke `./public/qiza-logo.png`.
