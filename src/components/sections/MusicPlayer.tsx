"use client";

import { Music2, Pause, Play } from "lucide-react";

interface MusicPlayerProps {
  title: string;
  playing: boolean;
  ready: boolean;
  onToggle: () => void;
}

export function MusicPlayer({ title, playing, ready, onToggle }: MusicPlayerProps) {
  if (!ready) return null;
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={playing ? "Jeda musik" : "Putar musik"}
      className="fixed bottom-5 right-5 z-30 flex items-center gap-2 rounded-full border border-amber/50 bg-elevated/95 px-4 py-3 text-xs text-amber shadow-warm backdrop-blur"
    >
      {playing ? <Pause size={16} /> : <Play size={16} />}
      <Music2 size={14} className="hidden sm:block" />
      <span className="hidden max-w-[120px] truncate sm:block">{title}</span>
    </button>
  );
}
