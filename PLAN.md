# PLAN ? Website Undangan Pernikahan (Template Multi-Klien)

> Dokumen ini adalah rencana arsitektur & eksekusi. **Situs dasar sudah online di GitHub Pages** (`wedding-ilham-diana`); revisi ini dirancang sebagai **penambahan/perubahan di atas kode yang sudah ada** (bukan rebuild dari nol).
> Target: template undangan pernikahan yang bisa dijual/diduplikasi per klien, di-host gratis di GitHub Pages, dengan data dinamis via Firebase (client-side).

---

## 1) Ringkasan & keputusan arsitektur

### 1.1 Ringkasan produk
Website undangan pernikahan satu halaman (mobile-first) dengan alur baru:
- **Cover (amplop, fase 0)** ? latar krem hangat + lipatan amplop + pita motif kawung Sunda + segel pesawat kertas. Sapaan tamu dari `?to=`. Segel adalah tombol "Buka undangan" yang memicu animasi pesawat, memulai musik (gesture pengguna), lalu transisi ke adegan lirik.
- **Adegan lirik (fase 1)** ? layar penuh gelap, lirik tulisan tangan (Reenie Beanie) bergantian kiri/kanan sinkron dengan klip audio. Pesawat melintas mengganti bait. Ada foto prewedding dan tombol "Lewati". Lirik mengikuti `audio.currentTime`; jika audio gagal, adegan memakai timer dan menampilkan catatan.
- **Isi undangan (fase 2)** ? konten undangan scrollable di atas latar gelap. Lirik **tetap tampil di depan konten** (overlay kotak kaca) dan tidak hilang saat scroll; ada kontrol mode lirik (depan/latar/mati) dan kontrol jeda musik.

Semua konten klien dipusatkan di **`src/config/wedding.ts`** + **env**. Lirik/klip audio dipusatkan di **`src/config/lyrics.ts`**. Aset audio yang dipakai: `public/audio/lagu.mp3` (disalin dari `docs/prototipe-referensi/lagu.mp3`).

### 1.2 Keputusan arsitektur (dan alasan)

