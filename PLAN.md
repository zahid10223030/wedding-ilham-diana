# PLAN — Website Undangan Pernikahan (Template Multi-Klien)

> Dokumen ini adalah rencana arsitektur & eksekusi. **Belum ada kode aplikasi yang dibuat.**  
> Target: template undangan pernikahan yang bisa dijual/diduplikasi per klien, di-host gratis di GitHub Pages, dengan data dinamis via Firebase (client-side).

---

## 1) Ringkasan & keputusan arsitektur

### 1.1 Ringkasan produk
Website undangan pernikahan satu halaman (mobile-first) dengan alur:
- **Cover** (nama mempelai + sapaan tamu dari `?to=` + tombol “Buka Undangan”)
- **Isi undangan** (ucapan syukur, mempelai, love story, detail acara + maps, countdown, galeri, amplop digital, RSVP, ucapan & doa, tambah ke kalender, musik latar)

Semua konten yang berbeda antar klien dipusatkan di **satu file konfigurasi** + **environment variable** agar replikasi cepat.

### 1.2 Keputusan arsitektur (dan alasan)

| Keputusan | Alasan | Trade-off / konsekuensi |
|---|---|---|
| **Next.js (App Router, TypeScript, Tailwind) + Static Export** (`output: 'export'`) | Sesuai constraint deploy gratis di GitHub Pages; stack dikuasai user; build menghasilkan file statis cepat & murah | Tidak ada API routes/server actions/SSR. Semua data dinamis harus lewat layanan pihak ketiga (Firebase) langsung dari browser |
| **Hosting: GitHub Pages + GitHub Actions** | Gratis, cocok untuk static export, mudah direplikasi per klien (1 repo = 1 site) | Perlu penanganan `basePath/assetPrefix` (project pages) dan 404 SPA-like; tidak ada server-side secret |
| **Database: Firebase Firestore (client SDK)** | Dinamis (RSVP/ucapan/daftar tamu) tanpa backend sendiri; gratis untuk skala kecil | Semua akses dari client => keamanan bergantung pada **Security Rules + Auth + App Check**; butuh desain rules yang ketat |
| **Auth admin: Firebase Auth (Google Sign-in), whitelist email admin via env** | Klien non-teknis familiar dengan Google; tidak perlu kelola password; cocok dengan rules | Hanya 1 metode login (Google). Jika klien butuh email lain, perlu ubah env/rules config |
| **Anti-spam: Firebase App Check (reCAPTCHA v3) + validasi rules + rate-limit sederhana di client** | Mengurangi spam/bot pada form publik tanpa server | App Check butuh setup di console; reCAPTCHA v3 tidak 100% bebas spam; rate-limit client bukan pengaman utama |
| **Satu sumber konfigurasi: `src/config/wedding.ts` + `.env.local` (Firebase & admin path/email)** | Onboarding klien baru cepat (edit 1 file + env); meminimalkan salah ubah | Perlu disiplin: jangan hardcode konten di komponen |
| **Nama tamu via query `?to=` (decode + escape aman)** | Personalisasi tanpa backend; mudah dibagikan | Nama bisa diubah siapa pun di URL (bukan identitas aman); hanya untuk sapaan, bukan otorisasi |
| **Halaman admin “tersembunyi” via env path** | UX simpel untuk klien non-teknis (bukan link publik) | **Bukan keamanan** (security by obscurity). Keamanan nyata: Auth + Rules. Path bisa bocor jika repo publik |
| **Tanpa backend custom** | Minim biaya & maintenance | Fitur lanjutan (email notif, rate limit server-side kuat, CAPTCHA server) tidak tersedia; batasi sesuai kebutuhan |

### 1.3 Trade-off hosting statis (penting)
- ✅ Murah/gratis, cepat, mudah direplikasi.
- ✅ Tidak perlu server/ops.
- ❌ Tidak ada secret server-side: semua config Firebase bersifat publik (wajar untuk Firebase web), jadi **Rules wajib ketat**.
- ❌ Tidak bisa SSR/ISR/API route. `?to=` harus dibaca di client (`useSearchParams`) dengan fallback saat prerender.
- ❌ GitHub Pages tidak mendukung rewrite SPA bawaan seperti Vercel; perlu strategi 404/redirect (lihat bagian 7).

### 1.4 Keputusan yang sudah disetujui user (kunci onboarding pertama)
- **Repo:** `wedding-ilham-diana` → GitHub Pages project site: `https://<username-github>.github.io/wedding-ilham-diana/`. Jadi `NEXT_PUBLIC_BASE_PATH='/wedding-ilham-diana'`.
- **Custom domain:** direncanakan dann bisa dipakai ke depan; env sudah mendukung perubahan basePath tanpa ubah kode.
- **Email admin Firebase pertama:** `zahid10223030@student.sttcipasung.ac.id` → dipakai sebagai `NEXT_PUBLIC_ADMIN_EMAIL` **dan** email whitelist di `firestore.rules`. Email admin lain bisa ditambahkan kemudian dengan edit rules (atau custom claim).
- **App Check:** dipakai **sejak awal** (reCAPTCHA v3). `NEXT_PUBLIC_APPCHECK_SITE_KEY` wajib diset di GitHub Actions Variables sebelum deploy.
- **Template pesan WA:** formal, menyebut **Ilham dan Diana**; default disimpan di `wedding.ts` dengan placeholder `{nama}` dan `{link}`.
- **Konten awal:** full dummy (tetap struktur final), nanti bisa diubah dinamis lewat `wedding.ts`.
- **Ucapan & doa:** **semua tampil**, tetapi wajib **pagination** agar tidak lag (bukan dibatasi hanya 50).
- **RSVP:** batas **1–5 orang** per pengiriman; status tetap `hadir / tidak_hadir / ragu`.
- **Font (maksimal 3 keluarga):** Yellowtail (judul utama & nama mempelai), Fraunces (judul section), DM Sans (teks isi). Detail aturan pemakaian & fallback ada di bagian 4.3.

### 1.5 Asumsi teknis lain
- Node LTS (>= 20) dan npm (default: npm, simpel untuk klien).
- Satu bahasa (ID) tanpa i18n framework (kecuali sapaan Sunda pendek di config).
- Gambar dummy lokal/placeholder di `public/`; klien ganti nanti.
- Musik latar berupa file statis di `public/audio/` (dummy) yang bisa diganti.
- Username GitHub pemilik repo belum disebut; URL final dikonfirmasi saat deploy (tidak mengubah desain).

