import { Link } from "react-router-dom";
import { usePageTitle } from "@/lib/ascension/usePageTitle";
import { Section, SectionHeading } from "@/components/ascension/ui";

/*
  ====================================================================
  SOUS-PAGE : L'HISTOIRE DE WeiD (/qui-sommes-nous/histoire-weid)
  Renvoie vers la page « Notre Histoire » du site de la prépa WeiD
  (weid.education/notre-histoire) — la maison-mère dont Ascension reprend
  la méthode et l'équipe.

  STOPGAP (juin 2026) = CARTE-LIEN, on n'embarque PLUS le site WeiD.
  Décision Bénédicte après plusieurs essais d'iframe recadrée : un embed
  cross-origin ne se laisse PAS recadrer proprement (le hero WeiD est
  dimensionné en `vh` → il enfle avec la hauteur de l'iframe ; pas d'ancre
  vers « La rencontre » ; au-delà de ~16 000 px le navigateur ne composite
  plus → témoignages blancs). Bref : « démarrer à La rencontre, non
  cliquable, jusqu'aux témoignages » est INFAISABLE tant que WeiD est un
  site séparé.

  ⤳ À LA FUSION DES REPOS (même origine) : on remplacera cette carte par un
  rendu NATIF de la tranche « La rencontre → Témoignages » directement dans
  notre coque (mêmes composants, plus d'iframe).

  En attendant : un beau bloc navy qui ouvre la vraie page dans un nouvel
  onglet (aperçu = vrai hero de la page + fausse barre de navigateur, même
  idiome que /temoignages). Propre, premium, zéro bug.
  ====================================================================
*/

const WEID_HISTOIRE_URL = "https://weid.education/notre-histoire";

export default function QuiHistoireWeiD() {
  usePageTitle("L’histoire de WeiD — WeiD Ascension");

  return (
    <>
      {/* ---------- INTRO + CARTE-LIEN (navy) ---------- */}
      <Section tone="navy">
        {/* Fil d'Ariane vers la page Histoire d'Ascension */}
        <Link
          to="/qui-sommes-nous/vision-pedagogique"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-orange-light underline-offset-4 hover:underline"
        >
          <span aria-hidden="true">&larr;</span> Notre vision pédagogique
        </Link>

        <div className="mt-6">
          <SectionHeading
            eyebrow="Qui sommes-nous"
            title="L’histoire de WeiD"
            subtitle="Avant Ascension, il y a WeiD : la prépa dont nous reprenons la méthode et l’équipe. Son histoire est racontée sur son site — nous vous y emmenons."
          />
        </div>

        {/* Carte entièrement cliquable → ouvre la vraie page WeiD (nouvel onglet) */}
        <a
          href={WEID_HISTOIRE_URL}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Lire l’histoire complète de WeiD sur weid.education (nouvel onglet)"
          className="group mt-12 grid overflow-hidden rounded-3xl border border-cream/15 bg-cream/[0.04] transition-colors hover:border-orange/60 hover:bg-cream/[0.07] md:grid-cols-2"
        >
          {/* Aperçu : vrai hero de la page + fausse barre de navigateur */}
          <div className="relative aspect-[16/10] overflow-hidden md:aspect-auto md:h-full md:min-h-[20rem]">
            <div className="absolute inset-x-0 top-0 z-20 flex items-center gap-3 bg-navy-deep/85 px-4 py-2.5 backdrop-blur">
              <span aria-hidden="true" className="flex gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-orange/60" />
                <span className="h-2.5 w-2.5 rounded-full bg-cream/25" />
                <span className="h-2.5 w-2.5 rounded-full bg-cream/15" />
              </span>
              <span className="truncate rounded-md bg-cream/10 px-2.5 py-1 text-xs text-cream/60">
                weid.education/notre-histoire
              </span>
            </div>
            <img
              src="/ascension/brand/histoire-weid.jpg"
              alt="Inauguration de WeiD — l’équipe et les premières promotions réunies"
              className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-navy-deep via-navy-deep/40 to-navy-deep/10"
            />
            <div className="absolute inset-x-0 bottom-0 p-6 md:p-8">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-orange-light">
                WeiD
              </p>
              <p className="mt-2 font-display text-2xl leading-tight text-cream md:text-3xl">
                Notre Histoire
              </p>
            </div>
          </div>

          {/* Texte + bouton */}
          <div className="flex flex-col justify-center p-8 md:p-10">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-orange-light">
              Sur le site de la prépa
            </p>
            <h2 className="mt-3 text-2xl leading-tight text-cream md:text-3xl">
              Raisons profondes, rencontres humaines
            </h2>
            <p className="mt-4 text-base leading-relaxed text-cream/70">
              La rencontre de deux montagnards, une conviction sur la
              transmission, les premières promotions : tout est raconté, de{" "}
              <strong className="font-semibold text-orange-light">
                « La rencontre »
              </strong>{" "}
              jusqu’aux témoignages des étudiants.
            </p>
            <span className="mt-6 inline-flex items-center gap-2 self-start rounded-full bg-orange px-6 py-3 text-sm font-semibold text-navy transition-colors group-hover:bg-orange-light">
              Lire l’histoire complète sur weid.education
              <span
                aria-hidden="true"
                className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              >
                &#8599;
              </span>
            </span>
          </div>
        </a>
      </Section>

      {/* ---------- PIED DE PAGE : on ramène vers notre offre (navy-deep) ---------- */}
      <section className="bg-navy-deep text-cream">
        <div className="mx-auto max-w-3xl px-6 py-16 text-center md:py-20">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-orange-light">
            L’histoire de WeiD
          </p>
          <h2 className="mt-3 text-2xl leading-tight md:text-3xl">
            De cette histoire est née une méthode
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-cream/75">
            WeiD a posé les fondations&nbsp;; Ascension les prolonge en ligne,
            pour porter cette connaissance au plus grand nombre.
          </p>
          <div className="mt-8 flex justify-center">
            <Link
              to="/notre-offre/accompagnement"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-orange px-8 py-4 text-base font-semibold text-navy transition-colors hover:bg-orange-light"
            >
              Découvrir l&rsquo;accompagnement Ascension
              <span aria-hidden="true">&rarr;</span>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