| Keputusan | Alasan | Trade-off / konsekuensi |
|---|---|---|
| **Next.js (App Router, TypeScript, Tailwind) + Static Export** (`output: 'export'`) | Sesuai constraint deploy gratis di GitHub Pages; stack dikuasai user; build menghasilkan file statis cepat & murah | Tidak ada API routes/server actions/SSR. Semua data dinamis harus lewat layanan pihak ketiga (Firebase) langsung dari browser |
| **Hosting: GitHub Pages + GitHub Actions** | Gratis, cocok untuk static export, mudah direplikasi per klien (1 repo = 1 site) | Perlu penanganan `basePath/assetPrefix` (project pages) dan 404 SPA-like; tidak ada server-side secret |
| **Database: Firebase Firestore (client SDK)** | Dinamis (RSVP/ucapan/daftar tamu) tanpa backend sendiri; gratis untuk skala kecil | Semua akses dari client => keamanan bergantung pada **Security Rules + Auth**; butuh desain rules yang ketat |
| **Auth admin: Firebase Auth (Google Sign-in), whitelist email admin via env** | Klien non-teknis familiar dengan Google; tidak perlu kelola password; cocok dengan rules | Hanya 1 metode login (Google). Jika klien butuh email lain, perlu ubah env/rules config |
| **Anti-spam: field honeypot tersembunyi + jeda minimal 30 detik antar kiriman di browser yang sama + validasi rules** | Mengurangi spam/bot pada form publik tanpa server dan tanpa layanan pihak ketiga tambahan | Honeypot/rate-limit client bukan pengaman utama; keamanan tetap pada Rules; payload sampah tetap divalidasi rules |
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
- **Anti-spam form:** honeypot tersembunyi, jeda minimal 30 detik antar kiriman dari browser yang sama (localStorage), dan tombol kirim dinonaktifkan saat proses berjalan.
- **Template pesan WA:** formal, menyebut **Ilham dan Diana**; default disimpan di `wedding.ts` dengan placeholder `{nama}` dan `{link}`.
- **Konten awal:** full dummy (tetap struktur final), nanti bisa diubah dinamis lewat `wedding.ts`.
- **Ucapan & doa:** **semua tampil**, tetapi wajib **pagination** agar tidak lag (bukan dibatasi hanya 50).
- **RSVP:** batas **1–5 orang** per pengiriman; status tetap `hadir / tidak_hadir / ragu`.
- **Font:** Yellowtail (judul utama & nama mempelai), Fraunces (judul section), DM Sans (teks isi), + **Reenie Beanie** khusus teks lirik (total 4; Reenie Beanie dibatasi hanya bait lirik). Detail aturan & fallback ada di bagian 4.3.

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
?? .github/
?  ?? workflows/
?     ?? deploy-pages.yml          # build + deploy static export ke GitHub Pages
?? public/
?  ?? images/                      # foto dummy (galeri, couple, cover, og)
?  ?? audio/                       # musik/klip lagu (README + .gitkeep; file audio diisi pemilik)
?  ?? icons/                       # favicon, apple-touch-icon
?  ?? 404.html                     # fallback 404 untuk GitHub Pages (hasil export/khusus)
?? src/
?  ?? app/
?  ?  ?? layout.tsx                # font dari lib/theme/fonts, metadata, wrapper theme
?  ?  ?? page.tsx                  # halaman undangan (cover + adegan lirik + isi)
?  ?  ?? not-found.tsx             # 404 UI (juga bantu fallback)
?  ?  ?? globals.css               # Tailwind base + token warna (tema gelap) + util overlay
?  ?  ?? [adminPath]/              # route admin statis (opsi B, generateStaticParams dari env)
?  ?     ?? page.tsx               # halaman admin
?  ?? components/
?  ?  ?? layout/                   # Section, Container, DividerOrnament, GrainOverlay
?  ?  ?? cover/                    # EnvelopeCover (amplop + segel pesawat + nama tamu)
?  ?  ?? lyric/                    # LyricScene (fase 1), LyricOverlay (fase 2, kotak kaca),
?  ?  ?                            # PaperPlane, LyricControls (mode lirik + musik), SkipButton
?  ?  ?? sections/                 # Greeting, Couple, LoveStory, Event, Countdown,
?  ?  ?                            # Gallery, Gift, RSVPForm, Wishes, CalendarButton, Closing
?  ?  ?? admin/                    # AdminGate, Dashboard, RSVPTable, GuestLinkBuilder, WishList
?  ?  ?? ui/                       # Button, Card, Input, Modal, Toast, CopyButton
?  ?? config/
?  ?  ?? wedding.ts                # **SUMBER DATA UNDANGAN PER KLIEN**
?  ?  ?? lyrics.ts                 # **SUMBER LIRIK + KLIP AUDIO** (dibaca aplikasi; default = contoh)
?  ?  ?? lyrics.example.ts         # contoh format bait + komentar cara isi (referensi pemilik)
?  ?? lib/
?  ?  ?? firebase/
?  ?  ?  ?? client.ts              # init Firebase (client-only)
?  ?  ?  ?? auth.ts                # Google sign-in, sign-out, cek admin email
?  ?  ?  ?? firestore.ts           # helper query/add/update
?  ?  ?? utils/
?  ?  ?  ?? guest.ts               # baca & sanitize ?to=
?  ?  ?  ?? date.ts                # format tanggal ID, countdown, ICS
?  ?  ?  ?? csv.ts                 # generate & download CSV RSVP
?  ?  ?  ?? wa.ts                  # build pesan WA (tanpa nomor)
?  ?  ?  ?? clipboard.ts           # copy helper
?  ?  ?? constants.ts
?  ?? hooks/                       # useCountdown, useLyricSync, useGuests, usePaginatedWishes, usePrefersReducedMotion
?  ?? lib/theme/
?  ?  ?? fonts.ts                  # SATU TEMPAT aturan next/font + fallback per klien
?  ?? types/                       # RSVP, Wish, Guest, WeddingConfig, LyricConfig
?? firebase/
?  ?? firestore.rules              # draf security rules (disalin ke console/CLI)
?? .env.example                    # daftar env var (tanpa nilai rahasia nyata)
?? .gitignore
?? next.config.ts                  # output:'export', images.unoptimized, basePath/assetPrefix
?? tailwind.config.ts
?? package.json
?? PLAN.md
```

**Catatan penting (arus & static export):**
- `WeddingApp` (client) mengorkestrasi state fase: `cover` ? `lyric` ? `content` (fase 2 tetap me-render adegan lirik sebagai overlay). "Buka undangan" adalah satu-satunya gesture yang memulai audio.
- Karena static export menghasilkan halaman pada saat build, route admin **tidak boleh bergantung pada server runtime**. Dua opsi aman:
  - **Opsi A:** route tetap `/admin` tapi gate di client (Auth + whitelist). Simpel, tapi path mudah ditebak (aman secara data).
  - **Opsi B (dipakai):** `src/app/[adminPath]/page.tsx` dengan `generateStaticParams` hanya mengembalikan slug dari env saat build. Ini menyamarkan path. *Kelemahan: path tetap terbaked di bundle JS.*
- **Keputusan rencana:** pakai **Opsi B**, dengan catatan eksplisit bahwa ini hanya penyamaran. Keamanan nyata: Auth + Rules.
- File audio di `public/audio/` ikut ter-export/ter-deploy dan dapat diunduh publik; tanggung jawab lisensi ada pada pemilik proyek (lihat bagian 4.7 & 6).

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
- Anti-spam ringan ada di form (honeypot + jeda 30 detik + tombol disable); rules di atas tetap wajib sebagai garis pertahanan utama.

### 3.4 Batas kuota gratis (Firebase Spark, untuk ~500 tamu) — estimasi
Asumsi konservatif 500 tamu, 60% buka undangan, masing-masing beberapa kali buka:
- **Firestore reads:** 50.000/hari gratis.  
  Estimasi dengan pagination 10 ucapan/halaman: 500 tamu x 2 buka x (~1–3 query kecil) ≈ 1.000–3.000 reads, jauh di bawah 50.000/hari. Catatan: tanpa pagination (memuat semua ucapan sekaligus) angka bisa naik; itulah alasan pagination dipakai.
- **Firestore writes:** 20.000/hari gratis.  
  Estimasi: 300 RSVP + 200 ucapan + 200 entri guests admin = ~700 writes. Sangat aman.
- **Firestore storage:** 1 GiB gratis. Teks saja, sangat kecil.
- **Auth:** gratis untuk Google sign-in (jumlah admin kecil).
- **Bandwidth/hosting file** ditanggung GitHub Pages, bukan Firebase.

**Mitigasi agar aman di kuota:**
- Tampilkan **semua** ucapan dengan pagination (10 per halaman + “Muat lebih banyak”/nomor halaman), bukan real-time listener tanpa batas.
- Jangan pakai listener realtime untuk RSVP publik; admin boleh realtime/poll manual.
- Cache baca wishes di memori selama sesi; hindari refetch berlebihan.
- Kompres gambar (webp) agar hemat bandwidth Pages (bukan kuota Firestore).
- Jika tamu > 500 atau trafik tinggi, pertimbangkan upgrade Blaze (tetap murah untuk teks) — dicatat sebagai risiko.

---


## 4) Desain visual (REVISI)

> Acuan perilaku: `docs/prototipe-referensi/index.html` (prototipe HTML yang sudah disetujui). Tiru perilaku, tata letak, dan alurnya. **Untuk proyek ini:** pakai file audio `docs/prototipe-referensi/lagu.mp3` (disalin ke `public/audio/lagu.mp3`) dan lirik yang ditentukan pemilik (bagian 4.7). Jangan menyalin lirik/audio prototipe lain selain yang disebut ini.

### 4.1 Arah art (mood)
- **Cover:** hangat, bersih, seperti kertas surat/amplop krem; aksen motif kawung Sunda yang tipis dan elegan (bukan batik ramai).
- **Adegan lirik & isi:** gelap-hangat, intim, sinematik (rujuk prototipe) ? latar gelap, teks krem, nuansa foto 70-an/grain halus.
- **Sentuhan Sunda (kecil, tidak dominan):** pita kawung di cover, ornamen sudut/divider halus di isi. Satu kalimat pembuka Sunda tetap boleh di section greeting (dari config). Hindari klise berlebihan.

### 4.2 Palet warna (token)

**Cover (krem):**
| Token | Nilai | Pakai untuk |
|---|---|---|
| `paper` | `#f6eedd` | latar cover |
| `paper-2` | `#ebdfc6` | bagian bawah amplop (lebih gelap) |
| `ink` | `#2b2118` | teks utama di cover |
| `muted-ink` | `#5a4f40` | teks sekunder di cover |
| `gold` | `#a97c3d` | pita kawung, tepi segel, aksen |
| `seal` | `#8a5a2b` | isi segel |

**Adegan lirik & isi (gelap):**
| Token | Nilai | Pakai untuk |
|---|---|---|
| `night` | `#15110e` | latar utama adegan/isi |
| `night-card` | `rgba(36,29,23,.94)` | kartu section isi |
| `cream` | `#eadfc8` | teks utama di gelap |
| `cream-2` | `#c9bca4` | teks sekunder di gelap |
| `danger` | `#C45C5C` | error form |

