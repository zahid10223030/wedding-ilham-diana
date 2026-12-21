import type { RsvpRecord } from "@/types";
import { relativeTime } from "@/lib/utils/date";

const LABELS: Record<string, string> = {
  hadir: "Hadir",
  tidak_hadir: "Tidak hadir",
  ragu: "Masih ragu",
};

export function RSVPTable({ rows }: { rows: RsvpRecord[] }) {
  if (rows.length === 0) {
    return <p className="text-sm text-muted">Belum ada RSVP masuk.</p>;
  }
  return (
    <div className="space-y-2">
      {rows.map((row) => (
        <div key={row.id} className="rounded-xl border border-wood/70 bg-night/50 px-4 py-3">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm font-medium text-cream">{row.name}</p>
            <span className="rounded-full border border-amber/40 px-2 py-0.5 text-[10px] text-amber">
              {LABELS[row.attendance] ?? row.attendance}
            </span>
            <span className="ml-auto text-[10px] text-muted">{row.guestCount} orang</span>
          </div>
          <p className="mt-1 text-[10px] text-muted">{relativeTime(row.createdAt)}</p>
          {row.message ? <p className="mt-2 break-words text-xs leading-5 text-muted">{row.message}</p> : null}
        </div>
      ))}
    </div>
  );
}
