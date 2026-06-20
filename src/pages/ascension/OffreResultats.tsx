import { Link } from "react-router-dom";
import { Section, SectionHeading, CTAButton, Card } from "@/components/ascension/ui";
import { StudentResultCard } from "@/components/ascension/StudentResultCard";
import { useKhubeResults } from "@/lib/ascension/studentResults";

/*
  ====================================================================
  SOUS-PAGE : LES RÉSULTATS (/notre-offre/resultats)
  Angle (consigne Bénédicte) = mettre en valeur NOS PROGRÈS SUR LA KHÛBE
  et LE BÉNÉFICE DE L'ACCOMPAGNEMENT. Repris des pages « Nos résultats »
  et « La khûbe sur-mesure » du site WeiD principal (versions juin 2026).

  REFONTE VISUELLE (juin 2026) — la 1ʳᵉ version « ne faisait pas rêver ».
  On reprend les codes des belles pages (accueil + site WeiD) :
   - HERO PLEIN-CADRE photo + voiles navy (au lieu d'un hero texte plat) ;
   - un GROS CHIFFRE « 71 % » en carte navy dramatique sur fond crème ;
   - les maths EN VEDETTE : carte dégradée + pastille de progression, gros
     16,3/20, puis deux cartes +7 / +6 à fortes bordures orange ;
   - cartes khûbe live + survol qui soulève ; ton plus chaud (« Ils ont
     progressé avec WeiD », « une opportunité, pas un rattrapage »).

  Cadrage HONNÊTE : ce sont les résultats de la prépa WeiD ; Ascension en
  reprend la méthode et l'accompagnement, désormais en ligne.

  Les CARTES khûbe individuelles sont les VRAIES données, lues en direct
  sur le Supabase WeiD (cf. src/lib/studentResults.ts) avec instantané de
  secours → la page s'affiche toujours, même hors-ligne.

  CHIFFRES (source : src/data/khubeStats.ts du site WeiD) :
   - maths approfondies khûbe : +7 pts (épreuve parisienne), +6,7 sur 3 promos
   - maths appliquées khûbe   : +6 pts
   - moyenne au concours en maths appro : 16,3/20 (sur 3 promotions)
  Progression = écart de note entre la 2ᵉ année et la khûbe (épreuve ESSEC/HEC).

  RÈGLES : pas de point en fin de TITRE ; IA invisible (« travaillé avec un
  professeur ») ; aucun prix ; orange = NOTRE valeur ; bordeaux réservé.
  ====================================================================
*/

// Petite flèche montante pour les pastilles de progression (pas de lucide ici).
function TrendUp({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M3 17l6-6 4 4 8-8" />
      <path d="M17 7h4v4" />
    </svg>
  );
}

// Premières admissibilités de la promotion khûbe en cours (texte officiel WeiD).
const TRAJECTOIRES_2026 = [
  {
    initiale: "S.",
    statut: "Admissible en parisienne",
    gains: "+11 maths II · +9,5 maths I · +7 lettres-philo · +4 ESH (HEC/ESSEC)",
  },
  {
    initiale: "R.",
    statut: "Admissible en parisienne",
    gains: "+11 maths I · +5 maths II · +4 géopolitique HEC",
  },
  {
    initiale: "M.",
    statut: "Admissible en parisienne",
    gains: "+10 maths I · +7 lettres-philo · +7 espagnol · +6 synthèse",
  },
];

// Les deux progressions maths (cartes secondaires sous la vedette 16,3/20).
const MATHS_PROGRESSION = [
  {
    value: "+7",
    label: "points gagnés en maths approfondies",
    detail: "épreuve parisienne (ESSEC/HEC) · +6,7 de moyenne sur trois promotions",
  },
  {
    value: "+6",
    label: "points gagnés en maths appliquées",
    detail: "épreuve parisienne (ESSEC/HEC)",
  },
];