Kontras: teks `cream` di atas `night`/`night-card` harus memenuhi WCAG AA (>= 4.5:1 untuk teks normal). Teks `ink` di atas `paper` juga AA. Kotak kaca overlay (lihat 4.6) wajib tetap terbaca di atas foto/teks konten.

### 4.3 Tipografi

Semua font di **satu file** `src/lib/theme/fonts.ts` via `next/font/google` (`display: 'swap'`, `subsets: ['latin']`, self-host saat build). Layout hanya memasang variable dari file ini.

| Font | Peran | Pemakaian | Bobot | Fallback |
|---|---|---|---|---|
| **Reenie Beanie** | Tulisan tangan lirik | Hanya teks bait lirik adegan/overlay (fase 1 & 2). Ukuran besar (sekitar 30?36px fase 1, 26?30px overlay fase 2). Bukan untuk form/isi. | 400 | `'Segoe Script','Bradley Hand',cursive` |
| **Yellowtail** | Script identitas | Nama mempelai di cover & hero isi (teks pendek/besar saja). | 400 | `'Segoe Script','Brush Script MT',cursive` |
| **Fraunces** | Serif judul | Judul section, subjudul, nama tamu di cover. | 500?600 | `Georgia,'Times New Roman',serif` |
| **DM Sans** | Sans isi | Body, label, form, tombol, navigasi, badge. 400/500. | 400,500 | `'Helvetica Neue',Arial,sans-serif` |

**Aturan:** total 4 keluarga (bertambah 1: Reenie Beanie) karena lirik adalah fitur inti baru; Reenie Beanie dibatasi hanya untuk bait lirik. Tidak ada font lain. `prefers-reduced-motion` tetap dipatuhi.

Token CSS variable Tailwind: `--font-hand`, `--font-script`, `--font-display`, `--font-body`.

### 4.4 Tekstur & detail
- Cover: gradasi krem halus + garis lipatan amplop (SVG) + pita kawung (SVG pattern) tipis, opasitas ~0.55.
- Adegan/isi: grain film tipis (overlay) opsional/halus; vignette lembut boleh pada hero foto.
- Divider section isi: garis tipis + ornamen kecil motif Sunda minimal.
- Ikon garis tipis (lucide-react) konsisten.

### 4.5 Animasi (aksesibilitas)
- Hormati `prefers-reduced-motion`: nonaktifkan animasi pesawat melengkung/berputar, ganti dengan fade/crossfade sederhana; lirik langsung berganti tanpa gerak; transisi cover cukup fade.
- Animasi pesawat (fase buka & perpindahan bait) hanya `transform`+`opacity` (komposited). Durasi wajar.
- Overlay lirik: **hanya memudar (opacity)**, TANPA animasi bentuk dan TANPA transform, karena keduanya menyebabkan kedip bersama `backdrop-filter`.
- Musik hanya mulai setelah gesture "Buka undangan" (tidak autoplay).

### 4.6 Wireframe teks per layar/fase

#### 1) COVER (fase 0, full viewport, krem)
- Latar: krem hangat `paper` dengan sedikit gradasi; bagian bawah di bawah garis lipatan sedikit lebih gelap `paper-2`.
- SVG latar: dua garis dari kiri & kanan bertemu di tengah (bentuk V/lipatan amplop). Garis tipis warna coklat keemasan lembut.
- Pita motif kawung Sunda tipis di tepi atas dan bawah, warna `gold`, opasitas ~0.55 (SVG pattern, pointer-events none).
- Tengah-atas: label kecil "UNDANGAN PERNIKAHAN" (tracking lebar, DM Sans uppercase).
- Tengah: nama mempelai "Ilham & Diana" (Yellowtail, besar).
- Bawah nama: "Kami mengundang Anda" (Fraunces italic kecil).
- Di titik temu garis (sekitar tengah): **segel bulat** `seal` bertepi `gold` berisi **ikon pesawat kertas** krem. Segel adalah `<button>` (min 44x44, area 88px) dengan `aria-label="Buka undangan"`. Teks kecil di bawah: "Ketuk pesawat untuk membuka".
- Bawah: "Kepada Yth." + **nama tamu dari `?to=`** (Fraunces), fallback "Tamu Undangan". Nilai ditampilkan sebagai teks React biasa (aman XSS), dibatasi panjang & dibuang karakter kontrol.
- Catatan audio-error disiapkan (hidden default): "Musik tidak dapat diputar. ..." (muncul hanya jika audio gagal).

