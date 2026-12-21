"use client";

import { useCallback, useEffect, useState } from "react";
import type { QueryDocumentSnapshot } from "firebase/firestore";
import { fetchWishesPage } from "@/lib/firebase/firestore";
import type { WishRecord } from "@/types";

const PAGE_SIZE = 10;

export function usePaginatedWishes() {
  const [items, setItems] = useState<WishRecord[]>([]);
  const [lastDoc, setLastDoc] = useState<QueryDocumentSnapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [error, setError] = useState("");

  const loadFirst = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const page = await fetchWishesPage(PAGE_SIZE);
      setItems(page.items);
      setLastDoc(page.lastDoc);
      setHasMore(page.items.length === PAGE_SIZE);
    } catch {
      setError("Ucapan belum bisa dimuat. Silakan coba beberapa saat lagi.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { void loadFirst(); }, [loadFirst]);

  const loadMore = useCallback(async () => {
    if (!hasMore || loadingMore || !lastDoc) return;
    setLoadingMore(true);
    try {
      const page = await fetchWishesPage(PAGE_SIZE, lastDoc);
      setItems((prev) => [...prev, ...page.items]);
      setLastDoc(page.lastDoc);
      setHasMore(page.items.length === PAGE_SIZE);
    } catch {
      setError("Gagal memuat ucapan berikutnya.");
    } finally {
      setLoadingMore(false);
    }
  }, [hasMore, lastDoc, loadingMore]);

  const prepend = useCallback((wish: WishRecord) => setItems((prev) => [wish, ...prev]), []);

  return { items, loading, loadingMore, hasMore, error, loadMore, refresh: loadFirst, prepend };
}
