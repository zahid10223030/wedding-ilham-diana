"use client";

import { GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signOut, type User } from "firebase/auth";
import { getAuthClient } from "./client";

const ALLOWED_EMAIL = (process.env.NEXT_PUBLIC_ADMIN_EMAIL ?? "").trim().toLowerCase();

export function isAllowedAdminEmail(email: string | null | undefined): boolean {
  if (!email || !ALLOWED_EMAIL) return false;
  return email.trim().toLowerCase() === ALLOWED_EMAIL;
}

export function observeAuth(callback: (user: User | null) => void): () => void {
  return onAuthStateChanged(getAuthClient(), callback);
}

export async function signInWithGoogle(): Promise<User> {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });
  const result = await signInWithPopup(getAuthClient(), provider);
  return result.user;
}

export async function signOutAdmin(): Promise<void> {
  await signOut(getAuthClient());
}
