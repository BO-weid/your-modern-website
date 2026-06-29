import { Link } from "react-router-dom";
import { type ReactNode, useState } from "react";
import { Section, CTAButton, Highlight } from "@/components/ascension/ui";

/*
  ====================================================================
  SOUS-PAGE : LES MATIÈRES (/notre-offre/matieres)
  REFONTE 29/06/2026 (entretien Bénédicte) : on ne fait PAS de l'accumulation
  (« regardez, il y en a plein »). On montre, matière par matière, EXACTEMENT
  ce qu'on fait pour faire progresser — peu de ressources, mais les bonnes.
  Chaque matière (accordéon, détail au clic) : le GESTE qui fait progresser,
  COMMENT ça se passe, et CE QUE VOUS AVEZ.

  FAITS (entretien) :
   - Maths : annales de top 5 traitées EN DIRECT, en conditions d'épreuve,
     rien à préparer avant ; petit groupe qui s'adapte ; banque de sujets +
     corrigés en plus. PAS de « boîte à outils » maths à ce stade → ne pas vendre.
   - Dissertation = ESH OU HGG (on n'en passe qu'UNE). Geste = plans +
     problématiques. On dépose plan détaillé + intro → corrigé en direct, petit
     groupe. ≥ 15 corrigés prêts / matière (intro rédigée + plan détaillé,
     parfois rédigés). Fiches concepts/exemples (tout le programme) + cours fiché
     digeste → flashcards. PAS de cartes en géo, PAS le manuel → ne pas vendre.
   - Anglais : 1 carte / jour de semaine (sept→avril), 3 temps = LVi 1/2/3 ;
     bloc de civilisation le week-end ; auto-entraînement (pas de copie corrigée).
   - CG/Philo : Paideia = tout le programme de philo ; PAS de cycle
     sujets/corrections comme ESH/HGG ; quelques sessions + séminaires.
     ⚠️ Thème de l'année à confirmer (Bénédicte : 2027 = « l'humanité »).
  ====================================================================
*/

/* Chiffre-repère (chip). */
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
          voulez, à votre rythme. Les cours s&apos;appuient sur la pédagogie
          d&apos;Ambroise Soubrier, connu pour la chaîne{" "}
          <Highlight tone="navy">Cogitamus</Highlight>.
        </Bloc>
        <div className="mt-5 flex flex-wrap gap-3">
          <Stat k="+6,7 pts" v="gagnés en moyenne, du carré à la khûbe" />
          <Stat k="≈ 40 h" v="de direct sur l'année, par blocs de 3 h" />
        </div>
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
          Faire des plans et trouver des problématiques&nbsp;: c&apos;est ça qui
          fait la différence.
        </p>
        <Bloc label="Notre parti pris">
          On ne vous noie pas sous les références. On vous donne{" "}
          <Highlight tone="navy">celles qui font la différence</Highlight> —
          celles qui, dans une copie, font dire au correcteur «&nbsp;là, il sait
          quelque chose&nbsp;». Trop en savoir, c&apos;est ne plus savoir quoi
          utiliser.
        </Bloc>
        <Bloc label="Comment ça se passe">
          Vous travaillez l&apos;épreuve de votre concours —{" "}
          <Highlight tone="navy">ESH ou HGG</Highlight>. Un sujet tous les quinze
          jours&nbsp;: vous réfléchissez au brouillon, vous proposez un{" "}
          <Highlight tone="navy">plan détaillé</Highlight> et quelques éléments
          d&apos;introduction, vous les déposez sur votre espace. Le professeur
          les reprend <Highlight tone="navy">en direct</Highlight>, en petit
          groupe, avec questions-réponses — David Colle ou Jean-Baptiste Chaniot
          en ESH, Bénédicte Ourbak en HGG.
        </Bloc>
        <Bloc label="Ce que vous avez">
          <ul className="space-y-2">
            <li className="flex gap-3">
              <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 flex-none rounded-full bg-orange" />
              Au moins quinze corrigés par matière, déjà rédigés (introduction
              rédigée + plan détaillé, parfois la copie entière).
            </li>
            <li className="flex gap-3">
              <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 flex-none rounded-full bg-orange" />
              Des fiches de concepts et d&apos;exemples couvrant tout le
              programme, centrées sur les notions-clés.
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
          <Stat k="15+ corrigés" v="déjà rédigés, prêts à travailler" />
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
          De petites doses quotidiennes — l&apos;effet cumulé paie le jour J.
        </p>
        <Bloc label="Comment ça se passe">
          Une carte chaque jour de la semaine, de septembre à avril, en{" "}
          <Highlight tone="navy">trois temps</Highlight>&nbsp;: reformulation et
          synonymes (épreuve LVi, partie&nbsp;1), vocabulaire pour l&apos;essai
          (partie&nbsp;2), grammaire et thème (partie&nbsp;3). Le week-end, un{" "}
          <Highlight tone="navy">bloc de civilisation</Highlight> à travailler.
        </Bloc>
        <Bloc label="Bon à savoir">
          L&apos;anglais se fait intégralement à distance&nbsp;: c&apos;est de
          l&apos;auto-entraînement quotidien, sans copie corrigée — mais le rituel
          tient sur toute l&apos;année et fait une vraie différence à
          l&apos;épreuve.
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
    teaser: "Tout le programme de philo, avec Paideia",
    body: (
      <>
        <p className="font-display text-lg leading-snug text-orange-light">
          La culture générale ne se rattrape pas la veille.
        </p>
        <Bloc label="Comment ça se passe">
          Avec <Highlight tone="navy">Paideia</Highlight>, notre partenaire, vous
          suivez tout le programme de philosophie — le thème de l&apos;année — en
          vidéo et en méthode, un peu tout au long de l&apos;année. Quelques
          sessions de culture générale jalonnent l&apos;année, et le thème est
          repris lors des séminaires intensifs.
        </Bloc>
        <a
          href="https://institut-paideia.fr/"
          target="_blank"
          rel="noopener noreferrer"
          className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-orange-light underline-offset-4 hover:underline"
        >
          Découvrir Paideia <span aria-hidden="true">&#8599;</span>
        </a>
      </>
    ),
  },
];

