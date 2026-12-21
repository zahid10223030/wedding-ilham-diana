"use client";

import type { ReactNode } from "react";
import { LogIn, LockKeyhole, LogOut } from "lucide-react";
import { signInWithGoogle, signOutAdmin } from "@/lib/firebase/auth";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Notice";

export function AdminGate({ children }: { children: ReactNode }) {
  const { user, loading, isAdmin } = useAuth();

  if (loading) {
    return <div className="flex min-h-svh items-center justify-center text-sm text-muted">Memeriksa akses...</div>;
  }

  if (!user) {
    return (
      <main className="flex min-h-svh flex-col items-center justify-center px-5 py-12 text-center">
        <div className="surface-card w-full max-w-sm">
          <LockKeyhole className="mx-auto text-amber" size={28} />
          <h1 className="mt-4 font-display text-2xl text-cream">Halaman Admin</h1>
          <p className="mt-2 text-xs leading-5 text-muted">
            Halaman ini hanya untuk pemilik undangan. Masuk dengan akun Google yang sudah diizinkan.
          </p>
          <Button className="mt-6 w-full" onClick={() => void signInWithGoogle().catch(() => undefined)}>
            <LogIn size={17} /> Masuk dengan Google
          </Button>
        </div>
      </main>
    );
  }

  if (!isAdmin) {
    return (
      <main className="flex min-h-svh flex-col items-center justify-center px-5 py-12 text-center">
        <div className="surface-card w-full max-w-sm space-y-4">
          <h1 className="font-display text-2xl text-cream">Akses tidak diizinkan</h1>
          <Notice tone="error">Email {user.email} tidak terdaftar sebagai admin undangan ini.</Notice>
          <Button variant="ghost" className="w-full" onClick={() => void signOutAdmin()}>
            <LogOut size={16} /> Keluar
          </Button>
        </div>
      </main>
    );
  }

  return <>{children}</>;
}
