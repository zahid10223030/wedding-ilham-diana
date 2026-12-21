"use client";

import { CalendarPlus } from "lucide-react";
import { weddingConfig } from "@/config/wedding";
import { downloadCalendar } from "@/lib/utils/date";
import { Button } from "@/components/ui/Button";

export function AddToCalendarButton() {
  return (
    <Button
      variant="secondary"
      className="w-full max-w-xs"
      onClick={() => downloadCalendar(weddingConfig.events, `${weddingConfig.cover.names.a} & ${weddingConfig.cover.names.b}`)}
    >
      <CalendarPlus size={17} />
      Tambah ke Kalender
    </Button>
  );
}
