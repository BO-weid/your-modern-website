import { Link } from "react-router-dom";
import type { ReactNode } from "react";
import { Section, SectionHeading, CTAButton, Highlight } from "@/components/ascension/ui";

/*
  ====================================================================
  PAGE : L'ACCOMPAGNEMENT ASCENSION — LE CONCRET + LE CALENDRIER
  Route : /notre-offre/accompagnement.

  REFONTE 29/06/2026 (consigne Bénédicte) :
   - On rend le TEMPS explicite et on le cadre « temps rentabilisé » (crainte
     parent : prendre sur le travail perso). Section « Le temps que ça prend ».
   - On SUPPRIME la redondance : il y avait TROIS vues du rythme hebdo (« Votre
     semaine type », « Le temps que ça prend », « Calendrier › par rythme »).
     On n'en garde qu'UNE (Le temps que ça prend) + UNE lecture annuelle
     (les temps forts).
   - La « bibliothèque » a migré vers /notre-offre/matieres.

  ⚠️ Durées « quotidien » / « direct » à confirmer par Bénédicte.

  Points de vigilance (mémoire) : périmètre = ÉCRITS uniquement ; IA invisible
  (« corrigé par nos professeurs / en direct ») ; professeurs nommés comme sur
  /equipe-pedagogique ; pas de point en fin de titre ; aucun prix en V1.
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

/* Une semaine type, en clair (durées). ⚠️ « Court » et « ≈ 3 h » à confirmer. */
const SEMAINE_CLAIR: { q: string; d: string; v: string }[] = [
  {
    q: "Chaque jour",
    d: "Court",
    v: "La tâche du jour, les flashcards d'un thème et le Daily English",
  },
  {
    q: "Chaque week-end",
    d: "≈ 3 h",
    v: "Un direct, sur un sujet préparé en amont (maths / éco-géo en alternance)",
  },
  {
    q: "Chaque mois",
    d: "45 min",
    v: "Votre point individuel en tête-à-tête, en visio",
  },
  {
    q: "2× dans l'année",
    d: "48 h",
    v: "Un séminaire en présentiel, sur un week-end",
  },
];

/* Calendrier — les temps forts, de la rentrée aux écrits. */
const TEMPS_FORTS: { periode: string; evenement: string }[] = [
  { periode: "Rentrée", evenement: "Lancement de la promo" },
  { periode: "Automne", evenement: "Premier séminaire de 48 h" },
  { periode: "Avant Noël", evenement: "Premier bilan avec les parents" },
  { periode: "Mi-janvier", evenement: "Concours blanc en conditions réelles, corrigé par nos professeurs" },
  { periode: "Fin d'hiver", evenement: "Second séminaire de 48 h" },
  { periode: "Avant les révisions", evenement: "Second bilan parents, en visio" },
  { periode: "Le jour J", evenement: "Les écrits" },
];

