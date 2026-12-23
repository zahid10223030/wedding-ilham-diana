"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { lyricsConfig } from "@/config/lyrics";
import { weddingConfig } from "@/config/wedding";
import { assetPath } from "@/lib/utils/asset";
import { PaperPlane } from "./PaperPlane";
import { SkipButton } from "./SkipButton";
import { crossPlane, launchPlane } from "./planeFlight";

interface LyricSceneProps {
  activeIndex: number;
  visible: boolean;
  onSkip: () => void;
  flyRef: RefObject<SVGSVGElement | null>;
  launchOrigin: { x: number; y: number } | null;
}

/** Fase 1: layar penuh gelap, bait kiri/kanan bergantian, pesawat melintas. */
export function LyricScene({ activeIndex, visible, onSkip, flyRef, launchOrigin }: LyricSceneProps) {
  const lines = lyricsConfig.lines;
  const [displayIndex, setDisplayIndex] = useState(activeIndex);
  const [crossing, setCrossing] = useState(false);
  const launchedRef = useRef(false);
  const seqRef = useRef(0);

  // Luncurkan pesawat dari segel ke posisi bait pertama saat cover dibuka.
  useEffect(() => {
    if (!launchOrigin || launchedRef.current) return;
    launchedRef.current = true;
    void launchPlane(flyRef.current, launchOrigin.x, launchOrigin.y, 60, window.innerHeight * 0.12 + 30);
  }, [flyRef, launchOrigin]);

  // Bait lama hilang saat pesawat melintas, lalu bait baru muncul di sisi seberang.
  // Jika masuk/keluar dari jeda (intro/interlude/outro, activeIndex -1), cukup fade.
  useEffect(() => {
    if (activeIndex === displayIndex) return;
    const seq = ++seqRef.current;
    const outgoing = displayIndex >= 0 ? lines[displayIndex] : undefined;
    const incoming = activeIndex >= 0 ? lines[activeIndex] : undefined;
    setCrossing(true);

    const finish = () => {
      if (seq !== seqRef.current) return;
      setDisplayIndex(activeIndex);
      setCrossing(false);
    };

    // Tanpa bait keluar/masuk (mis. intro/outro) atau reduced-motion: fade saja.
    if (!outgoing || !incoming) {
      const t = window.setTimeout(finish, 500);
      return () => window.clearTimeout(t);
    }

    const height = window.innerHeight;
    const width = window.innerWidth;
    const y = outgoing.side === "L" ? height * 0.17 + 40 : height * 0.8 - 40;
    const dir = outgoing.side === "L" ? 1 : -1;

    void crossPlane(flyRef.current, dir, y, width).then(finish);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeIndex, flyRef]);

  const shown = !crossing && visible && displayIndex >= 0 ? lines[displayIndex] : undefined;
  const leftText = shown?.side === "L" ? shown.lines.join("\n") : "";
  const rightText = shown?.side === "R" ? shown.lines.join("\n") : "";

  return (
    <div
      className={`fixed inset-0 z-20 overflow-hidden bg-night transition-opacity duration-1000 ${
        visible ? "opacity-100" : "pointer-events-none opacity-0"
      }`}
      aria-hidden={!visible}
    >
      {/* Slot foto prewedding vertikal di tengah */}
      <div
        className="absolute left-1/2 top-1/2 transition-opacity duration-1000"
        style={{ opacity: visible ? 1 : 0, transform: "translate(-50%, -50%)" }}
      >
        {/* Mat kertas halus di belakang foto (dekorasi statis) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-3 rounded-[3px] bg-[#efe3c9]/90 shadow-[0_10px_28px_rgba(0,0,0,0.35)]"
          style={{ transform: "rotate(-2.2deg)" }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-3 rounded-[3px] border border-[#c9b28a]/45"
          style={{ transform: "rotate(-2.2deg)" }}
        />
        {/* Ornamen sudut kecil (kawung) - tepi saja, redup */}
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute -left-6 -top-6 text-cream-2/30"
          width="44"
          height="44"
          viewBox="0 0 28 28"
          fill="none"
          stroke="currentColor"
        >
          <ellipse cx="14" cy="7" rx="3.5" ry="6.5" />
          <ellipse cx="14" cy="21" rx="3.5" ry="6.5" />
          <ellipse cx="7" cy="14" rx="6.5" ry="3.5" />
          <ellipse cx="21" cy="14" rx="6.5" ry="3.5" />
        </svg>
        <svg
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-6 -right-6 text-cream-2/25"
          width="40"
          height="40"
          viewBox="0 0 28 28"
          fill="none"
          stroke="currentColor"
        >
          <ellipse cx="14" cy="7" rx="3.5" ry="6.5" />
          <ellipse cx="14" cy="21" rx="3.5" ry="6.5" />
          <ellipse cx="7" cy="14" rx="6.5" ry="3.5" />
          <ellipse cx="21" cy="14" rx="6.5" ry="3.5" />
        </svg>

        <div className="relative flex h-[240px] w-[150px] items-center justify-center overflow-hidden rounded-[2px] border border-[#d8c9a8]/70 bg-gradient-to-br from-[#3a2d22] to-[#1d1611] shadow-inner">
          <img
            src={assetPath(weddingConfig.gallery[0] ?? weddingConfig.cover.image)}
            alt="Foto prewedding"
            className="h-full w-full object-cover opacity-85"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/25 via-transparent to-[#f6eedd]/10" />
        </div>
      </div>

      {/* Pesawat kecil melayang di kanan atas */}
      <div className="bob-plane absolute" style={{ right: "34px", top: "17%" }}>
        <PaperPlane size={44} stroke="#eadfc8" />
      </div>

      {/* Bait kiri (turun sedikit dari atas ~17%) - gaya kaca gelap seperti overlay, posisi fase 1 */}
      <div
        className={`lyric-hand lyric-glass-stage lyric-glass-left ${shown?.side === "L" ? "is-active" : ""}`}
        style={{ left: "24px", top: "17%", textAlign: "left" }}
      >
        {leftText}
      </div>

      {/* Bait kanan (di bawah ~20% dari dasar) - gaya kaca gelap seperti overlay, posisi fase 1 */}
      <div
        className={`lyric-hand lyric-glass-stage lyric-glass-right ${shown?.side === "R" ? "is-active" : ""}`}
        style={{ right: "24px", bottom: "20%", textAlign: "right" }}
      >
        {rightText}
      </div>

      {visible ? <SkipButton onSkip={onSkip} /> : null}
    </div>
  );
}
