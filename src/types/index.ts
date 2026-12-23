export type Attendance = "hadir" | "tidak_hadir" | "ragu";

export interface RsvpInput {
  name: string;
  attendance: Attendance;
  guestCount: number;
  message?: string;
}

export interface WishInput {
  name: string;
  message: string;
}

export interface RsvpRecord extends RsvpInput {
  id: string;
  createdAt: unknown;
}

export interface WishRecord extends WishInput {
  id: string;
  isHidden: boolean;
  createdAt: unknown;
}

export interface GuestRecord {
  id: string;
  name: string;
  sent: boolean;
  createdAt: unknown;
  updatedAt: unknown;
}

export interface WeddingEvent {
  id: string;
  title: string;
  dateISO: string;
  timeLabel: string;
  venue: string;
  address: string;
  mapsUrl: string;
}

export interface Person {
  name: string;
  fullName: string;
  role: string;
  parents: string;
  photo: string;
  instagram?: string;
}

export interface BankAccount {
  bank: string;
  number: string;
  holder: string;
  qris?: string;
}

export type LyricSide = "L" | "R";

export interface LyricLine {
  side: LyricSide;
  lines: [string] | [string, string];
  /** Detik mulai di lagu (placeholder awal; kalibrasi manual). */
  from: number;
  /** Detik selesai di lagu (placeholder awal; kalibrasi manual). */
  to: number;
}

export interface LyricConfig {
  /** Path aset di public/, diprefix assetPath() untuk GitHub Pages. */
  audioSrc: string;
  /** Rentang detik yang diputar berulang. */
  clip: { start: number; end: number };
  lines: LyricLine[];
  fallbackNote: string;
}

export interface WeddingConfig {
  meta: { title: string; description: string; ogImage: string };
  cover: {
    eyebrow: string;
    overline: string;
    names: { a: string; b: string };
    dateLabel: string;
    salutation: string;
    image: string;
  };
  opening: { sundanese: string; body: string; quote: string };
  couple: Person[];
  loveStory: Array<{ year: string; title: string; description: string }>;
  events: WeddingEvent[];
  gallery: string[];
  gift: { note: string; accounts: BankAccount[] };
  music: { src: string; title: string };
  wishes: { defaultTemplate: string };
  footer: { thanks: string; signature: string };
}