---

## 2) Struktur folder (rencana)

```text
projek_wedding/
├─ .github/
│  └─ workflows/
│     └─ deploy-pages.yml          # build + deploy static export ke GitHub Pages
├─ public/
│  ├─ images/                      # foto dummy (galeri, couple, cover, og)
│  ├─ audio/                       # musik latar dummy (mp3)
│  ├─ icons/                       # favicon, apple-touch-icon
│  └─ 404.html                     # fallback 404 untuk GitHub Pages (hasil export/khusus)
├─ src/
│  ├─ app/
│  │  ├─ layout.tsx                # terapkan font dari lib/theme/fonts, metadata, wrapper theme
│  │  ├─ page.tsx                  # halaman undangan (cover + isi)
│  │  ├─ not-found.tsx             # 404 UI (juga bantu fallback)
│  │  ├─ globals.css               # Tailwind base + token warna + grain/texture
│  │  └─ [adminPath]/              # (opsional pola) ATAU route admin statis dikontrol env
│  │     └─ page.tsx               # halaman admin (dibangun hanya jika path cocok saat build?) -> lihat catatan
│  ├─ components/
│  │  ├─ layout/                   # Section, Container, DividerOrnament
│  │  ├─ cover/                    # CoverHero, OpenInvitationButton
│  │  ├─ sections/                 # Greeting, Couple, LoveStory, Event, Countdown,
│  │  │                            # Gallery, Gift, RSVPForm, Wishes, CalendarButton
│  │  ├─ admin/                    # AdminGate, Dashboard, RSVPTable, GuestLinkBuilder, WishList
│  │  └─ ui/                       # Button, Card, Input, Modal, Toast, CopyButton
│  ├─ config/
│  │  └─ wedding.ts                # **SATU SUMBER DATA DUMMY/REAL PER KLIEN**
│  ├─ lib/
│  │  ├─ firebase/
│  │  │  ├─ client.ts              # init Firebase (client-only)
│  │  │  ├─ auth.ts                # Google sign-in, sign-out, cek admin email
│  │  │  ├─ firestore.ts           # helper query/add/update
│  │  │  └─ appcheck.ts            # init App Check (aktif di prod)
│  │  ├─ utils/
│  │  │  ├─ guest.ts               # baca & sanitize ?to=
│  │  │  ├─ date.ts                # format tanggal ID, countdown, ICS
│  │  │  ├─ csv.ts                 # generate & download CSV RSVP
│  │  │  ├─ wa.ts                  # build pesan WA (tanpa nomor)
│  │  │  └─ clipboard.ts           # copy helper
│  │  └─ constants.ts
│  ├─ hooks/                       # useCountdown, useAudio, useAuth, useGuests, usePaginatedWishes
│  ├─ lib/theme/
│  │  └─ fonts.ts                  # SATU TEMPAT aturan next/font + fallback per klien
│  └─ types/                       # RSVP, Wish, Guest, WeddingConfig
├─ firebase/
│  └─ firestore.rules              # draf security rules (disalin ke console/CLI)
├─ .env.example                    # daftar env var (tanpa nilai rahasia nyata)
├─ .gitignore
├─ next.config.ts                  # output:'export', images.unoptimized, basePath/assetPrefix
├─ tailwind.config.ts
├─ package.json
└─ PLAN.md
```

**Catatan penting (admin path & static export):**
- Karena static export menghasilkan halaman pada saat build, route admin **tidak boleh bergantung pada server runtime**. Dua opsi aman:
  - **Opsi A (direkomendasikan, sederhana):** buat route tetap `src/app/admin/page.tsx` tapi halaman **tidak merender apa pun** kecuali user sudah login Google & email cocok whitelist (gate di client). “Kerahasian” jalur dapat ditambah dengan *gate* query/token sederhana dari env, tapi keamanan tetap Auth+Rules. *Kelemahan: path `/admin` mudah ditebak tapi tetap aman secara data.*
  - **Opsi B:** gunakan env `NEXT_PUBLIC_ADMIN_PATH` dan generate halaman melalui segment statis tunggal (mis. `src/app/[slug]/page.tsx` dengan `generateStaticParams` hanya mengembalikan slug admin dari env saat build). Ini menyamarkan path. *Kelemahan: path tetap terbaked di bundle JS.*
- **Keputusan rencana:** pakai **Opsi B** untuk memenuhi permintaan “jalur unik lewat env (bukan link di UI)”, dengan catatan eksplisit di UI/dokumen bahwa ini hanya penyamaran. Akses data tetap dikunci Auth+Rules.

---

## 3) Struktur data Firestore + Security Rules (draf)

### 3.1 Koleksi

#### `rsvps` (dokumen per pengiriman RSVP)
| Field | Tipe | Wajib | Catatan / validasi |
|---|---|---:|---|
| `name` | string | ya | 1..80 char, trim |
| `attendance` | string | ya | enum: `"hadir" \| "tidak_hadir" \| "ragu"` |
| `guestCount` | number | ya | integer 1..5 |
| `message` | string | tidak | 0..500 char (boleh kosong) |
| `createdAt` | timestamp | ya | `serverTimestamp()` |

- **Read:** admin saja.
- **Create:** publik (tamu), dengan validasi ketat.
- **Update/Delete:** tidak ada (hanya admin boleh delete jika dibutuhkan; default: tidak).

#### `wishes` (ucapan & doa)
| Field | Tipe | Wajib | Catatan |
|---|---|---:|---|
| `name` | string | ya | 1..80 char |
| `message` | string | ya | 1..500 char |
| `createdAt` | timestamp | ya | `serverTimestamp()` |
| `isHidden` | boolean | tidak | default false; admin bisa sembunyikan (opsional) |

- **Read:** publik (semua ucapan yang `isHidden != true`). Di client **wajib pagination** (rencana: 10 ucapan per halaman + tombol “Muat lebih banyak”), bukan listener realtime tanpa batas, agar tidak lag dan hemat Firestore reads.
- **Create:** publik dengan validasi; langsung tampil (tanpa moderasi pra-tampil).
- **Update/Delete:** admin saja (moderasi: sembunyikan/hapus spam).

#### `guests` (daftar tamu yang disimpan admin untuk fitur "Pembuat Link Tamu")
| Field | Tipe | Wajib | Catatan |
|---|---|---:|---|
| `name` | string | ya | 1..100 char |
| `slugOrNote` | string | tidak | opsional (tidak wajib) |
| `sent` | boolean | ya | default false, centang "sudah dikirim" |
| `createdAt` | timestamp | ya | serverTimestamp |
| `updatedAt` | timestamp | ya | serverTimestamp |

