import { Link } from "react-router-dom";
import type { ReactNode } from "react";
import { Section, SectionHeading, CTAButton, Highlight } from "@/components/ascension/ui";

/*
  ====================================================================
  PAGE : L'ACCOMPAGNEMENT ASCENSION — LE CONCRET + LE CALENDRIER
  Route : /notre-offre/accompagnement (menu « Notre offre ›
  L'accompagnement Ascension »).

  ⚠️ REFONTE 19/06/2026 (décision Bénédicte) : cette page NE porte PLUS la
  CONVICTION (« La connaissance avant l'éloquence ») — celle-ci est remontée
  sur le HUB /notre-offre. Ici, on montre CONCRÈTEMENT comment on accompagne,
  + un CALENDRIER en deux lectures (par rythme / les temps forts de l'année).

  Source = interview « responsable académique » de Bénédicte (19/06, archivée
  dans memory/project_ascension_mecanique_offre.md). Points de vigilance :
    - PÉRIMÈTRE = ÉCRITS UNIQUEMENT → ne PAS promettre de prépa orale.
    - Pas d'alumni (non décidé) → ne pas l'écrire.
    - IA invisible : « corrigé par nos professeurs / en direct », jamais l'IA.
    - Professeurs NOMMÉS (choix Bénédicte) + renvoi vers la page Équipe. Noms &
      rôles repris tels quels de /qui-sommes-nous/equipe-pedagogique (ne PAS
      inventer de crédential ; « agrégé » réservé à Bénédicte uniquement).

  Promesse-fil = « Le sherpa de votre prépa » (dictée Bénédicte polie).

  RÈGLES : pas de point en fin de TITRE ; aucun prix en V1 ; bordeaux réservé
  au bouton « Espace éducatif » → ici les CTA sont en orange (variant primary).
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

/* Le diagnostic d'entrée, en trois temps. */
const DEMARRAGE: { step: string; label: string; text: ReactNode }[] = [
  {
    step: "1",
    label: "Un premier entretien",
    text: (
      <>
        Avant toute inscription, quarante-cinq minutes ensemble&nbsp;: où vous
        en êtes, ce que vous visez, les points à gagner matière par matière, et
        si nous sommes faits pour travailler ensemble.
      </>
    ),
  },
  {
    step: "2",
    label: "Le lancement de la promo",
    text: (
      <>
        Une fois lancés, on réunit la promotion&nbsp;: prise en main de la
        plateforme, déroulé de l&apos;année, premiers repères communs.
      </>
    ),
  },
  {
    step: "3",
    label: "Votre point de départ chiffré",
    text: (
      <>
        Un rendez-vous individuel&nbsp;: on analyse une de vos copies, on fixe
        l&apos;école visée et les{" "}
        <Highlight tone="cream">points à gagner matière par matière</Highlight>,
        et on cale votre organisation.
      </>
    ),
  },
];

/* La semaine type, trois rendez-vous récurrents. */
const SEMAINE: { rythme: string; label: string; text: ReactNode }[] = [
  {
    rythme: "Chaque jour",
    label: "Une tâche, un thème",
    text: (
      <>
        La tâche du jour sur la plateforme et les flashcards d&apos;un thème. Un
        cap quotidien, jamais l&apos;overdose.
      </>
    ),
  },
  {
    rythme: "Chaque week-end",
    label: "Un direct",
    text: (
      <>
        Une semaine sur deux en mathématiques, une semaine sur deux en économie
        ou géopolitique. Vous recevez le sujet à l&apos;avance, vous le préparez,
        on le corrige <Highlight tone="navy">en direct, ensemble</Highlight> — et
        vous repartez avec le corrigé et la réponse à vos questions.
      </>
    ),
  },
  {
    rythme: "Chaque mois",
    label: "Votre point",
    text: (
      <>
        Quarante-cinq minutes en tête-à-tête, en visio, avec Bénédicte
        Ourbak&nbsp;: objectifs, plan réajusté, progression, moral. Et des points
        courts à la demande, dès que vous en avez besoin.
      </>
    ),
  },
];

