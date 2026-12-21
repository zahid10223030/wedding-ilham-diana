import { weddingConfig } from "@/config/wedding";
import { Section } from "@/components/layout/Section";

export function GreetingSection() {
  const { sundanese, body, quote } = weddingConfig.opening;
  return (
    <Section eyebrow="Assalamu’alaikum" title="Ucapan Syukur">
      <p className="font-display text-lg italic text-amber-soft">{sundanese}</p>
      <p className="section-body">{body}</p>
      <blockquote className="mt-6 border-l-2 border-amber/60 pl-5 font-display text-base italic leading-8 text-cream/90">
        {quote}
      </blockquote>
    </Section>
  );
}
