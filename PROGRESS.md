# PROGRESS PROYEK — Wedding Ilham & Diana

Checklist proses pengerjaan. Update file ini tiap ada perubahan status.

## Status ringkas
- **Terakhir deploy sukses:** commit `bb88fd9` (branch `main`, GitHub Actions “Deploy ke GitHub Pages” success).
- **Perubahan lokal saat ini:** ada perubahan yang **belum di-build / belum commit / belum push** (lihat bagian di bawah).
- **Data asli (bukan dummy):** **belum dikirimkan** oleh pemilik proyek.

## Sudah selesai
- [x] Setup Next.js static export + Tailwind + TypeScript + basePath GitHub Pages.
- [x] Revisi alur: Cover amplop krem → Adegan lirik (fase 1) → Isi undangan (fase 2).
- [x] Cover: lipatan amplop SVG, pita kawung, segel pesawat (tombol), nama tamu dari `?to=` aman.
- [x] Adegan lirik: layar gelap, bait bergantian L/R, font Reenie Beanie, pesawat melintas, foto prewed, tombol “Lewati”.
- [x] Lirik tetap tampil di depan konten fase 2 (kotak kaca, `pointer-events: none`, opacity-only), kontrol musik; mode demo `?demo=1`.
- [x] Sinkron audio klip + loop, fallback timer jika audio gagal.
- [x] Lirik hilang saat intro/interlude/outro (di luar `from..to`) dan muncul lagi saat loop ke awal.
- [x] Audio proyek: `public/audio/lagu.mp3` + config `src/config/lyrics.ts` (24 baris, timestamp sudah dikalibrasi manual).
- [x] Firebase RSVP/ucapan + rules + pagination ucapan.
- [x] Admin gate (email whitelist + path env), ringkasan, export CSV, pembuat link tamu/WA.
- [x] `npm run typecheck` lulus (terakhir dicek saat perubahan lokal).
- [x] Build + deploy sukses untuk commit `bb88fd9`.

## Perubahan lokal (belum build / belum commit / belum push)
- [ ] Fix countdown: angka tampil stabil (hindari mismatch prerender/hydration); jika tanggal lewat tampil `00` + “Hari bahagia telah tiba.” (`src/hooks/useCountdown.ts`, `src/components/sections/CountdownSection.tsx`).
- [ ] Dekorasi halus: debu kertas cover, ornamen sudut kartu, background isi halus, mat kertas + ornamen pada foto prewed fase 1, lirik fase 1 pakai background kaca gelap.
- [ ] Bersih aset lama: hapus `public/audio/latar-dummy.wav`, update README.
- [ ] Jalankan `npm run build` setelah perubahan ini.
- [ ] Commit + push perubahan lokal ini agar ter-deploy.

## Belum: data asli (bukan dummy) dari pemilik
Isi/ganti di `src/config/wedding.ts` (dan aset terkait) saat data sudah siap:

- [ ] Nama mempelai lengkap/panggilan (Ilham & Diana: konfirmasi ejaan final).
- [ ] Nama orang tua / keterangan keluarga masing-masing mempelai.
- [ ] Tanggal & waktu final akad/resepsi (ISO +07:00). **Saat ini:** `2026-09-12` (sudah lewat) — perlu diganti ke tanggal sebenarnya.
- [ ] Nama tempat, alamat lengkap, dan link Google Maps yang benar.
- [ ] Teks pembuka/ucapan syukur/quote final (termasuk kalimat Sunda jika dipakai).
- [ ] Cerita Love Story (tahun/judul/deskripsi) versi final.
- [ ] Foto asli: cover, foto mempelai, foto prewed/galeri (ganti file di `public/images/` atau update path).
- [ ] Rekening amplop digital (bank, nomor, nama pemilik) / QRIS jika ada.
- [ ] Teks/template pesan WA final (cek nama mempelai & format).
- [ ] Meta/OG image final (`meta.title`, `description`, `ogImage`).
- [ ] Konfirmasi lirik final & timestamp `from/to`/`clip` sudah pas di `src/config/lyrics.ts`.
- [ ] Konfirmasi izin/lisensi lagu & lirik (`public/audio/lagu.mp3` ikut publik saat deploy).
- [ ] Data admin/deploy final: `NEXT_PUBLIC_ADMIN_EMAIL`, `NEXT_PUBLIC_ADMIN_PATH`, `NEXT_PUBLIC_SITE_URL`, env Firebase, email di `firebase/firestore.rules` (sudah diisi untuk klien awal, konfirmasi saja).

## Perlu verifikasi (terutama setelah deploy perubahan lokal)
- [ ] Buka web live: `https://zahid10223030.github.io/wedding-ilham-diana/` (basePath/aset/audio benar).
- [ ] Alur: cover → ketuk segel (musik mulai) → adegan lirik → “Lewati”/selesai → isi undangan.
- [ ] Lirik sinkron: intro/jeda/outro pas; lirik hilang saat outro lalu muncul lagi saat loop.
- [ ] Fase 2: konten scroll, overlay lirik tidak menghalangi klik/tap form.
- [ ] Countdown tampil benar (angka/teks sesuai tanggal final).
- [ ] Kontrol musik berfungsi; `?demo=1` (mode lirik) dan `?noblur=1` berfungsi.
- [ ] `?to=Nama+Tamu` aman; fallback “Tamu Undangan”.
- [ ] Cek HP Android/iOS (audio setelah gesture, performa blur, safe-area).
- [ ] RSVP/ucapan masuk Firestore dan tampil; admin bisa login, lihat data, export CSV, buat link tamu.
- [ ] Semua konten dummy sudah terganti data asli sebelum dibagikan ke tamu.

## Opsional / ditunda
- [ ] Hapus file lama tidak terpakai: `src/components/cover/CoverHero.tsx`, `src/components/sections/MusicPlayer.tsx`, `src/hooks/useAudio.ts`.
- [ ] Haluskan loop klip audio (fade in/out) agar tidak lompat.
- [ ] Polesan dekoratif tambahan (hanya jika perlu; tetap tipis, tidak ramai, hormati `prefers-reduced-motion`).
- [ ] Optimasi ukuran audio/gambar jika loading terasa berat di HP.
- [ ] Tambah custom domain (ubah `NEXT_PUBLIC_BASE_PATH` jadi kosong saat pindah domain).