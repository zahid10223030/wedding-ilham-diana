import { MailOpen } from "lucide-react";
import { weddingConfig } from "@/config/wedding";
import { assetPath } from "@/lib/utils/asset";
import { Button } from "@/components/ui/Button";

interface CoverHeroProps {
  guestName: string;
  onOpen: () => void;
}

export function CoverHero({ guestName, onOpen }: CoverHeroProps) {
  const { cover } = weddingConfig;
  return (
    <div className="relative flex min-h-[100svh] flex-col items-center justify-center overflow-hidden px-5 py-12 text-center">
      <div className="absolute inset-0 -z-10">
        <img
          src={assetPath(cover.image)}
          alt=""
          className="h-full w-full object-cover opacity-70"
        />
        <div className="vignette absolute inset-0" />
        <div className="absolute inset-0 bg-night/55" />
      </div>

      <p className="mb-3 text-xs uppercase tracking-[0.35em] text-amber">{cover.eyebrow}</p>
      <p className="text-xs tracking-[0.3em] text-muted">{cover.overline}</p>

      <h1 className="mt-5 font-script text-5xl leading-[1.05] text-cream sm:text-6xl">
        {cover.names.a} <span className="text-amber-soft">&amp;</span> {cover.names.b}
      </h1>

      <p className="mt-5 text-xs tracking-[0.18em] text-muted sm:text-sm">{cover.dateLabel}</p>

      <div className="surface-card mt-10 w-full max-w-sm">
        <p className="text-[11px] uppercase tracking-[0.2em] text-amber">{cover.salutation}</p>
        {/* Nama tamu dirender sebagai teks biasa: React melakukan escape -> aman dari XSS. */}
        <p className="mt-2 font-display text-xl text-cream">{guestName}</p>
      </div>

      <Button onClick={onOpen} className="mt-8 w-full max-w-xs">
        <MailOpen size={18} />
        Buka Undangan
      </Button>
    </div>
  );
}
