import type { WeddingConfig } from "@/types";

/**
 * SATU sumber konten undangan.
 * Ganti seluruh nilai dummy di file ini saat onboarding klien baru.
 * Credentials/link admin & Firebase ada di environment variable, BUKAN di sini.
 */
export const weddingConfig: WeddingConfig = {
  meta: {
    title: "Undangan Pernikahan Ilham & Diana",
    description: "Undangan pernikahan Ilham dan Diana. Saya tunggu kehadiran Bapak/Ibu/Saudara/i.",
    ogImage: "/images/cover.svg",
  },
  cover: {
    eyebrow: "Wilujeng Sumping",
    overline: "The Wedding of",
    names: { a: "Ilham", b: "Diana" },
    dateLabel: "Sabtu, 12 September 2026",
    salutation: "Kepada Yth. Bapak/Ibu/Saudara/i",
    image: "/images/cover.svg",
  },
  opening: {
    sundanese: "Wilujeng sumping, mangga sing raos sareng bagja.",
    body: "Assalamu’alaikum warahmatullahi wabarakatuh. Dengan penuh syukur, kami mengundang Bapak/Ibu/Saudara/i untuk hadir dan mendoakan pernikahan kami.",
    quote: "“Dan Dialah yang menciptakan pasanganmu dari dirimu sendiri, agar kamu merasa tenteram bersamanya.”",
  },
  couple: [
    {
      name: "Ilham",
      fullName: "Ilham Ramadhan",
      role: "Putra Pertama",
      parents: "Bapak Abdul Rahman & Ibu Siti Aminah",
      photo: "/images/couple-a.svg",
      instagram: "https://instagram.com/",
    },
    {
      name: "Diana",
      fullName: "Diana Puspitasari",
      role: "Putri Kedua",
      parents: "Bapak Sudirman & Ibu Nurasih",
      photo: "/images/couple-b.svg",
      instagram: "https://instagram.com/",
    },
  ],
  loveStory: [
    { year: "2019", title: "Pertama Bertemu", description: "Pertemuan singkat di sudut kota yang ternyata jadi awal dari semua cerita ini." },
    { year: "2021", title: "Mulai Dekat", description: "Dari obrolan panjang sampai kopi yang selalu terlalu lama diminum." },
    { year: "2024", title: "Sebuah Janji", description: "Sebuah pertanyaan kecil yang jawabannya besar dan mengubah segalanya." },
    { year: "2026", title: "Hari Ini", description: "Kami ingin Bapak/Ibu/Saudara/i menjadi bagian dari hari yang kami tunggu." },
  ],
  events: [
    {
      id: "akad",
      title: "Akad Nikah",
      dateISO: "2026-09-12T09:00:00+07:00",
      timeLabel: "09.00 WIB",
      venue: "Gedung Serbaguna Cipasung",
      address: "Jl. Raya Cipasung No. 12, Tasikmalaya, Jawa Barat",
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=Cipasung+Tasikmalaya",
    },
    {
      id: "resepsi",
      title: "Resepsi",
      dateISO: "2026-09-12T18:00:00+07:00",
      timeLabel: "18.00 WIB",
      venue: "Gedung Serbaguna Cipasung",
      address: "Jl. Raya Cipasung No. 12, Tasikmalaya, Jawa Barat",
      mapsUrl: "https://www.google.com/maps/search/?api=1&query=Cipasung+Tasikmalaya",
    },
  ],
  gallery: [
    "/images/gallery-1.svg",
    "/images/gallery-2.svg",
    "/images/gallery-3.svg",
    "/images/gallery-4.svg",
  ],
  gift: {
    note: "Kehadiran dan doa Bapak/Ibu/Saudara/i sudah menjadi hadiah terbesar bagi kami. Bagi yang ingin memberikan amplop digital, silakan gunakan rekening di bawah ini.",
    accounts: [
      { bank: "Bank BNI", number: "1234567890", holder: "Ilham Ramadhan" },
      { bank: "Bank BRI", number: "0987654321", holder: "Diana Puspitasari" },
    ],
  },
  music: {
    src: "/audio/latar-dummy.wav",
    title: "Lagu Pengiring (dummy)",
  },
  wishes: {
    defaultTemplate:
      "Kepada Yth. {nama}, dengan hormat kami mengundang Bapak/Ibu/Saudara/i untuk hadir pada pernikahan Ilham dan Diana. Silakan buka undangan melalui tautan berikut: {link}. Atas perhatian dan kehadirannya, kami ucapkan terima kasih.",
  },
  footer: {
    thanks: "Terima kasih sudah menjadi bagian dari hari kami.",
    signature: "Ilham & Diana",
  },
};