- **Read/Write:** admin saja (ini data operasional klien).
- **Catatan:** tidak menyimpan nomor HP.

#### (Opsional, disarankan) `meta/config` (bukan untuk konten utama)
Tidak dipakai untuk konten undangan (konten tetap di `wedding.ts`). Bisa dipakai nanti untuk counter; **tidak wajib**.

### 3.2 Konvensi
- Semua waktu pakai `serverTimestamp()`.
- ID dokumen auto-id Firestore.
- Tidak menyimpan PII sensitif selain nama yang memang diberikan tamu.
- Index: `wishes` orderBy `createdAt desc` (single-field, otomatis); `rsvps` orderBy `createdAt desc`; `guests` orderBy `createdAt desc`.

### 3.3 Draf Security Rules (konsep, untuk `firebase/firestore.rules`)

```rules
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    function isSignedIn() { return request.auth != null; }
    function isAdmin() {
      return isSignedIn()
        && request.auth.token.email in [
          // Klien pertama (bisa ditambah email lain kemudian):
          "zahid10223030@student.sttcipasung.ac.id"
        ];
    }
    function isString(v, min, max) {
      return v is string && v.size() >= min && v.size() <= max;
    }

    match /rsvps/{id} {
      allow read: if isAdmin();
      allow create: if
        request.resource.data.keys().hasOnly(['name','attendance','guestCount','message','createdAt'])
        && isString(request.resource.data.name, 1, 80)
        && request.resource.data.attendance in ['hadir','tidak_hadir','ragu']
        && request.resource.data.guestCount is int
        && request.resource.data.guestCount >= 1
        && request.resource.data.guestCount <= 5
        && (!('message' in request.resource.data) || isString(request.resource.data.message, 0, 500))
        && request.resource.data.createdAt == request.time;
      allow update, delete: if false; // atau if isAdmin() untuk delete
    }

    match /wishes/{id} {
      allow read: if resource.data.isHidden != true || isAdmin();
      allow create: if
        request.resource.data.keys().hasOnly(['name','message','createdAt','isHidden'])
        && isString(request.resource.data.name, 1, 80)
        && isString(request.resource.data.message, 1, 500)
        && request.resource.data.isHidden == false
        && request.resource.data.createdAt == request.time;
      allow update, delete: if isAdmin();
    }

    match /guests/{id} {
      allow read, create, update, delete: if isAdmin();
      // (saat implementasi: batasi schema guests juga dengan validasi field)
    }

    match /{document=**} {
      allow read, write: if false;
    }
  }
}
```

**Catatan penting rules:**
- Email admin di rules tidak bisa membaca env Next.js, jadi ditaruh eksplisit. Untuk onboarding pertama sudah diisi `zahid10223030@student.sttcipasung.ac.id`. Untuk klien berikutnya, edit daftar email di rules (atau pakai Custom Claim `admin: true` sebagai opsi lanjutan).
- Rules memvalidasi tipe/panjang/enum (termasuk `guestCount` 1–5) — ini garis pertahanan utama melawan payload sampah.
- App Check dipakai sejak awal (reCAPTCHA v3) dan di-enforce di console Firebase untuk Firestore/Auth; rules di atas tetap wajib.

### 3.4 Batas kuota gratis (Firebase Spark, untuk ~500 tamu) — estimasi
Asumsi konservatif 500 tamu, 60% buka undangan, masing-masing beberapa kali buka:
- **Firestore reads:** 50.000/hari gratis.  
  Estimasi dengan pagination 10 ucapan/halaman: 500 tamu x 2 buka x (~1–3 query kecil) ≈ 1.000–3.000 reads, jauh di bawah 50.000/hari. Catatan: tanpa pagination (memuat semua ucapan sekaligus) angka bisa naik; itulah alasan pagination dipakai.
- **Firestore writes:** 20.000/hari gratis.  
  Estimasi: 300 RSVP + 200 ucapan + 200 entri guests admin = ~700 writes. Sangat aman.
- **Firestore storage:** 1 GiB gratis. Teks saja, sangat kecil.
- **Auth:** gratis untuk Google sign-in (jumlah admin kecil).
- **App Check:** gratis (reCAPTCHA v3).
- **Bandwidth/hosting file** ditanggung GitHub Pages, bukan Firebase.

**Mitigasi agar aman di kuota:**
- Tampilkan **semua** ucapan dengan pagination (10 per halaman + “Muat lebih banyak”/nomor halaman), bukan real-time listener tanpa batas.
- Jangan pakai listener realtime untuk RSVP publik; admin boleh realtime/poll manual.
- Cache baca wishes di memori selama sesi; hindari refetch berlebihan.
- Kompres gambar (webp) agar hemat bandwidth Pages (bukan kuota Firestore).
- Jika tamu > 500 atau trafik tinggi, pertimbangkan upgrade Blaze (tetap murah untuk teks) — dicatat sebagai risiko.

---

## 4) Desain visual

### 4.1 Arah art (mood)
- **Referensi suasana (bukan aset):** indie rock Jakarta ala Perunggu — intim, urban-nostalgic, hangat, melankolik elegan.
- **Kunci visual:** gelap-hangat, sinematik foto 70-an, ruang kayu, tirai coklat, lampu gantung hangat, grain film, kontras lembut.
- **Sentuhan Sunda (kecil, tidak dominan):** 1 kalimat pembuka Sunda, ornamen garis/sudut halus terinspirasi motif Sunda (bukan batik ramai), aksen motif kecil pada divider. Hindari klise berlebihan.

### 4.2 Palet warna (token Tailwind CSS variables)
| Token | Hex (perkiraan) | Pakai untuk |
|---|---|---|
| `bg` / `night` | `#14110F` | latar utama |
| `bg-elevated` | `#1C1815` | kartu/section |
| `wood` | `#3A2A1F` | aksen gelap, border |
| `amber` | `#C48A4A` | aksen utama (tombol, highlight) |
| `amber-soft` | `#D9A86C` | hover/glow |
| `cream` | `#F3E8D7` | teks utama |
| `muted` | `#B8A999` | teks sekunder |
| `danger` | `#C45C5C` | error form |

Kontras teks cream di atas bg gelap dijaga agar terbaca (WCAG AA untuk teks besar).

