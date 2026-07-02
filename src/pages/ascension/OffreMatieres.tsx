import { Link } from "react-router-dom";
import { type ReactNode, useState } from "react";
import { Section, CTAButton, Highlight } from "@/components/ascension/ui";

/*
  ====================================================================
  SOUS-PAGE : LES MATIÈRES (/notre-offre/matieres)
  REFONTE 01/07/2026 (demande Bénédicte) : la section était austère (liste
  navy). On passe en CRÈME, et on dispose les 4 matières AUTOUR d'une rose
  des vents WeiD (desktop : 2 cartes · rose · 2 cartes ; mobile : empilées).
  Le détail d'une matière s'ouvre au clic dans un PANNEAU NAVY (qui réutilise
  le style sombre des contenus). On ajoute une section séminaires + concours
  blanc. Principe inchangé : peu de ressources, mais les bonnes.

  FAITS (entretien) :
   - Maths : annales de top 5 traitées EN DIRECT, en conditions d'épreuve,
     rien à préparer avant ; petit groupe qui s'adapte ; banque de sujets +
     corrigés. Cours dispensés par Ambroise Soubrier (chaîne Cogitamus).
   - Dissertation = ESH OU HGG (on n'en passe qu'UNE). Geste = plans +
     problématiques. Dépôt plan détaillé + intro → corrigé en direct, petit
     groupe. ≥ 15 corrigés prêts / matière. Fiches concepts/exemples + cours
     fiché digeste → flashcards. Aperçu plateforme dispo.
   - Anglais : 1 carte / jour de semaine, 3 temps calés sur l'épreuve ELVi ;
     bloc de civilisation le week-end ; auto-entraînement (Charlotte Audiard).
   - CG/Philo : Paideia = tout le programme de philo ; quelques sessions +
     séminaires.
  ====================================================================
*/

/* Chiffre-repère (chip) — pensé pour le panneau détail NAVY. */
function Stat({ k, v }: { k: string; v: string }) {
  return (
    <span className="inline-flex items-baseline gap-2 rounded-full border border-orange/30 bg-cream/[0.04] px-4 py-1.5">
      <span className="font-display text-lg leading-none text-orange-light">{k}</span>
      <span className="text-xs leading-snug text-cream/70">{v}</span>
    </span>
  );
}

/* Bloc labellisé dans le détail d'une matière (« Comment ça se passe », etc.). */
function Bloc({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="mt-6">
      <p className="text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-orange-light/80">
        {label}
      </p>
      <div className="mt-2 text-base leading-relaxed text-cream/80">{children}</div>
    </div>
  );
}

/* Les matières, une par une — détail dévoilé au clic. */
type Matiere = {
  key: string;
  eyebrow: string;
  titre: string;
  /** Le geste / déclic — visible même replié. */
  teaser: string;
  phare?: boolean;
  body: ReactNode;
};

