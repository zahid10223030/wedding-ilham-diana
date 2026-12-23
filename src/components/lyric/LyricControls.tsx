"use client";

import { Pause, Play } from "lucide-react";
import type { LyricMode } from "./LyricOverlay";

interface LyricControlsProps {
  playing: boolean;
  onToggle: () => void;
  mode: LyricMode;
  onModeChange: () => void;
  /** Mode lirik ditampilkan hanya untuk demo/QA (?demo=1); tamu selalu "depan". */
  showMode: boolean;
}

const MODE_LABEL: Record<LyricMode, string> = {
  front: "Lirik: depan",
  back: "Lirik: latar",
  off: "Lirik: mati",
};

export function LyricControls({ playing, onToggle, mode, onModeChange, showMode }: LyricControlsProps) {
  return (
    <>
      {showMode ? (
        <button
          type="button"
          onClick={onModeChange}
          className="pill-button fixed left-4 z-40 bg-elevated/95 text-xs"
          style={{ bottom: "calc(20px + env(safe-area-inset-bottom, 0px))" }}
        >
          {MODE_LABEL[mode]}
        </button>
      ) : null}

      <button
        type="button"
        onClick={onToggle}
        aria-label={playing ? "Jeda musik" : "Putar musik"}
        className="fixed right-4 z-40 flex h-11 w-11 items-center justify-center rounded-full border border-cream-2 bg-elevated/95 p-0 text-cream transition-colors hover:bg-wood focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
        style={{ bottom: "calc(20px + env(safe-area-inset-bottom, 0px))" }}
      >
        {playing ? <Pause size={18} /> : <Play size={18} />}
      </button>
    </>
  );
}