### 4.3 Tipografi (3 keluarga font, final)

Semua pengaturan font **ditaruh di satu file** `src/lib/theme/fonts.ts` memakai `next/font/google` (`display: 'swap'`, `subsets: ['latin']`, self-host saat build). `src/app/layout.tsx` hanya memasang CSS variable/class dari file ini — tidak boleh ada deklarasi `next/font` di komponen lain. Mengganti font per klien cukup edit file ini.

| Font (via `next/font/google`) | Peran | Pemakaian & ukuran (mobile-first) | Bobot | Fallback CSS |
|---|---|---|---|---|
| **Yellowtail** | Script tanda tangan retro | **Hanya teks pendek & besar**: nama mempelai di cover (~48–64px), kata “Ilham & Diana” (~40–56px). Tidak untuk paragraf/label/form. | 400 (default) | `'Yellowtail', 'Segoe Script', 'Brush Script MT', cursive` |
| **Fraunces** | Serif lembut bernuansa 70-an | Judul section (~24–32px), subjudul/caption penting (~18–20px). Boleh sedikit *optical sizing*; jangan berlebihan. | 500–600 secukupnya (tidak semua bobot) | `'Fraunces', Georgia, 'Times New Roman', serif` |
| **DM Sans** | Sans modern, bersih | Semua teks isi, form, tombol, navigasi, badge: 400 untuk body (14–16px), 500 untuk label/tombol/teks tebal ringan. | **400, 500 saja** | `'DM Sans', 'Helvetica Neue', Arial, sans-serif` |

**Aturan tambahan:**
- Urutan visual: Yellowtail = identitas emosional, Fraunces = struktur cerita, DM Sans = keterbacaan.
- Maksimal 3 keluarga font; tidak menambah font ke-4.
- Layar kecil: Yellowtail tidak dipakai di bawah ~32px agar tetap terbaca.
- `display: 'swap'` (`font-display: swap`) + subset latin mengurangi FOIT dan ukuran bundle.
- Fallback di atas dipakai saat font gagal dimuat (mis. saat dev/offline); UI tetap rapi.
- Token CSS variable yang dipakai Tailwind: `--font-script`, `--font-display`, `--font-body` (didefinisikan di `fonts.ts`, dipakai di `tailwind.config.ts`).

### 4.4 Tekstur & detail
- Overlay **grain film** halus (PNG/SVG noise kecil, opacity rendah) di background.
- Vignette lembut pada hero/cover.
- Foto diberi perlakuan warna hangat (CSS filter ringan) agar serasi; sediakan gambar asli tanpa filter sebagai fallback.
- Divider antar section: garis tipis + ornamen kecil motif Sunda minimal.
- Ikon garis tipis (lucide-react) konsisten.

### 4.5 Animasi (hemat & hormati aksesibilitas)
- Fade-in/slide-up halus saat section masuk viewport (IntersectionObserver / framer-motion ringan; pilih salah satu saat build).
- Transisi cover -> isi: fade/scale lembut.
- Parallax sangat ringan (opsional) pada hero.
- **Wajib:** hormati `prefers-reduced-motion` (matikan animasi non-esensial).
- Hindari animasi berat agar performa HP kelas menengah tetap baik.

### 4.6 Wireframe teks per section (mobile-first, satu kolom)

1. **Cover (full viewport)**
   - [background foto gelap + grain + vignette]
   - “Wilujeng Sumping” (kecil, aksen Sunda)
   - “The Wedding of”
   - **Nama Mempelai A & B** (Yellowtail, script besar — teks pendek saja)
   - Tanggal singkat
   - Kartu kecil: “Kepada Yth. Bapak/Ibu/Saudara/i” + **[Nama Tamu dari ?to=]**
   - Tombol utama: **“Buka Undangan”** (ikon amplop)

2. **Ucapan Syukur / Pembuka**
   - Kalimat pembuka Sunda singkat (mis. “Assalamu’alaikum…” / “Wilujeng…” sesuai config) + ayat/kalimat syukur (ID).

3. **Mempelai**
   - Dua kartu: foto, nama lengkap, putra/putri dari, link IG opsional.

4. **Love Story**
   - Timeline vertikal 3-4 momen (tahun + judul + cerita singkat).

5. **Detail Acara**
   - Kartu Akad & Resepsi: hari, tanggal, jam, lokasi, alamat.
   - Tombol “Buka Google Maps” (link eksternal).

6. **Countdown**
   - Hitung mundur ke tanggal akad (hari/jam/menit/detik). Setelah lewat: teks “Hari bahagia telah tiba”.

7. **Galeri**
   - Grid foto (2 kolom mobile), tap untuk lihat lebih besar (lightbox sederhana).

8. **Amplop Digital**
   - Teks singkat.
   - Kartu rekening (bank, nomor, atas nama) + tombol **“Salin Nomor”**.
   - (Opsional) QRIS image dari config.

9. **RSVP**
   - Form: Nama, Konfirmasi kehadiran (hadir/tidak/ragu), Jumlah orang, Pesan (opsional).
   - Tombol “Kirim RSVP”. Status sukses/gagal jelas.

10. **Ucapan & Doa**
    - Form: Nama, Ucapan.
    - Daftar ucapan terbaru (nama + pesan + waktu relatif) dengan pagination 10 per halaman + tombol “Muat lebih banyak”.

11. **Penutup + Aksi**
    - Tombol **“Tambah ke Kalender”** (download .ics).
    - Ucapan terima kasih + nama mempelai.
    - Footer kecil.

12. **Pemutar musik (floating)**
    - Tombol kecil play/pause, muncul setelah undangan dibuka.

---

## 5) Daftar komponen dan halaman

### 5.1 Halaman (App Router)
| Route | Fungsi | Catatan |
|---|---|---|
| `/` (`src/app/page.tsx`) | Halaman undangan utama (cover + semua section) | Client-heavy (interaksi, Firestore, audio, ?to=) |
| `/<ADMIN_PATH>` (via segment dinamis terkendali env saat build) | Halaman admin (dashboard) | Gate: wajib login Google + email di whitelist env |
| `not-found` / `404` | Halaman tidak ditemukan ramah | Untuk GitHub Pages fallback |

