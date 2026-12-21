"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Send } from "lucide-react";
import { submitRsvp } from "@/lib/firebase/firestore";
import type { Attendance } from "@/types";
import { Button } from "@/components/ui/Button";
import { Field, Input, Select, Textarea } from "@/components/ui/Input";
import { Notice } from "@/components/ui/Notice";
import { Section } from "@/components/layout/Section";

export function RSVPSection({ guestName }: { guestName: string }) {
  const [name, setName] = useState(guestName === "Tamu Undangan" ? "" : guestName);
  const [attendance, setAttendance] = useState<Attendance>("hadir");
  const [guestCount, setGuestCount] = useState(1);
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const id = window.setTimeout(() => setCooldown((value) => value - 1), 1000);
    return () => window.clearTimeout(id);
  }, [cooldown]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "loading" || cooldown > 0) return;
    const cleanName = name.trim();
    if (cleanName.length < 1 || cleanName.length > 80) {
      setStatus("error");
      return;
    }
    if (message.trim().length > 500) {
      setStatus("error");
      return;
    }
    setStatus("loading");
    try {
      await submitRsvp({ name: cleanName, attendance, guestCount, message: message.trim() });
      setStatus("success");
      setMessage("");
      setCooldown(5);
    } catch {
      setStatus("error");
    }
  }

  const maxGuests = 5;
  const disabled = status === "loading" || cooldown > 0;

  return (
    <Section eyebrow="Kehadiran" title="Konfirmasi RSVP">
      <form onSubmit={handleSubmit} className="surface-card space-y-5">
        <Field label="Nama Anda">
          <Input value={name} onChange={(e) => setName(e.target.value)} maxLength={80} placeholder="Nama lengkap" required />
        </Field>

        <Field label="Konfirmasi kehadiran">
          <Select value={attendance} onChange={(e) => setAttendance(e.target.value as Attendance)}>
            <option value="hadir">Hadir</option>
            <option value="tidak_hadir">Tidak hadir</option>
            <option value="ragu">Masih ragu</option>
          </Select>
        </Field>

        <Field label="Jumlah orang" hint={`Maksimal ${maxGuests} orang per pengiriman.`}>
          <Select value={guestCount} onChange={(e) => setGuestCount(Number(e.target.value))}>
            {Array.from({ length: maxGuests }, (_, i) => i + 1).map((n) => (
              <option key={n} value={n}>{n} orang</option>
            ))}
          </Select>
        </Field>

        <Field label="Pesan (opsional)">
          <Textarea value={message} onChange={(e) => setMessage(e.target.value)} maxLength={500} placeholder="Titip pesan untuk kami..." />
        </Field>

        {status === "success" ? <Notice tone="success">Terima kasih! RSVP Anda sudah kami terima.</Notice> : null}
        {status === "error" ? <Notice tone="error">Gagal mengirim RSVP. Periksa kembali data Anda atau coba lagi sebentar.</Notice> : null}

        <Button type="submit" disabled={disabled} className="w-full">
          <Send size={16} />
          {status === "loading" ? "Mengirim..." : cooldown > 0 ? `Kirim lagi dalam ${cooldown}s` : "Kirim RSVP"}
        </Button>
      </form>
    </Section>
  );
}
