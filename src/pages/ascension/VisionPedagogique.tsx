import { Link } from "react-router-dom";
import { CompassRose } from "@/components/ascension/CompassRose";
import { Section, CTAButton, Highlight } from "@/components/ascension/ui";
import { VisionConviction } from "@/components/ascension/VisionConviction";

/*
  ====================================================================
  SOUS-PAGE : NOTRE HISTOIRE (/qui-sommes-nous/histoire)
  Texte VERBATIM dicté par Bénédicte (juin 2026) — voir fiche Notion 12.2.
  6 blocs : raison d'être (+ étymologie WeiD) → constat/injustices →
  « l'illusion du savoir » (le faux remède) → anaphore équipe « C'est… comme [Nom] »
  (7 qualités, dont « la culture » / Charlotte Audiard pour l'anglais) →
  synthèse → signature.
  Crédentials Chaniot (Aghion) et Libert (Talents) = À CONFIRMER (groupe C).
  Audiard = normalienne + professeur d'anglais (confirmé par Bénédicte).
  Images : illusion-trompette.jpg (bloc « faux remède », clin d'œil) ;
  classes-petit-comite.jpg (bloc synthèse « nos classes »).
  ====================================================================
*/

/* Citations VERBATIM reprises de weid.education/temoignages (juin 2026),
   choisies pour l'angle ACCOMPAGNEMENT. Attribuées honnêtement à WeiD. */
const TEMOIGNAGES = [
  {
    quote:
      "Nous avons été accompagné de A à Z, de la préparation des écrits aux oraux, le tout avec un suivi psychologique essentiel.",
    name: "Carla Filippi",
    detail: "ESCP",
  },
  {
    quote:
      "Une présence permanente de l’encadrement avec une réelle écoute des étudiants et une prise en compte de leurs remarques.",
    name: "Christophe Simond",
    detail: "Parent d’élève (ESSEC)",
  },
  {
    quote:
      "L’excellente ambiance au sein des classes, ainsi que l’attention particulière que l’équipe éducative porte envers les étudiants.",
    name: "Adrien Hajeri",
    detail: "HEC",
  },
];

