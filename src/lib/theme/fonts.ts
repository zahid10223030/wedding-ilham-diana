import { DM_Sans, Fraunces, Reenie_Beanie, Yellowtail } from "next/font/google";

/**
 * SATU tempat pengaturan font. Ubah di sini jika klien ingin ganti typography.
 * Total 4 keluarga: Reenie Beanie khusus bait lirik, Yellowtail judul/nama,
 * Fraunces judul section, DM Sans teks isi. Jangan tambah font lain di komponen.
 */
export const handFont = Reenie_Beanie({
  subsets: ["latin"],
  weight: "400",
  display: "swap",
  variable: "--font-hand",
  fallback: ["Segoe Script", "Bradley Hand", "cursive"],
});

export const scriptFont = Yellowtail({
  subsets: ["latin"],
  weight: "400",
  display: "swap",
  variable: "--font-script",
  fallback: ["Segoe Script", "Brush Script MT", "cursive"],
});

export const displayFont = Fraunces({
  subsets: ["latin"],
  weight: ["500", "600"],
  display: "swap",
  variable: "--font-display",
  fallback: ["Georgia", "Times New Roman", "serif"],
});

export const bodyFont = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
  variable: "--font-body",
  fallback: ["Helvetica Neue", "Arial", "sans-serif"],
});

export const fontVariables = `${handFont.variable} ${scriptFont.variable} ${displayFont.variable} ${bodyFont.variable}`;
