"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { lyricsConfig } from "@/config/lyrics";
import { weddingConfig } from "@/config/wedding";
import { getGuestNameFromSearch } from "@/lib/utils/guest";
import { useLyricSync } from "@/hooks/useLyricSync";
import { EnvelopeCover } from "@/components/cover/EnvelopeCover";
import { PaperPlane } from "@/components/lyric/PaperPlane";
import { LyricScene } from "@/components/lyric/LyricScene";
import { LyricOverlay, type LyricMode } from "@/components/lyric/LyricOverlay";
import { LyricControls } from "@/components/lyric/LyricControls";
import { GreetingSection } from "@/components/sections/GreetingSection";
import { CoupleSection } from "@/components/sections/CoupleSection";
import { LoveStorySection } from "@/components/sections/LoveStorySection";
import { EventSection } from "@/components/sections/EventSection";
import { CountdownSection } from "@/components/sections/CountdownSection";
import { GallerySection } from "@/components/sections/GallerySection";
import { GiftSection } from "@/components/sections/GiftSection";
import { RSVPSection } from "@/components/sections/RSVPSection";
import { WishesSection } from "@/components/sections/WishesSection";
import { ClosingSection } from "@/components/sections/ClosingSection";

type Phase = "cover" | "lyric" | "content";
const MODE_ORDER: LyricMode[] = ["front", "back", "off"];

export function WeddingApp() {
  const params = useSearchParams();
  const guestName = getGuestNameFromSearch(params);
  const showMode = params.get("demo") === "1";
  const noBlur = params.get("noblur") === "1";

  const audio = useLyricSync();
  const [phase, setPhase] = useState<Phase>("cover");
  const [showCover, setShowCover] = useState(true);
  const [launchOrigin, setLaunchOrigin] = useState<{ x: number; y: number } | null>(null);
  const [lyricMode, setLyricMode] = useState<LyricMode>("front");
  const flyRef = useRef<SVGSVGElement | null>(null);

  function handleOpen(origin: { x: number; y: number }) {
    if (phase !== "cover") return;
    setLaunchOrigin(origin);
    setPhase("lyric");
    audio.start(); // gesture pengguna: memulai musik
    window.setTimeout(() => setShowCover(false), 1400);
  }

  // Setelah seluruh bait pertama selesai, otomatis masuk fase 2.
  useEffect(() => {
    if (phase === "lyric" && audio.completedOnce) setPhase("content");
  }, [phase, audio.completedOnce]);

  const note = audio.audioOk ? null : lyricsConfig.fallbackNote;

  return (
    <>
      {/* Pesawat terbang tunggal untuk animasi launch & cross */}
      <svg
        ref={flyRef}
        width="46"
        height="46"
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[60] opacity-0"
      >
        <path d="M4 30 L60 6 L40 58 L30 38 Z" stroke="#eadfc8" strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M30 38 L60 6" stroke="#eadfc8" strokeWidth="2.5" />
      </svg>

      {showCover ? (
        <EnvelopeCover guestName={guestName} open={phase !== "cover"} note={note} onOpen={handleOpen} />
      ) : null}

      {phase !== "cover" ? (
        <>
          <LyricScene
            activeIndex={audio.activeIndex}
            visible={phase === "lyric"}
            onSkip={() => setPhase("content")}
            flyRef={flyRef}
            launchOrigin={launchOrigin}
          />

          <main
            id="isi"
            className={`relative pb-16 ${phase === "content" && lyricMode === "front" ? "content-front-spacing" : ""}`}
            style={{ opacity: phase === "content" ? 1 : 0, pointerEvents: phase === "content" ? "auto" : "none" }}
          >
            <div className="content-bg-decor" aria-hidden="true" />
            <div className="relative z-[1]">
            <div className="mx-auto w-full max-w-3xl space-y-0 px-5 pb-8 pt-8 text-center">
              <p className="text-[11px] uppercase tracking-[0.3em] text-gold">Wilujeng Sumping</p>
              <h1 className="mt-3 font-script text-5xl leading-tight text-cream sm:text-6xl">
                {weddingConfig.cover.names.a} &amp; {weddingConfig.cover.names.b}
              </h1>
              <p className="mt-2 text-xs tracking-[0.18em] text-muted">{weddingConfig.cover.dateLabel}</p>
              <p className="mt-4 text-sm text-muted">
                Kepada Yth. <span className="text-cream">{guestName}</span>
              </p>
            </div>
            <GreetingSection />
            <CoupleSection />
            <LoveStorySection />
            <EventSection />
            <CountdownSection />
            <GallerySection />
            <GiftSection />
            <RSVPSection guestName={guestName} />
            <WishesSection />
            <ClosingSection />
            {note ? <p className="px-5 pb-6 text-center text-xs text-muted">{note}</p> : null}
            </div>
          </main>

          {phase === "content" ? (
            <LyricOverlay activeLine={audio.activeLine} mode={lyricMode} noBlur={noBlur} />
          ) : null}

          <LyricControls
            playing={audio.playing}
            onToggle={audio.toggle}
            mode={lyricMode}
            onModeChange={() =>
              setLyricMode((m) => MODE_ORDER[(MODE_ORDER.indexOf(m) + 1) % MODE_ORDER.length])
            }
            showMode={showMode}
          />
        </>
      ) : null}
    </>
  );
}