export default function VisionPedagogique() {
  return (
    <>
      {/* ---------- BLOC 1 — HERO : la raison d'être (photo de fond bleutée) ----------
          Fond = photo du pilier « Une prépa en ligne, mais pas à distance »
          (pilier-communaute.jpg), fortement teintée navy comme le hero d'accueil. */}
      <section className="relative flex items-center overflow-hidden bg-navy text-cream">
        <img
          src="/ascension/brand/pilier-communaute.jpg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
        />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-navy/45" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-navy/90 via-navy/60 to-navy/35"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy-deep/90 via-transparent to-navy/30"
        />
        <div className="relative z-10 mx-auto w-full max-w-6xl px-6 py-24 md:py-32">
          <div className="max-w-3xl [text-shadow:0_2px_24px_rgba(9,26,41,0.6)]">
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.22em] text-orange-light">
              Notre histoire
            </p>
            <h1 className="text-3xl leading-tight md:text-4xl">
              Transmettre un savoir et une méthode au plus grand nombre
            </h1>
            <p className="mt-4 font-display text-lg italic text-orange-light md:text-xl">
              Pourquoi monter une prépa en ligne&nbsp;?
            </p>
            <p className="mt-5 max-w-2xl text-sm leading-relaxed text-cream/75 md:text-base">
              <span className="font-semibold text-orange-light">WeiD</span>{" "}est la
              plus ancienne racine indo-européenne pour désigner le savoir. Ascension en
              hérite le nom comme une promesse&nbsp;: porter cette connaissance bien
              au-delà de nos classes.
            </p>
            <p className="mt-6 text-sm leading-relaxed text-cream/85 md:text-base">
              Ascension est né du désir de transmettre un savoir — celui que l&rsquo;on
              acquiert en classes préparatoires — et une méthode — réussir un concours
              quelles que soient les dispositions dans lesquelles on se trouve —{" "}
              <Highlight tone="navy">au plus grand nombre</Highlight>.
            </p>
          </div>
        </div>
      </section>

      {/* ---------- BLOC 2 — LE CONSTAT : les injustices ---------- */}
      <Section tone="cream">
        <div className="max-w-3xl">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-orange-deep">
            Le constat
          </p>
          <h2 className="text-2xl leading-tight md:text-3xl">
            L&rsquo;excellence ne dépend pas d&rsquo;un code postal
          </h2>
          <div className="mt-6 space-y-5 text-sm leading-relaxed text-navy/75 md:text-base">
            <p>
              Depuis la création de WeiD, ses professeurs et ses fondateurs se sont
              beaucoup interrogés sur certaines injustices de la classe préparatoire.
            </p>
            <p>
              Il y a ceux dont les parents peuvent payer{" "}
              <Highlight>un professeur particulier toutes les semaines</Highlight>, et
              ceux qui ne pourront candidater{" "}
              <Highlight>loin de chez eux</Highlight>{" "}faute d&rsquo;une acceptation
              en internat et de loyers parisiens élevés.
            </p>
          </div>
        </div>
        <div className="mt-12 grid items-center gap-8 lg:grid-cols-2 lg:gap-12">
          <figure className="relative overflow-hidden rounded-2xl shadow-lg ring-1 ring-navy/10">
            <img
              src="/ascension/brand/meme-concours.jpg"
              alt="Une enseignante WeiD aide un étudiant penché sur sa copie, en classe"
              className="aspect-[16/10] w-full object-cover"
            />
          </figure>
          <p className="text-balance font-display text-lg font-semibold leading-snug text-orange-deep md:text-xl">
            Tous passent pourtant le même concours, tous entretiennent les mêmes rêves
          </p>
        </div>
      </Section>

      {/* ---------- BLOC 3 — LE FAUX REMÈDE : copie ou original ---------- */}
      <Section tone="navy">
        <div className="grid gap-10 lg:grid-cols-[1fr_minmax(240px,320px)] lg:items-start lg:gap-14">
          <div className="max-w-3xl">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-orange-light">
            Une tendance délétère
          </p>
          <h2 className="text-2xl leading-tight md:text-3xl">
            L&rsquo;illusion du savoir n&rsquo;est pas le savoir
          </h2>
          <div className="mt-6 space-y-5 text-sm leading-relaxed text-cream/75 md:text-base">
            <p>
              Plusieurs initiatives ont annoncé vouloir donner accès à tous aux
              connaissances nécessaires pour réussir. Ces sites gratuits, aux intentions
              louables, n&rsquo;en diffusent pas moins un savoir incomplet, et des
              connaissances souvent inexactes, qui nuisent plus qu&rsquo;elles ne
              servent à ceux qui les utilisent. Le phénomène est de surcroît exacerbé par
              l&rsquo;arrivée de l&rsquo;IA, qui donne aux jeunes intégrés qui
              l&rsquo;emploient une illusion de compétence sur des matières qu&rsquo;ils
              ne maîtrisaient qu&rsquo;approximativement quelques mois avant d&rsquo;être
              promus rédacteurs.
            </p>
            <p>
              Pire, le{" "}
              <Highlight tone="navy">vol de propriété intellectuelle</Highlight>{" "}qui
              caractérisait déjà l&rsquo;attitude de certains préparationnaires prompts à
              revendre les cours de leurs professeurs se voit amplifié par les outils
              numériques : tout un chacun se croit apte à prompter un générateur de plans
              corrigés.
            </p>
            <p>
              La multiplication des supports de travail et des contenus à mémoriser donne
              l&rsquo;illusion du travail sans assurer le progrès. Dans le cas de
              l&rsquo;utilisation de l&rsquo;IA, elle génère même une baisse des capacités
              à long terme déjà désignée par les chercheurs sous le nom de{" "}
              <Highlight tone="navy">dette cognitive</Highlight>.
            </p>
          </div>
          <p className="mt-8 max-w-3xl border-l-2 border-orange-light pl-6 font-display text-lg leading-snug text-cream md:text-xl">
            Il ne s&rsquo;agit pas de critiquer les outils, dont les qualités sont
            indéniables, mais de réfléchir à la meilleure façon d&rsquo;en user afin de
            s&rsquo;assurer une place dans l&rsquo;école de vos ambitions
          </p>
          </div>
          <figure className="lg:sticky lg:top-24">
            <div className="relative overflow-hidden rounded-2xl shadow-xl ring-1 ring-cream/10">
              <img
                src="/ascension/brand/illusion-trompette.jpg"
                alt="Un professeur de WeiD jouant de la trompette devant une bibliothèque"
                className="w-full object-cover"
              />
            </div>
            <figcaption className="mt-3 text-sm italic text-cream/55">
              Le savoir ne s&rsquo;improvise pas
            </figcaption>
          </figure>
        </div>
      </Section>

      {/* ---------- BLOC 4 — L'ÉQUIPE : l'anaphore (moment fort) ---------- */}
      <Section tone="cream">
        <div className="max-w-3xl">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-orange-deep">
            Celles et ceux qui enseignent
          </p>
          <h2 className="text-2xl leading-tight md:text-3xl">
            WeiD Ascension, c&rsquo;est…
          </h2>
        </div>
        <ul className="mt-10 space-y-7">
          <li className="border-l-2 border-orange/25 pl-6">
            <p className="text-sm leading-relaxed text-navy/75">
              <span className="font-semibold text-navy">C&rsquo;est l&rsquo;expérience</span>{" "}
              de professeurs dont les dizaines d&rsquo;années en classes préparatoires
              permettent en une phrase de simplifier une théorie complexe, ou de révéler
              la complexité d&rsquo;un intitulé simple — comme{" "}
              <strong className="font-semibold text-orange-deep">David Colle</strong>,
              professeur d&rsquo;économie et cofondateur de WeiD.
            </p>
          </li>
          <li className="border-l-2 border-orange/25 pl-6">
            <p className="text-sm leading-relaxed text-navy/75">
              <span className="font-semibold text-navy">C&rsquo;est la précision</span>{" "}
              de professeurs qui sont aussi des chercheurs et qui savent repérer une
              approximation dans la restitution de la pensée d&rsquo;un auteur — comme{" "}
              <strong className="font-semibold text-orange-deep">Jean-Baptiste Chaniot</strong>,
              professeur d&rsquo;économie et doctorant sous la direction de Philippe
              Aghion.
            </p>
          </li>
          <li className="border-l-2 border-orange/25 pl-6">
            <p className="text-sm leading-relaxed text-navy/75">
              <span className="font-semibold text-navy">C&rsquo;est la méthode</span> de
              professeurs qui ont passé et réussi eux-mêmes les concours auxquels ils
              préparent et pour lesquels ils connaissent toutes les astuces — comme{" "}
              <strong className="font-semibold text-orange-deep">Bénédicte Ourbak</strong>,
              professeur de géopolitique, admise à HEC, au barreau de Paris et à
              l&rsquo;agrégation d&rsquo;histoire.
            </p>
          </li>
          <li className="border-l-2 border-orange/25 pl-6">
            <p className="text-sm leading-relaxed text-navy/75">
              <span className="font-semibold text-navy">C&rsquo;est la culture</span> de
              professeurs qui transmettent une langue et une civilisation non pour les
              étaler, mais pour les utiliser intelligemment — comme{" "}
              <strong className="font-semibold text-orange-deep">Charlotte Audiard</strong>,
              normalienne et professeur d&rsquo;anglais, pour qui la langue de Shakespeare
              est une ouverture sur le monde avant d&rsquo;être une épreuve.
            </p>
          </li>
          <li className="border-l-2 border-orange/25 pl-6">
            <p className="text-sm leading-relaxed text-navy/75">
              <span className="font-semibold text-navy">C&rsquo;est la pédagogie</span>{" "}
              d&rsquo;encadrants qui ont repensé la classe préparatoire pour la rendre
              plus moderne, plus humaine, et lui redonner du sens dans la formation des
              managers, financiers, développeurs… et autres créateurs de demain — comme{" "}
              <strong className="font-semibold text-orange-deep">Simon Chaussende</strong>,
              X-HEC et cofondateur de WeiD.
            </p>
          </li>
          <li className="border-l-2 border-orange/25 pl-6">
            <p className="text-sm leading-relaxed text-navy/75">
              <span className="font-semibold text-navy">C&rsquo;est l&rsquo;accompagnement</span>{" "}
              de responsables qui savent créer un esprit d&rsquo;équipe dans une promotion
              dispersée aux quatre coins de la France — comme{" "}
              <strong className="font-semibold text-orange-deep">François Libert</strong>,
              responsable du programme Talents dont l&rsquo;enseignement a lieu en ligne
              depuis sa création.
            </p>
          </li>
          <li className="border-l-2 border-orange/25 pl-6">
            <p className="text-sm leading-relaxed text-navy/75">
              <span className="font-semibold text-navy">C&rsquo;est l&rsquo;innovation</span>{" "}
              de professeurs qui ont à cœur de diffuser leurs connaissances à tous en
              participant à l&rsquo;économie de la création du savoir — comme{" "}
              <strong className="font-semibold text-orange-deep">Ambroise Soubrier</strong> et
              sa chaîne de mathématiques Cogitamus, et les vidéos de Paideia de{" "}
              <strong className="font-semibold text-orange-deep">Timothée Gautier</strong> et{" "}
              <strong className="font-semibold text-orange-deep">Antoine Desjonquères</strong>.
            </p>
          </li>
        </ul>
      </Section>

      {/* ---------- BLOC 5 — ENSEIGNER EN LIGNE + ACCOMPAGNEMENT + TÉMOIGNAGES ----------
          Topo « pourquoi une prépa en ligne » : on enseigne déjà à distance depuis
          des années (programme Talents) et l'accompagnement est au cœur — preuve par
          3 citations VERBATIM d'anciens WeiD (reprises de weid.education/temoignages,
          attribuées honnêtement) + renvoi vers la page Témoignages.
          (Déplacé AVANT la synthèse — arbitrage Bénédicte juin 2026.) */}
      <Section tone="navy">
        <div className="max-w-3xl">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-orange-light">
            Le distanciel, sans la distance
          </p>
          <h2 className="text-2xl leading-tight md:text-3xl">
            Nous enseignons en ligne depuis nos débuts
          </h2>
          <div className="mt-6 space-y-5 text-sm leading-relaxed text-cream/75 md:text-base">
            <p>
              Une prépa en ligne ne vaut que si l&rsquo;accompagnement y est aussi présent
              qu&rsquo;en classe. C&rsquo;est précisément ce que WeiD pratique depuis ses
              débuts&nbsp;: le programme{" "}
              <Highlight tone="navy">Talents</Highlight>{" "}enseigne intégralement à
              distance — cours en visioconférence, séances rejouables, suivi
              personnalisé — et fait progresser chaque année des étudiants dispersés aux
              quatre coins de la France. Nous n&rsquo;improvisons pas le distanciel&nbsp;:
              nous le faisons vivre depuis des années.
            </p>
            <p>
              Partout, le même fil rouge&nbsp;:{" "}
              <Highlight tone="navy">un accompagnement de chaque instant</Highlight>. Ce
              sont les anciens de WeiD qui en parlent le mieux.
            </p>
          </div>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {TEMOIGNAGES.map((t) => (
            <figure
              key={t.name}
              className="flex flex-col rounded-2xl border border-cream/15 bg-cream/[0.04] p-6"
            >
              <blockquote className="text-sm leading-relaxed text-cream/85">
                &laquo;&nbsp;{t.quote}&nbsp;&raquo;
              </blockquote>
              <figcaption className="mt-4 text-sm">
                <span className="font-semibold text-orange-light">{t.name}</span>
                <span className="text-cream/55"> — {t.detail}</span>
              </figcaption>
            </figure>
          ))}
        </div>

        <div className="mt-10">
          <Link
            to="/qui-sommes-nous"
            className="text-sm font-semibold text-orange-light underline-offset-4 hover:underline"
          >
            Lire tous les témoignages &rarr;
          </Link>
        </div>
      </Section>

      {/* ---------- BLOC 6 — LA SYNTHÈSE + VISION PÉDAGOGIQUE ----------
          Vient APRÈS « nous enseignons en ligne » (arbitrage Bénédicte juin 2026)
          et débouche sur la page « Notre offre » (= notre vision pédagogique). */}
      <Section tone="cream">
        <div className="grid items-center gap-10 lg:grid-cols-[minmax(260px,360px)_1fr] lg:gap-14">
          <figure className="relative overflow-hidden rounded-2xl shadow-lg ring-1 ring-navy/10">
            <img
              src="/ascension/brand/classes-petit-comite.jpg"
              alt="Cours en petit comité : une enseignante WeiD auprès de deux étudiantes"
              className="aspect-[4/5] w-full object-cover"
            />
          </figure>
          <div>
            <CompassRose variant="onLight" className="h-14 w-14" />
            <p className="mt-6 max-w-2xl text-base leading-relaxed text-navy/80 md:text-lg">
              Ascension rassemble ces profils afin de proposer en dehors des classes de
              WeiD — dont les effectifs volontairement limités ne permettent pas
              d&rsquo;accueillir tous ceux que nous aimerions prendre —{" "}
              <Highlight>l&rsquo;excellence et la bienveillance</Highlight>{" "}qui
              caractérisent notre classe préparatoire
            </p>
            <div className="mt-8">
              <CTAButton href="/notre-offre" variant="primary">
                Découvrir notre offre
              </CTAButton>
            </div>
          </div>
        </div>
      </Section>

      {/* ---------- LA VISION PÉDAGOGIQUE (rapatriée de l'ancien hub « Notre offre ») ----------
          Fusion provisoire (consigne Bénédicte 28/06) : les sections de conviction
          de l'ancien hub « Notre offre » prolongent ici le récit. À peaufiner
          ensemble — redites assumées pour l'instant. */}
      <VisionConviction />

      {/* ---------- BLOC 7 — LA SIGNATURE + CTA ---------- */}
      <Section tone="navy-deep">
        <p className="max-w-3xl font-display text-base leading-snug text-cream md:text-lg">
          Prépa en ligne mais{" "}
          <Highlight tone="navy">jamais prépa à distance</Highlight>, nous vous
          accompagnons pas à pas pour franchir les places qui vous séparent de
          l&rsquo;école de vos rêves
        </p>
        <div className="mt-10 flex flex-wrap items-center gap-4">
          <CTAButton href="/qui-sommes-nous/equipe-pedagogique" variant="primary">
            Rencontrer l&rsquo;équipe
          </CTAButton>
          <CTAButton href="/qui-sommes-nous/histoire-weid" variant="ghost">
            Lire l&rsquo;histoire de WeiD
          </CTAButton>
          <Link
            to="/notre-offre/accompagnement"
            className="text-sm font-semibold text-orange-light underline-offset-4 hover:underline"
          >
            Découvrir l&rsquo;accompagnement Ascension &rarr;
          </Link>
        </div>
      </Section>
    </>
  );
}
