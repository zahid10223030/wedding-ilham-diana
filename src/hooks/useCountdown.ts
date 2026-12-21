"use client";

import { useEffect, useState } from "react";
import { getTimeLeft, type TimeLeft } from "@/lib/utils/date";

export function useCountdown(targetISO: string): TimeLeft {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(() => getTimeLeft(targetISO));

  useEffect(() => {
    setTimeLeft(getTimeLeft(targetISO));
    const id = window.setInterval(() => setTimeLeft(getTimeLeft(targetISO)), 1000);
    return () => window.clearInterval(id);
  }, [targetISO]);

  return timeLeft;
}
