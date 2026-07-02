import { Link } from "react-router-dom";
import { type ReactNode, useState } from "react";
import { Section, SectionHeading, CTAButton, Highlight } from "@/components/ascension/ui";
import { Reveal } from "@/components/ascension/Reveal";

/*
  ====================================================================
  SOUS-PAGE : NOTRE VISION PÉDAGOGIQUE (/qui-sommes-nous/vision-pedagogique)
  Refonte 29/06/2026 (Bénédicte). Alternance bleu/crème « un sur deux » jusqu'au
  bout. Ordre : conviction → dix pages → méthode → l'illusion du savoir → ce qui
  ne se génère pas (+ encart distanciel) → l'équipe → émulation → on ne vous
  vendra jamais la peur (encart qui se détache) → ce en quoi nous croyons (2
  piliers) → clôture. Le dépliant « Qu'est-ce que WeiD ? » remplace l'ancienne
  page histoire-weid (supprimée).
  ====================================================================
*/

/* Orange sur fond CRÈME (l'orange-light est réservé au fond navy). */
function OC({ children }: { children: ReactNode }) {
  return <strong className="font-semibold text-orange-deep">{children}</strong>;
}

/* Cadre image (ratio 4/3 par défaut, légende optionnelle). */
function Figure({
  src,
  alt,
  caption,
  ratio = "aspect-[4/3]",
  tone = "navy",
}: {
  src: string;
  alt: string;
  caption?: ReactNode;
  ratio?: string;
  tone?: "navy" | "cream";
}) {
  const ring = tone === "cream" ? "ring-navy/10" : "ring-cream/10";
  return (
    <div className={`relative overflow-hidden rounded-2xl shadow-xl ring-1 ${ring}`}>
      <img src={src} alt={alt} className={`${ratio} w-full object-cover`} />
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

/* Anaphore « WeiD, c'est… » — sur fond CRÈME (index + noms en orange-deep). */
const EQUIPE: { lead: string; body: ReactNode }[] = [
  {
    lead: "C'est l'expérience",
    body: (
      <>
        de professeurs dont les dizaines d&rsquo;années en classes préparatoires
        permettent en une phrase de simplifier une théorie complexe, ou de
        révéler la complexité d&rsquo;un intitulé simple — comme{" "}
        <OC>David Colle</OC>, professeur d&rsquo;économie et cofondateur de WeiD.
      </>
    ),
  },
  {
    lead: "C'est la précision",
    body: (
      <>
        de professeurs qui sont aussi des chercheurs et qui savent repérer en une
        seconde une approximation dans la restitution de la pensée d&rsquo;un
        auteur — comme <OC>Jean-Baptiste Chaniot</OC>, professeur
        d&rsquo;économie et doctorant sous la direction de Philippe Aghion.
      </>
    ),
  },
  {
    lead: "C'est la méthode",
    body: (
      <>
        de professeurs qui ont passé et réussi eux-mêmes les concours auxquels
        ils préparent et pour lesquels ils connaissent toutes les astuces — comme{" "}
        <OC>Bénédicte Ourbak</OC>, professeur de géopolitique, admise à HEC, au
        barreau de Paris et à l&rsquo;agrégation d&rsquo;histoire.
      </>
    ),
  },
  {
    lead: "C'est la culture",
    body: (
      <>
        de professeurs qui transmettent une langue et une civilisation non pour
        les étaler, mais pour les utiliser intelligemment — comme{" "}
        <OC>Charlotte Audiard</OC>, normalienne et professeur d&rsquo;anglais,
        pour qui la langue de Shakespeare est une ouverture sur le monde avant
        d&rsquo;être une épreuve.
      </>
    ),
  },
  {
    lead: "C'est la pédagogie",
    body: (
      <>
        d&rsquo;encadrants qui ont repensé la classe préparatoire pour la rendre
        plus moderne, plus humaine, et lui redonner du sens dans la formation des
        managers, financiers, développeurs… et autres créateurs de demain — comme{" "}
        <OC>Simon Chaussende</OC>, X-HEC et cofondateur de WeiD.
      </>
    ),
  },
  {
    lead: "C'est l'accompagnement",
    body: (
      <>
        de responsables qui savent créer un esprit d&rsquo;équipe dans une
        promotion dispersée aux quatre coins de la France — comme{" "}
        <OC>François Libert</OC>, responsable du programme Talents dont
        l&rsquo;enseignement a lieu en ligne depuis sa création.
      </>
    ),
  },
  {
    lead: "C'est l'innovation",
    body: (
      <>
        de professeurs qui ont à cœur de diffuser leurs connaissances à tous en
        participant à l&rsquo;économie de la création du savoir — comme{" "}
        <OC>Ambroise Soubrier</OC> et sa chaîne de mathématiques Cogitamus, ou{" "}
        <OC>Timothée Gautier</OC> et <OC>Antoine Desjonquères</OC>, agrégés,
        professeurs en classe préparatoire à Franklin et à Stanislas, avec leurs vidéos de philosophie sur Paideia.
      </>
    ),
  },
];

export default function VisionPedagogique() {
  const [showWeid, setShowWeid] = useState(false);

  return (
    <>
      {/* ====== 1. HERO — NOTRE CONVICTION (navy) ====== */}
      <section className="relative flex items-center overflow-hidden bg-navy text-cream">
        <img
          src="/ascension/brand/pilier-connaissance.jpg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
        />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-navy/55" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-navy/92 via-navy/60 to-navy/35"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy-deep/90 via-transparent to-navy/20"
        />
        <div className="relative z-10 mx-auto w-full max-w-6xl px-6 py-24 md:py-32">
          <div className="max-w-3xl [text-shadow:0_2px_24px_rgba(9,26,41,0.6)]">
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.22em] text-orange-light">
              Notre vision pédagogique
            </p>
            <h1 className="text-3xl leading-tight md:text-5xl">
              La connaissance avant l&rsquo;éloquence
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-relaxed text-cream/80 md:text-lg">
              Un corrigé, une référence, une dissertation modèle ne valent que si
              on les <Highlight tone="navy">comprend</Highlight> : pour
              s&rsquo;en inspirer et se les{" "}
              <Highlight tone="navy">approprier</Highlight>, jamais pour les
              réciter tels quels. C&rsquo;est la conviction de WeiD depuis
              toujours, qu&rsquo;Ascension porte en ligne.
            </p>

            {/* Dépliant « Qu'est-ce que WeiD ? » (remplace la page histoire-weid) */}
            <button
              type="button"
              onClick={() => setShowWeid((v) => !v)}
              aria-expanded={showWeid}
              className="mt-7 inline-flex items-center gap-2 rounded-full border border-cream/25 px-4 py-2 text-sm font-semibold text-cream transition-colors hover:border-orange-light/60 hover:text-orange-light"
            >
              Qu&rsquo;est-ce que WeiD&nbsp;?
              <span
                aria-hidden="true"
                className={`transition-transform duration-300 ${showWeid ? "rotate-180" : ""}`}
              >
                ⌄
              </span>
            </button>
          </div>

          {/* Panneau révélé : intro + carte-lien vers le site WeiD */}
          <div
            className={`grid transition-all duration-500 ease-out ${
              showWeid ? "mt-8 [grid-template-rows:1fr] opacity-100" : "mt-0 [grid-template-rows:0fr] opacity-0"
            }`}
          >
            <div className="overflow-hidden">
              <p className="max-w-2xl text-sm leading-relaxed text-cream/75 md:text-base">
                Avant Ascension, il y a WeiD : la prépa dont nous reprenons la
                méthode et l&rsquo;équipe. Son histoire est racontée sur son site —
                nous vous y emmenons.
              </p>
              <a
                href="https://weid.education/notre-histoire"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Lire l'histoire complète de WeiD sur weid.education (nouvel onglet)"
                className="group mt-6 grid overflow-hidden rounded-3xl border border-cream/15 bg-cream/[0.04] transition-colors hover:border-orange/60 hover:bg-cream/[0.07] md:grid-cols-2"
              >
                <div className="relative aspect-[16/10] overflow-hidden md:aspect-auto md:h-full md:min-h-[18rem]">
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
                    alt="Inauguration de WeiD — l'équipe et les premières promotions réunies"
                    className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                  <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-navy-deep via-navy-deep/40 to-navy-deep/10" />
                  <div className="absolute inset-x-0 bottom-0 p-6 md:p-8">
                    <p className="text-xs font-semibold uppercase tracking-[0.22em] text-orange-light">
                      WeiD
                    </p>
                    <p className="mt-2 font-display text-2xl leading-tight text-cream md:text-3xl">
                      Notre Histoire
                    </p>
                  </div>
                </div>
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
                    jusqu&rsquo;aux témoignages des étudiants.
                  </p>
                  <span className="mt-6 inline-flex items-center gap-2 self-start rounded-full bg-orange px-6 py-3 text-sm font-semibold text-navy transition-colors group-hover:bg-orange-light">
                    Lire l&rsquo;histoire complète sur weid.education
                    <span aria-hidden="true" className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5">
                      &#8599;
                    </span>
                  </span>
                </div>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ====== 2. ÊTRE LE MEILLEUR SUR DIX PAGES (cream) ====== */}
      <Section tone="cream">
        <Reveal>
          <div className="grid items-start gap-12 lg:grid-cols-2">
            <Figure
              tone="cream"
              src="/ascension/brand/etudiante-copie.jpg"
              alt="Une étudiante WeiD au travail sur une copie"
              caption="Rédiger pour démontrer"
            />
            <div>
              <SectionHeading
                tone="cream"
                eyebrow="Les attendus du concours"
                title={
                  <>
                    Être le meilleur sur <Highlight>dix pages</Highlight>
                  </>
                }
              />
              <p className="mt-5 text-base leading-relaxed text-navy/75">
                Réussir un concours, ce n&rsquo;est pas être le plus érudit, ni
                même le meilleur dans la matière. C&rsquo;est être le meilleur sur
                une dizaine de pages, face à une épreuve aux{" "}
                <OC>attendus très précis</OC>.
              </p>
              <p className="mt-4 text-base leading-relaxed text-navy/75">
                Or ces attendus ne se résument pas à connaître telle référence ou
                à exécuter tel exercice. Ce que le correcteur cherche, c&rsquo;est
                une façon de penser. Une copie qui comprend ne cite pas un
                exemple : elle le <OC>relie</OC>, non pas aux seuls mots du sujet,
                mais aux <OC>enjeux</OC> que chaque fait soulève.
              </p>
              <blockquote className="mt-6 border-l-2 border-orange-deep pl-5 text-base italic leading-relaxed text-navy/80">
                Sur un sujet liant ressources énergétiques et développement, dire
                que l&rsquo;Algérie court un risque si ses exportations de gaz
                faiblissent, c&rsquo;est énoncer un fait. Le relier, c&rsquo;est
                aller plus loin. Un risque pour l&rsquo;État, dont le budget ne
                tiendrait qu&rsquo;à une ressource unique et dont les cours sont
                volatils. Un risque pour la société, car ces secteurs emploient
                peu et ne forment guère. Un risque géopolitique, par la dépendance
                qu&rsquo;ils installent. <OC>Voilà une copie qui pense.</OC>
              </blockquote>
            </div>
          </div>
        </Reveal>
      </Section>

      {/* ====== 3. NOTRE MÉTHODE — TROIS LEVIERS (navy) ====== */}
      <Section tone="navy">
        <Reveal>
          <SectionHeading
            eyebrow="Notre méthode"
            title="Accompagnement, pratique, efficacité"
            subtitle="Trois leviers que nous avons vus, année après année, faire la différence."
          />
        </Reveal>
        <div className="mt-12 space-y-8">
          <Reveal>
            <div className="grid gap-3 border-t border-cream/10 pt-8 md:grid-cols-[220px_1fr] md:gap-10">
              <h3 className="font-display text-2xl text-orange-light">L&rsquo;accompagnement</h3>
              <p className="text-base leading-relaxed text-cream/80">
                Un étudiant croit travailler pour lui. En réalité, il travaille
                aussi pour quelqu&rsquo;un d&rsquo;autre : idéalement, le lui-même
                de demain. Devenir ce moi du futur, c&rsquo;est prendre sept ou
                huit points dans une matière. Impossible&nbsp;? Pas si vous vous
                prenez <Highlight tone="navy">un point par mois</Highlight>.
                Ascension vous dit exactement quoi faire, et quand, pour y
                arriver. En carré comme en khûbe, c&rsquo;est{" "}
                <Highlight tone="navy">la méthode qui fait la différence</Highlight>,
                et nous vous aidons à l&rsquo;acquérir.
              </p>
            </div>
          </Reveal>
          <Reveal delay={80}>
            <div className="grid gap-3 border-t border-cream/10 pt-8 md:grid-cols-[220px_1fr] md:gap-10">
              <h3 className="font-display text-2xl text-orange-light">La pratique</h3>
              <p className="text-base leading-relaxed text-cream/80">
                On apprend en cours ;{" "}
                <Highlight tone="navy">on progresse en pratiquant</Highlight>. En
                maths, cela veut dire des annales, encore des annales,
                jusqu&rsquo;à ce qu&rsquo;un chapitre devienne une évidence et que
                les exercices deviennent des automatismes. En économie comme en
                géopolitique, distinguer le cœur du sujet de ce qui n&rsquo;est
                pas le sujet en deux minutes, parce que{" "}
                <Highlight tone="navy">les réflexes d&rsquo;analyse sont là</Highlight>.
              </p>
            </div>
          </Reveal>
          <Reveal delay={160}>
            <div className="grid gap-3 border-t border-cream/10 pt-8 md:grid-cols-[220px_1fr] md:gap-10">
              <h3 className="font-display text-2xl text-orange-light">L&rsquo;efficacité</h3>
              <p className="text-base leading-relaxed text-cream/80">
                L&rsquo;essentiel est sans cesse menacé par l&rsquo;insignifiant
                (René Char). En économie, en philosophie, en civilisation
                anglo-saxonne, vouloir tout savoir, c&rsquo;est risquer de se
                noyer dans la masse de connaissances.{" "}
                <Highlight tone="navy">Réussir, c&rsquo;est trier</Highlight> :
                repérer ce qui sert, le maîtriser parfaitement, et comprendre le
                reste sans chercher à tout retenir. Nous vous donnons accès aux{" "}
                <Highlight tone="navy">ressources les plus utiles</Highlight>,
                déjà mises en forme.
              </p>
            </div>
          </Reveal>
        </div>
      </Section>

      {/* ====== 4. L'ILLUSION DU SAVOIR (cream) — dette cognitive conservée ====== */}
      <Section tone="cream">
        <Reveal>
          <div className="grid gap-10 lg:grid-cols-[1fr_minmax(240px,320px)] lg:items-start lg:gap-14">
            <div className="max-w-3xl">
              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-orange-deep">
                Une tendance délétère
              </p>
              <h2 className="text-2xl leading-tight md:text-3xl">
                L&rsquo;illusion du savoir n&rsquo;est pas le savoir
              </h2>
              <div className="mt-6 space-y-5 text-sm leading-relaxed text-navy/75 md:text-base">
                <p>
                  L&rsquo;inflation de la quantité de contenu dédié aux classes
                  préparatoires ECG disponible en ligne entretient depuis
                  plusieurs années une illusion insidieuse :{" "}
                  <Highlight>croire que tout un chacun est capable d&rsquo;enseigner</Highlight>.
                  Les sites tenus par des diplômés de grandes écoles et sur
                  lesquels les étudiants complètent souvent leurs cours ont
                  largement contribué à cet état de fait. Malgré leurs intentions
                  louables, ils n&rsquo;en diffusent pas moins un savoir
                  incomplet, et des connaissances souvent inexactes, qui nuisent
                  plus qu&rsquo;elles ne servent à ceux qui les utilisent. Le
                  phénomène est de surcroît exacerbé par l&rsquo;arrivée de
                  l&rsquo;IA, qui donne aux jeunes intégrés qui l&rsquo;emploient
                  une <Highlight>illusion de compétence</Highlight> sur des
                  matières qu&rsquo;ils ne maîtrisaient qu&rsquo;approximativement
                  quelques mois avant d&rsquo;être promus rédacteurs. Pullulent
                  alors les générateurs ChatGPT de «&nbsp;plans parfaits&nbsp;» en
                  ESH ou HGG, qui n&rsquo;ont que la forme d&rsquo;une dissertation
                  sans en avoir le fond.
                </p>
                <p>
                  La multiplication des supports de travail et des contenus à
                  mémoriser donne l&rsquo;illusion du travail sans assurer le
                  progrès. Dans le cas de l&rsquo;utilisation de l&rsquo;IA, elle
                  génère même une baisse des capacités à long terme déjà désignée
                  par les chercheurs sous le nom de{" "}
                  <Highlight>dette cognitive</Highlight>.
                </p>
              </div>
              <p className="mt-8 max-w-3xl border-l-2 border-orange-deep pl-6 font-display text-lg leading-snug text-navy md:text-xl">
                Il ne s&rsquo;agit pas de critiquer les outils, dont les qualités
                sont indéniables, mais de réfléchir à la{" "}
                <OC>meilleure façon d&rsquo;en user</OC> afin de s&rsquo;assurer
                une place dans l&rsquo;école de vos ambitions
              </p>
            </div>
            <Figure
              tone="cream"
              ratio="aspect-[3/4]"
              src="/ascension/brand/illusion-trompette.jpg"
              alt="Un professeur de WeiD jouant de la trompette devant une bibliothèque"
              caption="Le savoir ne s'improvise pas"
            />
          </div>
        </Reveal>
      </Section>

      {/* ====== 5. CE QUI NE SE GÉNÈRE PAS (navy) — + encart distanciel ====== */}
      <Section tone="navy">
        <Reveal>
          <div className="grid items-start gap-12 lg:grid-cols-2">
            <div>
              <SectionHeading
                eyebrow="L'humain, irremplaçable"
                title="Ce qui ne se génère pas"
              />
              <p className="mt-5 text-base leading-relaxed text-cream/80">
                Ce qui assure la réussite d&rsquo;un étudiant, selon nous, ne se
                génère pas : l&rsquo;expérience et l&rsquo;accompagnement de
                professeurs qui ont conduit des générations d&rsquo;étudiants aux
                concours. Un bon professeur lit sur un visage ce qui est compris et
                ce qui ne l&rsquo;est pas, sait quel passage réexpliquer et quelle
                image fera mouche. C&rsquo;est de l&rsquo;empathie, et{" "}
                <Highlight tone="navy">une IA ne ressent pas</Highlight>.
              </p>
            </div>
            <Figure
              src="/ascension/brand/accompagnement-semaine.jpg"
              alt="Un professeur WeiD accompagnant un étudiant"
              caption="L'empathie ne se génère pas."
            />
          </div>
        </Reveal>

        {/* Encart distanciel — carte CRÈME qui tranche fort sur le fond navy */}
        <Reveal>
          <div className="mt-12 overflow-hidden rounded-3xl bg-cream p-8 text-navy shadow-2xl md:p-10">
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.22em] text-orange-deep">
              Le distanciel, sans la distance
            </p>
            <p className="text-base leading-relaxed text-navy/80">
              <OC>L&rsquo;humain et le présentiel sont irremplaçables.</OC> Une
              prépa en ligne ne vaut que si l&rsquo;accompagnement y est aussi
              présent qu&rsquo;en classe. C&rsquo;est précisément ce que WeiD
              pratique depuis ses débuts : le parcours Talents enseigne
              intégralement à distance et fait progresser chaque année des
              étudiants — sportifs et artistes de haut niveau — dispersés aux
              quatre coins de la France. Nous n&rsquo;improvisons pas le
              distanciel : nous le faisons vivre depuis des années.
            </p>
            <p className="mt-4 text-base leading-relaxed text-navy/80">
              Partout, le même fil rouge :{" "}
              <OC>un accompagnement de chaque instant</OC>. Ce sont les anciens de
              WeiD qui en parlent le mieux — leurs témoignages vous attendent sur
              la page «&nbsp;Qu&rsquo;est-ce qu&rsquo;Ascension&nbsp;?&nbsp;».
            </p>
            <Link
              to="/qui-sommes-nous"
              className="mt-6 inline-flex items-center gap-2 rounded-full bg-orange px-6 py-3 text-sm font-semibold text-navy transition-colors hover:bg-orange-light"
            >
              Lire les témoignages des anciens <span aria-hidden="true">&rarr;</span>
            </Link>
          </div>
        </Reveal>
      </Section>

      {/* ====== 6. L'ÉQUIPE — L'ANAPHORE (cream) ====== */}
      <Section tone="cream">
        <Reveal>
          <div className="max-w-3xl">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-orange-deep">
              Celles et ceux qui enseignent
            </p>
            <h2 className="text-2xl leading-tight text-navy md:text-3xl">
              WeiD Ascension, c&rsquo;est&hellip;
            </h2>
          </div>
        </Reveal>
        <div className="mt-12">
          {EQUIPE.map((e, i) => (
            <Reveal key={e.lead} delay={(i % 2) * 70}>
              <div className="grid gap-x-6 gap-y-1 border-t border-navy/10 py-7 md:grid-cols-[5rem_1fr] md:gap-x-8">
                <span className="font-display text-3xl leading-none text-orange-deep/40 md:text-4xl">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div>
                  <p className="font-display text-xl text-navy md:text-2xl">{e.lead}</p>
                  <p className="mt-2 text-sm leading-relaxed text-navy/70 md:text-base">
                    {e.body}
                  </p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </Section>

      {/* ====== 7. L'ÉMULATION, JAMAIS L'HUMILIATION (navy) ====== */}
      <Section tone="navy">
        <Reveal>
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <Figure
              src="/ascension/brand/pilier-communaute.jpg"
              alt="La communauté d'étudiants WeiD qui s'entraide"
              caption="Plus sûr de soi, semaine après semaine."
            />
            <div>
              <SectionHeading
                eyebrow="Notre façon de pousser"
                title="L'émulation, jamais l'humiliation"
              />
              <p className="mt-5 text-base leading-relaxed text-cream/80">
                Chacun garde ses souvenirs de prépa. Certains professeurs brisent
                une confiance par une remarque de trop. D&rsquo;autres débloquent
                une vocation, une carrière, un rêve. Nous savons de quel côté nous
                voulons être.
              </p>
              <p className="mt-4 text-base leading-relaxed text-cream/80">
                <Highlight tone="navy">
                  La bienveillance est un mot galvaudé pour une attitude qui se
                  perd.
                </Highlight>{" "}
                Nous voulons que nos étudiants se sentent, semaine après semaine,
                plus sûrs d&rsquo;eux : car même quand les notes tardent, ils
                comprennent mieux aujourd&rsquo;hui qu&rsquo;hier, et mieux demain
                qu&rsquo;aujourd&rsquo;hui. Notre plus grande joie, c&rsquo;est
                l&rsquo;étudiant qui part en révisions en disant « j&rsquo;ai
                peur, mais je me sens prêt », et qui revient admissible.
              </p>
            </div>
          </div>
        </Reveal>
      </Section>

      {/* ====== 8. ON NE VOUS VENDRA JAMAIS LA PEUR (cream + encart navy qui se détache) ====== */}
      <Section tone="cream">
        <Reveal>
          <div className="mx-auto max-w-3xl overflow-hidden rounded-3xl bg-navy-deep p-10 text-center text-cream shadow-2xl ring-1 ring-orange/30 md:p-14">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-orange-light">
              Notre promesse
            </p>
            <h2 className="font-display text-3xl leading-tight md:text-4xl">
              On ne vous vendra jamais la peur
            </h2>
            <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-cream/80">
              Une myriade d&rsquo;offres jouent sur la même corde : sans elles, ce
              serait l&rsquo;échec assuré. Nous disons l&rsquo;inverse. On peut
              réussir sans nous. Avec nous, c&rsquo;est mieux.{" "}
              <Highlight tone="navy">Beaucoup mieux.</Highlight>
            </p>
          </div>
        </Reveal>
      </Section>

      {/* ====== 9. CE EN QUOI NOUS CROYONS — deux piliers sur fond photo (navy) ====== */}
      <section className="relative overflow-hidden bg-navy text-cream">
        <img
          src="/ascension/brand/meme-concours.jpg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
        />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-navy/82" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy-deep/90 via-navy/70 to-navy/80"
        />
        <div className="relative z-10 mx-auto w-full max-w-6xl px-6 py-20 md:py-28">
          <Reveal>
            <div className="mx-auto max-w-3xl text-center [text-shadow:0_2px_18px_rgba(9,26,41,0.6)]">
              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-orange-light">
                Ce en quoi nous croyons
              </p>
              <h2 className="text-3xl leading-tight md:text-4xl">
                Deux convictions qui nous tiennent
              </h2>
            </div>
          </Reveal>
          <div className="mt-12 grid gap-6 md:grid-cols-2">
            <Reveal>
              <div className="h-full rounded-2xl border border-cream/15 bg-navy-deep/65 p-8 shadow-xl backdrop-blur-md">
                <h3 className="font-display text-2xl text-cream">Bien plus qu&rsquo;une école</h3>
                <p className="mt-4 text-base leading-relaxed text-cream/85">
                  Au-delà de l&rsquo;école dont on rêve, et qu&rsquo;on veut vous
                  voir intégrer, vous repartirez avec une exigence, une façon de
                  travailler, une façon de penser. Des réflexes qui vous
                  donneront, bien après le concours, la capacité
                  d&rsquo;analyser et de prendre de la hauteur face à
                  l&rsquo;actualité et à ses simplifications.{" "}
                  <Highlight tone="navy">C&rsquo;est tout le sens du mot Ascension.</Highlight>
                </p>
              </div>
            </Reveal>
            <Reveal delay={80}>
              <div className="h-full rounded-2xl border border-cream/15 bg-navy-deep/65 p-8 shadow-xl backdrop-blur-md">
                <h3 className="font-display text-2xl text-cream">
                  L&rsquo;excellence ne dépend pas d&rsquo;un code postal
                </h3>
                <p className="mt-4 text-base leading-relaxed text-cream/85">
                  Depuis la création de WeiD, ses professeurs et ses fondateurs
                  ont souvent été confrontés au cas d&rsquo;étudiants qui ne
                  pouvaient candidater loin de chez eux faute d&rsquo;une
                  acceptation en internat et de loyers parisiens élevés. Ils
                  passent pourtant le même concours, ils entretiennent les mêmes
                  rêves. Ascension leur permet aujourd&rsquo;hui d&rsquo;obtenir un
                  accompagnement d&rsquo;excellence,{" "}
                  <Highlight tone="navy">depuis chez eux</Highlight>.
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ====== CLÔTURE — SIGNATURE EN IMAGE PLEIN CADRE (navy-deep) ====== */}
      <section className="relative flex items-center overflow-hidden bg-navy-deep text-cream">
        <img
          src="/ascension/brand/hero-montagne.jpg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
        />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-navy-deep/70" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy-deep via-navy-deep/55 to-navy-deep/65"
        />
        <div className="relative z-10 mx-auto w-full max-w-4xl px-6 py-24 text-center [text-shadow:0_2px_24px_rgba(9,26,41,0.7)] md:py-32">
          <Reveal>
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.22em] text-orange-light">
              Pas à pas
            </p>
            <p className="mx-auto max-w-3xl font-display text-2xl leading-snug md:text-4xl">
              Prépa en ligne mais{" "}
              <Highlight tone="navy">jamais prépa à distance</Highlight>, nous vous
              accompagnons pas à pas pour franchir les places qui vous séparent de
              l&rsquo;école de vos rêves
            </p>
            <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
              <CTAButton href="/qui-sommes-nous/equipe-pedagogique" variant="primary">
                Rencontrer l&rsquo;équipe
              </CTAButton>
              <CTAButton href="/notre-offre" variant="ghost">
                Découvrir notre offre
              </CTAButton>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