export default function OffreResultats() {
  const khubes = useKhubeResults(6);
  // Le « saut » : ceux dont on connaît l'école de départ → l'avant/après parle
  // de lui-même (école par défaut ou échec d'un an → l'école visée).
  const leaps = khubes.filter((s) => s.before_description).slice(0, 3);

  return (
    <>
      {/* ---------- HERO PLEIN-CADRE (photo + voiles navy) ---------- */}
      <section className="relative flex min-h-[60vh] items-center overflow-hidden bg-navy text-cream">
        <img
          src="/ascension/brand/accompagnement-semaine.jpg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-[center_30%]"
        />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-navy/55" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy-deep via-navy/55 to-navy/30"
        />
        <div className="relative z-10 mx-auto w-full max-w-3xl px-6 py-24 text-center md:py-32">
          <div className="[text-shadow:0_2px_24px_rgba(9,26,41,0.7)]">
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.22em] text-orange-light">
              Nos résultats
            </p>
            <h1 className="text-4xl leading-tight md:text-6xl">
              Ils ont intégré l&apos;école de leurs rêves
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg text-cream/85 md:text-xl">
              Partis d&apos;une école par défaut, ou d&apos;une première tentative
              manquée, nos khûbes ont rejoint l&apos;école qu&apos;ils visaient
              vraiment. Pas par sélection&nbsp;: par la progression. C&apos;est
              elle, exactement, que vise notre accompagnement.
            </p>
          </div>
        </div>
      </section>

      {/* ---------- LE SAUT : AVANT → APRÈS (cream, live Supabase) ---------- */}
      {leaps.length > 0 && (
        <Section tone="cream">
          <SectionHeading
            tone="cream"
            eyebrow="Le saut"
            title="Là où ils étaient, là où ils sont arrivés"
            subtitle="Des trajectoires réelles de nos khûbes : l'école de départ, et celle qu'ils ont intégrée une année plus tard. La preuve qu'une place se gagne."
          />
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {leaps.map((s) => (
              <div
                key={s.id}
                className="flex flex-col items-center rounded-2xl border border-navy/10 bg-white p-7 text-center shadow-sm transition duration-200 hover:-translate-y-1 hover:border-orange/30 hover:shadow-lg"
              >
                <p className="text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-navy/45">
                  Au départ
                </p>
                <p className="mt-1 text-sm leading-snug text-navy/70">
                  {s.before_description}
                </p>
                <span
                  aria-hidden="true"
                  className="my-4 flex h-9 w-9 items-center justify-center rounded-full bg-orange/15 text-orange-deep"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-4 w-4"
                  >
                    <path d="M12 5v14M5 12l7 7 7-7" />
                  </svg>
                </span>
                <p className="text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-orange-deep">
                  Une khûbe plus tard
                </p>
                <p className="mt-1 font-display text-3xl leading-none text-navy">
                  {s.school_integrated}
                </p>
                <p className="mt-3 text-sm font-semibold text-navy/80">
                  {s.student_name} · khûbe {s.year}
                </p>
              </div>
            ))}
          </div>
          <p className="mt-6 text-xs text-navy/50">
            Trajectoires communiquées par les étudiants de la prépa WeiD.
            Ascension en porte la méthode et l&apos;accompagnement, désormais en
            ligne.
          </p>
        </Section>
      )}

      {/* ---------- LA KHÛBE : LES MATHS EN VEDETTE (navy) ----------
          Remontée ENTRE « Le saut » et « Le bénéfice » (consigne Bénédicte,
          juin 2026) : cette section navy « coupe » deux blocs crème et place la
          progression maths juste après les trajectoires avant→après. */}
      <Section tone="navy">
        <SectionHeading
          eyebrow="La khûbe, notre démonstration"
          title="En mathématiques, des progressions spectaculaires"
          subtitle="La khûbe — l'année où l'on retente le concours — est le meilleur révélateur de l'accompagnement : on y mesure, noir sur blanc, l'écart entre la deuxième année et l'épreuve."
        />

        {/* La VEDETTE : 16,3/20 dans une carte dégradée premium */}
        <div className="mt-10 overflow-hidden rounded-3xl border-2 border-orange/45 bg-gradient-to-br from-orange/20 via-navy-deep to-navy-deep p-8 text-center shadow-2xl md:p-12">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-orange-light/90 md:text-sm">
            Maths approfondies · épreuve parisienne (ESSEC/HEC)
          </p>
          <div className="mt-4 font-display text-7xl font-bold leading-none text-orange-light tabular-nums md:text-8xl">
            16,3
            <span className="align-top text-3xl text-orange-light/80 md:text-4xl">
              /20
            </span>
          </div>
          <span className="mt-5 inline-flex items-center gap-2 rounded-full bg-orange/15 px-4 py-1.5 text-sm font-semibold text-orange-light">
            <TrendUp className="h-4 w-4" />
            +6,7 pts de progression moyenne sur trois promotions
          </span>
          <p className="mx-auto mt-5 max-w-md text-sm text-cream/60">
            La moyenne de nos khûbes au concours, à l&apos;épreuve où les voies
            approfondies jouent leur plus gros coefficient.
          </p>
        </div>

        {/* Les deux progressions, en cartes à forte bordure */}
        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          {MATHS_PROGRESSION.map((stat) => (
            <div
              key={stat.label}
              className="rounded-3xl border-2 border-orange/30 bg-cream/[0.04] p-8 text-center"
            >
              <div className="font-display text-6xl font-bold leading-none text-orange-light tabular-nums md:text-7xl">
                {stat.value}
              </div>
              <p className="mt-3 text-base font-semibold text-cream">
                {stat.label}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-cream/55">
                {stat.detail}
              </p>
            </div>
          ))}
        </div>

        <p className="mt-8 max-w-2xl text-sm leading-relaxed text-cream/55">
          Progression&nbsp;= écart de note entre la deuxième année et la khûbe, à
          l&apos;épreuve parisienne (ESSEC/HEC). Mathématiques&nbsp;: +6,7&nbsp;points
          de moyenne sur trois promotions (2024-2026).
        </p>
      </Section>

      {/* ---------- LE BÉNÉFICE DE L'ACCOMPAGNEMENT (cream) ---------- */}
      <Section tone="cream">
        <SectionHeading
          tone="cream"
          eyebrow="Le bénéfice de l'accompagnement"
          title="On ne recrute pas des classements, on fait progresser"
          subtitle="Les résultats de la prépa WeiD ne viennent pas d'un recrutement d'élite, mais d'un accompagnement de proximité. C'est cette méthode qu'Ascension porte en ligne."
        />

        {/* Gros chiffre « 71 % » — carte navy dramatique sur fond crème */}
        <div className="mt-10 overflow-hidden rounded-3xl border border-navy/10 bg-navy-deep p-8 text-cream shadow-xl md:p-10">
          <div className="flex flex-col items-center gap-5 text-center md:flex-row md:gap-9 md:text-left">
            <span className="font-display text-6xl font-bold leading-none text-orange-light tabular-nums md:text-8xl">
              71&nbsp;%
            </span>
            <p className="max-w-xl text-lg leading-snug text-cream/90 md:text-xl">
              de nos{" "}
              <strong className="font-semibold text-orange-light">
                admissibles 2026 en parisienne
              </strong>{" "}
              n&apos;avaient pas obtenu la mention{" "}
              <strong className="font-semibold text-cream">Très&nbsp;Bien</strong>{" "}
              au baccalauréat. Une trajectoire se construit — elle ne se
              présélectionne pas.
            </p>
          </div>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          <Card tone="cream" title="Un cadre resserré">
            Un professeur qui connaît chaque étudiant, revient sur ce qui coince
            et ne laisse personne décrocher — semaine après semaine.
          </Card>
          <Card tone="cream" title="Du sur-mesure">
            On identifie les matières, parfois les chapitres, qui vous feront
            gagner des places, et on y concentre l&apos;effort.
          </Card>
          <Card tone="cream" title="La progression pour boussole">
            On ne regarde pas une moyenne de départ : on mesure le chemin
            parcouru jusqu&apos;au jour de l&apos;épreuve.
          </Card>
        </div>
      </Section>

      {/* ---------- LES VRAIES CARTES KHÛBE (navy, live Supabase) ----------
          Passée en MARINE (consigne Bénédicte, juin 2026 : « trop de crème »).
          Les cartes restent blanches (StudentResultCard porte text-navy) →
          elles ressortent sur le fond navy. */}
      <Section tone="navy">
        <SectionHeading
          eyebrow="Nos khûbes"
          title="Ils ont progressé avec WeiD"
          subtitle="Des trajectoires réelles : l'école atteinte, et les points gagnés matière par matière une fois accompagnés."
        />
        <div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {khubes.map((student) => (
            <StudentResultCard key={student.id} student={student} />
          ))}
        </div>
        <p className="mt-6 text-xs text-cream/50">
          Notes communiquées par les étudiants, exprimées en points gagnés à
          l&apos;épreuve parisienne entre la deuxième année et la khûbe.
        </p>
      </Section>

      {/* ---------- KHÛBES 2026 : ÇA CONTINUE (navy) ---------- */}
      <Section tone="navy">
        <SectionHeading
          eyebrow="Promotion en cours · 2026"
          title="Et ça continue avec les khûbes 2026"
          subtitle="Les premières admissibilités de la promotion en cours, déjà mesurées en points gagnés entre la deuxième année et la khûbe."
        />
        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {TRAJECTOIRES_2026.map((t) => (
            <div
              key={t.initiale}
              className="flex items-start gap-4 rounded-2xl border border-cream/15 bg-cream/[0.04] p-6 transition-colors hover:border-orange/40"
            >
              <span
                aria-hidden="true"
                className="flex h-12 w-12 flex-none items-center justify-center rounded-full bg-orange/15 font-display text-lg font-bold text-orange-light"
              >
                {t.initiale}
              </span>
              <div>
                <p className="font-semibold text-orange-light">{t.statut}</p>
                <p className="mt-1 text-sm leading-snug text-cream/70">
                  {t.gains}
                </p>
              </div>
            </div>
          ))}
        </div>
      </Section>

      {/* ---------- CTA (cream) ---------- */}
      <Section tone="cream">
        <SectionHeading
          tone="cream"
          eyebrow="Au-delà des chiffres"
          title="Ceux qui l'ont vécu en parlent mieux que nous"
          subtitle="Des étudiants passés par WeiD racontent leur parcours et leur progression, dans leurs mots."
        />
        <div className="mt-8 flex flex-wrap items-center gap-6">
          <CTAButton href="/temoignages" variant="primary">
            Lire les témoignages
          </CTAButton>
          <Link
            to="/nous-rencontrer"
            className="text-sm font-semibold text-orange-deep underline-offset-4 hover:underline"
          >
            Nous rencontrer &rarr;
          </Link>
        </div>
      </Section>
    </>
  );
}
