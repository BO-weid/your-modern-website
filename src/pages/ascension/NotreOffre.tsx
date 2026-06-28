import { Link } from "react-router-dom";
import { CTAButton, Highlight, PorteCard } from "@/components/ascension/ui";

/*
  ====================================================================
  HUB : NOTRE OFFRE (/notre-offre)
  REFONTE 28/06/2026 (décision Bénédicte) : ce hub redevient SIMPLE — une
  page d'aiguillage claire, pas une longue page de conviction.
    1) le « en une phrase » (Ascension, c'est votre prépa en plus) ;
    2) les TROIS portes d'entrée : accompagnement · matières · résultats.
  Toute la CONVICTION / vision pédagogique qui encombrait ce hub a migré vers
  « Qu'est-ce qu'Ascension ? › Notre vision pédagogique »
  (composant VisionConviction).

  RÈGLES : pas de point en fin de TITRE ; IA invisible ; aucun prix en V1 ;
  bordeaux réservé au bouton « Espace éducatif ».
  ====================================================================
*/

export default function NotreOffreHub() {
  return (
    <>
      {/* ---------- HERO (photo montagne + dégradé navy) — « en une phrase » + 3 blocs ----------
          Consigne Bénédicte (28/06) : les 3 blocs (cartes crème) vivent
          DIRECTEMENT dans le hero bleu marine, sans titre de section. */}
      <section className="relative overflow-hidden bg-navy text-cream">
        <img
          src="/ascension/brand/hero-montagne.jpg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-navy/70"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy via-navy/55 to-navy/60"
        />
        <div className="relative z-10 mx-auto w-full max-w-6xl px-6 py-20 md:py-24">
          <div className="mx-auto max-w-3xl text-center [text-shadow:0_2px_24px_rgba(9,26,41,0.7)]">
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.22em] text-orange-light">
              En une phrase
            </p>
            <h1 className="text-4xl leading-tight md:text-5xl">
              Ascension, c&apos;est{" "}
              <Highlight tone="navy">votre prépa en plus</Highlight>
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-cream/80 md:text-lg">
              Une prépa en ligne qui vient s&apos;ajouter à votre année : du
              premier cours au concours, WeiD reprend avec vous ce qui fait gagner
              des places — la méthode, les annales, l&apos;accompagnement — pour
              viser l&apos;école que vous voulez vraiment.
            </p>
          </div>

          {/* Les 3 blocs (cartes crème) directement sur le bleu marine, sans titre */}
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            <PorteCard
              href="/notre-offre/accompagnement"
              title="L'accompagnement Ascension"
            >
              Concrètement, comment on vous accompagne : le diagnostic, la semaine
              type, les directs, les séminaires et le calendrier de l&apos;année.
            </PorteCard>
            <PorteCard href="/notre-offre/matieres" title="Les matières">
              Mathématiques, anglais, ESH, HGG, philosophie : peu de ressources,
              mais les bonnes, et tenues à jour par de vrais professeurs.
            </PorteCard>
            <PorteCard href="/notre-offre/resultats" title="Les résultats">
              La progression, notre signature : ce que gagnent nos étudiants entre
              le début de l&apos;année et le concours.
            </PorteCard>
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-6">
            <CTAButton href="/nous-rencontrer" variant="primary">
              Prendre rendez-vous pour un entretien
            </CTAButton>
            <Link
              to="/qui-sommes-nous/vision-pedagogique"
              className="text-sm font-semibold text-orange-light underline-offset-4 hover:underline"
            >
              Notre vision pédagogique <span aria-hidden="true">&rarr;</span>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