### 5.2 Komponen (rencana)
- **Layout:** `Section`, `SectionHeading`, `Container`, `OrnamentDivider`, `GrainOverlay`.
- **Cover:** `CoverHero` (baca `?to=`), `OpenButton`.
- **Sections:** `GreetingSection`, `CoupleSection`, `LoveStorySection`, `EventSection`, `CountdownSection`, `GallerySection`, `GiftSection`, `RSVPSection`, `WishesSection` (+ `usePaginatedWishes`), `ClosingSection`.
- **Fungsional:** `MusicPlayer` (floating), `AddToCalendarButton` (generate ICS), `CopyButton`, `Lightbox`.
- **Admin:** `AdminGate` (auth + whitelist), `AdminDashboard` (ringkasan), `RSVPTable` + `ExportCSVButton`, `GuestLinkBuilder` (input nama tunggal/multi-baris, daftar tamu, cari, hapus, toggle sent, salin link/pesan/WA), `MessageTemplateEditor`.
- **UI dasar:** `Button`, `Input`, `Textarea`, `Select`, `Card`, `Badge`, `Toast/Alert`, `Skeleton`.

### 5.3 Konfigurasi tunggal (`src/config/wedding.ts`)
Satu file yang mengekspor objek `weddingConfig` (typed). Semua komponen membaca dari sini. Isi dummy default:
- identitas mempelai (nama, panggilan, orang tua, foto, IG)
- teks pembuka (Sunda + ID), kutipan/ayat
- tanggal ISO (akad, resepsi) + zona waktu tampil
- lokasi (nama tempat, alamat, URL Google Maps, embed opsional)
- love story items
- galeri (daftar path gambar)
- amplop digital (bank, no rekening, nama, QRIS)
- musik (path file, judul)
- meta (judul site, deskripsi, og image)
- **template pesan default (formal)** dengan placeholder `{nama}` dan `{link}`, contoh:
  > `Kepada Yth. {nama}, dengan hormat kami mengundang Bapak/Ibu/Saudara/i untuk hadir pada pernikahan Ilham dan Diana. Silakan buka undangan melalui tautan berikut: {link}. Atas perhatian dan kehadirannya, kami ucapkan terima kasih.`

  Template ini bisa diubah klien di admin; placeholder wajib tetap `{nama}` dan `{link}`.

**Yang lewat env (bukan di wedding.ts, karena beda per deployment/rahasia operasional):**
- `NEXT_PUBLIC_FIREBASE_*` (apiKey, authDomain, projectId, storageBucket, messagingSenderId, appId, measurementId opsional)
- `NEXT_PUBLIC_ADMIN_EMAIL` (email klien yang diizinkan)
- `NEXT_PUBLIC_ADMIN_PATH` (slug jalur admin, mis. `undangan-admin-x7k2`)
- `NEXT_PUBLIC_BASE_PATH` (untuk GitHub Pages project site, mis. `/nama-repo`; kosong untuk user site/custom domain)
- `NEXT_PUBLIC_SITE_URL` (URL publik penuh, untuk membangun link undangan)
- `NEXT_PUBLIC_APPCHECK_SITE_KEY` (reCAPTCHA v3 site key, **wajib sejak awal** sesuai keputusan user)

> Prinsip: konten/visual = `wedding.ts`. Kredensial/identitas deploy/admin = env. Keduanya terdokumentasi di `.env.example`.

---

## 6) Rencana keamanan

### 6.1 Ancaman & mitigasi

| Risiko | Mitigasi |
|---|---|
| **XSS via `?to=`** | Baca `to` dengan `useSearchParams()` di client; **jangan pernah** render sebagai HTML (`dangerouslySetInnerHTML` dilarang untuk nilai ini). Render sebagai teks React biasa. Decode dengan `decodeURIComponent` dalam try/catch, trim, batasi panjang (mis. 80 char), buang karakter kontrol. |
| **XSS via konten ucapan/RSVP** | Render sebagai teks (React escape default). Jangan pakai `dangerouslySetInnerHTML`. Batasi panjang di form + di Security Rules. |
| **Spam/bot pada form publik** | Firebase App Check (reCAPTCHA v3) enforced untuk Firestore; validasi ketat di Rules (schema, panjang, enum, serverTimestamp); rate-limit sederhana di client (cooldown submit, disable button); limit query. (Tanpa server, rate limit kuat tidak mungkin; terima risiko sisa.) |
| **Data RSVP bocor ke publik** | Rules: `rsvps` read hanya admin. |
| **Ucapan spam/kotor** | Rules batasi panjang; admin bisa `delete`/set `isHidden` (update hanya admin). |
| **Akses admin oleh orang lain** | Firebase Auth Google sign-in; cek email == `NEXT_PUBLIC_ADMIN_EMAIL` di client (UI gate) **DAN** rules cek email/admin claim (penegak sebenarnya). |
| **Path admin tersembunyi tapi terbongkar** | Dokumentasikan: ini **hanya penyamaran UX**, bukan keamanan. Keamanan = Auth + Rules. Jangan taruh data sensitif di halaman admin tanpa auth. |
| **Kunci Firebase “terbuka”** | Normal untuk Firebase web. Keamanan ada di Rules + App Check + pembatasan domain/referrer API key di Google Cloud Console. |
| **Kebocoran data guests** | Koleksi `guests` read/write admin saja; tidak simpan nomor HP. |
| **Open redirect / link injection** | Link WhatsApp dibangun sebagai `https://wa.me/?text=` + `encodeURIComponent` (tanpa nomor). Link Maps hanya dari config (bukan input user). |
| **Dependency risk** | Lockfile, audit berkala (`npm audit`), minimal dependency. |

### 6.2 Keamanan form (client-side)
- Validasi input (required, max length, enum).
- Tombol submit disable saat loading + cooldown beberapa detik.
- Pesan error generik (jangan bocorkan detail internal).
- Sanitasi whitespace/trim sebelum kirim.

### 6.3 Firebase Auth & App Check
- Aktifkan provider Google di Firebase Auth.
- Batasi domain authorized (domain GitHub Pages klien).
- App Check: daftar reCAPTCHA v3, enforce untuk Firestore **sejak awal**. Di development gunakan debug token.
- Karena dipakai sejak awal: `NEXT_PUBLIC_APPCHECK_SITE_KEY` wajib diisi sebelum build/deploy. Sediakan flag `NEXT_PUBLIC_APPCHECK_DEBUG` hanya untuk lokal; jangan aktifkan debug di produksi.

### 6.4 Header/privasi (keterbatasan GitHub Pages)
- GitHub Pages tidak mendukung custom security headers penuh. Mitigasi utama ada di aplikasi + Firebase Rules.
- Jangan muat script pihak ketiga yang tidak perlu; hanya Firebase + font (self-host).

