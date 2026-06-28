import { Link } from "react-router-dom";
import { Section, CTAButton, PorteCard } from "@/components/ascension/ui";
import { TemoignagesAnciens } from "@/components/ascension/TemoignagesAnciens";

/*
  ====================================================================
  HUB : QU'EST-CE QU'ASCENSION ? (/qui-sommes-nous)
  REFONTE 28/06/2026 (consigne Bénédicte) : le hub porte désormais une vraie
  substance — l'angle « des gens qui ont fait le concours » (nos professeurs
  alumni d'HEC…) + les TROIS portes + les VRAIS témoignages d'anciens WeiD,
  tirés en live de la base WeiD (composant TemoignagesAnciens). Plus de renvoi
  externe. Sous-pages :
    - /qui-sommes-nous/vision-pedagogique (histoire + vision, fusionnées)
    - /qui-sommes-nous/equipe-pedagogique (l'équipe, dont Ambroise Soubrier)
    - /qui-sommes-nous/partenariats       (Paideia + Cogitamus)
  ====================================================================
*/
export default function QuiSommesNousHub() {
  return (
    <>
      {/* ---------- HERO (photo WeiD + dégradé navy) — porte les 3 blocs ----------
          Consigne Bénédicte (28/06) : les 3 portes vivent DIRECTEMENT dans le
          bloc bleu marine, sans titre de section « Trois portes ». */}
      <section className="relative overflow-hidden bg-navy text-cream">
        <img
          src="/ascension/brand/histoire-weid.jpg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
        />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-navy/70" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-navy/90 via-navy/65 to-navy/55"
        />
        <div className="relative z-10 mx-auto w-full max-w-6xl px-6 py-20 md:py-24">
          <div className="max-w-3xl [text-shadow:0_2px_24px_rgba(9,26,41,0.6)]">
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.22em] text-orange-light">
              Qu&apos;est-ce qu&apos;Ascension ?
            </p>
            <h1 className="text-3xl leading-tight md:text-4xl">
              Des gens qui ont fait le concours — et qui le font réussir
            </h1>
            <p className="mt-5 max-w-2xl text-sm leading-relaxed text-cream/80 md:text-base">
              WeiD Ascension est porté par les professeurs et l&apos;équipe de la
              prépa WeiD — alumni d&apos;HEC, docteurs, agrégés, diplômés des
              grandes écoles. Ils ont passé et réussi les concours&nbsp;: c&apos;est
              aujourd&apos;hui leur métier de vous y mener. Les mêmes méthodes, les
              mêmes contenus, désormais en ligne.
            </p>
          </div>

          {/* Les 3 blocs (cartes crème) directement sur le bleu marine */}
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            <PorteCard
              href="/qui-sommes-nous/vision-pedagogique"
              title="Notre vision pédagogique"
            >
              D&apos;où vient WeiD, pourquoi Ascension existe, et ce en quoi nous
              croyons : la connaissance avant l&apos;éloquence.
            </PorteCard>
            <PorteCard
              href="/qui-sommes-nous/equipe-pedagogique"
              title="L'équipe pédagogique"
            >
              Vos interlocuteurs à visage découvert : docteurs, agrégés et diplômés
              des grandes écoles, qui écrivent eux-mêmes les contenus.
            </PorteCard>
            <PorteCard
              href="/qui-sommes-nous/partenariats"
              title="Partenariats"
            >
              Paideia pour la culture générale et la philosophie, Cogitamus pour
              les mathématiques : nos partenaires d&apos;excellence.
            </PorteCard>
          </div>
          <div className="mt-8">
            <Link
              to="/notre-offre"
              className="text-sm font-semibold text-orange-light underline-offset-4 hover:underline"
            >
              Découvrir notre offre &rarr;
            </Link>
          </div>
        </div>
      </section>

      {/* ---------- LES TÉMOIGNAGES DES ANCIENS WeiD (live) ---------- */}
      <TemoignagesAnciens />

      {/* ---------- CTA FINAL ---------- */}
      <Section tone="navy-deep">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl md:text-4xl">Rencontrons-nous</h2>
          <p className="mt-4 text-lg text-cream/70">
            Un échange pour voir si Ascension peut faire la différence pour vous.
          </p>
          <div className="mt-8 flex justify-center">
            <CTAButton href="/nous-rencontrer" variant="primary">
              Nous rencontrer
            </CTAButton>
          </div>
        </div>
      </Section>
    </>
  );
}
