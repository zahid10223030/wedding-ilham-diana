"use client";

import { useRef } from "react";
import { weddingConfig } from "@/config/wedding";
import { PaperPlane } from "@/components/lyric/PaperPlane";

interface EnvelopeCoverProps {
  guestName: string;
  open: boolean;
  note?: string | null;
  onOpen: (origin: { x: number; y: number }) => void;
}

/** Cover amplop krem dengan lipatan SVG, pita kawung, dan segel pesawat kertas. */
export function EnvelopeCover({ guestName, open, note, onOpen }: EnvelopeCoverProps) {
  const sealRef = useRef<HTMLButtonElement | null>(null);

  function handleOpen() {
    const rect = sealRef.current?.getBoundingClientRect();
    const origin = rect
      ? { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
      : { x: window.innerWidth / 2, y: window.innerHeight * 0.52 };
    onOpen(origin);
  }

  return (
    <div
      className={`cover-envelope fixed inset-0 z-50 overflow-hidden transition-opacity duration-[1300ms] ${
        open ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
      aria-hidden={open}
      style={{
        paddingTop: "env(safe-area-inset-top, 0px)",
        paddingBottom: "env(safe-area-inset-bottom, 0px)",
      }}
    >
      {/* Garis lipatan amplop + bagian bawah lebih gelap */}
      <svg
        className="pointer-events-none absolute inset-0 h-full w-full"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path d="M0 32 L50 52 L100 32 L100 100 L0 100 Z" fill="#ebdfc6" />
        <path
          d="M0 32 L50 52 L100 32"
          fill="none"
          stroke="#b8a888"
          strokeWidth="1.5"
          vectorEffect="non-scaling-stroke"
        />
      </svg>

      <div className="kawung-strip" style={{ top: 0 }} />
      <div className="kawung-strip" style={{ bottom: 0 }} />
      <div className="paper-dust" aria-hidden="true" />

      <div className="absolute inset-x-0 text-center" style={{ top: "8.5%" }}>
        <p className="text-xs uppercase tracking-[0.2em] text-muted-ink">Undangan Pernikahan</p>
      </div>

      <div
        className="absolute inset-x-0 text-center"
        style={{ top: "12%", font: "clamp(44px, 13vw, 56px)/1.2 var(--font-script), cursive", color: "var(--ink)" }}
      >
        {weddingConfig.cover.names.a} &amp; {weddingConfig.cover.names.b}
      </div>

      <div
        className="absolute inset-x-0 text-center italic text-muted-ink"
        style={{ top: "22.5%", font: "italic 16px var(--font-display), serif" }}
      >
        Kami mengundang Anda
      </div>

      <button
        ref={sealRef}
        type="button"
        onClick={handleOpen}
        aria-label="Buka undangan"
        className="absolute flex h-[88px] w-[88px] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full p-0 transition-transform active:scale-95 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold"
        style={{
          left: "50%",
          top: "52%",
          background: "var(--seal)",
          border: "3px solid var(--gold)",
        }}
      >
        <PaperPlane size={46} stroke="#f6eedd" />
      </button>

      <div className="absolute inset-x-0 text-center text-[13px] text-muted-ink" style={{ top: "60%" }}>
        Ketuk pesawat untuk membuka
      </div>

      {note ? (
        <div
          className="absolute inset-x-0 px-6 text-center text-xs text-muted-ink"
          style={{ bottom: "calc(44px + env(safe-area-inset-bottom, 0px))" }}
        >
          {note}
        </div>
      ) : null}

      <div className="absolute inset-x-0 text-center" style={{ top: "74%" }}>
        <p className="text-[13px] text-muted-ink">Kepada Yth.</p>
        {/* Nama tamu dirender sebagai teks React biasa (escape aman dari XSS). */}
        <p className="mt-1.5" style={{ font: "26px var(--font-display), serif", color: "var(--ink)" }}>
          {guestName}
        </p>
      </div>
    </div>
  );
}
