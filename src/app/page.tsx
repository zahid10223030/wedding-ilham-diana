import { Suspense } from "react";
import { WeddingApp } from "@/components/WeddingApp";

export default function HomePage() {
  return (
    <Suspense fallback={<div className="flex min-h-svh items-center justify-center text-sm text-muted">Memuat undangan...</div>}>
      <WeddingApp />
    </Suspense>
  );
}
