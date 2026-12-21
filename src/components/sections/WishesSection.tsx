"use client";

import { useEffect, useState, type FormEvent } from "react";
import { MessageCircleMore, Send } from "lucide-react";
import { submitWish } from "@/lib/firebase/firestore";
import { relativeTime } from "@/lib/utils/date";
import { usePaginatedWishes } from "@/hooks/usePaginatedWishes";
import { Button } from "@/components/ui/Button";
import { Field, Input, Textarea } from "@/components/ui/Input";
import { Notice } from "@/components/ui/Notice";
import { Section } from "@/components/layout/Section";

export function WishesSection() {
  const { items, loading, loadingMore, hasMore, error, loadMore, refresh } = usePaginatedWishes();
  const [name, setName] = useState("");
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
    if (!name.trim() || !message.trim() || message.trim().length > 500) {
      setStatus("error");
      return;
    }
    setStatus("loading");
    try {
      await submitWish({ name: name.trim(), message: message.trim() });
      setMessage("");
      setStatus("success");
      setCooldown(5);
      await refresh();
    } catch {
      setStatus("error");
    }
  }

  return (
    <Section eyebrow="Doa & harapan" title="Ucapan & Doa">
      <form onSubmit={handleSubmit} className="surface-card space-y-5">
        <Field label="Nama Anda">
          <Input value={name} onChange={(e) => setName(e.target.value)} maxLength={80} placeholder="Nama pengirim" required />
        </Field>
        <Field label="Ucapan Anda">
          <Textarea value={message} onChange={(e) => setMessage(e.target.value)} maxLength={500} placeholder="Tulis ucapan atau doa..." required />
        </Field>
        {status === "success" ? <Notice tone="success">Ucapan Anda sudah tampil. Terima kasih!</Notice> : null}
        {status === "error" ? <Notice tone="error">Gagal mengirim ucapan. Silakan coba lagi sebentar.</Notice> : null}
        <Button type="submit" disabled={status === "loading" || cooldown > 0} className="w-full">
          <Send size={16} />
          {status === "loading" ? "Mengirim..." : cooldown > 0 ? `Kirim lagi dalam ${cooldown}s` : "Kirim Ucapan"}
        </Button>
      </form>

      <div className="mt-10 space-y-3">
        {error ? <Notice tone="error">{error}</Notice> : null}
        {loading ? <p className="text-center text-xs text-muted">Memuat ucapan...</p> : null}
        {!loading && items.length === 0 ? (
          <p className="text-center text-sm text-muted">Belum ada ucapan. Jadilah yang pertama.</p>
        ) : null}

        {items.map((wish) => (
          <article key={wish.id} className="rounded-2xl border border-wood/70 bg-elevated/60 p-4">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-full border border-amber/40 text-amber">
                <MessageCircleMore size={14} />
              </span>
              <p className="text-sm font-medium text-cream">{wish.name}</p>
              <span className="ml-auto text-[10px] text-muted">{relativeTime(wish.createdAt)}</span>
            </div>
            <p className="mt-3 whitespace-pre-wrap break-words text-sm leading-6 text-muted">{wish.message}</p>
          </article>
        ))}

        {hasMore && !loading ? (
          <Button variant="ghost" onClick={() => void loadMore()} disabled={loadingMore} className="w-full">
            {loadingMore ? "Memuat..." : "Muat lebih banyak"}
          </Button>
        ) : null}
        {!hasMore && items.length > 0 ? <p className="text-center text-[11px] text-muted">Semua ucapan sudah ditampilkan.</p> : null}
      </div>
    </Section>
  );
}
