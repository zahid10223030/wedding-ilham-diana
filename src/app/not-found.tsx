import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-5 px-6 text-center">
      <p className="text-[11px] uppercase tracking-[0.3em] text-amber">404</p>
      <h1 className="font-display text-3xl text-cream">Halaman tidak ditemukan</h1>
      <p className="max-w-sm text-sm leading-6 text-muted">
        Tautan yang Anda buka tidak tersedia. Silakan kembali ke undangan utama.
      </p>
      <Link href="/" className="inline-flex min-h-[46px] items-center rounded-xl bg-amber px-6 text-sm font-medium text-night">
        Kembali ke undangan
      </Link>
    </main>
  );
}