/*
  Carte de compétences (radar) — maquette. La progression n'est PAS notée :
  le professeur fait évoluer des curseurs sur quelques axes, par matière à
  cours en direct. Ici, exemple en HGG, avec le niveau de début d'année (pointillé)
  et le niveau actuel (plein). ⚠️ Axes & valeurs = exemple, à caler avec Bénédicte.
*/
function CompetenceRadar() {
  const axes = ["Problématique", "Structure du plan", "Références", "Analyse", "Rédaction"];
  const start = [0.42, 0.5, 0.46, 0.48, 0.4];
  const now = [0.84, 0.9, 0.72, 0.78, 0.66];
  const C = 150;
  const R = 92;
  const N = axes.length;
  const ang = (i: number) => -Math.PI / 2 + (i * 2 * Math.PI) / N;
  const pt = (i: number, v: number) =>
    [C + R * v * Math.cos(ang(i)), C + R * v * Math.sin(ang(i))];
  const poly = (vals: number[]) => vals.map((v, i) => pt(i, v).join(",")).join(" ");
  const anchor = (i: number) => {
    const c = Math.cos(ang(i));
    return c > 0.25 ? "start" : c < -0.25 ? "end" : "middle";
  };
  return (
    <svg viewBox="0 0 300 300" className="w-full" role="img" aria-label="Carte de compétences en HGG">
      {[0.25, 0.5, 0.75, 1].map((r) => (
        <polygon key={r} points={poly(axes.map(() => r))} fill="none" stroke="rgba(250,246,238,0.12)" />
      ))}
      {axes.map((_, i) => {
        const [x, y] = pt(i, 1);
        return <line key={i} x1={C} y1={C} x2={x} y2={y} stroke="rgba(250,246,238,0.12)" />;
      })}
      <polygon points={poly(start)} fill="rgba(224,147,78,0.10)" stroke="rgba(224,147,78,0.45)" strokeDasharray="4 3" />
      <polygon points={poly(now)} fill="rgba(224,147,78,0.28)" stroke="#E0934E" strokeWidth="1.6" />
      {axes.map((label, i) => {
        const [x, y] = pt(i, 1.18);
        return (
          <text key={label} x={x} y={y} textAnchor={anchor(i)} dominantBaseline="middle" fontSize="11" fill="rgba(250,246,238,0.7)">
            {label}
          </text>
        );
      })}
    </svg>
  );
}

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
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-navy/65" />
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

      {/* ---------- LE TEMPS QUE ÇA PREND (navy-deep) — LE rythme hebdo, en une fois ---------- */}
      <Section tone="navy-deep">
        <div className="grid items-start gap-12 lg:grid-cols-2">
          <div>
            <SectionHeading
              eyebrow="Le rythme · le temps que ça prend"
              title="Du temps rentabilisé, pas du temps en plus"
            />
            <p className="mt-5 text-base leading-relaxed text-cream/80">
              La crainte la plus fréquente&nbsp;: «&nbsp;vais-je devoir prendre
              sur mon temps de travail personnel&nbsp;?&nbsp;» C&apos;est
              l&apos;inverse. Le sujet du week-end, vous l&apos;auriez traité
              seul, dans le flou. Ici, il est préparé, cadré, puis corrigé avec un
              professeur&nbsp;:{" "}
              <Highlight tone="navy">chaque heure est une heure rentabilisée</Highlight>.
            </p>
            <p className="mt-4 text-base leading-relaxed text-cream/80">
              Ascension n&apos;empile pas du travail en plus — il organise celui
              que vous feriez de toute façon, et supprime les heures perdues à
              réviser sans méthode.
            </p>
            <p className="mt-4 text-sm leading-relaxed text-cream/65">
              Concrètement&nbsp;: pour votre dissertation (ESH ou HGG), vous
              déposez un{" "}
              <Highlight tone="navy">plan détaillé et une introduction</Highlight>,
              repris en direct par le professeur. Pour les maths, rien à préparer
              — on traite l&apos;annale ensemble, en conditions d&apos;épreuve.
            </p>
          </div>

          {/* Une semaine type, en clair (durées) */}
          <div className="rounded-2xl border border-cream/15 bg-cream/[0.04] p-7 md:p-8">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-orange-light">
              Une semaine type, en clair
            </p>
            <dl className="mt-6 divide-y divide-cream/10">
              {SEMAINE_CLAIR.map((r) => (
                <div key={r.q} className="flex items-baseline justify-between gap-4 py-4">
                  <div className="min-w-0">
                    <dt className="text-sm font-semibold text-cream">{r.q}</dt>
                    <dd className="mt-0.5 text-sm leading-relaxed text-cream/70">
                      {r.v}
                    </dd>
                  </div>
                  <span className="flex-none rounded-full bg-orange/15 px-3 py-1 font-display text-sm text-orange-light">
                    {r.d}
                  </span>
                </div>
              ))}
            </dl>
          </div>
        </div>

        {/* Qui anime les directs (rapatrié de l'ancienne « semaine type ») */}
        <p className="mt-8 max-w-3xl text-base leading-relaxed text-cream/75">
          Les directs sont animés par vos professeurs&nbsp;: Bénédicte Ourbak en
          géopolitique, Jean-Baptiste Chaniot ou David Colle en économie, Ambroise
          Soubrier en mathématiques. Les fiches couvrent toutes les épreuves
          écrites, culture générale et philosophie comprises.
        </p>
        <Link
          to="/qui-sommes-nous/equipe-pedagogique"
          className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-orange-light underline-offset-4 hover:underline"
        >
          Rencontrer l&apos;équipe pédagogique <span aria-hidden="true">&rarr;</span>
        </Link>
      </Section>

      {/* ---------- ORGANISER MON TRAVAIL (cream) — l'espace de travail ----------
          Ajout 29/06/2026 : le plan de travail fixé aux points initiaux vit sur
          l'espace ; l'étudiant ajuste ses tâches (un assistant l'aide), un
          minuteur Pomodoro tient la concentration. ⚠️ « Assistant » à nommer/caler. */}
      <Section tone="cream">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <SectionHeading
              tone="cream"
              eyebrow="Votre espace de travail"
              title="Organiser mon travail"
            />
            <p className="mt-5 text-base leading-relaxed text-navy/75">
              Le plan de travail qu&apos;on fixe ensemble aux premiers rendez-vous
              vit ici. Chaque jour, vos{" "}
              <Highlight tone="cream">flashcards à réviser</Highlight> selon ce
              plan. Vous ajustez vos tâches quand vous voulez, et un{" "}
              <Highlight tone="cream">minuteur Pomodoro</Highlight> tient la
              concentration.
            </p>
            <p className="mt-4 text-base leading-relaxed text-navy/75">
              Pour le reste, vous vous organisez comme vous l&apos;entendez. On
              vous donne le cadre&nbsp;; vous restez maître de votre temps.
            </p>
          </div>

          {/* Maquette « Organiser mon travail » */}
          <div className="overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-navy/10">
            <div className="flex items-center justify-between border-b border-navy/10 px-6 py-4">
              <p className="font-display text-navy">Organiser mon travail</p>
              <span className="rounded-full bg-orange/15 px-3 py-1 text-xs font-semibold text-orange-deep">
                Aujourd&apos;hui
              </span>
            </div>
            <div className="space-y-3 p-6">
              {[
                { t: "Flashcards ESH — notions-clés", done: true },
                { t: "Daily English — carte du jour", done: true },
                { t: "Plan détaillé — sujet HGG à déposer", done: false },
              ].map((task) => (
                <div key={task.t} className="flex items-center gap-3">
                  <span
                    aria-hidden="true"
                    className={`flex h-5 w-5 flex-none items-center justify-center rounded-md border ${
                      task.done
                        ? "border-orange bg-orange text-navy"
                        : "border-navy/25"
                    }`}
                  >
                    {task.done && (
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" className="h-3 w-3">
                        <path d="M5 12l5 5L20 6" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    )}
                  </span>
                  <span className={`text-sm ${task.done ? "text-navy/40 line-through" : "text-navy/80"}`}>
                    {task.t}
                  </span>
                </div>
              ))}
              <div className="flex items-center gap-2 pt-1 text-sm font-semibold text-orange-deep">
                <span aria-hidden="true" className="text-base leading-none">+</span>
                Ajouter une tâche
              </div>
              {/* Pomodoro */}
              <div className="mt-4 flex items-center gap-4 rounded-xl border border-navy/10 bg-navy/[0.03] p-4">
                <span className="relative flex h-12 w-12 flex-none items-center justify-center">
                  <svg viewBox="0 0 44 44" className="h-12 w-12 -rotate-90">
                    <circle cx="22" cy="22" r="19" fill="none" stroke="rgba(14,35,54,0.1)" strokeWidth="4" />
                    <circle cx="22" cy="22" r="19" fill="none" stroke="#C56816" strokeWidth="4" strokeLinecap="round" strokeDasharray="119" strokeDashoffset="40" />
                  </svg>
                  <span className="absolute font-display text-[11px] text-navy">25:00</span>
                </span>
                <div>
                  <p className="text-sm font-semibold text-navy">Minuteur Pomodoro</p>
                  <p className="text-xs text-navy/55">Focus, sans se disperser</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Section>

      {/* ---------- VOIR LA PROGRESSION (navy) — carte de compétences + carte parent ----------
          Ajout 29/06/2026 : pas de notes (ce serait du bachotage). Une carte de
          COMPÉTENCES par matière à lives, curseurs remplis par le prof ; et une
          carte de progression envoyée aux parents avant le point mensuel
          (assiduité, ressources travaillées). ⚠️ Axes/valeurs = exemple. */}
      <Section tone="navy">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <SectionHeading
              eyebrow="La progression, visible"
              title="On ne note pas — on montre où vous progressez"
            />
            <p className="mt-5 text-base leading-relaxed text-cream/80">
              Chez nous, pas de notes qui tombent&nbsp;: ce serait du bachotage. À
              la place, pour chaque matière à cours en direct, une{" "}
              <Highlight tone="navy">carte de compétences</Highlight> — la
              problématique, la structure du plan, les références, l&apos;analyse,
              la rédaction — que le professeur fait évoluer au fil de
              l&apos;année, comme en cours particulier.
            </p>
            <p className="mt-4 text-base leading-relaxed text-cream/80">
              Et chaque mois, avant votre point, vos parents reçoivent une{" "}
              <Highlight tone="navy">carte de progression</Highlight>&nbsp;:
              assiduité aux directs, ressources travaillées, et l&apos;évolution
              de vos compétences.
            </p>
          </div>

          <div className="space-y-6">
            {/* Carte de compétences (radar) */}
            <div className="rounded-2xl border border-cream/15 bg-cream/[0.04] p-6">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-orange-light">
                  Carte de compétences · HGG
                </p>
                <span className="text-xs text-cream/50">en progression</span>
              </div>
              <div className="mx-auto mt-2 max-w-[18rem]">
                <CompetenceRadar />
              </div>
              <div className="flex items-center justify-center gap-6 text-xs text-cream/60">
                <span className="inline-flex items-center gap-2">
                  <span aria-hidden="true" className="h-2 w-4 rounded-full bg-orange" />
                  Aujourd&apos;hui
                </span>
                <span className="inline-flex items-center gap-2">
                  <span aria-hidden="true" className="h-px w-4 border-t border-dashed border-orange/60" />
                  Début d&apos;année
                </span>
              </div>
            </div>

            {/* Carte parent (mensuelle) */}
            <div className="rounded-2xl border border-cream/15 bg-cream/[0.04] p-6">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-orange-light">
                Pour les parents · chaque mois
              </p>
              <dl className="mt-4 space-y-3">
                {[
                  { k: "Assiduité aux directs", v: "8 / 8" },
                  { k: "Ressources travaillées", v: "24" },
                  { k: "Compétences", v: "en progression ↗" },
                ].map((r) => (
                  <div key={r.k} className="flex items-baseline justify-between gap-4 border-t border-cream/10 pt-3">
                    <dt className="text-sm text-cream/75">{r.k}</dt>
                    <dd className="font-display text-base text-cream">{r.v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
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

      {/* ---------- LE CALENDRIER DE L'ANNÉE (navy) — UNE seule lecture : les temps forts ---------- */}
      <Section tone="navy">
        <SectionHeading
          align="center"
          eyebrow="Le calendrier de l'année"
          title="De la rentrée aux écrits"
          subtitle="En plus du rythme de chaque semaine, les grands rendez-vous qui jalonnent l'année."
        />
        <ol className="mx-auto mt-12 max-w-2xl space-y-5">
          {TEMPS_FORTS.map((t, i) => (
            <li key={t.periode} className="relative flex gap-5">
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
              <div className="grid gap-1 sm:grid-cols-[11rem_1fr] sm:gap-5">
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
