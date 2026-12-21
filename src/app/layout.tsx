import type { Metadata } from "next";
import type { ReactNode } from "react";
import { weddingConfig } from "@/config/wedding";
import { fontVariables } from "@/lib/theme/fonts";
import { GrainOverlay } from "@/components/ui/GrainOverlay";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: weddingConfig.meta.title,
  description: weddingConfig.meta.description,
  openGraph: {
    title: weddingConfig.meta.title,
    description: weddingConfig.meta.description,
    images: [weddingConfig.meta.ogImage],
    type: "website",
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id" className={fontVariables}>
      <body>
        {children}
        <GrainOverlay />
      </body>
    </html>
  );
}