/* Accordéon : chaque matière en ligne, détail dévoilé au clic. */
function MatieresAccordion() {
  const [open, setOpen] = useState<string>("maths");
  return (
    <div className="mx-auto mt-12 max-w-3xl">
      {MATIERES.map((m) => {
        const isOpen = open === m.key;
        return (
          <div key={m.key} className="border-t border-cream/12 last:border-b">
            <h3>
              <button
                type="button"
                onClick={() => setOpen(isOpen ? "" : m.key)}
                aria-expanded={isOpen}
                className="flex w-full items-center justify-between gap-4 py-6 text-left transition-colors hover:text-cream"
              >
                <span className="min-w-0">
                  <span className="flex items-center gap-2">
                    <span className="text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-orange-light">
                      {m.eyebrow}
                    </span>
                    {m.phare && (
                      <span aria-hidden="true" className="text-orange-light">
                        &#9733;
                      </span>
                    )}
                  </span>
                  <span className="mt-1 block font-display text-xl leading-tight text-cream md:text-2xl">
                    {m.titre}
                  </span>
                  {!isOpen && (
                    <span className="mt-1 block text-sm text-cream/55">
                      {m.teaser}
                    </span>
                  )}
                </span>
                {/* Indicateur +/− */}
                <span
                  aria-hidden="true"
                  className={`relative flex h-9 w-9 flex-none items-center justify-center rounded-full border border-cream/25 text-cream transition-transform duration-300 ${
                    isOpen ? "rotate-45 border-orange-light/60 text-orange-light" : ""
                  }`}
                >
                  <span className="absolute h-3 w-px bg-current" />
                  <span className="absolute h-px w-3 bg-current" />
                </span>
              </button>
            </h3>
            {/* Détail révélé (grid-rows 0fr→1fr) */}
            <div
              className={`grid transition-all duration-500 ease-out ${
                isOpen ? "[grid-template-rows:1fr] opacity-100" : "[grid-template-rows:0fr] opacity-0"
              }`}
            >
              <div className="overflow-hidden">
                <div className="pb-8">{m.body}</div>
              </div>
            </div>
          </div>
        );
      })}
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
          <p className="mx-auto mt-5 max-w-2xl text-base italic leading-relaxed text-orange-light md:text-lg">
            On ne vous donne pas tout — on vous donne ce qui fait la différence,
            et le geste qui fait progresser. Rien d&apos;oublié, la même exigence
            partout.
          </p>
        </div>
      </section>

      {/* ---------- MATIÈRE PAR MATIÈRE (navy, accordéon) ---------- */}
      <Section tone="navy">
        <p className="mb-3 text-center text-xs font-semibold uppercase tracking-[0.22em] text-orange-light">
          Matière par matière
        </p>
        <p className="mx-auto max-w-xl text-center text-lg leading-relaxed text-cream/70">
          Touchez une matière pour voir précisément ce qu&apos;on y fait — et
          comment on y progresse.
        </p>
        <MatieresAccordion />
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