---

## 7) Rencana deployment GitHub Pages

### 7.1 Konfigurasi Next.js (static export)
- `next.config.ts`:
  - `output: 'export'`
  - `images: { unoptimized: true }` (wajib untuk static export tanpa image optimizer server)
  - `trailingSlash: true` (membantu GitHub Pages melayani folder sebagai `/path/`)
  - `basePath` dan `assetPrefix` diambil dari env `NEXT_PUBLIC_BASE_PATH`. Untuk klien pertama: `'/wedding-ilham-diana'`. Jika nanti pakai custom domain, set ke `''` (kosong) tanpa ubah kode.
- Hindari fitur yang butuh server: tidak ada `app/api`, tidak ada server actions, tidak ada `cookies()`/`headers()` server, tidak ada dynamic SSR.

### 7.2 Penanganan `?to=` dan routing
- `?to=` dibaca murni di client (`useSearchParams`) di dalam komponen client (`"use client"`). Halaman tetap bisa diprerender; nilai nama tamu diisi setelah hydration.
- Sediakan default aman bila `to` kosong/tidak valid: “Tamu Undangan”.

### 7.3 Penanganan 404 GitHub Pages
- Sediakan `src/app/not-found.tsx` (UI ramah + tombol kembali ke beranda).
- Karena static export menghasilkan `404.html`, pastikan Next menghasilkan 404 yang sesuai.
- Route admin berbasis segment: hanya slug yang digenerate saat build yang valid; slug lain akan 404. (Ini konsisten dengan “jalur unik”). 
- Tidak ada SPA rewrite server-side di Pages; tapi aplikasi ini pada dasarnya single-page landing + 1 route admin, jadi tidak butuh rewrite kompleks.

### 7.4 GitHub Actions workflow (`.github/workflows/deploy-pages.yml`)
Langkah:
1. Trigger: push ke `main` + `workflow_dispatch`.
2. Permissions: `contents: read`, `pages: write`, `id-token: write`.
3. Job build: checkout → setup Node LTS → `npm ci` → `npm run build` (menghasilkan `out/`) dengan env dari **GitHub Actions Variables/Secrets**.
4. Upload artifact `out/`.
5. Job deploy: `actions/deploy-pages`.

**Env yang diset di GitHub (Variables/Secrets):**
- `NEXT_PUBLIC_FIREBASE_*`
- `NEXT_PUBLIC_ADMIN_EMAIL`
- `NEXT_PUBLIC_ADMIN_PATH`
- `NEXT_PUBLIC_BASE_PATH` = `/wedding-ilham-diana` (klien pertama; ubah ke kosong saat pindah custom domain).
- `NEXT_PUBLIC_SITE_URL`
- `NEXT_PUBLIC_APPCHECK_SITE_KEY`

### 7.5 Pengaturan repo GitHub Pages
- Settings → Pages → Source: **GitHub Actions**.
- Pastikan Actions diizinkan.

### 7.6 Catatan basePath
- Semua asset lokal harus memakai path Next (`next/image` dinonaktifkan optimizenya tapi tetap pakai `src` yang benar) atau path relatif yang menghormati basePath. Gunakan `import`/referensi `public` yang konsisten.
- Link internal gunakan komponen `Link` Next.
- Link undangan yang dibagikan admin harus memakai `NEXT_PUBLIC_SITE_URL` + basePath + `?to=`.

---

## 8) Checklist onboarding klien baru

Gunakan checklist ini setiap kali menduplikasi template untuk klien baru.

### A. Persiapan repo & hosting
- [ ] Duplikasi repo template → buat repo baru (1 klien = 1 repo).
- [ ] Aktifkan GitHub Pages (Source: GitHub Actions).
- [ ] Set `NEXT_PUBLIC_BASE_PATH` = `/wedding-ilham-diana` (klien pertama; kosong jika nanti custom domain).
- [ ] Set `NEXT_PUBLIC_SITE_URL` = `https://<username-github>.github.io/wedding-ilham-diana/` (konfirmasi username saat deploy).

### B. Firebase (project baru per klien)
- [ ] Buat project Firebase baru.
- [ ] Aktifkan **Firestore Database**.
- [ ] Aktifkan **Authentication > Google** provider.
- [ ] Tambahkan domain GitHub Pages ke Authorized domains (Auth).
- [ ] Buat Web App di Firebase, salin config ke env (`NEXT_PUBLIC_FIREBASE_*`).
- [ ] Aktifkan **App Check** (reCAPTCHA v3) sejak awal, daftarkan site key → set `NEXT_PUBLIC_APPCHECK_SITE_KEY`.
- [ ] Terapkan `firebase/firestore.rules` ke project. Email admin pertama sudah terisi; untuk klien lain ganti/tambah email di rules.
- [ ] (Opsional) Batasi API key di Google Cloud Console ke domain klien.

### C. Konfigurasi konten (tanpa sentuh komponen)
- [ ] Edit `src/config/wedding.ts`: nama mempelai (**dummy awal: Ilham & Diana**), orang tua, tanggal (ISO), lokasi, maps URL, love story, galeri, rekening, musik, teks pembuka Sunda/ID, template pesan WA formal.
- [ ] (Hanya jika ingin ganti font) edit `src/lib/theme/fonts.ts` — default 3 font sudah final.
- [ ] Ganti aset di `public/images/` dan `public/audio/` (nama file sesuai config atau update path di config).
- [ ] Ganti `public/icons/` (favicon/OG) jika perlu.
- [ ] Set `NEXT_PUBLIC_ADMIN_EMAIL` = `zahid10223030@student.sttcipasung.ac.id` (klien pertama; samakan dengan rules).
- [ ] Set `NEXT_PUBLIC_ADMIN_PATH` = slug unik (acak, sulit ditebak).

### D. Verifikasi sebelum serah terima
- [ ] Buka URL undangan: cover tampil, `?to=Nama+Tamu` ter-render aman.
- [ ] Klik “Buka Undangan”: musik mulai, scroll lancar.
- [ ] Semua section tampil dengan data klien (bukan dummy).
- [ ] Countdown benar terhadap tanggal.
- [ ] Tombol Maps, Salin Rekening, Tambah ke Kalender berfungsi.
- [ ] Kirim RSVP & ucapan test → masuk Firestore → tampil di ucapan.
- [ ] Login admin dengan email klien: bisa lihat ringkasan, unduh CSV, buat link tamu, salin/kirim WA, centang “sudah dikirim”.
- [ ] Login dengan email bukan admin: ditolak (UI) dan data admin tidak bisa dibaca (Rules).
- [ ] Cek mobile (Android/iOS) & share link WA.
- [ ] Cek console: tidak ada error fatal; App Check aktif (wajib).
- [ ] Cek ucapan: tampil semua dengan pagination, tidak lag saat discroll/klik “Muat lebih banyak”.