const MATIERES: Matiere[] = [
  {
    key: "maths",
    eyebrow: "Matière phare",
    titre: "Mathématiques",
    teaser: "Des annales de top 5, encore et encore",
    phare: true,
    body: (
      <>
        <div className="mb-6 overflow-hidden rounded-2xl ring-1 ring-cream/15">
          <img
            src="/ascension/brand/pilier-maths.jpg"
            alt="Deux étudiants WeiD travaillent une annale de mathématiques au tableau"
            loading="lazy"
            className="aspect-[16/9] w-full object-cover"
          />
        </div>
        <p className="font-display text-lg leading-snug text-orange-light">
          On progresse en faisant, et en refaisant, des annales de grandes
          écoles.
        </p>
        <Bloc label="Comment ça se passe">
          Un week-end sur deux, vous arrivez{" "}
          <Highlight tone="navy">sans rien préparer</Highlight>. Une annale de top
          5, traitée avec le professeur{" "}
          <Highlight tone="navy">en conditions d&apos;épreuve</Highlight> — comme
          le jour J. En petit groupe&nbsp;: le professeur passe de l&apos;un à
          l&apos;autre, et le cours s&apos;adapte à votre niveau, que vous soyez à
          l&apos;aise ou non.
        </Bloc>
        <Bloc label="Ce que vous avez">
          Une banque de sujets et leurs corrigés, pour en refaire autant que vous
          voulez, à votre rythme. Les cours sont dispensés par Ambroise Soubrier,
          connu pour la chaîne{" "}
          <a
            href="https://www.cogitamusmaths.fr/"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-orange-light underline underline-offset-4 hover:text-orange"
          >
            Cogitamus
          </a>
          .
        </Bloc>
        <div className="mt-5 flex flex-wrap gap-3">
          <Stat k="+6,7 pts" v="gagnés en moyenne, du carré à la khûbe" />
          <Stat k="≈ 40 h" v="de direct sur l'année, par blocs de 3 h" />
        </div>
        <figure className="mt-6 rounded-2xl border-l-2 border-orange/50 bg-cream/[0.04] py-4 pl-5 pr-4">
          <blockquote className="text-sm italic leading-relaxed text-cream/80">
            «&nbsp;J&apos;ai particulièrement apprécié le travail réalisé sur les
            exercices de niveau Top 5, qui complétait les cours de ma prépa. Les
            séances étaient axées sur des exercices types concours / des annales.
            Ambroise partageait aussi des méthodes concrètes pour schématiser et
            visualiser certains problèmes !&nbsp;»
          </blockquote>
          <figcaption className="mt-2 text-xs font-semibold not-italic text-orange-light">
            Jules · étudiant Ascension 2026, admissible EM Lyon
          </figcaption>
        </figure>
        <Link
          to="/qui-sommes-nous/equipe-pedagogique"
          className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-orange-light underline-offset-4 hover:underline"
        >
          Rencontrer le professeur de mathématiques{" "}
          <span aria-hidden="true">&rarr;</span>
        </Link>
      </>
    ),
  },
  {
    key: "dissertation",
    eyebrow: "Dissertation · ESH ou HGG",
    titre: "La dissertation",
    teaser: "Le geste qui change tout : des plans, des problématiques",
    body: (
      <>
        <p className="font-display text-lg leading-snug text-orange-light">
          Une pédagogie efficace, centrée sur la conception de plans détaillés
          et de problématiques.
        </p>
        <Bloc label="Notre parti pris">
          La dissertation est un exercice d&apos;
          <Highlight tone="navy">argumentation, et non d&apos;érudition</Highlight>.
          Plutôt que de vous noyer sous les références, nous privilégions celles
          qui font la différence, et nous vous apprenons à les mobiliser
          efficacement dans une copie.
        </Bloc>
        <Bloc label="Comment ça se passe">
          Tous les quinze jours, nous vous transmettons un sujet pour vous
          entraîner à l&apos;épreuve de votre concours —{" "}
          <Highlight tone="navy">HGG ou ESH</Highlight>. Vous proposez alors un{" "}
          <Highlight tone="navy">plan détaillé</Highlight> et quelques éléments
          d&apos;introduction, que vous déposez sur votre espace. Les
          professeurs — Bénédicte Ourbak en HGG, David Colle ou Jean-Baptiste
          Chaniot en ESH — reviennent sur vos rendus et sur les attendus du
          sujet, au cours d&apos;une séance{" "}
          <Highlight tone="navy">en direct</Highlight> et en petit groupe, vous
          permettant de poser toutes vos questions.
        </Bloc>
        <Bloc label="Ce que vous avez">
          <ul className="space-y-2">
            <li className="flex gap-3">
              <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 flex-none rounded-full bg-orange" />
              Au moins 15 corrigés par matière, comprenant l&apos;introduction
              rédigée, le plan détaillé et parfois la rédaction intégrale de la
              copie.
            </li>
            <li className="flex gap-3">
              <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 flex-none rounded-full bg-orange" />
              Des fiches comprenant les concepts et exemples clés, couvrant tout
              le programme.
            </li>
            <li className="flex gap-3">
              <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 flex-none rounded-full bg-orange" />
              Le cours fiché — digeste, pas nos cinquante pages — d&apos;où
              l&apos;on tire vos flashcards de révision.
            </li>
          </ul>
        </Bloc>
        <div className="mt-5 flex flex-wrap gap-3">
          <Stat k="≈ 15 sujets" v="corrigés en direct sur l'année" />
          <Stat k="15+ corrigés" v="rédigés, prêts à l'usage" />
        </div>
        <div className="mt-6">
          <CTAButton href="/preview-dissertation" variant="primary">
            Aperçu plateforme
          </CTAButton>
        </div>
      </>
    ),
  },
  {
    key: "anglais",
    eyebrow: "Anglais",
    titre: "Daily English",
    teaser: "Une carte chaque jour, un bloc de civi le week-end",
    body: (
      <>
        <p className="font-display text-lg leading-snug text-orange-light">
          De petites doses quotidiennes pour maîtriser l&apos;anglais du concours.
        </p>
        <Bloc label="Comment ça se passe">
          Une carte chaque jour de la semaine, en{" "}
          <Highlight tone="navy">trois temps</Highlight>, fondés sur les exigences
          de l&apos;épreuve ELVi&nbsp;: reformulation et synonymes (épreuve de
          résumé analytique comparatif), vocabulaire pour l&apos;essai (expression
          personnelle), grammaire (thème). Le week-end, un{" "}
          <Highlight tone="navy">bloc de civilisation</Highlight> à travailler,
          qui se concentre sur les points utiles pour vos essais.
        </Bloc>
        <Bloc label="Bon à savoir">
          L&apos;anglais se fait intégralement à distance&nbsp;: c&apos;est de
          l&apos;auto-entraînement quotidien — un <em>Duolingo</em> pensé pour la
          prépa, par <Highlight tone="navy">Charlotte Audiard</Highlight>,
          normalienne et professeur d&apos;anglais en carré et khûbe chez WeiD.
        </Bloc>
        <div className="mt-6">
          <CTAButton href="/preview-daily" variant="primary">
            Tester le Daily English
          </CTAButton>
        </div>
      </>
    ),
  },
  {
    key: "culture-g",
    eyebrow: "Culture générale & philosophie",
    titre: "Le thème de l'année, en profondeur",
    teaser: "Timothée Gautier & Antoine Desjonquères, le thème de l'année en vidéo",
    body: (
      <>
        <p className="font-display text-lg leading-snug text-orange-light">
          La culture générale ne se rattrape pas la veille.
        </p>
        <Bloc label="Comment ça se passe">
          Vos cours de culture générale et de philosophie sont ceux de{" "}
          <Highlight tone="navy">Timothée Gautier et Antoine Desjonquères</Highlight>{" "}
          — agrégés de philosophie et de lettres, respectivement professeurs en
          classe préparatoire à Franklin et à Stanislas. Ils traitent le thème de
          l&apos;année en profondeur, en
          vidéo et en méthode, tout au long de l&apos;année. Quelques sessions de
          culture générale jalonnent le parcours, et le thème est repris lors des
          séminaires intensifs.
        </Bloc>
        <Bloc label="Bon à savoir">
          Leurs cours vous sont donnés sur leur plateforme, Paideia — que vous
          retrouvez parmi nos partenaires.
        </Bloc>
        <a
          href="https://institut-paideia.fr/"
          target="_blank"
          rel="noopener noreferrer"
          className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-orange-light underline-offset-4 hover:underline"
        >
          Découvrir la plateforme Paideia <span aria-hidden="true">&#8599;</span>
        </a>
      </>
    ),
  },
];

