import type { LyricConfig } from "@/types";

/**
 * CONTOH FORMAT untuk src/config/lyrics.ts.
 *
 * - `audioSrc`: path file di folder public/, contoh "/audio/lagu.mp3".
 * - `clip`: rentang detik lagu yang diputar berulang ({ start, end }).
 * - `lines`: urut sesuai waktu, bergantian sisi "L" / "R".
 * - `lines` per bait: maksimal 2 baris (1 atau 2 string).
 * - `from` / `to`: detik di lagu saat bait mulai & selesai (boleh desimal).
 *   Urut naik, tidak tumpang tindih, clip.start <= from[0], to[last] <= clip.end.
 *
 * Cara mencatat waktu: putar lagu, tekan pause tepat saat baris dimulai, catat
 * angka detik di player, lalu lanjut untuk baris berikutnya. Kalibrasi manual
 * sampai pas dengan vokal.
 */
export const lyricsExample: LyricConfig = {
  audioSrc: "/audio/lagu.mp3",
  clip: { start: 0, end: 8 },
  fallbackNote: "Musik tidak dapat diputar. Lirik tetap ditampilkan.",
  lines: [
    { side: "L", lines: ["Baris contoh pertama"], from: 0, to: 4 },
    { side: "R", lines: ["Baris contoh kedua", "Opsional baris kedua"], from: 4, to: 8 },
  ],
};
