"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { weddingConfig } from "@/config/wedding";
import { getGuestNameFromSearch } from "@/lib/utils/guest";
import { assetPath } from "@/lib/utils/asset";
import { useAudio } from "@/hooks/useAudio";
import { CoverHero } from "@/components/cover/CoverHero";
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
import { MusicPlayer } from "@/components/sections/MusicPlayer";

export function WeddingApp() {
  const params = useSearchParams();
  const guestName = getGuestNameFromSearch(params);
  const [opened, setOpened] = useState(false);
  const audio = useAudio(assetPath(weddingConfig.music.src));

  function handleOpen() {
    setOpened(true);
    audio.play();
    window.setTimeout(() => {
      document.getElementById("isi")?.scrollIntoView({ behavior: "smooth" });
    }, 120);
  }

  if (!opened) return <CoverHero guestName={guestName} onOpen={handleOpen} />;

  return (
    <main id="isi" className="pb-16">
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
      <MusicPlayer
        title={weddingConfig.music.title}
        playing={audio.playing}
        ready={audio.ready}
        onToggle={audio.toggle}
      />
    </main>
  );
}
