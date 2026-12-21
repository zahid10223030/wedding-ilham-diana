"use client";

import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getCountFromServer,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  startAfter,
  updateDoc,
  where,
  writeBatch,
  type QueryConstraint,
  type QueryDocumentSnapshot,
} from "firebase/firestore";
import { getDb } from "./client";
import type { GuestRecord, RsvpInput, RsvpRecord, WishInput, WishRecord } from "@/types";

const RSVPS = "rsvps";
const WISHES = "wishes";
const GUESTS = "guests";

function toWish(snap: QueryDocumentSnapshot): WishRecord {
  const data = snap.data();
  return {
    id: snap.id,
    name: String(data.name ?? ""),
    message: String(data.message ?? ""),
    isHidden: Boolean(data.isHidden),
    createdAt: data.createdAt,
  };
}

function toRsvp(snap: QueryDocumentSnapshot): RsvpRecord {
  const data = snap.data();
  return {
    id: snap.id,
    name: String(data.name ?? ""),
    attendance: data.attendance ?? "hadir",
    guestCount: Number(data.guestCount ?? 1),
    message: data.message ? String(data.message) : undefined,
    createdAt: data.createdAt,
  };
}

function toGuest(snap: QueryDocumentSnapshot): GuestRecord {
  const data = snap.data();
  return {
    id: snap.id,
    name: String(data.name ?? ""),
    sent: Boolean(data.sent),
    createdAt: data.createdAt,
    updatedAt: data.updatedAt,
  };
}

export async function submitRsvp(input: RsvpInput): Promise<void> {
  await addDoc(collection(getDb(), RSVPS), {
    name: input.name.trim(),
    attendance: input.attendance,
    guestCount: Math.min(5, Math.max(1, Math.trunc(input.guestCount))),
    message: (input.message ?? "").trim(),
    createdAt: serverTimestamp(),
  });
}

export async function submitWish(input: WishInput): Promise<void> {
  await addDoc(collection(getDb(), WISHES), {
    name: input.name.trim(),
    message: input.message.trim(),
    isHidden: false,
    createdAt: serverTimestamp(),
  });
}

export interface WishPage {
  items: WishRecord[];
  lastDoc: QueryDocumentSnapshot | null;
}

/** Semua ucapan bisa diakses via pagination (10 per halaman). */
export async function fetchWishesPage(pageSize = 10, after: QueryDocumentSnapshot | null = null): Promise<WishPage> {
  const constraints: QueryConstraint[] = [
    where("isHidden", "==", false),
    orderBy("createdAt", "desc"),
  ];
  if (after) constraints.push(startAfter(after));
  constraints.push(limit(pageSize));
  const snap = await getDocs(query(collection(getDb(), WISHES), ...constraints));
  return {
    items: snap.docs.map(toWish),
    lastDoc: snap.docs.length > 0 ? snap.docs[snap.docs.length - 1] : null,
  };
}

export interface AdminStats {
  rsvpCount: number;
  totalGuestsAttending: number;
  wishCount: number;
}

export async function fetchAdminStats(): Promise<AdminStats> {
  const db = getDb();
  const [rsvpSnap, wishSnap, rsvpDocs] = await Promise.all([
    getCountFromServer(query(collection(db, RSVPS))),
    getCountFromServer(query(collection(db, WISHES))),
    getDocs(query(collection(db, RSVPS), where("attendance", "==", "hadir"))),
  ]);
  const totalGuestsAttending = rsvpDocs.docs.reduce((sum, snap) => sum + Number(snap.data().guestCount ?? 0), 0);
  return { rsvpCount: rsvpSnap.data().count, wishCount: wishSnap.data().count, totalGuestsAttending };
}

export async function fetchRsvps(): Promise<RsvpRecord[]> {
  const snap = await getDocs(query(collection(getDb(), RSVPS), orderBy("createdAt", "desc")));
  return snap.docs.map(toRsvp);
}

export async function fetchRecentWishes(max = 5): Promise<WishRecord[]> {
  const snap = await getDocs(query(collection(getDb(), WISHES), orderBy("createdAt", "desc"), limit(max)));
  return snap.docs.map(toWish);
}

export async function fetchGuests(): Promise<GuestRecord[]> {
  const snap = await getDocs(query(collection(getDb(), GUESTS), orderBy("createdAt", "desc")));
  return snap.docs.map(toGuest);
}

/** Tambah banyak nama (satu per baris) dalam satu batch. */
export async function addGuestNames(rawNames: string[]): Promise<number> {
  const names = Array.from(
    new Set(
      rawNames
        .map((name) => name.replace(/[\u0000-\u001F\u007F]/g, "").replace(/\s+/g, " ").trim())
        .filter((name) => name.length > 0)
        .slice(0, 100),
    ),
  );
  if (names.length === 0) return 0;
  const db = getDb();
  const batch = writeBatch(db);
  const ref = collection(db, GUESTS);
  for (const name of names) {
    batch.set(doc(ref), { name, sent: false, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
  }
  await batch.commit();
  return names.length;
}

export async function deleteGuest(id: string): Promise<void> {
  await deleteDoc(doc(getDb(), GUESTS, id));
}

export async function setGuestSent(id: string, sent: boolean): Promise<void> {
  await updateDoc(doc(getDb(), GUESTS, id), { sent, updatedAt: serverTimestamp() });
}
