"use client";

import { useEffect, useState } from "react";
import { LogOut } from "lucide-react";
import { signOutAdmin } from "@/lib/firebase/auth";
import { fetchAdminStats, fetchRecentWishes, fetchRsvps, type AdminStats } from "@/lib/firebase/firestore";
import { relativeTime } from "@/lib/utils/date";
import type { RsvpRecord, WishRecord } from "@/types";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";
import { AdminGate } from "./AdminGate";
import { AdminDashboard } from "./AdminDashboard";
import { GuestLinkBuilder } from "./GuestLinkBuilder";

function AdminContent() {
  const [stats, setStats] = useState<AdminStats>({ rsvpCount: 0, totalGuestsAttending: 0, wishCount: 0 });
  const [rsvps, setRsvps] = useState<RsvpRecord[]>([]);
  const [wishes, setWishes] = useState<WishRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([fetchAdminStats(), fetchRsvps(), fetchRecentWishes(5)])
      .then(([nextStats, nextRsvps, nextWishes]) => {
        if (!active) return;
        setStats(nextStats);
        setRsvps(nextRsvps);
        setWishes(nextWishes);
      })
      .catch(() => { if (active) setError("Data belum bisa dimuat. Segarkan halaman untuk mencoba lagi."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  return (
    <main className="mx-auto w-full max-w-3xl px-5 py-10 pb-24">
      <header className="mb-8 flex items-center justify-between gap-3">
        <div>
          <p className="text-[11px] uppercase tracking-[0.25em] text-amber">Ilham &amp; Diana</p>
          <h1 className="mt-1 font-display text-2xl text-cream">Halaman Admin</h1>
        </div>
        <Button variant="ghost" compact onClick={() => void signOutAdmin()}>
          <LogOut size={15} /> Keluar
        </Button>
      </header>

      {error ? <div className="mb-5"><Notice tone="error">{error}</Notice></div> : null}
      {loading ? <p className="text-sm text-muted">Memuat ringkasan...</p> : null}

      {!loading ? (
        <div className="space-y-8">
          <AdminDashboard stats={stats} rsvps={rsvps} />
          <GuestLinkBuilder />

          <section className="surface-card">
            <h2 className="font-display text-lg text-cream">Ucapan Terbaru</h2>
            <div className="mt-4 space-y-3">
              {wishes.length === 0 ? <p className="text-sm text-muted">Belum ada ucapan.</p> : null}
              {wishes.map((wish) => (
                <div key={wish.id} className="rounded-xl border border-wood/70 bg-night/50 p-4">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium text-cream">{wish.name}</p>
                    <span className="ml-auto text-[10px] text-muted">{relativeTime(wish.createdAt)}</span>
                  </div>
                  <p className="mt-2 break-words text-xs leading-5 text-muted">{wish.message}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      ) : null}
    </main>
  );
}

export function AdminApp() {
  return (
    <AdminGate>
      <AdminContent />
    </AdminGate>
  );
}
