import { Landmark } from "lucide-react";
import { weddingConfig } from "@/config/wedding";
import { CopyButton } from "@/components/ui/CopyButton";
import { Section } from "@/components/layout/Section";

export function GiftSection() {
  return (
    <Section eyebrow="Amplop digital" title="Hadiah">
      <p className="section-body text-center">{weddingConfig.gift.note}</p>
      <div className="mt-7 space-y-4">
        {weddingConfig.gift.accounts.map((account) => (
          <article key={account.number} className="surface-card flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-amber/50 text-amber">
                <Landmark size={18} />
              </span>
              <div>
                <p className="text-xs uppercase tracking-[0.18em] text-amber">{account.bank}</p>
                <p className="mt-1 font-display text-lg text-cream">{account.number}</p>
                <p className="text-xs text-muted">a.n. {account.holder}</p>
              </div>
            </div>
            <CopyButton value={account.number} label="Salin Nomor" compact />
          </article>
        ))}
      </div>
    </Section>
  );
}
