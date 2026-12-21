"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, MessageSquareText, Plus, Search, Send, Trash2 } from "lucide-react";
import { weddingConfig } from "@/config/wedding";
import { buildGuestLink, buildWhatsAppLink } from "@/lib/utils/guest";
import { copyText } from "@/lib/utils/clipboard";
import { useGuestSearch, useGuests } from "@/hooks/useGuests";
import { Button } from "@/components/ui/Button";
import { Field, Input, Textarea } from "@/components/ui/Input";
import { Notice } from "@/components/ui/Notice";

const TEMPLATE_KEY = "wedding-message-template";

function getSiteUrl(): string {
  const site = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
  const base = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").replace(/\/$/, "");
  return base && !site.endsWith(base) ? `${site}${base}` : site;
}

export function GuestLinkBuilder() {
  const { guests, loading, error, add, remove, toggleSent } = useGuests();
  const { query, setQuery, results } = useGuestSearch(guests);
  const siteUrl = useMemo(getSiteUrl, []);
  const [rawNames, setRawNames] = useState("");
  const [template, setTemplate] = useState(weddingConfig.wishes.defaultTemplate);
  const [templateSaved, setTemplateSaved] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const saved = window.localStorage.getItem(TEMPLATE_KEY);
    if (saved) setTemplate(saved);
  }, []);

  function messageFor(name: string): string {
    const link = buildGuestLink(siteUrl, name);
    return template.replaceAll("{nama}", name).replaceAll("{link}", link);
  }

  async function handleAdd() {
    if (busy) return;
    setBusy(true);
    setFeedback("");
    try {
      const names = rawNames.split(/\r?\n/);
      const count = await add(names);
      setRawNames("");
      setFeedback(count > 0 ? `${count} nama berhasil ditambahkan.` : "Belum ada nama yang bisa ditambahkan.");
    } catch {
      setFeedback("Gagal menyimpan daftar tamu. Silakan coba lagi.");
    } finally {
      setBusy(false);
    }
  }

  function saveTemplate() {
    window.localStorage.setItem(TEMPLATE_KEY, template);
    setTemplateSaved(true);
    window.setTimeout(() => setTemplateSaved(false), 1600);
  }

  return (
    <section className="space-y-5">
      <div className="surface-card space-y-5">
        <div>
          <h2 className="font-display text-lg text-cream">Buat Link Tamu</h2>
          <p className="mt-1 text-xs leading-5 text-muted">
            Ketik satu nama atau tempel banyak nama (satu nama per baris). Link personal dibuat otomatis.
          </p>
        </div>

        <Field label="Daftar nama">
          <Textarea
            value={rawNames}
            onChange={(e) => setRawNames(e.target.value)}
            placeholder={"Contoh:\nBapak Ahmad\nIbu Sari\nRizky Pratama"}
            className="min-h-[130px]"
          />
        </Field>

        <Button onClick={() => void handleAdd()} disabled={busy || !rawNames.trim()} className="w-full">
          <Plus size={16} /> {busy ? "Menyimpan..." : "Tambah ke Daftar"}
        </Button>

        {feedback ? <Notice>{feedback}</Notice> : null}
      </div>

      <div className="surface-card space-y-4">
        <h2 className="font-display text-lg text-cream">Template Pesan Undangan</h2>
        <Field label="Pesan WhatsApp" hint="Gunakan {nama} untuk nama tamu dan {link} untuk tautan undangan.">
          <Textarea value={template} onChange={(e) => setTemplate(e.target.value)} className="min-h-[150px]" />
        </Field>
        <Button variant="secondary" onClick={saveTemplate} className="w-full">
          <Check size={16} /> {templateSaved ? "Template tersimpan" : "Simpan Template"}
        </Button>
      </div>

      <div className="surface-card space-y-4">
        <h2 className="font-display text-lg text-cream">Daftar Tamu</h2>
        <div className="relative">
          <Search className="absolute left-3 top-3.5 text-muted" size={16} />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari nama tamu..."
            className="pl-9"
          />
        </div>

        {error ? <Notice tone="error">{error}</Notice> : null}
        {loading ? <p className="text-xs text-muted">Memuat daftar tamu...</p> : null}
        {!loading && results.length === 0 ? <p className="text-sm text-muted">Belum ada tamu tersimpan.</p> : null}

        <div className="space-y-3">
          {results.map((guest) => {
            const link = buildGuestLink(siteUrl, guest.name);
            const message = messageFor(guest.name);
            return (
              <article key={guest.id} className="rounded-xl border border-wood/70 bg-night/50 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="break-words text-sm font-medium text-cream">{guest.name}</p>
                    <p className="mt-1 truncate text-[10px] text-muted">{link}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm(`Hapus ${guest.name} dari daftar tamu?`)) void remove(guest.id);
                    }}
                    aria-label={`Hapus ${guest.name}`}
                    className="shrink-0 rounded-lg border border-danger/40 p-2 text-danger"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
                  <Button variant="secondary" compact onClick={() => void copyText(link).then(() => undefined)}>
                    Salin link
                  </Button>
                  <Button variant="secondary" compact onClick={() => void copyText(message).then(() => undefined)}>
                    Salin pesan
                  </Button>
                  <a
                    href={buildWhatsAppLink(message)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex min-h-[38px] items-center justify-center gap-2 rounded-xl bg-amber px-3 text-xs font-medium text-night"
                  >
                    <Send size={14} /> WhatsApp
                  </a>
                </div>

                <label className="mt-4 flex items-center gap-3 text-xs text-muted">
                  <input
                    type="checkbox"
                    checked={guest.sent}
                    onChange={() => void toggleSent(guest)}
                    className="h-5 w-5 accent-amber"
                  />
                  <span className="flex items-center gap-2">
                    <MessageSquareText size={14} className={guest.sent ? "text-amber" : ""} />
                    {guest.sent ? "Sudah dikirim" : "Belum dikirim"}
                  </span>
                </label>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
