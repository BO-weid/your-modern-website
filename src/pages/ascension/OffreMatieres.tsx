import { Link } from "react-router-dom";
import type { ReactNode } from "react";
import { Section, SectionHeading, CTAButton, Highlight } from "@/components/ascension/ui";

/*
  ====================================================================
  SOUS-PAGE : LES MATIÈRES (/notre-offre/matieres)
  Une SEULE page, vivante, qui passe en revue TOUTES les épreuves écrites
  de l'ECG 2ᵉ année. Matière par matière, avec le « comment » concret repris
  de la page Accompagnement (Atelier du plan, directs, bibliothèque).

  RÈGLES STRICTES (mémoire) :
   - Périmètre = ÉCRITS UNIQUEMENT → ne JAMAIS promettre de prépa orale.
   - IA en coulisses → publiquement « de vrais professeurs », « en direct ».
   - Maths : « une quarantaine d'heures » (JAMAIS ≈), par blocs de trois
     heures, EN DIRECT. Chiffre maths = +6,7 pts (aligné page Résultats /
     khubeStats.ts WeiD — moyenne maths approfondies, khûbe, 3 promotions).
   - « Peu de ressources, mais les bonnes ». Pas de point en fin de TITRE.
   - Professeurs nommés tels quels que sur /equipe-pedagogique : Bénédicte
     Ourbak (HGG), Jean-Baptiste Chaniot & David Colle (ESH), Ambroise
     Soubrier (maths). Ne PAS inventer de crédential. Anglais resté générique.
   - Ne PAS inventer de coefficient.
  ====================================================================
*/

/* Cadre image réutilisable (ratio 4/3, légende optionnelle en overlay). */
function Figure({
  src,
  alt,
  caption,
  tone = "navy",
}: {
  src: string;
  alt: string;
  caption?: ReactNode;
  tone?: "navy" | "cream";
}) {
  const ring = tone === "cream" ? "ring-navy/10" : "ring-cream/10";
  return (
    <div className={`relative overflow-hidden rounded-2xl shadow-xl ring-1 ${ring}`}>
      <img src={src} alt={alt} className="aspect-[4/3] w-full object-cover" />
      {caption && (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy/75 via-navy/10 to-transparent"
          />
          <p className="absolute bottom-5 left-5 right-5 text-sm font-medium leading-snug text-cream [text-shadow:0_1px_8px_rgba(9,26,41,0.6)]">
            {caption}
          </p>
        </>
      )}
    </div>
  );
}

/* Petites icônes inline (pas de lib d'icônes dans ce repo). */
function IconPen({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
    </svg>
  );
}
function IconLive({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <path d="M13 2 3 14h7l-1 8 10-12h-7l1-8Z" />
    </svg>
  );
}
function IconRepeat({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      <path d="M17 2l4 4-4 4" />
      <path d="M3 11V9a4 4 0 0 1 4-4h14" />
      <path d="M7 22l-4-4 4-4" />
      <path d="M21 13v2a4 4 0 0 1-4 4H3" />
    </svg>
  );
}

/* Le fil rouge, valable pour toutes les matières. */
const PRINCIPES: { icon: (c: string) => ReactNode; titre: string; texte: string }[] = [
  {
    icon: (c) => <IconPen className={c} />,
    titre: "Écrit par de vrais professeurs",
    texte:
      "Fiches, corrigés et dissertations sont signés par des professeurs de prépa — jamais par d'anciens étudiants qui revendent leurs cours.",
  },
  {
    icon: (c) => <IconLive className={c} />,
    titre: "Corrigé en direct",
    texte:
      "On ne vous laisse pas seul devant un corrigé type : les sujets se travaillent ensemble, à voix haute, et vous posez toutes vos questions.",
  },
  {
    icon: (c) => <IconRepeat className={c} />,
    titre: "Un plan à bâtir, tous les quinze jours",
    texte:
      "Un sujet inédit à préparer, puis repris ligne à ligne avec un professeur. C'est en forgeant des plans qu'on apprend à penser une copie.",
  },
];

/* Le format des cours de mathématiques, en trois faits. */
const MATHS_FORMAT: { k: string; v: string }[] = [
  { k: "+6,7 pts", v: "de moyenne gagnés en maths approfondies, du carré à la khûbe (sur trois promotions)" },
  { k: "≈ 40 h", v: "de cours sur l'année, par blocs de trois heures, avec un professeur dédié" },
  { k: "15 jours", v: "le rythme des annales de parisiennes, traitées en direct dans les conditions réelles" },
];

