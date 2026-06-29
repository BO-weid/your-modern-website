import { Link } from "react-router-dom";
import type { ReactNode } from "react";
import { Section, SectionHeading, CTAButton, Highlight } from "@/components/ascension/ui";
import { Reveal } from "@/components/ascension/Reveal";

/*
  ====================================================================
  SOUS-PAGE : NOTRE VISION PÉDAGOGIQUE (/qui-sommes-nous/vision-pedagogique)
  Réorganisation validée par Bénédicte (29/06/2026) : conviction → méthode →
  l'humain → l'illusion du savoir (dette cognitive conservée) → l'équipe →
  esprit WeiD → bien plus qu'une école → égalité (discret) → distanciel → clôture.
  Mise en scène (au-delà des bases) : révélations au scroll (Reveal), anaphore
  « WeiD, c'est… » sublimée (index + grands mots-clés), clôture en image plein
  cadre. Textes inchangés.
  ====================================================================
*/

/* Nom propre mis en valeur (orange) dans l'anaphore de l'équipe. */
function Nom({ children }: { children: ReactNode }) {
  return <strong className="font-semibold text-orange-light">{children}</strong>;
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

const LEVIERS: { label: string; text: ReactNode }[] = [
  {
    label: "L'accompagnement",
    text: (
      <>
        Un étudiant croit travailler pour lui. En réalité, il travaille aussi
        pour quelqu&rsquo;un d&rsquo;autre : idéalement, pour lui-même de demain.
        Pour tenir, il a besoin qu&rsquo;
        <Highlight>on lui dise quoi faire, et quand</Highlight>. Besoin, aussi,
        qu&rsquo;on l&rsquo;aide à se relever après une mauvaise note et à durer.
        Sept ou huit points à gagner, cela paraît insurmontable. Un point par
        mois, <Highlight>c&rsquo;est huit points sur l&rsquo;année</Highlight> :
        soudain, c&rsquo;est à portée.
      </>
    ),
  },
  {
    label: "La pratique",
    text: (
      <>
        On apprend en cours ; <Highlight>on progresse en pratiquant</Highlight>.
        En maths, cela veut dire des annales, encore des annales, jusqu&rsquo;à
        ce qu&rsquo;un chapitre devienne une évidence et qu&rsquo;un exercice
        devienne un automatisme, la main qui résout l&rsquo;intégrale avant
        qu&rsquo;on y ait pensé. En économie comme en géopolitique, cela veut
        dire analyser n&rsquo;importe quel sujet en deux ou trois minutes, parce
        que <Highlight>les réflexes sont là</Highlight>.
      </>
    ),
  },
  {
    label: "L'efficacité",
    text: (
      <>
        On se perd à vouloir tout savoir : toute la géopolitique, toute la
        philosophie, toute la civilisation, tout le vocabulaire. Ce ne sont pas
        les plus bilingues qui réussissent le mieux.{" "}
        <Highlight>Réussir, c&rsquo;est trier</Highlight> : repérer ce qui sert,
        le concentrer, le maîtriser parfaitement, et comprendre le reste sans
        chercher à tout retenir.
      </>
    ),
  },
];

/* Anaphore « WeiD Ascension, c'est… » — lead (grand mot-clé) + corps verbatim. */
const EQUIPE: { lead: string; body: ReactNode }[] = [
  {
    lead: "C'est l'expérience",
    body: (
      <>
        de professeurs dont les dizaines d&rsquo;années en classes préparatoires
        permettent en une phrase de simplifier une théorie complexe, ou de
        révéler la complexité d&rsquo;un intitulé simple — comme{" "}
        <Nom>David Colle</Nom>, professeur d&rsquo;économie et cofondateur de
        WeiD.
      </>
    ),
  },
  {
    lead: "C'est la précision",
    body: (
      <>
        de professeurs qui sont aussi des chercheurs et qui savent repérer une
        approximation dans la restitution de la pensée d&rsquo;un auteur — comme{" "}
        <Nom>Jean-Baptiste Chaniot</Nom>, professeur d&rsquo;économie et
        doctorant sous la direction de Philippe Aghion.
      </>
    ),
  },
  {
    lead: "C'est la méthode",
    body: (
      <>
        de professeurs qui ont passé et réussi eux-mêmes les concours auxquels
        ils préparent et pour lesquels ils connaissent toutes les astuces — comme{" "}
        <Nom>Bénédicte Ourbak</Nom>, professeur de géopolitique, admise à HEC, au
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
        <Nom>Charlotte Audiard</Nom>, normalienne et professeur d&rsquo;anglais,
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
        <Nom>Simon Chaussende</Nom>, X-HEC et cofondateur de WeiD.
      </>
    ),
  },
  {
    lead: "C'est l'accompagnement",
    body: (
      <>
        de responsables qui savent créer un esprit d&rsquo;équipe dans une
        promotion dispersée aux quatre coins de la France — comme{" "}
        <Nom>François Libert</Nom>, responsable du programme Talents dont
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
        <Nom>Ambroise Soubrier</Nom> et sa chaîne de mathématiques Cogitamus, et
        les vidéos de Paideia de <Nom>Timothée Gautier</Nom> et{" "}
        <Nom>Antoine Desjonquères</Nom>.
      </>
    ),
  },
];

export default function VisionPedagogique() {
  return (
    <>
      {/* ====== 1. HERO — NOTRE CONVICTION ====== */}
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
            <p className="mt-6 max-w-2xl text-base italic leading-relaxed text-orange-light md:text-lg">
              Un corrigé, une référence, une dissertation modèle ne valent que si
              on les comprend : pour s&rsquo;en inspirer et se les approprier,
              jamais pour les réciter tels quels. C&rsquo;est la conviction de
              WeiD depuis toujours, qu&rsquo;Ascension porte en ligne.
            </p>
            <p className="mt-6 max-w-2xl text-sm leading-relaxed text-cream/80 md:text-base">
              <span className="font-semibold text-orange-light">WeiD</span> est la
              plus ancienne racine indo-européenne pour désigner le savoir.
              Ascension en hérite le nom comme une promesse : porter cette
              connaissance bien au-delà de nos classes.
            </p>
          </div>
        </div>
      </section>

      {/* ====== 2. UNE COPIE QUI PENSE (méthode) ====== */}
      <Section tone="navy">
        <Reveal>
          <div className="grid items-start gap-12 lg:grid-cols-2">
            <Figure
              src="/ascension/brand/etudiante-copie.jpg"
              alt="Une étudiante WeiD au travail sur une copie"
              caption="Une copie qui pense."
            />
            <div>
              <SectionHeading
                eyebrow="Les attendus du concours"
                title={
                  <>
                    Être le meilleur sur{" "}
                    <Highlight tone="navy">dix pages</Highlight>
                  </>
                }
              />
              <p className="mt-5 text-base leading-relaxed text-cream/80">
                Réussir un concours, ce n&rsquo;est pas être le plus érudit, ni
                même le meilleur dans la matière. C&rsquo;est être le meilleur sur
                une dizaine de pages, face à une épreuve aux attendus très précis.
              </p>
              <p className="mt-4 text-base leading-relaxed text-cream/80">
                Or ces attendus ne se résument pas à connaître telle référence ou
                à exécuter tel exercice. Ce que le correcteur cherche, c&rsquo;est
                une façon de penser. Une copie qui comprend ne cite pas un exemple
                : elle le relie, non pas aux seuls mots du sujet, mais aux enjeux
                que chaque fait soulève.
              </p>
              <blockquote className="mt-6 border-l-2 border-orange/60 pl-5 text-base italic leading-relaxed text-cream/85">
                Sur un sujet liant ressources énergétiques et développement, dire
                que l&rsquo;Algérie court un risque si ses exportations de gaz
                faiblissent, c&rsquo;est énoncer un fait. Le relier, c&rsquo;est
                aller plus loin. Un risque pour l&rsquo;État, dont le budget ne
                tiendrait qu&rsquo;à une ressource unique et fragile. Un risque
                pour la société, car ces secteurs emploient peu et ne forment
                guère. Un risque géopolitique, par la dépendance qu&rsquo;ils
                installent.{" "}
                <Highlight tone="navy">Voilà une copie qui pense.</Highlight>
              </blockquote>
            </div>
          </div>
        </Reveal>
      </Section>

      {/* ====== 3. ACCOMPAGNEMENT, PRATIQUE, EFFICACITÉ ====== */}
      <Section tone="cream">
        <Reveal>
          <SectionHeading
            tone="cream"
            eyebrow="Notre méthode"
            title="Accompagnement, pratique, efficacité"
            subtitle="Trois leviers que nous avons vus, année après année, faire la différence. Réunis, ils donnent son nom à Ascension."
          />
        </Reveal>
        <div className="mt-12 space-y-8">
          {LEVIERS.map((l, i) => (
            <Reveal key={l.label} delay={i * 80}>
              <div className="grid gap-3 border-t border-navy/10 pt-8 md:grid-cols-[220px_1fr] md:gap-10">
                <h3 className="font-display text-2xl text-orange-deep">{l.label}</h3>
                <p className="text-base leading-relaxed text-navy/75">{l.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
        <Reveal>
          <p className="mt-10 max-w-3xl text-lg leading-relaxed text-navy/80">
            Accompagnement, pratique, efficacité : ces trois mots réunis,{" "}
            <Highlight>c&rsquo;est Ascension</Highlight>.
          </p>
        </Reveal>
      </Section>

      {/* ====== 4. CE QUI NE SE GÉNÈRE PAS (l'humain) ====== */}
      <Section tone="navy">
        <Reveal>
          <div className="grid items-start gap-12 lg:grid-cols-2">
            <div>
              <SectionHeading
                eyebrow="L'humain, irremplaçable"
                title="Ce qui ne se génère pas"
              />
              <p className="mt-5 text-base leading-relaxed text-cream/80">
                À l&rsquo;ère du contenu généré en trois secondes, beaucoup
                d&rsquo;offres en ligne se ressemblent : une vidéo enregistrée une
                fois pour toutes, du name-dropping de concepts mal compris, la
                promesse qu&rsquo;il faudrait absolument l&rsquo;une des deux ou
                trois prépas parisiennes, et pour le reste des contenus dopés à
                ChatGPT.
              </p>
              <p className="mt-4 text-base leading-relaxed text-cream/80">
                Ce qui reste, selon nous, ne se génère pas : l&rsquo;expérience,
                l&rsquo;accompagnement, des gens qui sont passés par là et qui
                sont vraiment présents. Un bon professeur lit sur un visage ce qui
                est compris et ce qui ne l&rsquo;est pas, sait quel passage
                réexpliquer et quelle image fera mouche. C&rsquo;est de
                l&rsquo;empathie, et{" "}
                <Highlight tone="navy">une IA ne ressent pas</Highlight>.
              </p>
              <p className="mt-4 text-base leading-relaxed text-cream/80">
                <Highlight tone="navy">
                  L&rsquo;humain et le présentiel sont irremplaçables.
                </Highlight>{" "}
                Les faire vivre en ligne est difficile, et nous savons le faire :
                depuis trois ans, notre programme Talents accompagne à distance
                des sportifs de haut niveau, réunis quelques fois par an en
                séminaire, avec des documents à préparer, des cours en visio
                interactifs, des points mensuels. Ascension hérite de ce
                savoir-faire.
              </p>
            </div>
            <Figure
              src="/ascension/brand/accompagnement-semaine.jpg"
              alt="Un professeur WeiD accompagnant un étudiant"
              caption="L'empathie ne se génère pas."
            />
          </div>
        </Reveal>

        {/* Effectifs — notre force (pas une attaque). */}
        <Reveal>
          <div className="mt-12 border-t border-cream/10 pt-8">
            <p className="max-w-3xl text-base leading-relaxed text-cream/80">
              Encore faut-il avoir le temps de s&rsquo;occuper de chacun. Dans bien
              des prépas, on est quarante-huit par classe : à ce nombre, un
              professeur ne peut pas suivre chacun, et le travail décisif se fait
              ailleurs. Chez WeiD, on est{" "}
              <Highlight tone="navy">vingt-huit</Highlight> au maximum, vingt en
              khûbe — assez peu pour suivre chacun de près. Ascension porte cet
              accompagnement en ligne : un parcours qui vous dit quoi travailler
              chaque jour, des plans et des annales repris avec un professeur, des
              points réguliers pour vous corriger et vous relancer.{" "}
              <Highlight tone="navy">C&rsquo;est le cœur du programme.</Highlight>
            </p>
          </div>
        </Reveal>
      </Section>

      {/* ====== 5. L'ILLUSION DU SAVOIR (dette cognitive CONSERVÉE) ====== */}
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
                  Reste une illusion plus insidieuse : croire que le savoir est
                  désormais à portée de clic. Plusieurs initiatives ont annoncé
                  vouloir donner accès à tous aux connaissances nécessaires pour
                  réussir. Ces sites gratuits, aux intentions louables,
                  n&rsquo;en diffusent pas moins un savoir incomplet, et des
                  connaissances souvent inexactes, qui nuisent plus qu&rsquo;elles
                  ne servent à ceux qui les utilisent. Le phénomène est de surcroît
                  exacerbé par l&rsquo;arrivée de l&rsquo;IA, qui donne aux jeunes
                  intégrés qui l&rsquo;emploient une illusion de compétence sur des
                  matières qu&rsquo;ils ne maîtrisaient qu&rsquo;approximativement
                  quelques mois avant d&rsquo;être promus rédacteurs.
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
                sont indéniables, mais de réfléchir à la meilleure façon
                d&rsquo;en user afin de s&rsquo;assurer une place dans
                l&rsquo;école de vos ambitions
              </p>
            </div>
            <Figure
              tone="cream"
              ratio="aspect-[3/4]"
              src="/ascension/brand/illusion-trompette.jpg"
              alt="Un professeur de WeiD jouant de la trompette devant une bibliothèque"
              caption="Le savoir ne s'improvise pas."
            />
          </div>
        </Reveal>
      </Section>

      {/* ====== 6. L'ÉQUIPE — L'ANAPHORE (sublimée) ====== */}
      <Section tone="navy">
        <Reveal>
          <div className="max-w-3xl">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-orange-light">
              Celles et ceux qui enseignent
            </p>
            <h2 className="text-2xl leading-tight md:text-3xl">
              WeiD Ascension, c&rsquo;est&hellip;
            </h2>
          </div>
        </Reveal>
        <div className="mt-12">
          {EQUIPE.map((e, i) => (
            <Reveal key={e.lead} delay={(i % 2) * 70}>
              <div className="grid gap-x-6 gap-y-1 border-t border-cream/10 py-7 md:grid-cols-[5rem_1fr] md:gap-x-8">
                <span className="font-display text-3xl leading-none text-orange-light/40 md:text-4xl">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <div>
                  <p className="font-display text-xl text-cream md:text-2xl">
                    {e.lead}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-cream/70 md:text-base">
                    {e.body}
                  </p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </Section>

      {/* ====== 7. L'ESPRIT WeiD (émulation + jamais la peur) ====== */}
      <Section tone="cream">
        <Reveal>
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <Figure
              tone="cream"
              src="/ascension/brand/pilier-communaute.jpg"
              alt="La communauté d'étudiants WeiD qui s'entraide"
              caption="Plus sûr de soi, semaine après semaine."
            />
            <div>
              <SectionHeading
                tone="cream"
                eyebrow="Notre façon de pousser"
                title="L'émulation, jamais l'humiliation"
              />
              <p className="mt-5 text-base leading-relaxed text-navy/75">
                Chacun garde ses souvenirs de prépa. Certains professeurs brisent
                une confiance par une remarque de trop. D&rsquo;autres débloquent
                une vocation, une carrière, un rêve. Nous savons de quel côté nous
                voulons être.
              </p>
              <p className="mt-4 text-base leading-relaxed text-navy/75">
                <Highlight>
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

        {/* On ne vous vendra jamais la peur (clôture de l'esprit WeiD) */}
        <Reveal>
          <div className="mx-auto mt-16 max-w-3xl border-t border-navy/10 pt-12 text-center">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-orange-deep">
              Notre promesse
            </p>
            <h3 className="font-display text-2xl leading-tight text-navy md:text-3xl">
              On ne vous vendra jamais la peur
            </h3>
            <p className="mt-5 text-lg leading-relaxed text-navy/75">
              Une myriade d&rsquo;offres jouent sur la même corde : sans elles, ce
              serait l&rsquo;échec assuré. Nous disons l&rsquo;inverse. On peut
              réussir sans nous. Avec nous, c&rsquo;est mieux.{" "}
              <Highlight>Beaucoup mieux.</Highlight>
            </p>
          </div>
        </Reveal>
      </Section>

      {/* ====== 8. BIEN PLUS QU'UNE ÉCOLE ====== */}
      <Section tone="navy">
        <Reveal>
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div>
              <SectionHeading
                eyebrow="Ce qui reste"
                title="Bien plus qu'une école"
              />
              <p className="mt-5 text-base leading-relaxed text-cream/80">
                Au-delà de l&rsquo;école dont on rêve, et qu&rsquo;on veut vous
                voir intégrer, vous repartirez avec une exigence, une façon de
                travailler, une façon de penser. Des réflexes qui vous donneront,
                bien après le concours, la capacité d&rsquo;analyser et de prendre
                de la hauteur face à l&rsquo;actualité et à ses simplifications.{" "}
                <Highlight tone="navy">
                  C&rsquo;est tout le sens du mot Ascension.
                </Highlight>
              </p>
            </div>
            <Figure
              src="/ascension/brand/pourquoi-outdoor.jpg"
              alt="Étudiants et encadrants WeiD lors d'un séminaire en extérieur"
              caption="Prendre de la hauteur."
            />
          </div>
        </Reveal>
      </Section>

      {/* ====== 9. CE EN QUOI NOUS CROYONS (égalité — position discrète) ====== */}
      <Section tone="cream">
        <Reveal>
          <div className="mx-auto max-w-3xl text-center">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-orange-deep">
              Ce en quoi nous croyons
            </p>
            <h2 className="text-2xl leading-tight text-navy md:text-3xl">
              L&rsquo;excellence ne dépend pas d&rsquo;un code postal
            </h2>
            <p className="mt-5 text-base leading-relaxed text-navy/70">
              Depuis la création de WeiD, ses professeurs et ses fondateurs se
              sont beaucoup interrogés sur certaines injustices de la classe
              préparatoire. Il y a ceux dont les parents peuvent payer un
              professeur particulier toutes les semaines, et ceux qui ne pourront
              candidater loin de chez eux faute d&rsquo;une acceptation en internat
              et de loyers parisiens élevés.
            </p>
            <p className="mt-5 font-display text-lg leading-snug text-orange-deep md:text-xl">
              Tous passent pourtant le même concours, tous entretiennent les mêmes
              rêves
            </p>
          </div>
        </Reveal>
      </Section>

      {/* ====== 10. LE DISTANCIEL, SANS LA DISTANCE ====== */}
      <Section tone="navy">
        <Reveal>
          <div className="max-w-3xl">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-orange-light">
              Le distanciel, sans la distance
            </p>
            <h2 className="text-2xl leading-tight md:text-3xl">
              Nous enseignons en ligne depuis nos débuts
            </h2>
            <div className="mt-6 space-y-5 text-sm leading-relaxed text-cream/75 md:text-base">
              <p>
                Une prépa en ligne ne vaut que si l&rsquo;accompagnement y est
                aussi présent qu&rsquo;en classe. C&rsquo;est précisément ce que
                WeiD pratique depuis ses débuts : le programme{" "}
                <Highlight tone="navy">Talents</Highlight> enseigne intégralement à
                distance — cours en visioconférence, séances rejouables, suivi
                personnalisé — et fait progresser chaque année des étudiants
                dispersés aux quatre coins de la France. Nous n&rsquo;improvisons
                pas le distanciel : nous le faisons vivre depuis des années.
              </p>
              <p>
                Partout, le même fil rouge :{" "}
                <Highlight tone="navy">
                  un accompagnement de chaque instant
                </Highlight>
                . Ce sont les anciens de WeiD qui en parlent le mieux — leurs
                témoignages vous attendent sur la page « Qu&rsquo;est-ce
                qu&rsquo;Ascension&nbsp;? ».
              </p>
            </div>
            <div className="mt-8">
              <Link
                to="/qui-sommes-nous"
                className="text-sm font-semibold text-orange-light underline-offset-4 hover:underline"
              >
                Lire les témoignages des anciens &rarr;
              </Link>
            </div>
          </div>
        </Reveal>
      </Section>

      {/* ====== CLÔTURE — SIGNATURE EN IMAGE PLEIN CADRE ====== */}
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
              <Link
                to="/qui-sommes-nous/histoire-weid"
                className="text-sm font-semibold text-orange-light underline-offset-4 hover:underline"
              >
                Lire l&rsquo;histoire de WeiD &rarr;
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