### E. Serah terima ke klien
- [ ] Berikan URL undangan + URL admin + panduan singkat 1 halaman (cara buat link tamu & cek RSVP).
- [ ] Ingatkan: jangan bagikan URL admin; keamanan ada pada login Google.

---

## 9) Tahapan build berurutan

> Setiap tahap selesai harus bisa di-commit dan diverifikasi. Jangan lanjut tahap berikutnya sebelum kriteria selesai terpenuhi.

### Tahap 1 — Setup & Config
- **Tujuan:** Fondasi proyek siap build static, struktur folder, dan satu sumber konfigurasi.
- **File yang disentuh (rencana):** `package.json`, `next.config.ts`, `tsconfig.json`, `tailwind.config.ts`, `postcss.config.*`, `src/app/layout.tsx`, `src/app/globals.css`, `src/app/page.tsx` (placeholder), `src/config/wedding.ts`, `src/lib/theme/fonts.ts`, `src/types/*`, `.env.example`, `.gitignore`, `public/` aset dummy.
- **Kriteria selesai:**
  - `npm run build` sukses menghasilkan static export (`out/`).
  - `output: 'export'`, `images.unoptimized`, `basePath/assetPrefix` terbaca dari env.
  - `wedding.ts` berisi seluruh data dummy + typed.
  - `.env.example` mendokumentasikan semua env (termasuk App Check wajib & basePath `/wedding-ilham-diana`).
  - `fonts.ts` memuat Yellowtail, Fraunces, DM Sans (swap + subset latin) dengan fallback; tidak ada font ke-4.
- **Peran agent yang cocok:** `general` / implementer setup (Next.js + Tailwind + TS).

### Tahap 2 — Desain Sistem & Cover
- **Tujuan:** Menerapkan tema visual (gelap-hangat 70-an, grain, tipografi) dan membangun cover + gate “Buka Undangan”.
- **File yang disentuh:** `src/app/globals.css`, `tailwind.config.ts`, `src/components/layout/*`, `src/components/cover/*`, `src/components/ui/Button.tsx`, `src/lib/utils/guest.ts`, `src/app/page.tsx`.
- **Kriteria selesai:**
  - Cover tampil mobile-first sesuai wireframe; nama tamu dari `?to=` ter-decode + aman (XSS-safe), default “Tamu Undangan”.
  - Tombol “Buka Undangan” membuka isi (state) dan memicu musik (hook disiapkan).
  - Token warna/typography/overlay grain konsisten; `prefers-reduced-motion` dihormati.
- **Peran agent yang cocok:** `general` (UI/frontend) + review visual manual.

### Tahap 3 — Section Isi Statis
- **Tujuan:** Semua section konten tampil lengkap dari `wedding.ts` (tanpa Firebase dulu).
- **File yang disentuh:** `src/components/sections/*` (Greeting, Couple, LoveStory, Event, Countdown, Gallery, Gift, Closing), `src/components/ui/*`, `src/lib/utils/date.ts`, `src/hooks/useCountdown.ts`, `src/hooks/useAudio.ts`.
- **Kriteria selesai:**
  - Semua section sesuai wireframe dan mengambil data dari `wedding.ts`.
  - Countdown akurat terhadap tanggal config; state “hari H telah tiba”.
  - Galeri bisa dibuka (lightbox) dan ramah mobile.
  - Tombol “Salin Nomor” rekening berfungsi.
  - Tombol “Tambah ke Kalender” menghasilkan file `.ics` yang benar.
  - Musik latar play setelah klik buka, ada kontrol pause/play; tidak autoplay sebelum interaksi.
  - Link Google Maps bekerja.
- **Peran agent yang cocok:** `general` (frontend). Bisa paralel per section karena baca dari config yang sama.

### Tahap 4 — Firestore RSVP & Ucapan
- **Tujuan:** Form RSVP dan Ucapan & Doa tersimpan ke Firestore dan ucapan tampil publik.
- **File yang disentuh:** `src/lib/firebase/client.ts`, `firestore.ts`, `src/components/sections/RSVPSection.tsx`, `WishesSection.tsx`, `src/types/*`, `firebase/firestore.rules` (draf).
- **Kriteria selesai:**
  - Submit RSVP menyimpan dokumen valid ke `rsvps` (dengan `serverTimestamp`).
  - Submit ucapan menyimpan ke `wishes` dan ucapan tampil (urut terbaru, **semua bisa diakses via pagination** 10 per halaman).
  - Validasi client-side (panjang/required/enum) + pesan error/sukses jelas.
  - Rules draf lolos review logika (create publik tervalidasi, read rsvps tertutup).
  - Tanpa API routes/server actions.
- **Peran agent yang cocok:** `general` (frontend + Firebase client). Review rules oleh agent yang teliti soal security.

### Tahap 5 — Admin, CSV RSVP & Pembuat Link Tamu
- **Tujuan:** Halaman admin tersembunyi untuk klien non-teknis.
- **File yang disentuh:** `src/app/[adminPath]/page.tsx` (atau pola yang dipilih), `src/components/admin/*`, `src/lib/firebase/auth.ts`, `src/lib/utils/csv.ts`, `src/lib/utils/wa.ts`, `src/hooks/useAuth.ts`, `src/hooks/useGuests.ts`.
- **Kriteria selesai:**
  - Route admin hanya bisa dipakai setelah Google sign-in dan email cocok `NEXT_PUBLIC_ADMIN_EMAIL` (= `zahid10223030@student.sttcipasung.ac.id` untuk klien pertama); selain itu akses ditolak dengan pesan jelas.
  - Ringkasan menampilkan jumlah RSVP, total tamu hadir (sum guestCount untuk hadir), jumlah ucapan.
  - Unduh CSV RSVP berisi kolom: nama, status hadir, jumlah orang, waktu.
  - Pembuat Link Tamu: input satu nama / banyak nama (satu per baris) → menghasilkan link `SITE_URL + BASE_PATH + ?to=`; per nama ada “Salin link”, “Salin pesan”, “Kirim via WhatsApp” (wa.me tanpa nomor).
  - Template pesan bisa diubah (placeholder `{nama}`, `{link}`); default formal dari config menyebut “Ilham dan Diana”. Perubahan disimpan di `localStorage` (fallback config) agar klien non-teknis tidak perlu menyentuh Firestore/kode.
  - Daftar tamu tersimpan di Firestore `guests`: pencarian, hapus, toggle “sudah dikirim”.
  - Semua label UI admin dalam Bahasa Indonesia, tombol besar, ramah HP.
