import type { ReactNode } from "react";
import { OrnamentDivider } from "./OrnamentDivider";

interface SectionProps {
  id?: string;
  eyebrow?: string;
  title?: string;
  children: ReactNode;
  className?: string;
}

export function Section({ id, eyebrow, title, children, className = "" }: SectionProps) {
  return (
    <section id={id} className={`section-shell reveal ${className}`}>
      {eyebrow || title ? (
        <header className="mb-8 text-center">
          {eyebrow ? <p className="mb-2 text-[11px] uppercase tracking-[0.3em] text-amber">{eyebrow}</p> : null}
          {title ? <h2 className="section-title">{title}</h2> : null}
          <OrnamentDivider />
        </header>
      ) : null}
      {children}
    </section>
  );
}
