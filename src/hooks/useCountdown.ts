"use client";

import { useEffect, useState } from "react";
import { getTimeLeft, type TimeLeft } from "@/lib/utils/date";

const ZERO: TimeLeft = { days: 0, hours: 0, minutes: 0, seconds: 0, finished: false };

export function useCountdown(targetISO: string): TimeLeft {
  // Mulai dari nilai stabil agar tidak mismatch saat static prerender/hydration.
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(ZERO);

  useEffect(() => {
    const tick = () => setTimeLeft(getTimeLeft(targetISO));
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, [targetISO]);

  return timeLeft;
}
