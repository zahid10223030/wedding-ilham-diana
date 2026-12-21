import type { WeddingEvent } from "@/types";

const ID_DAYS = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
const ID_MONTHS = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];

export function formatEventDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return `${ID_DAYS[d.getDay()]}, ${d.getDate()} ${ID_MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

export interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  finished: boolean;
}

export function getTimeLeft(targetISO: string, now = Date.now()): TimeLeft {
  const diff = new Date(targetISO).getTime() - now;
  if (!Number.isFinite(diff) || diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, finished: true };
  }
  const totalSeconds = Math.floor(diff / 1000);
  return {
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
    finished: false,
  };
}

function icsDate(date: Date): string {
  return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

function escapeIcs(value: string): string {
  return value.replace(/([,;\\])/g, "\\$1").replace(/\n/g, "\\n");
}

/** Unduh file .ics berisi semua acara (akad + resepsi). */
export function downloadCalendar(events: WeddingEvent[], coupleLabel: string): void {
  const lines: string[] = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Wedding//Ilham Diana//ID",
    "CALSCALE:GREGORIAN",
  ];

  for (const event of events) {
    const start = new Date(event.dateISO);
    const end = new Date(start.getTime() + 2 * 60 * 60 * 1000);
    lines.push(
      "BEGIN:VEVENT",
      `UID:${event.id}-${icsDate(start)}@wedding.local`,
      `DTSTAMP:${icsDate(new Date())}`,
      `DTSTART:${icsDate(start)}`,
      `DTEND:${icsDate(end)}`,
      `SUMMARY:${escapeIcs(`${coupleLabel} - ${event.title}`)}`,
      `LOCATION:${escapeIcs(`${event.venue}, ${event.address}`)}`,
      `DESCRIPTION:${escapeIcs(`Undangan pernikahan ${coupleLabel}. ${event.timeLabel}`)}`,
      "END:VEVENT",
    );
  }

  lines.push("END:VCALENDAR");
  const blob = new Blob([lines.join("\r\n")], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "undangan-pernikahan.ics";
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

/** Waktu relatif singkat untuk daftar ucapan. */
export function relativeTime(value: unknown): string {
  if (!value || typeof value !== "object" || !("toDate" in value)) return "Baru saja";
  const fn = (value as { toDate: () => Date }).toDate;
  if (typeof fn !== "function") return "Baru saja";
  const date = fn.call(value);
  const diff = Date.now() - date.getTime();
  if (!Number.isFinite(diff)) return "Baru saja";
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "Baru saja";
  if (minutes < 60) return `${minutes} menit lalu`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} jam lalu`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} hari lalu`;
  return formatEventDate(date.toISOString());
}
