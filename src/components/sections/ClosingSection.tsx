import { weddingConfig } from "@/config/wedding";
import { AddToCalendarButton } from "./AddToCalendarButton";
import { Section } from "@/components/layout/Section";

export function ClosingSection() {
  return (
    <Section className="pb-24 text-center">
      <p className="section-body">{weddingConfig.footer.thanks}</p>
      <p className="mt-5 font-script text-4xl text-amber-soft">{weddingConfig.footer.signature}</p>
      <div className="mt-8 flex justify-center">
        <AddToCalendarButton />
      </div>
    </Section>
  );
}