/* Carte « matière » sur fond crème (vue d'ensemble, cliquable). */
function MatiereCard({
  m,
  isActive,
  onClick,
}: {
  m: Matiere;
  isActive: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-expanded={isActive}
      className={`group flex w-full items-start justify-between gap-4 rounded-2xl border p-5 text-left transition-all duration-300 sm:p-6 ${
        isActive
          ? "border-orange/50 bg-white shadow-lg shadow-navy/10"
          : m.phare
            ? "border-orange/30 bg-white/80 shadow-sm hover:-translate-y-0.5 hover:border-orange/50 hover:shadow-md"
            : "border-navy/10 bg-white/70 shadow-sm hover:-translate-y-0.5 hover:border-navy/25 hover:shadow-md"
      }`}
    >
      <span className="min-w-0">
        <span className="flex items-center gap-2">
          <span className="text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-orange-deep">
            {m.eyebrow}
          </span>
          {m.phare && (
            <span aria-hidden="true" className="text-orange-deep">
              &#9733;
            </span>
          )}
        </span>
        <span className="mt-1 block font-display text-xl leading-tight text-navy">
          {m.titre}
        </span>
        <span className="mt-1 block text-sm text-navy/55">{m.teaser}</span>
      </span>
      <span
        aria-hidden="true"
        className={`relative mt-1 flex h-8 w-8 flex-none items-center justify-center rounded-full border transition-all duration-300 ${
          isActive
            ? "rotate-45 border-orange/60 bg-orange/10 text-orange-deep"
            : "border-navy/20 text-navy/50 group-hover:border-orange/40 group-hover:text-orange-deep"
        }`}
      >
        <span className="absolute h-3 w-px bg-current" />
        <span className="absolute h-px w-3 bg-current" />
      </span>
    </button>
  );
}

