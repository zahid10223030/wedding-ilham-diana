import type { LyricConfig } from "@/types";

/**
- SATU sumber lirik & klip audio untuk adegan lirik + overlay fase 2.
 *
- PENTING — KALIBRASI MANUAL:
- Semua angka `clip` dan `from`/`to` di bawah sudah disesuaikan.
- Aturan: urut naik, tidak tumpang tindih, clip.start <= from[0], to[last] <= clip.end.
 */
export const lyricsConfig: LyricConfig = {
  audioSrc: "/audio/lagu.mp3",
  clip: { start: 0, end: 286.4 }, // KALIBRASI (4:46.4)
  fallbackNote: "Musik tidak dapat diputar. Lirik tetap ditampilkan.",
  lines: [
    { side: "L", lines: ["Tumbuhlah mendaki"], from: 3.9, to: 12.7 },
    {
      side: "R",
      lines: ["Seribu upaya kan kau nikmati"],
      from: 13.0,
      to: 20.7,
    },
    { side: "L", lines: ["Besok hari senin"], from: 21.0, to: 28.7 },
    {
      side: "R",
      lines: ["Kutemani senyummu seperti kemarin"],
      from: 29.0,
      to: 37.7,
    },
    {
      side: "L",
      lines: ["Silih berganti ruang kau penuhi"],
      from: 38.0,
      to: 47.7,
    },
    {
      side: "R",
      lines: ["Ku perlu hadir di semua yang kau tangisi"],
      from: 48.0,
      to: 57.7,
    },
    {
      side: "L",
      lines: ["Panggil aku kapanpun kutemani"],
      from: 58.0,
      to: 66.7,
    },
    {
      side: "R",
      lines: ["Pastikan riuh akhiri malammu lagi"],
      from: 67.0,
      to: 75.7,
    },
    {
      side: "L",
      lines: ["Melantunlah semerdu mungkin (melantunlah)"],
      from: 76.0,
      to: 80.5,
    },
    {
      side: "R",
      lines: ["Merdumu yang buatku pulih (melantunlah)"],
      from: 80.7,
      to: 88.7,
    },
    {
      side: "L",
      lines: ["Genggam jariku seeratnya (melantunlah)"],
      from: 89.0,
      to: 98.7,
    },
    {
      side: "R",
      lines: ["Kubuat angin berpihak gerak searah"],
      from: 99.0,
      to: 99.7,
    },
    // --- Jeda interlude (99.7 s/d 145.0) — lirik disembunyikan ---
    {
      side: "L",
      lines: ["Silih berganti ruang kau penuhi"],
      from: 145.0,
      to: 151.7,
    },
    {
      side: "R",
      lines: ["Ku perlu hadir di semua yang kau tangisi"],
      from: 152.0,
      to: 159.7,
    },
    {
      side: "L",
      lines: ["Panggil aku kapanpun kutemani"],
      from: 160.0,
      to: 170.7,
    },
    {
      side: "R",
      lines: ["Pastikan riuh akhiri malammu lagi"],
      from: 171.0,
      to: 180.7,
    },
    {
      side: "L",
      lines: ["Melantunlah semerdu mungkin (melantunlah)"],
      from: 181.0,
      to: 189.7,
    },
    {
      side: "R",
      lines: ["Merdumu yang buatku pulih (melantunlah)"],
      from: 190.0,
      to: 197.7,
    },
    {
      side: "L",
      lines: ["Genggam jariku seeratnya (melantunlah)"],
      from: 198.0,
      to: 206.7,
    },
    {
      side: "R",
      lines: ["Kubuat angin berpihak gerak searah"],
      from: 207.0,
      to: 215.7,
    },
    {
      side: "L",
      lines: ["Melantunlah semerdu mungkin (melantunlah)"],
      from: 216.0,
      to: 223.7,
    },
    {
      side: "R",
      lines: ["Merdumu yang buatku pulih (melantunlah)"],
      from: 224.0,
      to: 232.7,
    },
    {
      side: "L",
      lines: ["Genggam jariku seeratnya (melantunlah)"],
      from: 233.0,
      to: 241.7,
    },
    {
      side: "R",
      lines: ["Kubuat angin berpihak gerak searah"],
      from: 242.0,
      to: 248.0,
    },
    // --- Outro (248.0 s/d 286.4) — kosong, tidak menampilkan lirik ---
  ],
};
