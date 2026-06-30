import { Section, SectionHeading } from "@/components/ascension/ui";
import { DailyEnglishPreview } from "@/components/ascension/DailyEnglishPreview";

export default function PreviewDailyPage() {
  return (
    <Section tone="navy-deep" className="min-h-screen">
      <SectionHeading
        eyebrow="Aperçu plateforme"
        title="Votre Daily English"
        subtitle="5 minutes par jour. 270 jours. Reformulation, vocabulaire, grammaire — calibré sur l'épreuve ELVi et conçu par Charlotte Audiard, professeur WeiD en carré et khûbe."
        align="center"
        tone="navy-deep"
      />
      <div className="mt-14">
        <DailyEnglishPreview />
      </div>
    </Section>
  );
}