#### 2) ADEGAN LIRIK (fase 1, full viewport, gelap)
- Latar: `night` (#15110e) penuh. Slot foto prewedding vertikal di tengah (placeholder dari config), diberi perlakuan hangat; foto memudar saat masuk fase 2.
- Teks lirik: Reenie Beanie, warna `cream`, maksimal 2 baris per bait.
- Posisi bait bergantian (fixed terhadap viewport adegan, tidak ikut scroll):
  - **Kiri**: turun sedikit dari atas (~17% tinggi layar), rata kiri.
  - **Kanan**: di bawah (~20% dari dasar layar), rata kanan.
- Transisi bait: bait aktif `opacity 0 -> 1` (naik sedikit/translate kecil hanya saat fase 1 boleh; saat fase 2 overlay tanpa transform). Saat bait habis, pesawat kertas kecil melintas melengkung melintasi area bait itu (arah kiri->kanan untuk bait kiri, sebaliknya untuk bait kanan) lalu bait memudar keluar; bait berikut muncul di sisi seberang. (Rujuk `cross()`/`launch()` prototipe.)
- Pesawat kecil dekoratif melayang pelan di kanan atas (idle bob) selama fase 1.
- Tombol **"Lewati"** (pill, border krem) di tengah bawah, min tinggi 44px, `aria-label` jelas. Klik -> langsung masuk fase 2.
- Kontrol musik (tombol ikon) tersedia (kanan bawah). (Mode lirik belum relevan di fase 1; muncul di fase 2.)

#### 3) ISI UNDANGAN (fase 2, scroll di atas latar gelap)
- Latar tetap `night`. Konten section dibungkus kartu gelap semi-opak (`night-card`, border krem tipis) agar kontras terjaga (teks >= 4.5:1).
- **Lirik tetap tampil di depan konten** (LyricOverlay, `position: fixed`, `z-index` di atas konten, `pointer-events: none`):
  - Bait kiri di atas: sekitar 36px dari tepi atas (di bawah safe-area).
  - Bait kanan di bawah: di atas tombol-tombol bawah (sekitar 76px + safe-area dari dasar).
  - Tiap bait dalam **kotak kaca gelap organik** (border-radius tidak simetris; kiri dan kanan berbeda), latar `rgba(21,17,14,.5)` + `backdrop-filter: blur(10px) saturate(1.1)`, border krem tipis, halo tipis. `-webkit-backdrop-filter` disertakan.
  - Ukuran kotak mengikuti teks (`fit-content`, max-width). Hanya memudar (opacity) saat berganti; **TANPA animasi bentuk dan TANPA transform**.
  - **Cadangan:** `@supports` tidak ada backdrop-filter -> latar kotak lebih pekat (`rgba(21,17,14,.78)`). Sediakan juga opsi gaya "tanpa blur" (kelas/modifier) untuk fallback kinerja HP murah (dipilih via config/flag implementasi).
- **Ruang kosong agar tidak ketutup:** padding atas container konten ~140px; padding bawah ~120px (di atas kontrol).
- **Tombol bawah (fixed):** `Mode lirik` (kiri bawah, siklus depan/latar/mati) dan `Jeda musik` (kanan bawah, ikon). Keduanya min 44px, kontras jelas, di atas overlay.
  - **Keputusan mode lirik (default):** kontrol mode lirik **disembunyikan dari tamu biasa** (default fase 2 = "depan"). Dapat diaktifkan untuk demo/QA lewat query `?demo=1` (atau flag config dev). Ini menghindari kebingungan tamu; perilaku 3-mode tetap diimplementasikan karena murah dan berguna untuk verifikasi.
- Isi section (dari `wedding.ts`, urutan): Hero nama+tanggal (ringkas) / Ucapan Syukur, Mempelai, Love Story, Detail Acara + Maps, Countdown, Galeri, Amplop Digital, RSVP, Ucapan & Doa, Penutup + Tambah ke Kalender. (Struktur konten tetap; visual menyesuaikan tema gelap.)

### 4.7 Lagu & lirik (konfigurasi & kepemilikan)

- **Konfigurasi satu file** `src/config/lyrics.ts` (dibaca aplikasi). Tipe (di `src/types`): `LyricLine { side: 'L'|'R'; lines: string[] (maks 2); from: number; to: number }` (detik di lagu), `LyricConfig { audioSrc: string; clip: { start: number; end: number }; lines: LyricLine[]; note?: string }`.
- **Perilaku:** audio diputar hanya pada rentang `clip` lalu di-loop (seek ke `start` saat >= `end`). Lirik mengikuti `audio.currentTime` (cari bait aktif berdasarkan `from/to`). Jika audio gagal dimuat / ditolak play, set flag error: adegan tetap berjalan memakai timer berbasis durasi (`to-from`), dan tampilkan catatan non-blocking (tanpa error console fatal). Tombol play/pause tetap ada (menjadi no-op/indikator saat audio tak ada).
- **Lirik & audio proyek ini (ditentukan pemilik):** pakai `public/audio/lagu.mp3` (sumber: `docs/prototipe-referensi/lagu.mp3`, disalin saat build Tahap 1). Lirik dipakai per baris bergantian sisi (L/R bergantian, 1 baris per bait) sesuai daftar di bawah. Pemilik bertanggung jawab atas izin penggunaan lagu/lirik.
- **Risiko hak cipta/lisensi:** lirik dan rekaman lagu adalah materi berhak cipta. Template tidak membundel materi itu. Pemilik proyek bertanggung jawab memastikan izin penggunaan sebelum publish. Catatan ini wajib ada di README/PLAN.
- **Catatan teknis:** pengulangan klip melompat (tanpa fade) dan sebaiknya diperhalus pada versi final (opsional: fade-out/in kecil di boundary, tahap polesan).

### 4.8 Tahap polesan dekoratif (akhir, setelah fungsi stabil)

- Status: **usulan, dikerjakan terakhir**, hanya setelah fungsi stabil dan dengan persetujuan. Jangan di-build bersamaan dengan fitur inti.
- Aturan: maksimal 3 elemen dekoratif per layar, tipis & redup, hanya di tepi/sudut, **tidak di area baca**, `pointer-events: none`, satu jenis gerakan lambat per layar, patuhi `prefers-reduced-motion`.
- Kandidat usulan: (1) serat/debu kertas halus di cover, (2) grain film tipis di adegan lirik, (3) pita kawung kecil & ornamen sudut kartu di isi undangan, (4) pesawat kecil melintas sesekali di fase 2 (sangat jarang). Pilih subset aman saat implementasi.

## 5) Daftar komponen dan halaman

### 5.1 Halaman (App Router)
| Route | Fungsi | Catatan |
|---|---|---|
| `/` (`src/app/page.tsx`) | Halaman undangan (cover ? adegan lirik ? isi) | Client-heavy (state fase, audio, lirik sync, ?to=, Firestore) |
| `/<ADMIN_PATH>` (segment dinamis, `generateStaticParams` dari env) | Halaman admin (dashboard) | Gate: wajib login Google + email whitelist |
| `not-found` / `404` | Halaman tidak ditemukan ramah | Untuk GitHub Pages fallback |

### 5.2 Komponen (rencana, revisi)
- **Orkestrasi:** `WeddingApp` (client) ? pegang state fase (`cover`|`lyric`|`content`), state audio (playing/error/ready), mode lirik (`front`|`back`|`off`, default `front`), dan koordinasi gesture buka.
- **Cover:** `EnvelopeCover` (SVG lipatan amplop + pita kawung + teks + segel tombol). `PaperPlane` (SVG pesawat, dipakai di segel/animasi/idle).
- **Lirik:** `LyricScene` (fase 1: foto prewedding + 2 slot bait kiri/kanan + idle plane + Skip), `LyricOverlay` (fase 2: 2 slot bait fixed kotak kaca, pointer-events none), `LyricControls` (tombol mode lirik + tombol jeda musik; mode lirik hanya tampil saat `?demo=1`/flag).
- **Layout:** `Section`, `SectionHeading`, `Container`, `OrnamentDivider`, `GrainOverlay`.
- **Sections isi:** `GreetingSection`, `CoupleSection`, `LoveStorySection`, `EventSection`, `CountdownSection`, `GallerySection`, `GiftSection`, `RSVPSection`, `WishesSection` (+ `usePaginatedWishes`), `ClosingSection`.
- **Fungsional:** `MusicControl`/`useLyricSync` (sinkron `audio.currentTime` ? bait, loop klip, fallback timer), `AddToCalendarButton` (ICS), `CopyButton`, `Lightbox`.
- **Admin (tetap):** `AdminGate`, `AdminDashboard`, `RSVPTable` + `ExportCSVButton`, `GuestLinkBuilder`, `MessageTemplateEditor`.
- **UI dasar:** `Button`, `Input`, `Textarea`, `Select`, `Card`, `Badge`, `Toast/Alert`, `Skeleton`.

### 5.3 Konfigurasi & data

**`src/config/wedding.ts`** (tetap, sumber konten undangan): mempelai, teks pembuka, tanggal ISO (+07:00), lokasi/maps, love story, galeri, amplop digital, musik default label, meta, template pesan WA (`{nama}`, `{link}`). (Field musik di `wedding.ts` boleh tetap untuk metadata; sumber pemutaran adegan lirik mengikuti `lyrics.ts` agar satu sumber.)

**`src/config/lyrics.ts`** (BARU, sumber lirik/klip, dibaca aplikasi):
```ts
export type LyricSide = 'L' | 'R';
export type LyricLine = { side: LyricSide; lines: [string] | [string, string]; from: number; to: number };
export type LyricConfig = {
  audioSrc: string;            // path relatif ke public, contoh: '/audio/lagu.mp3' (render via assetPath/basePath-safe)
  clip: { start: number; end: number }; // detik
  lines: LyricLine[];          // urut waktu; maks 2 baris per bait
  fallbackNote: string;        // catatan jika audio gagal
};
```
- **Default proyek ini (`lyrics.ts`)** memakai `audioSrc: '/audio/lagu.mp3'` dan lirik di bawah (bergantian L/R per baris, 1 baris per bait). Nilai `from/to` di bawah adalah **usulan awal (perkiraan merata, BELUM PAS)** ? sengaja dibuat mudah diedit agar kamu bisa kalibrasi manual sambil dengarkan lagu.
- `from/to` dalam detik (number, boleh desimal). Bait tidak boleh tumpang tindih; urut naik. `clip.start <= from[0]` dan `to[last] <= clip.end`.

**Usulan awal `clip` (placeholder, wajib kalibrasi):**
```ts
clip: { start: 0, end: 96 } // KALIBRASI: ganti start/end sesuai bagian lagu yang mau dipakai
```

**Daftar lirik + timestamp awal (per baris, bergantian L/R) ? KALIBRASI MANUAL:**
> Cara kalibrasi: putar `public/audio/lagu.mp3`, catat detik mulai/selesai tiap baris, lalu ganti angka `from`/`to` di `src/config/lyrics.ts`. Boleh ubah `clip.start/end` juga. Pastikan urut dan tidak tumpang tindih.

| # | Sisi | Lirik | from (s) | to (s) |
|---:|:----:|---|---:|---:|
| 1 | L | "Tumbuhlah mendaki" | 0 | 4 |
| 2 | R | "Seribu upaya kan kau nikmati" | 4 | 8 |
| 3 | L | "Besok hari senin" | 8 | 12 |
| 4 | R | "Kutemani senyummu seperti kemarin" | 12 | 16 |
| 5 | L | "Silih berganti ruang kau penuhi" | 16 | 20 |
| 6 | R | "Ku perlu hadir di semua yang kau tangisi" | 20 | 24 |
| 7 | L | "Panggil aku kapanpun kutemani" | 24 | 28 |
| 8 | R | "Pastikan riuh akhiri malammu lagi" | 28 | 32 |
| 9 | L | "Melantunlah semerdu mungkin (melantunlah)" | 32 | 36 |
| 10 | R | "Merdumu yang buatku pulih (melantunlah)" | 36 | 40 |
| 11 | L | "Genggam jariku seeratnya (melantunlah)" | 40 | 44 |
| 12 | R | "Kubuat angin berpihak gerak searah" | 44 | 48 |
| 13 | L | "Silih berganti ruang kau penuhi" | 48 | 52 |
| 14 | R | "Ku perlu hadir di semua yang kau tangisi" | 52 | 56 |
| 15 | L | "Panggil aku kapanpun kutemani" | 56 | 60 |
| 16 | R | "Pastikan riuh akhiri malammu lagi" | 60 | 64 |
| 17 | L | "Melantunlah semerdu mungkin (melantunlah)" | 64 | 68 |
| 18 | R | "Merdumu yang buatku pulih (melantunlah)" | 68 | 72 |
| 19 | L | "Genggam jariku seeratnya (melantunlah)" | 72 | 76 |
| 20 | R | "Kubuat angin berpihak gerak searah" | 76 | 80 |
| 21 | L | "Melantunlah semerdu mungkin (melantunlah)" | 80 | 84 |
| 22 | R | "Merdumu yang buatku pulih (melantunlah)" | 84 | 88 |
| 23 | L | "Genggam jariku seeratnya (melantunlah)" | 88 | 92 |
| 24 | R | "Kubuat angin berpihak gerak searah" | 92 | 96 |

**Contoh bentuk di `src/config/lyrics.ts` (copy-paste lalu kalibrasi angkanya):**
```ts
export const lyricsConfig: LyricConfig = {
  audioSrc: '/audio/lagu.mp3',
  clip: { start: 0, end: 96 }, // KALIBRASI
  fallbackNote: 'Musik tidak dapat diputar. Lirik tetap ditampilkan.',
  lines: [
    { side: 'L', lines: ['Tumbuhlah mendaki'], from: 0, to: 4 }, // KALIBRASI
    { side: 'R', lines: ['Seribu upaya kan kau nikmati'], from: 4, to: 8 },
    { side: 'L', lines: ['Besok hari senin'], from: 8, to: 12 },
    { side: 'R', lines: ['Kutemani senyummu seperti kemarin'], from: 12, to: 16 },
    { side: 'L', lines: ['Silih berganti ruang kau penuhi'], from: 16, to: 20 },
    { side: 'R', lines: ['Ku perlu hadir di semua yang kau tangisi'], from: 20, to: 24 },
    { side: 'L', lines: ['Panggil aku kapanpun kutemani'], from: 24, to: 28 },
    { side: 'R', lines: ['Pastikan riuh akhiri malammu lagi'], from: 28, to: 32 },
    { side: 'L', lines: ['Melantunlah semerdu mungkin (melantunlah)'], from: 32, to: 36 },
    { side: 'R', lines: ['Merdumu yang buatku pulih (melantunlah)'], from: 36, to: 40 },
    { side: 'L', lines: ['Genggam jariku seeratnya (melantunlah)'], from: 40, to: 44 },
    { side: 'R', lines: ['Kubuat angin berpihak gerak searah'], from: 44, to: 48 },
    { side: 'L', lines: ['Silih berganti ruang kau penuhi'], from: 48, to: 52 },
    { side: 'R', lines: ['Ku perlu hadir di semua yang kau tangisi'], from: 52, to: 56 },
    { side: 'L', lines: ['Panggil aku kapanpun kutemani'], from: 56, to: 60 },
    { side: 'R', lines: ['Pastikan riuh akhiri malammu lagi'], from: 60, to: 64 },
    { side: 'L', lines: ['Melantunlah semerdu mungkin (melantunlah)'], from: 64, to: 68 },
    { side: 'R', lines: ['Merdumu yang buatku pulih (melantunlah)'], from: 68, to: 72 },
    { side: 'L', lines: ['Genggam jariku seeratnya (melantunlah)'], from: 72, to: 76 },
    { side: 'R', lines: ['Kubuat angin berpihak gerak searah'], from: 76, to: 80 },
    { side: 'L', lines: ['Melantunlah semerdu mungkin (melantunlah)'], from: 80, to: 84 },
    { side: 'R', lines: ['Merdumu yang buatku pulih (melantunlah)'], from: 84, to: 88 },
    { side: 'L', lines: ['Genggam jariku seeratnya (melantunlah)'], from: 88, to: 92 },
    { side: 'R', lines: ['Kubuat angin berpihak gerak searah'], from: 92, to: 96 }, // KALIBRASI
  ],
};
```

> Catatan: angka di atas merata 4 detik/baris (total 96 detik) hanya sebagai titik awal. Saat kalibrasi, sesuaikan tiap `from/to` ke vokal lagu yang sebenarnya; kalau hanya sebagian lagu yang dipakai, ubah `clip.start/end` dan hapus/atur baris yang tidak dipakai.

**`src/config/lyrics.example.ts`** (BARU): sama strukturnya dengan `lyrics.ts` + komentar cara isi (cara hitung detik, aturan 2 baris, contoh format). Bisa berisi contoh singkat netral; `lyrics.ts` proyek ini berisi lirik aktual di atas.

**`public/audio/README.md`** (BARU): jelaskan bahwa file audio yang dipakai proyek ini adalah `lagu.mp3` (disalin dari `docs/prototipe-referensi/lagu.mp3`), format disarankan MP3 96?128 kbps, dan cara mengganti + set `audioSrc`/`clip` di `src/config/lyrics.ts`. Ingatkan file di `public/` ikut ter-deploy dan publik; pastikan punya izin/lisensi.

**Yang lewat env (tetap):** `NEXT_PUBLIC_FIREBASE_*`, `NEXT_PUBLIC_ADMIN_EMAIL`, `NEXT_PUBLIC_ADMIN_PATH`, `NEXT_PUBLIC_BASE_PATH`, `NEXT_PUBLIC_SITE_URL`.

> Prinsip: konten/visual = `wedding.ts`. Lirik/klip = `lyrics.ts`. Kredensial/deploy = env.

### 5.4 Catatan implementasi perilaku (acuan dari prototipe)
- `useLyricSync`: loop `requestAnimationFrame`/interval ringan membaca `audio.currentTime`; pilih bait aktif; saat ganti bait jalankan transisi (sembunyikan bait lama, animasi pesawat melintas, tampilkan bait baru). Hormati `prefers-reduced-motion` (skip animasi gerak, langsung fade).
- Loop klip: saat `currentTime >= clip.end` -> `currentTime = clip.start` (lompat; catat sebagai keterbatasan, bisa diperhalus nanti).
- Fallback audio gagal: `audio.error`/`play()` reject -> `audioOk=false`, tampilkan `fallbackNote`, jalankan timer `setTimeout` berantai berdasarkan durasi tiap bait; kontrol play/pause mem-pause timer.
- State fase: `cover` (awal) -> `lyric` (setelah buka) -> `content` (setelah bait terakhir / klik Lewati). Di `content`, `LyricScene` menjadi `LyricOverlay` (tetap mount, ganti posisi/style) sehingga lirik tidak reset/hilang saat scroll.
- `?to=`: dibaca client, decode try/catch, trim, batasi 80 char, buang kontrol, render sebagai teks (React) ? tidak pernah `dangerouslySetInnerHTML`.

## 6) Rencana keamanan

### 6.1 Ancaman & mitigasi

| Risiko | Mitigasi |
|---|---|
| **XSS via `?to=`** | Baca `to` dengan `useSearchParams()` di client; **jangan pernah** render sebagai HTML (`dangerouslySetInnerHTML` dilarang). Render sebagai teks React biasa. Decode `decodeURIComponent` try/catch, trim, batasi 80 char, buang karakter kontrol. |
| **XSS via konten ucapan/RSVP/lirik config** | Render sebagai teks (React escape default). Jangan pakai `dangerouslySetInnerHTML`. Batasi panjang di form + di Security Rules. Lirik dirender dari config sebagai teks (bukan HTML). |
| **Spam/bot pada form publik** | Honeypot tersembunyi; jeda minimal 30 detik antar kiriman (localStorage); tombol submit disable saat proses; validasi ketat di Rules (schema, panjang, enum, serverTimestamp); limit query. |
| **Data RSVP bocor ke publik** | Rules: `rsvps` read hanya admin. |
| **Ucapan spam/kotor** | Rules batasi panjang; admin bisa `delete`/set `isHidden`. |
| **Akses admin oleh orang lain** | Firebase Auth Google sign-in; cek email == `NEXT_PUBLIC_ADMIN_EMAIL` di client (gate) **DAN** rules cek email (penegak sebenarnya). |
| **Path admin tersembunyi tapi terbongkar** | Hanya penyamaran UX, bukan keamanan. Keamanan = Auth + Rules. |
| **Kunci Firebase ?terbuka?** | Normal untuk Firebase web. Keamanan di Rules + pembatasan domain/referrer API key. |
| **Kebocoran data guests** | Koleksi `guests` read/write admin saja; tidak simpan nomor HP. |
| **Open redirect / link injection** | Link WA `https://wa.me/?text=` + `encodeURIComponent` (tanpa nomor). Link Maps hanya dari config. |
| **Audio/lirik berhak cipta** | Template tidak membundel lagu/lirik asli. `public/audio/` publik saat deploy; pemilik wajib punya izin. Dokumentasikan di README/PLAN. |
| **Dependency risk** | Lockfile, audit berkala (`npm audit`), minimal dependency. |

### 6.2 Keamanan form (client-side)
- Validasi input (required, max length, enum).
- Honeypot tersembunyi; jika terisi, abaikan diam-diam.
- Jeda minimal 30 detik antar kiriman (localStorage, try/catch).
- Tombol submit disable saat loading + masa jeda.
- Pesan error generik (jangan bocorkan detail internal).
- Sanitasi whitespace/trim sebelum kirim.

### 6.3 Firebase Auth & header
- Aktifkan provider Google; batasi authorized domains (domain GitHub Pages).
- GitHub Pages tidak mendukung custom security headers penuh; mitigasi utama di aplikasi + Firebase Rules.
- Jangan muat script pihak ketiga yang tidak perlu; hanya Firebase + font (self-host).

### 6.4 Kepemilikan lagu/lirik (penting)
- Pemilik proyek memasukkan sendiri file audio & lirik. File di `public/` ikut ter-deploy dan bisa diunduh publik.
- Tanggung jawab izin/lisensi lagu & lirik ada pada pemilik proyek. Template/penulis kode tidak menyertakan materi berhak cipta.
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
- [ ] Cek console: tidak ada error fatal.
- [ ] Cek ucapan: tampil semua dengan pagination, tidak lag saat discroll/klik “Muat lebih banyak”.

### E. Serah terima ke klien
- [ ] Berikan URL undangan + URL admin + panduan singkat 1 halaman (cara buat link tamu & cek RSVP).
- [ ] Ingatkan: jangan bagikan URL admin; keamanan ada pada login Google.

---


## 9) Tahapan build berurutan (revisi, di atas kode yang sudah ada)

> Situs dasar sudah online. Tiap tahap adalah **perubahan incremental** yang bisa di-commit dan diverifikasi. Jangan lanjut sebelum kriteria selesai terpenuhi. Jangan sentuh area yang tidak terkait (admin/Firebase/section isi tetap) kecuali disebut.

### Tahap 1 ? Fondasi desain & config lirik (tanpa ubah perilaku)
- **Tujuan:** menyiapkan token/font/struktur data lirik dan aset panduan, tanpa memecah build.
- **File disentuh:** `src/lib/theme/fonts.ts` (tambah Reenie Beanie + `--font-hand`), `tailwind.config.ts`/`globals.css` (token warna krem/gelap untuk cover+overlay), `src/types/index.ts` (tipe `LyricConfig`), `src/config/lyrics.ts`, `src/config/lyrics.example.ts` (BARU), `public/audio/README.md` (BARU), `README.md` (bagian "Cara memasukkan lagu dan lirik"). 
- **Kriteria selesai:**
  - `npm run build` tetap lulus. Font Reenie Beanie ter-load via next/font (swap, latin) tanpa menambah font lain yang tak perlu.
  - `lyrics.ts` berisi contoh netral (bukan lirik asli) + `audioSrc` placeholder; format tervalidasi tipe.
  - README menjelaskan langkah isi lagu/lirik + peringatan lisensi & bahwa `public/` publik.
- **Peran agent:** `general` (frontend/config).

### Tahap 2 ? Revisi Cover amplop
- **Tujuan:** ganti cover gelap saat ini menjadi cover amplop krem sesuai wireframe.
- **File disentuh:** `src/components/cover/CoverHero.tsx` (refactor -> `EnvelopeCover`/struktur baru), `src/app/globals.css` (style cover/kawung bila perlu), `src/config/wedding.ts` (pastikan field label cover tersedia; jangan ubah konten lain), `src/components/WeddingApp.tsx` (penyesuaian props/state buka).
- **Kriteria selesai:**
  - Cover tampil krem + lipatan SVG + pita kawung atas/bawah (opasitas ~0.55) + segel pesawat kertas (button, aria-label "Buka undangan", min 44px).
  - Nama tamu dari `?to=` tampil aman (teks biasa, fallback "Tamu Undangan"); tidak ada `dangerouslySetInnerHTML`.
  - Klik/tap segel memicu transisi (minimal: cover fade + state terbuka) dan memanggil callback play musik (gesture). Tampilan mobile-first rapi.
- **Peran agent:** `general` (UI). Verifikasi visual manual.

### Tahap 3 ? Mesin audio + sinkron lirik
- **Tujuan:** pemutaran klip loop + sinkron bait, dengan fallback aman.
- **File disentuh:** `src/hooks/useLyricSync.ts` (BARU) / refactor `useAudio.ts`, `src/components/sections/MusicPlayer.tsx` (atau ganti ke `MusicControl`), `src/components/WeddingApp.tsx`.
- **Kriteria selesai:**
  - Audio diputar dari `lyricsConfig.audioSrc`, hanya rentang `clip`, loop ke `start` saat `>= end`. Bait aktif ditentukan dari `currentTime` terhadap `from/to`.
  - Jika file audio tidak ada/gagal load/play ditolak: `audioOk=false`, tampil catatan fallback, adegan pakai timer durasi per bait; tidak ada error fatal.
  - Play/pause bekerja; pause menghentikan timer fallback juga. Tidak ada autoplay sebelum gesture buka.
- **Peran agent:** `general` (frontend). Review manual dengan file audio dummy lokal.

### Tahap 4 ? Adegan lirik fase 1
- **Tujuan:** layar lirik gelap bergantian kiri/kanan dengan animasi pesawat.
- **File disentuh:** `src/components/lyric/LyricScene.tsx` (BARU), `PaperPlane.tsx` (BARU), `src/components/WeddingApp.tsx`, `globals.css`.
- **Kriteria selesai:**
  - Latar gelap #15110e, font Reenie Beanie, bait kiri (~17% dari atas) / kanan (~20% dari dasar) bergantian, max 2 baris.
  - Pesawat melintas mengganti bait (melengkung saat launch dari segel; menyilang saat ganti bait) sesuai prototipe; bait lama hilang saat pesawat melintas, bait baru muncul sisi seberang.
  - Foto prewedding slot tengah tampil. Tombol "Lewati" (>=44px) masuk fase 2. `prefers-reduced-motion`: tanpa gerak melengkung, cukup fade.
- **Peran agent:** `general` (UI/animasi).

### Tahap 5 ? Fase 2: konten scroll + lirik overlay kotak kaca
- **Tujuan:** integrasikan isi undangan yang sudah ada di bawah/bersama overlay lirik.
- **File disentuh:** `src/components/lyric/LyricOverlay.tsx` (BARU) / gabung dengan LyricScene via mode, `LyricControls.tsx` (BARU), `WeddingApp.tsx`, `globals.css`, penyesuaian kecil layout section agar padding-top ~140px & bottom aman.
- **Kriteria selesai:**
  - Konten section (yang sudah ada) tampil scrollable di atas latar gelap; kartu/teks kontras >= 4.5:1.
  - Lirik tetap tampil di depan konten (fixed): kiri atas (~36px), kanan bawah (di atas kontrol). Kotak kaca organik (radius asimetris), blur+fallback pekat, `pointer-events:none`, hanya opacity fade (tanpa animasi bentuk/transform).
  - Tombol mode lirik (depan/latar/mati) & jeda musik di sudut bawah; default tamu = depan. Mode switch disembunyikan kecuali `?demo=1`.
  - Tidak ada regresi RSVP/ucapan/admin/countdown/galeri.
- **Peran agent:** `general` (frontend). Cek manual scroll + klik form di bawah overlay.

### Tahap 6 ? Hardening, a11y, performa, deploy
- **Tujuan:** rapikan kualitas dan pastikan aman dipakai di HP.
- **File disentuh:** komponen lirik/cover terkait, `globals.css`, `README.md`, (opsional) `next.config.ts` hanya bila perlu header/asset, rules tidak berubah.
- **Kriteria selesai:**
  - `prefers-reduced-motion` dipatuhi (cover/lirik/pesawat). Kontras dicek. Tombol >=44px, label aria pada segel/kontrol.
  - `npm run build` lulus (static export). Tidak ada asset audio wajib (fallback jalan). Ukuran bundle wajar; gambar lazy.
  - Uji manual: `?to=` aman, buka undangan memulai musik, Lewati, scroll fase 2, overlay tidak blokir klik, mode demo `?demo=1`.
  - Verifikasi di GitHub Pages (basePath) aset/audio path benar.
- **Peran agent:** `general` + self-review checklist.

### Tahap 7 (akhir) ? Polesan dekoratif (opsional, perlu persetujuan)
- **Tujuan:** tambah dekorasi tipis sesuai bagian 4.8 tanpa mengganggu fungsi.
- **File disentuh:** komponen dekoratif kecil terpisah + CSS; tidak menyentuh logika data.
- **Kriteria selesai:** memenuhi aturan 4.8 (<=3 elemen/layar, tepi saja, pointer-events none, 1 gerak lambat, reduced-motion off). Disetujui dulu sebelum build.
- **Peran agent:** `general` (UI) setelah persetujuan.

### Dependensi antar tahap
- 1 ? 2 ? 3 ? 4 ? 5 ? 6 ? (7 opsional). 3 wajib sebelum 4/5. 5 bergantung pada section isi existing (sudah ada). Tahap 6 mencakup verifikasi deploy Pages yang sudah live.

## 10) Risiko dan pertanyaan terbuka

### Risiko
1. **Hak cipta lirik/audio (tinggi, non-teknis):** lirik dan rekaman lagu dilindungi hak cipta. *Mitigasi:* template tidak membundel lagu/lirik asli; sediakan `lyrics.example.ts` + README; pemilik wajib punya izin; file di `public/` publik saat deploy.
2. **Kinerja `backdrop-filter` di HP murah:** blur bisa menurunkan FPS. *Mitigasi:* blur kecil (10px) hanya pada 2 kotak kecil; `@supports` fallback ke latar pekat tanpa blur; sediakan opsi "tanpa blur" (modifier/class/config) untuk perangkat lemah; overlay tanpa transform/animasi bentuk.
3. **Kedip overlay akibat animasi bentuk+blur:** perubahan `border-radius`/transform saat backdrop-filter aktif bisa flicker. *Mitigasi (keputusan desain):* overlay hanya fade opacity; radius statis per sisi; tanpa transform.
4. **Sinkronisasi waktu lirik meleset:** `from/to` manual bisa tidak pas. *Mitigasi:* format sederhana di `lyrics.ts`, panduan cara catat waktu di README, fallback timer saat audio gagal, loop klip dengan batas jelas.
5. **Autoplay diblokir browser:** audio tidak boleh start tanpa gesture. *Mitigasi:* play hanya dipanggil di handler klik segel "Buka undangan"; tombol play/pause manual; fallback timer+catatan jika play ditolak.
6. **Loop klip melompat (tanpa fade):** terdengar patah. *Mitigasi:* catat sebagai keterbatasan; rencana perbaikan opsional (fade boundary) di polesan; pilih titik clip yang natural.
7. **Overlay menutupi konten/interaksi:** kotak lirik bisa menghalangi klik. *Mitigasi:* `pointer-events:none` pada overlay; padding-top ~140px & padding-bottom konten; ukuran kotak fit-content max-width terbatas.
8. **Ukuran file audio:** memperlambat load. *Mitigasi:* sarankan MP3 96?128kbps, durasi klip pendek; `preload` sesuai kebutuhan; audio di-load saat butuh.
9. **Kuota Firestore hari H:** tetap seperti sebelumnya. *Mitigasi:* pagination 10/halaman, tanpa realtime listener, cache sesi.
10. **Email admin di Rules hardcoded:** harus diedit per klien. *Mitigasi:* checklist onboarding.
11. **Path admin ?tersembunyi? bukan keamanan:** terbaked di bundle. *Mitigasi:* Auth + Rules.
12. **GitHub Pages basePath:** salah set -> aset 404. *Mitigasi:* `NEXT_PUBLIC_BASE_PATH` tunggal; `assetPath()`/basePath-safe untuk audio & gambar.
13. **Perbedaan zona waktu tanggal acara:** countdown salah jika timezone ambigu. *Mitigasi:* ISO + offset (+07:00) di config.
14. **Regresi fitur yang sudah live:** perubahan cover/flow bisa merusak RSVP/admin. *Mitigasi:* tahap incremental, jangan sentuh admin/Firebase; verifikasi Tahap 6.

### Pertanyaan terbuka (perlu konfirmasi, tidak menghalangi mulai tahap 1-3)
1. **Kontrol mode lirik untuk tamu:** rencana default = **disembunyikan** (tamu selalu "depan"), muncul hanya dengan `?demo=1`. Konfirmasi: setuju disembunyikan untuk tamu?
2. **Lirik & audio:** pemilik akan mengisi `src/config/lyrics.ts` dan menaruh file di `public/audio/` saat finalisasi (nama file & waktu bait ditentukan pemilik). Perlu format/alat bantu pencatat waktu (mis. catat detik manual) dicontohkan di README ? sudah direncanakan.
3. **Foto prewedding fase 1:** pakai aset mana dari `public/images/` (atau placeholder)? (default: gambar yang sudah ada di config/galeri).
4. **Username GitHub** untuk `NEXT_PUBLIC_SITE_URL` final (sudah ada di env deploy; sekadar konfirmasi).
5. **Slug admin unik** (`NEXT_PUBLIC_ADMIN_PATH`) jika belum final.

### Definisi ?selesai? (MVP revisi)
- Alur Cover krem -> Adegan lirik -> Isi undangan berfungsi end-to-end.
- `?to=` aman; segel membuka, memulai musik (gesture), animasi pesawat jalan.
- Lirik sinkron klip (atau fallback timer) dan tetap tampil di depan konten fase 2 (kotak kaca, non-blocking).
- RSVP/ucapan/admin tetap berfungsi seperti sebelumnya.
- Build static lulus; deploy GitHub Pages OK (basePath benar).
- Onboarding lirik/audio: pemilik cukup edit `src/config/lyrics.ts` + taruh file di `public/audio/` (tanpa sentuh komponen).
