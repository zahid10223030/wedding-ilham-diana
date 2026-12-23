# Audio undangan

File `lagu.mp3` di folder ini adalah lagu yang dipakai proyek ini (disalin dari `docs/prototipe-referensi/lagu.mp3`).

## Cara mengganti / mengisi lagu

1. Taruh file audio di folder ini (mis. `lagu.mp3`).
2. Format yang disarankan: **MP3 sekitar 96–128 kbps** (mono/stereo) agar ringan di HP dan GitHub Pages.
3. Set `audioSrc` di `src/config/lyrics.ts` ke path yang sesuai, mis. `"/audio/lagu.mp3"`. Path ini otomatis diprefix `NEXT_PUBLIC_BASE_PATH` saat render.
4. Set `clip: { start, end }` dan `from`/`to` tiap bait di `src/config/lyrics.ts` mengikuti detik lagu (lihat panduan lengkap di README utama bagian "Cara memasukkan lagu dan lirik").

## Penting

- Semua file di `public/` **ikut ter-deploy ke GitHub Pages dan dapat diunduh publik**. Pastikan Anda memiliki izin/lisensi atas rekaman lagu dan lirik yang dipakai sebelum publish.
- Jika file audio belum ada atau gagal dimuat, aplikasi tetap berjalan: adegan memakai timer dan menampilkan catatan, tanpa error fatal.
