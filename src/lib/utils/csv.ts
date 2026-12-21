import type { RsvpRecord } from "@/types";

function escapeCsv(value: unknown): string {
  const text = value == null ? "" : String(value);
  return `"${text.replace(/"/g, '""')}"`;
}

function toDateString(value: unknown): string {
  if (value && typeof value === "object" && "toDate" in value) {
    const fn = (value as { toDate: () => Date }).toDate;
    if (typeof fn === "function") {
      const d = fn.call(value);
      if (!Number.isNaN(d.getTime())) return d.toISOString();
    }
  }
  if (value instanceof Date) return value.toISOString();
  return String(value ?? "");
}

/** CSV RSVP: nama, status hadir, jumlah orang, waktu. */
export function downloadRsvpCsv(rows: RsvpRecord[]): void {
  const header = ["Nama", "Status Hadir", "Jumlah Orang", "Waktu"];
  const body = rows.map((row) =>
    [escapeCsv(row.name), escapeCsv(row.attendance), escapeCsv(row.guestCount), escapeCsv(toDateString(row.createdAt))].join(","),
  );
  const content = `\uFEFF${[header.join(","), ...body].join("\r\n")}`;
  const blob = new Blob([content], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `rsvp-ilham-diana-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
