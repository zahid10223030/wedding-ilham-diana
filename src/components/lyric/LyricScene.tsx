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
        className="absolute left-1/2 top-1/2 flex h-[240px] w-[150px] -translate-x-1/2 -translate-y-1/2 items-center justify-center overflow-hidden rounded bg-gradient-to-br from-[#3a2d22] to-[#1d1611] transition-opacity duration-1000"
        style={{ opacity: visible ? 1 : 0 }}
      >
        <img
          src={assetPath(weddingConfig.gallery[0] ?? weddingConfig.cover.image)}
          alt="Foto prewedding"
          className="h-full w-full object-cover opacity-80"
        />
      </div>

      {/* Pesawat kecil melayang di kanan atas */}
      <div className="bob-plane absolute" style={{ right: "34px", top: "17%" }}>
        <PaperPlane size={44} stroke="#eadfc8" />
      </div>

      {/* Bait kiri (turun sedikit dari atas ~17%) */}
      <div
        className={`lyric-hand lyric-stage-text absolute ${shown?.side === "L" ? "is-active" : ""}`}
        style={{ left: "24px", top: "17%", width: "min(62%, 250px)", textAlign: "left" }}
      >
        {leftText}
      </div>

      {/* Bait kanan (di bawah ~20% dari dasar) */}
      <div
        className={`lyric-hand lyric-stage-text absolute ${shown?.side === "R" ? "is-active" : ""}`}
        style={{ right: "24px", bottom: "20%", width: "min(62%, 250px)", textAlign: "right" }}
      >
        {rightText}
      </div>

      {visible ? <SkipButton onSkip={onSkip} /> : null}
    </div>
  );
}