/* La rose des vents WeiD — centre du dispositif (desktop). */
function CompassRose() {
  return (
    <div className="hidden flex-col items-center justify-center px-4 md:flex">
      <div className="relative flex h-44 w-44 items-center justify-center lg:h-52 lg:w-52">
        <span aria-hidden="true" className="absolute inset-0 rounded-full border border-navy/10" />
        <span aria-hidden="true" className="absolute inset-4 rounded-full border border-orange/25" />
        <span
          aria-hidden="true"
          className="absolute inset-2 rounded-full bg-orange/[0.05] blur-xl"
        />
        <img
          src="/ascension/brand/weid-compass-light.svg"
          alt=""
          aria-hidden="true"
          className="relative h-28 w-28 lg:h-32 lg:w-32"
        />
      </div>
      <p className="mt-4 max-w-[11rem] text-center text-[0.7rem] font-semibold uppercase tracking-[0.2em] text-navy/45">
        Quatre matières, un même cap
      </p>
    </div>
  );
}

/* Hub : les 4 matières autour de la rose des vents ; détail au clic (panneau navy). */
function MatieresHub() {
  const [selected, setSelected] = useState<string>("");
  const current = MATIERES.find((m) => m.key === selected) ?? null;
  const toggle = (key: string) => setSelected((s) => (s === key ? "" : key));

  return (
    <div className="mt-12">
      {/* Desktop : 2 cartes · rose des vents · 2 cartes — Mobile : empilées */}
      <div className="mx-auto grid max-w-5xl items-center gap-5 md:grid-cols-[1fr_auto_1fr] md:gap-8">
        <div className="space-y-5">
          {[MATIERES[0], MATIERES[1]].map((m) => (
            <MatiereCard
              key={m.key}
              m={m}
              isActive={selected === m.key}
              onClick={() => toggle(m.key)}
            />
          ))}
        </div>
        <CompassRose />
        <div className="space-y-5">
          {[MATIERES[2], MATIERES[3]].map((m) => (
            <MatiereCard
              key={m.key}
              m={m}
              isActive={selected === m.key}
              onClick={() => toggle(m.key)}
            />
          ))}
        </div>
      </div>

      {/* Détail de la matière sélectionnée — panneau navy (réutilise le style sombre) */}
      <div
        className={`mx-auto grid max-w-3xl transition-all duration-500 ease-out ${
          current
            ? "mt-8 [grid-template-rows:1fr] opacity-100"
            : "[grid-template-rows:0fr] opacity-0"
        }`}
      >
        <div className="overflow-hidden">
          {current && (
            <div className="rounded-3xl bg-navy p-6 text-cream shadow-xl ring-1 ring-navy-deep/40 md:p-9">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-orange-light">
                    {current.eyebrow}
                  </p>
                  <h3 className="mt-1 font-display text-2xl leading-tight text-cream md:text-3xl">
                    {current.titre}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelected("")}
                  aria-label="Fermer le détail"
                  className="flex h-9 w-9 flex-none items-center justify-center rounded-full border border-cream/25 text-cream/70 transition-colors hover:border-orange-light/60 hover:text-orange-light"
                >
                  <span aria-hidden="true" className="text-lg leading-none">
                    &times;
                  </span>
                </button>
              </div>
              <div className="mt-6">{current.body}</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function OffreMatieres() {
  return (
    <>
      {/* ---------- HERO PLEIN-CADRE — UN SEUL TITRE ---------- */}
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
            Peu de ressources, mais les bonnes
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-cream/85 md:text-xl">
            On ne vous noie pas dans les contenus — on vous donne ce qui fait la{" "}
            <Highlight tone="navy">différence</Highlight>, et le geste qui fait
            progresser.
          </p>
        </div>
      </section>

      {/* ---------- MATIÈRE PAR MATIÈRE (crème, rose des vents) ---------- */}
      <Section tone="cream">
        <p className="mb-3 text-center text-xs font-semibold uppercase tracking-[0.22em] text-orange-deep">
          Matière par matière
        </p>
        <p className="mx-auto max-w-xl text-center text-lg leading-relaxed text-navy/70">
          Touchez une matière pour voir précisément ce qu&apos;on y fait — et
          comment on y progresse.
        </p>
        <MatieresHub />
      </Section>

      {/* ---------- SÉMINAIRES & CONCOURS BLANCS (crème, cartes navy) ---------- */}
      <Section tone="cream">
        <div className="mx-auto max-w-3xl text-center">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-orange-deep">
            Au-delà du quotidien
          </p>
          <h2 className="font-display text-3xl leading-tight text-navy md:text-4xl">
            Des rendez-vous qui rythment l&apos;année
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-navy/70">
            Entre deux semaines de travail régulier, des temps forts pour prendre
            de la hauteur — et se mesurer à l&apos;épreuve bien avant le jour J.
          </p>
        </div>
        <div className="mx-auto mt-10 grid max-w-4xl gap-6 md:grid-cols-2">
          <div className="rounded-2xl bg-navy p-7 text-cream shadow-lg shadow-navy/20">
            <p className="text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-orange-light">
              Les séminaires
            </p>
            <h3 className="mt-2 font-display text-2xl leading-tight text-cream">
              Deux temps forts dans l&apos;année
            </h3>
            <p className="mt-3 leading-relaxed text-cream/75">
              On se retrouve pour s&apos;attaquer ensemble aux sujets les plus
              exigeants et reprendre le thème en profondeur — dans{" "}
              <Highlight tone="navy">l&apos;émulation, jamais l&apos;humiliation</Highlight>.
            </p>
          </div>
          <div className="rounded-2xl bg-navy p-7 text-cream shadow-lg shadow-navy/20">
            <p className="text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-orange-light">
              Le concours blanc
            </p>
            <h3 className="mt-2 font-display text-2xl leading-tight text-cream">
              Une fois dans l&apos;année, l&apos;épreuve en vraies conditions
            </h3>
            <p className="mt-3 leading-relaxed text-cream/75">
              Un concours blanc, mêmes durées et même exigence de
              correction&nbsp;: de quoi se situer sans surprise, repérer ce qui
              doit encore progresser, et arriver{" "}
              <Highlight tone="navy">rodé le jour J</Highlight>.
            </p>
          </div>
        </div>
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
