"use client";

import { X } from "lucide-react";
import { useEffect } from "react";

interface LightboxProps {
  src: string | null;
  onClose: () => void;
}

export function Lightbox({ src, onClose }: LightboxProps) {
  useEffect(() => {
    if (!src) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [src, onClose]);

  if (!src) return null;
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Foto galeri"
      className="fixed inset-0 z-50 flex items-center justify-center bg-night/95 p-5"
      onClick={onClose}
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Tutup foto"
        className="absolute right-5 top-5 flex h-11 w-11 items-center justify-center rounded-full border border-wood text-cream"
      >
        <X size={20} />
      </button>
      <img src={src} alt="Foto galeri" className="max-h-[85vh] max-w-full object-contain" onClick={(e) => e.stopPropagation()} />
    </div>
  );
}