- **Peran agent yang cocok:** `general` (frontend + Firebase). Ini tahap paling kompleks (state + auth + CRUD).

### Tahap 6 — Keamanan & QA
- **Tujuan:** Memperkeras keamanan dan memastikan kualitas.
- **File yang disentuh:** `firebase/firestore.rules`, `src/lib/firebase/appcheck.ts`, komponen form, `guest.ts`, README/notes di PLAN (update bila perlu).
- **Kriteria selesai:**
  - App Check terpasang sejak awal di produksi (debug token hanya untuk dev).
  - Rules final diuji skenario: publik bisa create rsvp/wishes valid; publik tidak bisa read rsvps/guests; non-admin tidak bisa read/write admin data; admin bisa.
  - Uji XSS manual: `?to=<img onerror=...>` tampil sebagai teks biasa.
  - Uji form: payload terlalu panjang/field salah ditolak rules.
  - Audit aksesibilitas dasar (kontras, focus, label form, tombol).
  - `npm run build` bersih; cek ukuran bundle wajar.
- **Peran agent yang cocok:** `general` untuk implementasi; review terpisah (self-review checklist) untuk rules.

### Tahap 7 — Deployment
- **Tujuan:** Otomatis deploy ke GitHub Pages.
- **File yang disentuh:** `.github/workflows/deploy-pages.yml`, `next.config.ts` (finalisasi basePath), `public/404.html` (jika diperlukan), README singkat deploy.
- **Kriteria selesai:**
  - Workflow hijau di GitHub Actions; site terbit di GitHub Pages.
  - Aset (gambar/audio/font) termuat benar dengan basePath.
  - Buka URL dengan `?to=` berfungsi di production.
  - Admin bisa login di domain production.
  - Dokumen env/variables di repo jelas.
- **Peran agent yang cocok:** `general` (devops ringan). Verifikasi manual di URL produksi.

### Dependensi antar tahap
- 1 → 2 → 3 dapat berurutan; 4 butuh 1 (config/firebase) + 3 (section RSVP/Wishes).
- 5 butuh 4 (Firestore & auth dasar) + util dari 3.
- 6 melintang tapi finalisasi setelah 4 & 5.
- 7 terakhir setelah build stabil.

---

## 10) Risiko dan pertanyaan terbuka

### Risiko
1. **Kuota Firestore hari H:** 500 tamu membuka berkali-kali bisa mendekati 50k reads/hari. *Mitigasi (sudah disepakati):* semua ucapan tetap tampil tapi lewat pagination 10/ halaman, tanpa realtime listener, cache sesi.
2. **App Check sejak awal:** butuh reCAPTCHA key & setup console per klien; salah konfigurasi bisa memblokir request (termasuk RSVP). *Mitigasi:* env wajib + validasi saat QA; debug token khusus dev; pastikan domain production terdaftar.
3. **Email admin di Rules hardcoded:** sudah diisi untuk klien pertama, tapi harus diedit/tambah per klien berikutnya. *Mitigasi:* checklist onboarding; opsi lanjutan custom claim.
4. **Path admin “tersembunyi” bukan keamanan:** bisa bocor lewat bundle JS. *Mitigasi:* tegaskan di dokumen; kunci data dengan Auth+Rules.
5. **GitHub Pages basePath:** salah set menyebabkan asset 404. *Mitigasi:* satu env `NEXT_PUBLIC_BASE_PATH`, uji build dengan basePath.
6. **Ukuran gambar/audio:** memperlambat load di HP. *Mitigasi:* kompres webp/mp3 bitrate wajar, lazy-load galeri, audio preload none.
7. **Autoplay musik diblokir browser:** kebijakan browser berbeda. *Mitigasi:* play hanya setelah gesture “Buka Undangan” (user interaction) + tombol play/pause manual.
8. **Perbedaan zona waktu tanggal acara:** countdown salah jika timezone ambigu. *Mitigasi:* simpan tanggal ISO dengan offset (+07:00 WIB) di config dan dokumentasikan.
9. **Pagination ucapan:** jika jumlah ucapan sangat banyak, tombol “Muat lebih banyak” bisa diganti nomor halaman; desain hook `usePaginatedWishes` sudah disiap agar mudah diubah.

### Pertanyaan terbuka (sisa; tidak menghalangi mulai build)
1. **Username GitHub** pemilik repo `wedding-ilham-diana` — dipakai untuk `NEXT_PUBLIC_SITE_URL` final.
2. **Slug admin unik** (`NEXT_PUBLIC_ADMIN_PATH`) — sarankan string acak pendek, mis. `rsvp-ilham-diana-x7k2`; bisa diganti kapan saja sebelum deploy.
3. **Site key reCAPTCHA v3** untuk App Check project Firebase pertama — perlu dibuat di Google reCAPTCHA & Firebase saat setup.
4. **Konten dummy "Ilham & Diana"**: tanggal/lokasi/rekening/foto dummy boleh pakai nilai contoh dulu? (iya sesuai keputusan "full dummy").

> Sudah diputuskan: repo `wedding-ilham-diana`, basePath `/wedding-ilham-diana`, email admin `zahid10223030@student.sttcipasung.ac.id`, App Check sejak awal, pesan WA formal menyebut Ilham & Diana, full dummy, ucapan langsung tampil + pagination, RSVP 1–5 orang, 3 font (Yellowtail/Fraunces/DM Sans) via `fonts.ts`, custom domain didukung ke depan.

### Definisi “selesai” proyek (MVP)
- Semua section tampil dari config dummy.
- RSVP & ucapan tersimpan dan terbaca sesuai rules.
- Admin bisa login (email whitelist), lihat ringkasan, unduh CSV, buat & kelola link tamu.
- Deploy otomatis ke GitHub Pages berjalan.
- Onboarding klien baru bisa dilakukan hanya dengan edit `wedding.ts` + env + rules email + ganti aset.
