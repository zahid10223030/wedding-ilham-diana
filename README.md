# Undangan Pernikahan — Template Multi-Klien

Template undangan pernikahan statis (Next.js App Router + TypeScript + Tailwind) yang di-deploy gratis ke GitHub Pages. Data dinamis (RSVP, ucapan, daftar tamu) disimpan di Firebase Firestore dan diakses langsung dari browser.

## Aturan penting
- **1 klien = 1 repo GitHub + 1 project Firebase.**
- Semua konten yang berbeda antar klien ada di `src/config/wedding.ts`.
- Semua identitas deploy/admin ada di environment variable (lihat `.env.example`).
- Tidak ada API routes, server actions, atau SSR. `output: 'export'`.
- Halaman admin **bukan** link publik; keamanan nyata ada di Firebase Auth + Security Rules + App Check.

## Jalankan lokal
```bash
npm install
cp .env.example .env.local   # isi nilai Firebase & App Check jika ingin mencoba fitur dinamis
npm run dev
```

## Build statis
```bash
npm run build     # hasil ada di folder out/
npm run typecheck
```

## Deploy GitHub Pages
1. Buat repo, aktifkan **Settings → Pages → Source: GitHub Actions**.
2. Di **Settings → Secrets and variables → Actions → Variables**, isi semua variabel yang tercantum di `.env.example`.
   - `NEXT_PUBLIC_BASE_PATH` = `/nama-repo` (kosongkan untuk custom domain).
   - `NEXT_PUBLIC_ADMIN_PATH` = slug admin unik, jangan dibagikan.
   - `NEXT_PUBLIC_ADMIN_EMAIL` **harus sama** dengan email whitelist di `firebase/firestore.rules`.
3. Push ke branch `main`. Workflow `.github/workflows/deploy-pages.yml` akan build & deploy otomatis.

## Firebase (sekali per klien)
- Aktifkan Firestore, Authentication → Google, dan App Check (reCAPTCHA v3).
- Tambahkan domain GitHub Pages ke Authorized Domains di Firebase Auth.
- Terapkan `firebase/firestore.rules` di Firebase Console.
- Ganti email admin di rules untuk klien baru.

## Struktur konten
Lihat `PLAN.md` untuk arsitektur lengkap, checklist onboarding, dan tahapan build.
