"use client";

import { useState } from "react";
import { weddingConfig } from "@/config/wedding";
import { assetPath } from "@/lib/utils/asset";
import { Section } from "@/components/layout/Section";
import { Lightbox } from "@/components/ui/Lightbox";

export function GallerySection() {
  const [active, setActive] = useState<string | null>(null);
  return (
    <Section eyebrow="Beberapa momen" title="Galeri">
      <div className="grid grid-cols-2 gap-3">
        {weddingConfig.gallery.map((image, index) => {
          const src = assetPath(image);
          return (
            <button key={image} type="button" onClick={() => setActive(src)} className="aspect-square overflow-hidden rounded-xl border border-wood">
              <img src={src} alt={`Foto ${index + 1}`} loading="lazy" className="h-full w-full object-cover transition duration-500 hover:scale-105 hover:opacity-90" />
            </button>
          );
        })}
      </div>
      <Lightbox src={active} onClose={() => setActive(null)} />
    </Section>
  );
}
