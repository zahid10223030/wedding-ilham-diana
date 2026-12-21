import { Instagram } from "lucide-react";
import { weddingConfig } from "@/config/wedding";
import { assetPath } from "@/lib/utils/asset";
import { Section } from "@/components/layout/Section";

export function CoupleSection() {
  return (
    <Section eyebrow="Yang akan menikah" title="Mempelai">
      <div className="grid gap-5 sm:grid-cols-2">
        {weddingConfig.couple.map((person) => (
          <article key={person.name} className="surface-card overflow-hidden p-0 text-center">
            <img src={assetPath(person.photo)} alt={person.fullName} className="h-56 w-full object-cover opacity-90" />
            <div className="p-5">
              <h3 className="font-script text-4xl text-amber-soft">{person.name}</h3>
              <p className="mt-1 text-xs text-muted">{person.role}</p>
              <p className="mt-3 text-sm leading-6 text-cream">{person.fullName}</p>
              <p className="mt-1 text-xs leading-5 text-muted">{person.parents}</p>
              {person.instagram ? (
                <a
                  href={person.instagram}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-4 inline-flex items-center gap-2 text-xs text-amber hover:underline"
                >
                  <Instagram size={14} /> Instagram
                </a>
              ) : null}
            </div>
          </article>
        ))}
      </div>
    </Section>
  );
}
