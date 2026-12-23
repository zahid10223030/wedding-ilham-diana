"use client";

import { weddingConfig } from "@/config/wedding";
import { useCountdown } from "@/hooks/useCountdown";
import { Section } from "@/components/layout/Section";

export function CountdownSection() {
  const target = weddingConfig.events[0]?.dateISO ?? "";
  const time = useCountdown(target);

  const items = [
    { value: time.days, label: "Hari" },
    { value: time.hours, label: "Jam" },
    { value: time.minutes, label: "Menit" },
    { value: time.seconds, label: "Detik" },
  ];

  return (
    <Section eyebrow="Menuju hari bahagia" title="Countdown">
      <div className="grid grid-cols-4 gap-2 text-center sm:gap-4" aria-label="Hitung mundur menuju acara">
        {items.map((item) => (
          <div key={item.label} className="surface-card px-1 py-4">
            <p className="font-display text-2xl tabular-nums text-amber-soft sm:text-3xl">
              {String(item.value).padStart(2, "0")}
            </p>
            <p className="mt-1 text-[10px] uppercase tracking-[0.2em] text-muted">{item.label}</p>
          </div>
        ))}
      </div>
      {time.finished ? (
        <p className="mt-5 text-center font-display text-xl text-amber-soft">Hari bahagia telah tiba.</p>
      ) : null}
    </Section>
  );
}
