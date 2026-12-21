import { DM_Sans, Fraunces, Yellowtail } from "next/font/google";

/**
 * SATU tempat pengaturan font. Ubah di sini jika klien ingin ganti typography.
 * Maksimal 3 keluarga font; jangan tambahkan font ke-4 di komponen lain.
 */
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

export const fontVariables = `${scriptFont.variable} ${displayFont.variable} ${bodyFont.variable}`;
