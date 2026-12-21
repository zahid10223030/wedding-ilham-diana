import { CalendarDays, MapPin, Navigation } from "lucide-react";
import { weddingConfig } from "@/config/wedding";
import { formatEventDate } from "@/lib/utils/date";
import { Section } from "@/components/layout/Section";

export function EventSection() {
  return (
    <Section eyebrow="Sabarlah untuk kami" title="Detail Acara">
      <div className="space-y-5">
        {weddingConfig.events.map((event) => (
          <article key={event.id} className="surface-card">
            <div className="flex items-start gap-4">
              <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-amber/50 text-amber">
                <CalendarDays size={18} />
              </span>
              <div>
                <h3 className="font-display text-xl text-cream">{event.title}</h3>
                <p className="mt-1 text-sm text-amber-soft">{formatEventDate(event.dateISO)}</p>
                <p className="text-sm text-muted">{event.timeLabel}</p>
              </div>
            </div>

            <div className="mt-5 flex gap-3 border-t border-wood/60 pt-5">
              <MapPin size={18} className="mt-0.5 shrink-0 text-amber" />
              <div>
                <p className="text-sm text-cream">{event.venue}</p>
                <p className="mt-1 text-xs leading-5 text-muted">{event.address}</p>
              </div>
            </div>

            <a
              href={event.mapsUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-amber/60 px-4 text-xs text-amber transition hover:bg-amber/10"
            >
              <Navigation size={15} /> Buka Google Maps
            </a>
          </article>
        ))}
      </div>
    </Section>
  );
}
