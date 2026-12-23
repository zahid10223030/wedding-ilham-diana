"use client";

import type { LyricLine } from "@/types";

export type LyricMode = "front" | "back" | "off";

interface LyricOverlayProps {
  activeLine: LyricLine | null;
  mode: LyricMode;
  /** Opsi fallback kinerja HP murah: tanpa backdrop-filter. */
  noBlur?: boolean;
}

/**
 * Fase 2: lirik tetap tampil di depan konten (fixed), kotak kaca organik.
 * Hanya memudar (opacity) — TANPA animasi bentuk dan TANPA transform.
 */
export function LyricOverlay({ activeLine, mode, noBlur = false }: LyricOverlayProps) {
  const blurOff = noBlur ? "no-blur" : "";
  const leftActive = activeLine?.side === "L";
  const rightActive = activeLine?.side === "R";

  return (
    <div className={`lyric-overlay pointer-events-none fixed inset-0 mode-${mode}`} aria-hidden="true">
      <div
        className={`lyric-hand lyric-glass lyric-glass-left ${blurOff} ${leftActive ? "is-active" : ""}`}
        style={{ top: "calc(36px + env(safe-area-inset-top, 0px))", left: "20px" }}
      >
        {leftActive && activeLine ? activeLine.lines.join("\n") : ""}
      </div>
      <div
        className={`lyric-hand lyric-glass lyric-glass-right ${blurOff} ${rightActive ? "is-active" : ""}`}
        style={{ right: "20px", bottom: "calc(76px + env(safe-area-inset-bottom, 0px))" }}
      >
        {rightActive && activeLine ? activeLine.lines.join("\n") : ""}
      </div>
    </div>
  );
}