/* La bibliothèque, accessible au fil de l'eau. */
const BIBLIOTHEQUE: { label: string; text: string }[] = [
  {
    label: "Vidéos Paideia",
    text: "La culture générale en images, traitée thème par thème.",
  },
  {
    label: "Fiches de méthode",
    text: "Comment attaquer chaque type d’épreuve, étape par étape.",
  },
  {
    label: "Fiches de concept et d’exemple",
    text: "La matière première de vos copies, prête à mobiliser.",
  },
  {
    label: "Morceaux de cours",
    text: "En économie et en géopolitique, pour combler une lacune sans tout relire.",
  },
];

/* Calendrier — lecture A : par rythme. */
const PAR_RYTHME: { quand: string; quoi: string }[] = [
  { quand: "Chaque jour", quoi: "La tâche du jour et les flashcards d’un thème" },
  {
    quand: "Chaque week-end",
    quoi: "Le direct (maths / éco-géo en alternance) et la civilisation anglaise",
  },
  { quand: "Chaque mois", quoi: "Votre point individuel de quarante-cinq minutes" },
  {
    quand: "Au fil de l’eau",
    quoi: "Paideia, la bibliothèque et des sessions de culture générale en visio",
  },
];

/* Calendrier — lecture B : les temps forts, de la rentrée aux écrits. */
const TEMPS_FORTS: { periode: string; evenement: string }[] = [
  { periode: "Rentrée", evenement: "Lancement de la promo" },
  { periode: "Automne", evenement: "Premier séminaire de 48 h" },
  { periode: "Avant Noël", evenement: "Premier bilan avec les parents" },
  { periode: "Mi-janvier", evenement: "Concours blanc en conditions réelles, corrigé par nos professeurs" },
  { periode: "Fin d’hiver", evenement: "Second séminaire de 48 h" },
  { periode: "Avant les révisions", evenement: "Second bilan parents, en visio" },
  { periode: "Le jour J", evenement: "Les écrits" },
];

