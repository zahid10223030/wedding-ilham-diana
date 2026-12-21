import { weddingConfig } from "@/config/wedding";
import { Section } from "@/components/layout/Section";

export function LoveStorySection() {
  return (
    <Section eyebrow="Perjalanan kami" title="Love Story">
      <ol className="relative space-y-7 border-l border-wood pl-6">
        {weddingConfig.loveStory.map((item) => (
          <li key={item.year} className="relative">
            <span className="absolute -left-[31px] top-1.5 h-3 w-3 rotate-45 border border-amber bg-night" />
            <p className="text-[11px] uppercase tracking-[0.25em] text-amber">{item.year}</p>
            <h3 className="mt-1 font-display text-lg text-cream">{item.title}</h3>
            <p className="mt-2 text-sm leading-6 text-muted">{item.description}</p>
          </li>
        ))}
      </ol>
    </Section>
  );
}