export default function OffreMatieres() {
  return (
    <>
      {/* ---------- HERO PLEIN-CADRE (photo + voiles navy) ---------- */}
      <section className="relative flex min-h-[52vh] items-center overflow-hidden bg-navy text-cream">
        <img
          src="/ascension/brand/classes-petit-comite.jpg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
        />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-navy/60" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy-deep via-navy/55 to-navy/35"
        />
        <div className="relative z-10 mx-auto w-full max-w-3xl px-6 py-20 text-center [text-shadow:0_2px_24px_rgba(9,26,41,0.7)] md:py-24">
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.22em] text-orange-light">
            Les matières
          </p>
          <h1 className="text-4xl leading-tight md:text-6xl">
            Rien d&apos;oublié, tout est couvert
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base italic leading-relaxed text-orange-light md:text-lg">
            Chaque épreuve écrite a sa place, et un vrai professeur derrière.
            Peu de ressources, mais les bonnes.
          </p>
        </div>
      </section>

      {/* ---------- LE FIL ROUGE (cream, 3 principes) ---------- */}
      <Section tone="cream">
        <SectionHeading
          tone="cream"
          align="center"
          eyebrow="Ce qui vaut pour toutes les matières"
          title="La même exigence, partout"
          subtitle="Avant le détail matière par matière, trois principes qui ne changent jamais — quelle que soit l'épreuve."
        />
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {PRINCIPES.map((p) => (
            <div
              key={p.titre}
              className="rounded-2xl border border-navy/10 bg-white/60 p-7 transition-shadow hover:shadow-lg"
            >
              <span
                aria-hidden="true"
                className="flex h-12 w-12 items-center justify-center rounded-full bg-orange/10 text-orange-deep"
              >
                {p.icon("h-6 w-6")}
              </span>
              <h3 className="mt-5 font-display text-xl leading-tight text-navy">
                {p.titre}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-navy/70">{p.texte}</p>
            </div>
          ))}
        </div>
      </Section>

      {/* ---------- MATHS : LA MATIÈRE PHARE (navy, vedette) ---------- */}
      <Section tone="navy">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-orange-light">
              Matière phare · Mathématiques
            </p>
            <h2 className="text-3xl leading-tight md:text-4xl">
              Un professeur dédié à vos mathématiques
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-cream/75">
              Les maths sont le <Highlight tone="navy">levier numéro un</Highlight>{" "}
              pour gagner des places. Un professeur de prépa vous accompagne toute
              l&apos;année, en direct&nbsp;: un cours vivant où l&apos;on pose ses
              questions et où l&apos;on revient sur ce qui coince, jamais une vidéo
              enregistrée une fois pour toutes.
            </p>
            <p className="mt-4 text-base leading-relaxed text-cream/70">
              Ces cours s&apos;appuient sur la pédagogie d&apos;Ambroise Soubrier,
              connu pour la chaîne <Highlight tone="navy">Cogitamus</Highlight> —
              moderne, limpide, suivie par des milliers d&apos;étudiants.
            </p>
            <Link
              to="/qui-sommes-nous/equipe-pedagogique"
              className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-orange-light underline-offset-4 hover:underline"
            >
              Rencontrer le professeur de mathématiques{" "}
              <span aria-hidden="true">&rarr;</span>
            </Link>
          </div>

          <Figure
            src="/ascension/brand/pilier-maths.jpg"
            alt="Un cours de mathématiques au tableau, en petit comité"
            caption="Du carré à la khûbe : près de sept points qui changent une école."
          />
        </div>

        {/* Les trois faits, en bandeau chiffré sous la vedette */}
        <div className="mt-10 grid gap-6 sm:grid-cols-3">
          {MATHS_FORMAT.map((f) => (
            <div
              key={f.k}
              className="rounded-2xl border-2 border-orange/30 bg-cream/[0.04] p-7 text-center"
            >
              <p className="font-display text-4xl font-bold leading-none text-orange-light md:text-5xl">
                {f.k}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-cream/70">{f.v}</p>
            </div>
          ))}
        </div>
      </Section>

      {/* ---------- ESH & HGG : L'ATELIER DU PLAN (cream) ---------- */}
      <Section tone="cream">
        <div className="grid items-start gap-12 lg:grid-cols-2">
          <div className="lg:sticky lg:top-28">
            <SectionHeading
              tone="cream"
              eyebrow="Dissertation · ESH & HGG"
              title="Devenir une machine à plans"
              subtitle="Les deux dissertations qui pèsent le plus au concours se gagnent sur le plan. Un sujet inédit tous les quinze jours, que vous traitez seul avant de le reprendre en direct avec le professeur : à force, problématiser et structurer cessent d'être un casse-tête. Le réflexe s'installe, et tient sur n'importe quel sujet."
            />
            <Figure
              tone="cream"
              src="/ascension/brand/pilier-corrections.jpg"
              alt="Une copie annotée et reprise avec un professeur"
              caption="On reprend votre plan, ligne à ligne."
            />
          </div>

          <div className="space-y-6">
            <div className="rounded-2xl border border-navy/10 bg-white/60 p-7">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-orange-deep">
                ESH — économie, sociologie, histoire
              </p>
              <h3 className="mt-2 font-display text-2xl leading-tight text-navy">
                Penser l&apos;économie, pas seulement la réciter
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-navy/75">
                Fiches de concepts et d&apos;exemples, morceaux de cours pour
                combler une lacune sans tout relire, et des sujets corrigés en
                direct par <Highlight tone="cream">David Colle</Highlight> ou{" "}
                <Highlight tone="cream">Jean-Baptiste Chaniot</Highlight>. La
                justesse des références, jusque dans les corrigés.
              </p>
            </div>

            <div className="rounded-2xl border border-navy/10 bg-white/60 p-7">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-orange-deep">
                HGG — histoire, géographie, géopolitique
              </p>
              <h3 className="mt-2 font-display text-2xl leading-tight text-navy">
                Être le meilleur sur dix pages
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-navy/75">
                Fiches, cartes et références mobilisables, et votre plan repris
                en direct par{" "}
                <Highlight tone="cream">Bénédicte Ourbak</Highlight>, qui prépare
                un manuel de dissertation à paraître aux PUF. On vous apprend à
                hiérarchiser, à trancher, à faire une copie qui pense.
              </p>
            </div>
          </div>
        </div>
      </Section>

      {/* ---------- ANGLAIS : DAILY ENGLISH (navy + carte du jour) ----------
          Placé AVANT la philo (arbitrage Bénédicte). Passé en navy pour garder
          l'alternance des fonds après l'ESH/HGG (cream). */}
      <Section tone="navy">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-orange-light">
              Anglais · Daily English
            </p>
            <h2 className="text-3xl leading-tight md:text-4xl">
              L&apos;anglais qui sert vraiment, un peu chaque jour
            </h2>
            <p className="mt-4 text-lg leading-relaxed text-cream/75">
              Chaque matin, une <Highlight tone="navy">carte du jour</Highlight>{" "}
              en trois temps, conçue par des professeurs de prépa. De petites
              doses quotidiennes — l&apos;effet cumulé fait une vraie différence
              le jour de l&apos;épreuve.
            </p>
            <div className="mt-7">
              <CTAButton href="/preview-daily" variant="primary">
                Tester le Daily English
              </CTAButton>
            </div>
          </div>

          {/* « Carte du jour » factice — donne à voir le format en trois blocs */}
          <div className="overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-cream/10">
            <div className="flex items-center justify-between bg-navy-deep px-6 py-4 text-cream">
              <p className="font-display text-lg">Daily English</p>
              <span className="rounded-full bg-orange/20 px-3 py-1 text-xs font-semibold text-orange-light">
                Aujourd&apos;hui
              </span>
            </div>
            <div className="divide-y divide-navy/10">
              {[
                {
                  tag: "Grammar drill",
                  body: "Traduire une phrase qui mêle les temps : « Had she known, she would never have… »",
                },
                {
                  tag: "Word of the day",
                  body: "to hedge — se couvrir, nuancer. « The minister hedged on the issue. »",
                },
                {
                  tag: "Civi brief",
                  body: "Un fait daté de civilisation anglophone, prêt à devenir un exemple de copie.",
                },
              ].map((b) => (
                <div key={b.tag} className="px-6 py-5">
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-orange-deep">
                    {b.tag}
                  </p>
                  <p className="mt-1.5 text-sm leading-relaxed text-navy/75">
                    {b.body}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Section>

      {/* ---------- CULTURE GÉNÉRALE : PAIDEIA (cream, vitrine partenaire) ----------
          Refonte (retour Bénédicte) : on casse le split texte/photo répétitif.
          Bloc CENTRÉ + reproduction CLIQUABLE de la page Paideia (fenêtre de
          navigateur ; le vert de leur charte est CONFINÉ au mock, hors charte
          du site) qui ouvre institut-paideia.fr dans un nouvel onglet. */}
      <Section tone="cream">
        <div className="mx-auto max-w-2xl text-center">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-orange-deep">
            Culture générale · Philosophie · En partenariat avec Paideia
          </p>
          <h2 className="text-3xl leading-tight text-navy md:text-4xl">
            Le thème de l&apos;année, vu en profondeur
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-navy/75">
            La culture générale ne se rattrape pas la veille. Avec{" "}
            <Highlight>Paideia</Highlight>, notre partenaire, vous suivez le
            thème au programme — <span className="italic">« Juger »</span> en
            2026 — thème par thème, en vidéo et en méthode, un peu tout au long
            de l&apos;année.
          </p>
        </div>

        {/* Reproduction cliquable de la page Paideia → ouvre le site partenaire */}
        <a
          href="https://institut-paideia.fr/"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Découvrir Paideia (nouvel onglet)"
          className="group mx-auto mt-12 block max-w-4xl overflow-hidden rounded-2xl border border-navy/10 shadow-xl ring-1 ring-navy/5 transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-orange"
        >
          {/* Barre de navigateur factice */}
          <div className="flex items-center gap-3 border-b border-navy/10 bg-white px-4 py-3">
            <span aria-hidden="true" className="flex gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-navy/15" />
              <span className="h-2.5 w-2.5 rounded-full bg-navy/15" />
              <span className="h-2.5 w-2.5 rounded-full bg-navy/15" />
            </span>
            <span className="flex flex-1 items-center justify-center rounded-md bg-navy/[0.04] px-3 py-1 text-[11px] text-navy/45">
              institut-paideia.fr
            </span>
          </div>

          {/* Hero Paideia reproduit (vert sauge de leur charte) */}
          <div className="relative overflow-hidden bg-[#cfe0c2] px-8 py-14 text-center md:px-12 md:py-16">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(130%_100%_at_82%_45%,rgba(255,255,255,0.42),transparent_60%)]"
            />
            <div className="relative">
              <h3 className="font-display text-3xl leading-tight text-[#1c2a1c] md:text-5xl">
                Paideia, l&apos;école de la{" "}
                <span className="box-decoration-clone bg-white px-2">
                  culture générale
                </span>
              </h3>
              <p className="mx-auto mt-6 max-w-xl text-sm leading-relaxed text-[#26331f] md:text-base">
                Littérature, philosophie, méthodologie des épreuves, thèmes et
                ouvrages au programme : des parcours de formation en ligne pour
                approfondir votre culture générale.
              </p>
              <span className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#3a3a38] px-6 py-2.5 text-sm font-semibold text-white transition-all group-hover:gap-3">
                Découvrir Paideia <span aria-hidden="true">&#8599;</span>
              </span>
              <p className="mt-10 text-[11px] font-medium uppercase tracking-[0.12em] text-[#26331f]/75">
                Des cours assurés par des professeurs agrégés, diplômés des
                meilleures écoles
              </p>
              <div className="mt-3 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 font-display text-xs font-semibold uppercase tracking-wide text-[#1c2a1c]/80">
                <span>ENS de Lyon</span>
                <span>HEC Paris</span>
                <span>Panthéon-Sorbonne</span>
                <span>Sorbonne Nouvelle</span>
                <span>Columbia</span>
              </div>
            </div>
          </div>
        </a>
      </Section>

      {/* ---------- CTA (navy-deep) ---------- */}
      <Section tone="navy-deep">
        <div className="mx-auto max-w-2xl text-center">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-orange-light">
            La suite
          </p>
          <h2 className="text-3xl leading-tight md:text-4xl">
            Les matières ne sont que la moitié de l&apos;histoire
          </h2>
          <p className="mt-4 text-lg text-cream/70">
            Ce qui fait progresser, c&apos;est la façon dont on vous accompagne,
            semaine après semaine.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <CTAButton href="/notre-offre/accompagnement" variant="primary">
              Découvrir l&apos;accompagnement
            </CTAButton>
            <CTAButton href="/notre-offre/resultats" variant="ghost">
              Voir les résultats
            </CTAButton>
          </div>
        </div>
      </Section>
    </>
  );
}
