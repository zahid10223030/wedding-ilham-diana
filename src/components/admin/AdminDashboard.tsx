import { Download,Users, HeartHandshake, MessageSquareText } from "lucide-react";
import type { RsvpRecord } from "@/types";
import type { AdminStats } from "@/lib/firebase/firestore";
import { downloadRsvpCsv } from "@/lib/utils/csv";
import { Button } from "@/components/ui/Button";
import { RSVPTable } from "./RSVPTable";

export function AdminDashboard({ stats, rsvps }: { stats: AdminStats; rsvps: RsvpRecord[] }) {
  const cards = [
    { label: "Total RSVP", value: stats.rsvpCount, icon: Users },
    { label: "Tamu hadir", value: stats.totalGuestsAttending, icon: HeartHandshake },
    { label: "Jumlah ucapan", value: stats.wishCount, icon: MessageSquareText },
  ];

  return (
    <section className="space-y-6">
      <div className="grid grid-cols-3 gap-2">
        {cards.map((card) => (
          <div key={card.label} className="surface-card px-3 py-4 text-center">
            <card.icon className="mx-auto text-amber" size={18} />
            <p className="mt-2 font-display text-2xl text-cream">{card.value}</p>
            <p className="mt-1 text-[10px] leading-4 text-muted">{card.label}</p>
          </div>
        ))}
      </div>

      <div className="surface-card">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="font-display text-lg text-cream">Data RSVP</h2>
          <Button
            variant="secondary"
            compact
            onClick={() => downloadRsvpCsv(rsvps)}
            disabled={rsvps.length === 0}
          >
            <Download size={15} /> Unduh CSV
          </Button>
        </div>
        <RSVPTable rows={rsvps} />
      </div>
    </section>
  );
}
