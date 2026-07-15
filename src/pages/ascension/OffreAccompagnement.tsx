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
  Carte de compétences — « Ta rose des vents » : les 8 repères de la méthode de
  dissertation. La progression n'est PAS notée : le professeur fait évoluer un
  curseur par repère. Compas WeiD au centre, graduations dorées (bezel), polygone
  bordeaux. ⚠️ Valeurs = exemple, à caler avec Bénédicte.
*/
const REPERES: { label: string; v: number }[] = [
  { label: "Analyse du sujet", v: 0.92 },
  { label: "Problématique", v: 0.72 },
  { label: "Plan détaillé", v: 0.68 },
  { label: "Argumentation", v: 0.6 },
  { label: "Exemples", v: 0.48 },
  { label: "Transitions", v: 0.62 },
  { label: "Rédaction", v: 0.82 },
  { label: "Accroche", v: 0.78 },
];

function CompetenceRadar() {
  const N = REPERES.length;
  const CX = 190;
  const CY = 160;
  const Rd = 80; // rayon du polygone (à 100 %)
  const Rt = 96; // rayon des graduations
  const Rl = 116; // rayon des libellés
  const GOLD = "#C9A86A";
  const ang = (i: number) => -Math.PI / 2 + (i * 2 * Math.PI) / N;
  const pt = (i: number, r: number): [number, number] => [
    CX + r * Math.cos(ang(i)),
    CY + r * Math.sin(ang(i)),
  ];
  const dataPts = REPERES.map((d, i) => pt(i, Rd * d.v));
  const anchor = (i: number) => {
    const c = Math.cos(ang(i));
    return c > 0.3 ? "start" : c < -0.3 ? "end" : "middle";
  };
  return (
    <svg
      viewBox="0 0 380 340"
      className="w-full"
      role="img"
      aria-label="Ta rose des vents — les 8 repères de la méthode de dissertation"
    >
      {/* Bezel : graduations dorées */}
      {Array.from({ length: 72 }, (_, k) => {
        const a = (k * 2 * Math.PI) / 72;
        const long = k % 9 === 0;
        const r1 = Rt;
        const r2 = Rt + (long ? 9 : 5);
        return (
          <line
            key={k}
            x1={CX + r1 * Math.cos(a)}
            y1={CY + r1 * Math.sin(a)}
            x2={CX + r2 * Math.cos(a)}
            y2={CY + r2 * Math.sin(a)}
            stroke={GOLD}
            strokeOpacity={long ? 0.7 : 0.4}
            strokeWidth="1.4"
          />
        );
      })}
      {/* Toile (anneaux + axes) */}
      {[0.25, 0.5, 0.75, 1].map((r) => (
        <polygon
          key={r}
          points={REPERES.map((_, i) => pt(i, Rd * r).join(",")).join(" ")}
          fill="none"
          stroke="rgba(250,246,238,0.09)"
        />
      ))}
      {REPERES.map((_, i) => {
        const [x, y] = pt(i, Rd);
        return <line key={i} x1={CX} y1={CY} x2={x} y2={y} stroke="rgba(250,246,238,0.09)" />;
      })}
      {/* Polygone bordeaux */}
      <polygon
        points={dataPts.map((p) => p.join(",")).join(" ")}
        fill="rgba(138,58,72,0.5)"
        stroke="#c06b7a"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      {dataPts.map((p, i) => (
        <circle key={i} cx={p[0]} cy={p[1]} r="3.2" fill={GOLD} />
      ))}
      {/* Compas WeiD au centre */}
      <circle cx={CX} cy={CY} r="17" fill="#0B1B2B" stroke={GOLD} strokeWidth="1.5" />
      <text
        x={CX}
        y={CY + 1}
        textAnchor="middle"
        dominantBaseline="central"
        fontFamily="Georgia, 'Times New Roman', serif"
        fontSize="17"
        fontWeight="bold"
        fill={GOLD}
      >
        W
      </text>
      {/* Libellés */}
      {REPERES.map((d, i) => {
        const [x, y] = pt(i, Rl);
        return (
          <text
            key={d.label}
            x={x}
            y={y}
            textAnchor={anchor(i)}
            dominantBaseline="middle"
            fontSize="11"
            fill="rgba(250,246,238,0.82)"
          >
            {d.label}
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
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-cream/80 md:text-lg">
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

      {/* ---------- LE TEMPS QUE ÇA PREND + LE CALENDRIER DE L'ANNÉE (navy-deep) ----------
          Restructure 30/06 : on retire la carte « semaine type » ; on cadre le
          temps comme PEU (≈ 3 h / semaine) ; et on remonte le calendrier de
          l'année juste à côté du texte. */}
      <Section tone="navy-deep">
        <div className="grid items-start gap-12 lg:grid-cols-2">
          {/* GAUCHE : le temps, cadré « peu » */}
          <div>
            <SectionHeading
              eyebrow="Le rythme · le temps que ça prend"
              title="Du temps rentabilisé, pas du temps en plus"
            />
            <p className="mt-5 text-base leading-relaxed text-cream/80">
              «&nbsp;Vais-je devoir prendre sur mon temps de travail
              personnel&nbsp;?&nbsp;» C&apos;est l&apos;inverse. Le sujet du
              week-end, vous l&apos;auriez traité seul, dans le flou. Ici, il est
              préparé puis corrigé avec un professeur&nbsp;:{" "}
              <Highlight tone="navy">chaque heure est une heure rentabilisée</Highlight>.
            </p>
            <p className="mt-4 text-base leading-relaxed text-cream/80">
              Ascension n&apos;empile pas des heures de travail en plus&nbsp;:
              nous organisons le temps que vous prendriez de toute façon, pour
              rentabiliser chaque heure de révision.
            </p>

            {/* Le nombre d'heures, cadré « peu » */}
            <div className="mt-7 flex items-center gap-4 rounded-2xl border border-orange/40 bg-cream/[0.04] px-6 py-4">
              <span className="flex-none font-display text-3xl leading-none text-orange-light">
                Environ 3 h
              </span>
              <span className="text-sm leading-snug text-cream/75">
                de direct par semaine en plus. Le reste s&apos;intègre à votre
                travail&nbsp;: des heures que vous auriez prises, mais en mieux.
              </span>
            </div>

            <Link
              to="/qui-sommes-nous/equipe-pedagogique"
              className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-orange-light underline-offset-4 hover:underline"
            >
              Rencontrer l&apos;équipe pédagogique <span aria-hidden="true">&rarr;</span>
            </Link>
          </div>

          {/* DROITE : le calendrier de l'année (remonté, aligné à droite sur desktop) */}
          <div className="lg:pt-2 lg:text-right">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-orange-light">
              Le calendrier de l&apos;année
            </p>
            <h3 className="mt-2 font-display text-xl text-cream md:text-2xl">
              De la rentrée aux écrits
            </h3>
            <ol className="mt-6 space-y-5">
              {TEMPS_FORTS.map((t, i) => (
                <li key={t.periode} className="relative flex gap-4 lg:flex-row-reverse">
                  {i < TEMPS_FORTS.length - 1 && (
                    <span
                      aria-hidden="true"
                      className="absolute left-[5px] top-4 h-full w-px bg-cream/15 lg:left-auto lg:right-[5px]"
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

      {/* ---------- ORGANISER MON TRAVAIL (cream) — l'espace de travail ----------
          Ajout 29/06/2026 : le plan de travail fixé aux points initiaux vit sur
          l'espace ; l'étudiant ajuste ses tâches (un assistant l'aide), un
          minuteur Pomodoro tient la concentration. ⚠️ « Assistant » à nommer/caler. */}
      <Section tone="cream">
        <SectionHeading
          tone="cream"
          align="center"
          eyebrow="Votre espace de travail"
          title="Organiser mon travail"
        />
        <p className="mx-auto mt-5 max-w-2xl text-center text-base leading-relaxed text-navy/75">
          Le plan de travail qu&apos;on fixe ensemble aux premiers rendez-vous vit
          ici. Chaque jour, vos{" "}
          <Highlight tone="cream">flashcards à réviser</Highlight> selon ce plan,
          votre tâche du jour et le Daily English. Pour le reste, vous vous
          organisez comme vous l&apos;entendez — on vous donne le cadre, vous
          restez maître de votre temps.
        </p>

        {/* Aperçu plateforme (image fournie par Bénédicte) — non contractuel */}
        <figure className="mx-auto mt-12 max-w-5xl">
          <div className="overflow-hidden rounded-2xl bg-navy-deep shadow-2xl ring-1 ring-navy/15">
            <div className="flex items-center gap-3 border-b border-cream/10 bg-navy px-4 py-3">
              <span aria-hidden="true" className="flex gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-cream/20" />
                <span className="h-2.5 w-2.5 rounded-full bg-cream/20" />
                <span className="h-2.5 w-2.5 rounded-full bg-cream/20" />
              </span>
              <span className="flex-1 rounded-md bg-navy-deep/70 px-3 py-1 text-center text-[11px] text-cream/45">
                ascension · espace éducatif
              </span>
            </div>
            <img
              src="/ascension/brand/apercu-plateforme.png"
              alt="Aperçu de l'espace étudiant Ascension"
              className="w-full"
            />
          </div>
          <figcaption className="mt-3 text-center text-xs text-navy/50">
            Aperçu non contractuel
          </figcaption>
        </figure>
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
              title="Au-delà des notes, montrer où vous progressez"
            />
            <p className="mt-5 text-base leading-relaxed text-cream/80">
              Pour chaque matière à cours en direct, nous vous fournissons une{" "}
              <Highlight tone="navy">carte de compétences</Highlight> en forme de
              rose des vents — analyse du sujet, problématique, plan, exemples,
              rédaction… — que le professeur fait évoluer au fil de l&apos;année,
              comme en cours particulier. Cela vous permet de savoir quelles sont
              les compétences qui vous font perdre — et qui demain vous feront
              gagner — des points.
            </p>
            <p className="mt-4 text-base leading-relaxed text-cream/80">
              Chaque mois, avant votre point, vos parents reçoivent une{" "}
              <Highlight tone="navy">carte de progression</Highlight>&nbsp;:
              assiduité aux directs, ressources travaillées, et l&apos;évolution
              de vos compétences.
            </p>
          </div>

          <div className="space-y-6">
            {/* Carte de compétences — « Ta rose des vents » (exemple HGG) */}
            <div className="rounded-2xl border border-cream/15 bg-cream/[0.04] p-6">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-orange-light">
                Ta rose des vents
              </p>
              <p className="mt-1 text-sm text-cream/65">
                Les 8 repères de la méthode de dissertation
              </p>
              <div className="mx-auto mt-1 max-w-[22rem]">
                <CompetenceRadar />
              </div>
              <p className="mt-1 text-sm leading-relaxed text-cream/75">
                Ton point fort&nbsp;:{" "}
                <strong className="font-semibold text-cream">l&apos;analyse du sujet</strong>.
                À renforcer&nbsp;:{" "}
                <strong className="font-semibold text-orange-light">les exemples</strong>{" "}
                — datés, situés, interprétés.
              </p>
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
              On y traite en direct les sujets les plus probables et la promotion
              se retrouve enfin en chair et en os. On a hâte de vous y retrouver.
            </p>
          </div>
          <Figure
            tone="cream"
            src="/ascension/brand/pourquoi-outdoor.jpg"
            alt="Étudiants et encadrants Ascension lors d'un séminaire en présentiel"
            caption="Pas de bootcamp, promis : en vrai, 48 h de sujets, bien au chaud."
          />
        </div>
      </Section>

      {/* ---------- TENIR LA DISTANCE (navy) ---------- */}
      <Section tone="navy">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <Figure
            src="/ascension/brand/pilier-communaute.jpg"
            alt="La communauté d'étudiants Ascension qui s'entraide"
            caption="L'émulation, jamais l'humiliation."
          />
          <div>
            <SectionHeading
              eyebrow="Le moral"
              title="Tenir la distance"
            />
            <p className="mt-5 text-base leading-relaxed text-cream/80">
              Une prépa, ce n&apos;est pas qu&apos;un programme&nbsp;: c&apos;est
              une année à tenir. On vous donne une{" "}
              <Highlight tone="navy">boîte à outils concrète</Highlight> — gérer
              son sommeil, bien se nourrir, prioriser, encaisser la pression — et
              un cadre où l&apos;on pousse sans jamais humilier.
            </p>
            <p className="mt-4 text-base leading-relaxed text-cream/80">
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
