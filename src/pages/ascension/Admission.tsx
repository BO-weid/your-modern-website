import { Link } from "react-router-dom";
import { Section, SectionHeading, CTAButton, LinkCard } from "@/components/ascension/ui";

/*
  ====================================================================
  HUB : ADMISSION (/admission)
  Page d'APERÇU + menu. Renvoie vers les 3 sous-pages (consigne Bénédicte) :
    - /admission/je-suis-carre        (parcours du carré — 1er concours)
    - /admission/je-suis-cube         (parcours du cube — second concours)
    - /admission/processus-admission  (« Comment nous rejoindre » — page allégée)
  RÈGLES (décisions Bénédicte, V1 — 08/06) :
   - PAS de processus lourd ni de prix affiché : tout renvoie à un entretien
     de quarante-cinq minutes → /nous-rencontrer. On donne le prix en 1-1.
   - Tunnel : échange → lien de paiement envoyé À LA MAIN → accès par mail.
     AUCUN paiement en ligne. Inscription validée manuellement.
   - PAS d'effectif limité → NE JAMAIS dire « places limitées ».
   - V1 : l'onglet « Le programme » est caché → ne PAS lier vers /le-programme.
  ====================================================================
*/
export default function AdmissionHub() {
  return (
    <>
      <Section tone="navy">
        <SectionHeading
          eyebrow="Admission"
          title="Vous savez où vous voulez aller. Voyons comment vous y conduire"
          subtitle="Carré ou khûbe, votre année ne sera pas la même : le rendez-vous initial sert à établir ensemble vos objectifs pour le concours"
        />
      </Section>

      <Section tone="cream">
        <div className="grid gap-6 md:grid-cols-3">
          <LinkCard tone="cream" href="/admission/je-suis-carre" title="Je suis carré">
            Vous entrez en deuxième année et vous visez haut. Ascension vous y emmène
          </LinkCard>
          <LinkCard tone="cream" href="/admission/je-suis-cube" title="Je suis khûbe">
            Vous retentez le concours pour obtenir une meilleure école. Comment transformer l'échec passé en réussite future
          </LinkCard>
          <LinkCard
            tone="cream"
            href="/admission/processus-admission"
            title="Comment nous rejoindre"
          >
            Prenez rendez-vous pour discuter de votre situation et voir comment l'accomagnement Ascension vous ouvre les portes de l'école de vos ambitions
          </LinkCard>
        </div>
        <div className="mt-10 flex flex-wrap items-center gap-6">
          <CTAButton href="/nous-rencontrer" variant="primary">
            Nous rencontrer
          </CTAButton>
          <Link
            to="/temoignages"
            className="text-sm font-semibold text-orange-deep underline-offset-4 hover:underline"
          >
            Lire les témoignages &rarr;
          </Link>
        </div>
      </Section>
    </>
  );
}
