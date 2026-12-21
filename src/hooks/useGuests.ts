"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { addGuestNames, deleteGuest, fetchGuests, setGuestSent } from "@/lib/firebase/firestore";
import type { GuestRecord } from "@/types";

export function useGuests() {
  const [guests, setGuests] = useState<GuestRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const reload = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setGuests(await fetchGuests());
    } catch {
      setError("Daftar tamu belum bisa dimuat.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void reload(); }, [reload]);

  const add = useCallback(async (names: string[]) => {
    const count = await addGuestNames(names);
    await reload();
    return count;
  }, [reload]);

  const remove = useCallback(async (id: string) => {
    await deleteGuest(id);
    setGuests((prev) => prev.filter((g) => g.id !== id));
  }, []);

  const toggleSent = useCallback(async (guest: GuestRecord) => {
    const next = !guest.sent;
    await setGuestSent(guest.id, next);
    setGuests((prev) => prev.map((g) => (g.id === guest.id ? { ...g, sent: next } : g)));
  }, []);

  const search = useCallback((query: string) => {
    const q = query.trim().toLowerCase();
    if (!q) return guests;
    return guests.filter((g) => g.name.toLowerCase().includes(q));
  }, [guests]);

  return { guests, loading, error, reload, add, remove, toggleSent, search };
}

export function useGuestSearch(guests: GuestRecord[]) {
  const [query, setQuery] = useState("");
  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? guests.filter((g) => g.name.toLowerCase().includes(q)) : guests;
  }, [guests, query]);
  return { query, setQuery, results };
}
