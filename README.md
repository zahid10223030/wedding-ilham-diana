# Undangan Pernikahan — Template Multi-Klien

Template undangan pernikahan statis (Next.js App Router + TypeScript + Tailwind) yang di-deploy gratis ke GitHub Pages. Data dinamis (RSVP, ucapan, daftar tamu) disimpan di Firebase Firestore dan diakses langsung dari browser.

## Aturan penting
- **1 klien = 1 repo GitHub + 1 project Firebase.**
- Semua konten yang berbeda antar klien ada di `src/config/wedding.ts`.
- Semua identitas deploy/admin ada di environment variable (lihat `.env.example`).
- Tidak ada API routes, server actions, atau SSR. `output: 'export'`.
- Halaman admin **bukan** link publik; keamanan nyata ada di Firebase Auth + Security Rules.

## Jalankan lokal
```bash
npm install
cp .env.example .env.local   # isi nilai Firebase jika ingin mencoba fitur dinamis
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
- Aktifkan Firestore dan Authentication → Google.
- Tambahkan domain GitHub Pages ke Authorized Domains di Firebase Auth.
- Terapkan `firebase/firestore.rules` di Firebase Console.
- Ganti email admin di rules untuk klien baru.

## Cara memasukkan lagu dan lirik

Adegan lirik dan lirik di depan isi undangan dibaca dari **satu file**: `src/config/lyrics.ts`.

1. **Letakkan file audio** di `public/audio/` (proyek ini memakai `lagu.mp3`; format disarankan MP3 sekitar 96–128 kbps). File lama `latar-dummy.wav` boleh dibiarkan atau diganti.
2. **Set `audioSrc`** di `src/config/lyrics.ts` ke path file tersebut, mis. `"/audio/lagu.mp3"`. Path otomatis mengikuti `NEXT_PUBLIC_BASE_PATH` untuk GitHub Pages.
3. **Tentukan rentang klip** `clip: { start, end }` dalam detik — hanya bagian ini yang diputar lalu diulang.
4. **Catat waktu tiap bait:** putar lagu, pause tepat saat satu baris mulai dinyanyikan, catat detiknya sebagai `from`; lanjut sampai baris selesai, catat sebagai `to`. Ulangi untuk setiap baris. Nilai boleh desimal (mis. `12.5`).
5. **Isi `lines`** di `src/config/lyrics.ts`: urut berdasarkan waktu, bergantian `side: "L"` dan `"R"`, `lines` berisi **1–2 baris** teks. Pastikan urut naik, tidak tumpang tindih, `clip.start <= from[0]`, dan `to[terakhir] <= clip.end`.
6. **Kalibrasi manual:** nilai `from`/`to` bawaan di `lyrics.ts` hanyalah usulan awal (merata 4 detik/baris) yang ditandai `// KALIBRASI`. Dengarkan lagunya lalu sesuaikan sampai pas dengan vokal. Format bisa dilihat di `src/config/lyrics.example.ts`.
7. **Uji:** jika file tidak ada atau gagal diputar, adegan tetap berjalan memakai timer dan menampilkan catatan — bukan error fatal.

> **Izin & lisensi:** file di `public/` ikut ter-deploy dan bisa diunduh publik. Tanggung jawab izin atas lagu dan lirik ada pada pemilik proyek.

## Struktur konten
Lihat `PLAN.md` untuk arsitektur lengkap, checklist onboarding, dan tahapan build.