export default function OffreAccompagnement() {
  return (
    <>
      {/* ---------- HERO (photo montagne + dégradé navy) ---------- */}
      <section className="relative flex min-h-[44vh] items-center overflow-hidden bg-navy text-cream">
        <img
          src="/ascension/brand/hero-montagne.jpg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-navy/65"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy via-navy/45 to-navy/55"
        />
        <div className="relative z-10 mx-auto w-full max-w-3xl px-6 py-16 text-center [text-shadow:0_2px_24px_rgba(9,26,41,0.7)] md:py-20">
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.22em] text-orange-light">
            L&apos;accompagnement Ascension
          </p>
          <h1 className="text-4xl leading-tight md:text-5xl">
            Le sherpa de votre prépa
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base italic leading-relaxed text-orange-light md:text-lg">
            Les outils sont à votre disposition, le chemin est tracé, et un guide
            marche devant. Vous concourez seul le jour du concours — mais vous ne
            préparez jamais seul.
          </p>
        </div>
      </section>

      {/* ---------- LE DÉMARRAGE : ON COMMENCE PAR VOUS CONNAÎTRE (cream) ---------- */}
      <Section tone="cream">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <Figure
            tone="cream"
            src="/ascension/brand/pilier-connaissance.jpg"
            alt="Un professeur Ascension en entretien avec un étudiant"
            caption="Tout commence par une vraie conversation."
          />
          <div>
            <SectionHeading
              tone="cream"
              eyebrow="Le point de départ"
              title="On commence par vous connaître"
            />
            <ol className="mt-8 space-y-6">
              {DEMARRAGE.map((d) => (
                <li key={d.step} className="flex gap-4">
                  <span
                    aria-hidden="true"
                    className="flex h-9 w-9 flex-none items-center justify-center rounded-full bg-orange/15 font-display text-base font-bold text-orange-deep"
                  >
                    {d.step}
                  </span>
                  <div>
                    <h3 className="text-lg leading-tight text-navy">{d.label}</h3>
                    <p className="mt-1 text-base leading-relaxed text-navy/75">
                      {d.text}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
            <div className="mt-8">
              <CTAButton href="/nous-rencontrer" variant="primary">
                Prendre rendez-vous pour un entretien
              </CTAButton>
            </div>
          </div>
        </div>
      </Section>

      {/* ---------- VOTRE SEMAINE TYPE (navy) ---------- */}
      <Section tone="navy">
        <SectionHeading
          eyebrow="Le rythme"
          title="Votre semaine, cadrée"
          subtitle="Trois rendez-vous reviennent, du lundi au dimanche. C'est l'ossature qui vous tient — et qui nous permet de vous suivre de près."
        />
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {SEMAINE.map((s) => (
            <div
              key={s.rythme}
              className="rounded-2xl border border-cream/15 bg-cream/[0.04] p-7"
            >
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-orange-light">
                {s.rythme}
              </p>
              <h3 className="mt-2 font-display text-xl text-cream">{s.label}</h3>
              <p className="mt-3 text-sm leading-relaxed text-cream/75">
                {s.text}
              </p>
            </div>
          ))}
        </div>
        <p className="mt-8 max-w-3xl text-base leading-relaxed text-cream/75">
          Les directs sont animés par vos professeurs&nbsp;: Bénédicte Ourbak en
          géopolitique, Jean-Baptiste Chaniot ou David Colle en économie,
          Ambroise Soubrier en mathématiques.
        </p>
        <Link
          to="/qui-sommes-nous/equipe-pedagogique"
          className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-orange-light underline-offset-4 hover:underline"
        >
          Rencontrer l&apos;équipe pédagogique <span aria-hidden="true">&rarr;</span>
        </Link>
      </Section>

      {/* ---------- DEUX SÉMINAIRES (cream) ---------- */}
      <Section tone="cream">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <SectionHeading
              tone="cream"
              eyebrow="Les temps forts"
              title="Deux séminaires pour passer un cap"
            />
            <p className="mt-5 text-base leading-relaxed text-navy/75">
              Deux fois dans l&apos;année, on quitte l&apos;écran. Quarante-huit
              heures dans nos locaux, sur un week-end, à raison de{" "}
              <Highlight tone="cream">huit heures de travail par jour</Highlight>
              &nbsp;: mathématiques, économie et géopolitique, culture générale.
            </p>
            <p className="mt-4 text-base leading-relaxed text-navy/75">
              On y traite en direct les sujets les plus probables — ceux
              qu&apos;on ne met pas sur la plateforme — et la promotion se
              retrouve enfin en chair et en os. Le repas du midi est compris.
            </p>
          </div>
          <Figure
            tone="cream"
            src="/ascension/brand/pourquoi-outdoor.jpg"
            alt="Étudiants et encadrants Ascension lors d'un séminaire en présentiel"
            caption="Quarante-huit heures, ensemble."
          />
        </div>
      </Section>

      {/* ---------- LA BIBLIOTHÈQUE (navy) ---------- */}
      <Section tone="navy">
        <SectionHeading
          eyebrow="Au fil de l'eau"
          title="Une bibliothèque qui travaille pour vous"
          subtitle="Sur la plateforme, accessibles quand vous voulez, des ressources choisies — peu, mais les bonnes."
        />
        <div className="mt-10 grid gap-6 sm:grid-cols-2">
          {BIBLIOTHEQUE.map((b) => (
            <div
              key={b.label}
              className="flex gap-4 rounded-2xl border border-cream/15 bg-cream/[0.04] p-6"
            >
              <span
                aria-hidden="true"
                className="mt-2 h-2 w-2 flex-none rounded-full bg-orange"
              />
              <div>
                <h3 className="font-display text-lg text-cream">{b.label}</h3>
                <p className="mt-1 text-sm leading-relaxed text-cream/75">
                  {b.text}
                </p>
              </div>
            </div>
          ))}
        </div>
      </Section>

      {/* ---------- TENIR LA DISTANCE (cream) ---------- */}
      <Section tone="cream">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <Figure
            tone="cream"
            src="/ascension/brand/pilier-communaute.jpg"
            alt="La communauté d'étudiants Ascension qui s'entraide"
            caption="L'émulation, jamais l'humiliation."
          />
          <div>
            <SectionHeading
              tone="cream"
              eyebrow="Le moral"
              title="Tenir la distance"
            />
            <p className="mt-5 text-base leading-relaxed text-navy/75">
              Une prépa, ce n&apos;est pas qu&apos;un programme&nbsp;: c&apos;est
              une année à tenir. On vous donne une{" "}
              <Highlight tone="cream">boîte à outils concrète</Highlight> — gérer
              son sommeil, bien se nourrir, prioriser, encaisser la pression — et
              un cadre où l&apos;on pousse sans jamais humilier.
            </p>
            <p className="mt-4 text-base leading-relaxed text-navy/75">
              Aux points mensuels s&apos;ajoutent des rendez-vous courts, dès que
              ça coince. Personne ne décroche en silence.
            </p>
          </div>
        </div>
      </Section>

      {/* ---------- LE CALENDRIER : DEUX LECTURES (navy) ---------- */}
      <Section tone="navy">
        <SectionHeading
          eyebrow="Le calendrier"
          title="Une année, deux lectures"
          subtitle="Le rythme qui revient chaque semaine, et les grands rendez-vous qui jalonnent l'année, de la rentrée aux écrits."
        />

        <div className="mt-10 grid gap-8 lg:grid-cols-2">
          {/* Lecture A : par rythme */}
          <div className="rounded-2xl border border-cream/15 bg-cream/[0.04] p-7 md:p-8">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-orange-light">
              Par rythme
            </p>
            <h3 className="mt-2 font-display text-xl text-cream">
              Ce qui revient sans cesse
            </h3>
            <dl className="mt-6 divide-y divide-cream/10">
              {PAR_RYTHME.map((r) => (
                <div key={r.quand} className="grid gap-1 py-4 sm:grid-cols-[9rem_1fr] sm:gap-4">
                  <dt className="text-sm font-semibold text-orange-light">
                    {r.quand}
                  </dt>
                  <dd className="text-sm leading-relaxed text-cream/75">
                    {r.quoi}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Lecture B : les temps forts de l'année */}
          <div className="rounded-2xl border border-cream/15 bg-cream/[0.04] p-7 md:p-8">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-orange-light">
              Les temps forts
            </p>
            <h3 className="mt-2 font-display text-xl text-cream">
              De la rentrée aux écrits
            </h3>
            <ol className="mt-6 space-y-5">
              {TEMPS_FORTS.map((t, i) => (
                <li key={t.periode} className="relative flex gap-4">
                  {/* trait vertical reliant les jalons */}
                  {i < TEMPS_FORTS.length - 1 && (
                    <span
                      aria-hidden="true"
                      className="absolute left-[5px] top-4 h-full w-px bg-cream/15"
                    />
                  )}
                  <span
                    aria-hidden="true"
                    className="relative z-10 mt-1.5 h-2.5 w-2.5 flex-none rounded-full bg-orange"
                  />
                  <div>
                    <p className="text-sm font-semibold text-orange-light">
                      {t.periode}
                    </p>
                    <p className="text-sm leading-relaxed text-cream/80">
                      {t.evenement}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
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
            Voyons votre concours ensemble
          </h2>
          <p className="mt-4 text-lg text-cream/70">
            Quarante-cinq minutes, sans engagement, pour comprendre où vous en
            êtes et comment nous pouvons vous aider.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <CTAButton href="/nous-rencontrer" variant="primary">
              Prendre rendez-vous pour un entretien
            </CTAButton>
            <CTAButton href="/notre-offre/matieres" variant="ghost">
              Découvrir les matières
            </CTAButton>
          </div>
        </div>
      </Section>
    </>
  );
}
