import { Link } from "react-router-dom";
import type { ReactNode } from "react";
import {
  Section,
  SectionHeading,
  CTAButton,
  Highlight,
  LinkCard,
} from "@/components/ascension/ui";

/*
  ====================================================================
  HUB : NOTRE OFFRE (/notre-offre)
  Page d'entrée de l'onglet « Notre offre ». Atteinte par la nav ET par le
  bouton « Notre vision pédagogique » de /qui-sommes-nous/histoire.

  ⚠️ REFONTE 19/06/2026 (décision Bénédicte) : ce hub PORTE désormais la
  CONVICTION (« La connaissance avant l'éloquence »), rapatriée depuis
  /notre-offre/accompagnement — car c'est, en réalité, notre vision
  pédagogique. La page se termine sur TROIS portes d'entrée :
    - /notre-offre/accompagnement (le CONCRET : comment on accompagne +
                                   le calendrier de l'année — page refondue)
    - /notre-offre/matieres       (les matières)
    - /notre-offre/resultats      (la progression WeiD + cartes)

  ⚠️ COPY de la conviction = texte VALIDÉ par Bénédicte (ghostwriting, juin
  2026), repris MOT POUR MOT depuis l'ancienne page « accompagnement ». NE PAS
  re-paraphraser sans son accord.

  RÈGLES : pas de point en fin de TITRE ; IA invisible ; aucun prix en V1 ;
  bordeaux réservé au bouton « Espace éducatif ».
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

const LEVIERS: { label: string; text: ReactNode }[] = [
  {
    label: "L'accompagnement",
    text: (
      <>
        Un étudiant croit travailler pour lui. En réalité, il travaille aussi
        pour quelqu'un d'autre : idéalement, pour lui-même de demain. Pour tenir,
        il a besoin qu'<Highlight>on lui dise quoi faire, et quand</Highlight>.
        Besoin, aussi, qu'on l'aide à se relever après une mauvaise note et à
        durer. Sept ou huit points à gagner, cela paraît insurmontable. Un point
        par mois, <Highlight>c'est huit points sur l'année</Highlight> : soudain,
        c'est à portée.
      </>
    ),
  },
  {
    label: "La pratique",
    text: (
      <>
        On apprend en cours ; <Highlight>on progresse en pratiquant</Highlight>.
        En maths, cela veut dire des annales, encore des annales, jusqu'à ce
        qu'un chapitre devienne une évidence et qu'un exercice devienne un
        automatisme, la main qui résout l'intégrale avant qu'on y ait pensé. En
        économie comme en géopolitique, cela veut dire analyser n'importe quel
        sujet en deux ou trois minutes, parce que <Highlight>les réflexes sont
        là</Highlight>.
      </>
    ),
  },
  {
    label: "L'efficacité",
    text: (
      <>
        On se perd à vouloir tout savoir : toute la géopolitique, toute la
        philosophie, toute la civilisation, tout le vocabulaire. Ce ne sont pas
        les plus bilingues qui réussissent le mieux. <Highlight>Réussir, c'est
        trier</Highlight> : repérer ce qui sert, le concentrer, le maîtriser
        parfaitement, et comprendre le reste sans chercher à tout retenir.
      </>
    ),
  },
];

export default function NotreOffreHub() {
  return (
    <>
      {/* ---------- HERO (photo montagne + dégradé navy) ----------
          La phrase-conviction (orange, italique, en Inter pour trancher avec
          le serif du titre) vit JUSTE sous le titre, dans le hero : pas de
          bande séparée → le haut de page reste compact. */}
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
            Notre vision pédagogique
          </p>
          <h1 className="text-4xl leading-tight md:text-5xl">
            La connaissance avant l'éloquence
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base italic leading-relaxed text-orange-light md:text-lg">
            Un corrigé, une référence, une dissertation modèle ne valent que si on
            les comprend : pour s'en inspirer et se les approprier, jamais pour les
            réciter tels quels. C'est la conviction de WeiD depuis toujours,
            qu'Ascension porte en ligne.
          </p>
        </div>
      </section>

      {/* ---------- LE CONSTAT (cream) — effectifs WeiD vs autres prépas ---------- */}
      <Section tone="cream">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <SectionHeading
              tone="cream"
              eyebrow="Le constat"
              title="Noyés dans la masse"
            />
            <p className="mt-5 text-base leading-relaxed text-navy/75">
              Aujourd'hui, l'aide la plus décisive se joue souvent en dehors de la
              prépa : parce que les meilleurs outils n'entrent pas toujours dans
              les classes, parce que les contenus d'excellence restent réservés à
              quelques-uns, parce que ceux qui ont réussi mesurent, après coup,
              l'écart entre ce qu'on leur a fait faire et ce qui les a vraiment
              fait progresser.
            </p>
            <p className="mt-4 text-base leading-relaxed text-navy/75">
              Dans bien des prépas, on est <Highlight>quarante-huit</Highlight> par
              classe : à ce nombre, un professeur ne peut pas suivre chacun, et le
              travail décisif se fait ailleurs. Chez WeiD, on est{" "}
              <Highlight>vingt-huit</Highlight> au maximum, vingt en khûbe — assez
              peu pour suivre chacun de près.
            </p>
            <p className="mt-4 text-base leading-relaxed text-navy/75">
              Ascension porte cet accompagnement en ligne : un parcours qui vous
              dit quoi travailler chaque jour, des plans et des annales repris avec
              un professeur, des points réguliers pour vous corriger et vous
              relancer. Ce qui fait vraiment progresser n'est plus à chercher en
              dehors — <Highlight>c'est le cœur du programme</Highlight>.
            </p>
          </div>
          <Figure
            tone="cream"
            src="/ascension/brand/classes-petit-comite.jpg"
            alt="Classe WeiD en effectif réduit, étudiants et professeur en petit comité"
            caption="Vingt-huit, au maximum."
          />
        </div>
      </Section>

      {/* ---------- ÊTRE LE MEILLEUR SUR DIX PAGES (navy) ---------- */}
      <Section tone="navy">
        <div className="grid items-start gap-12 lg:grid-cols-2">
          <Figure
            src="/ascension/brand/pilier-connaissance.jpg"
            alt="Un professeur WeiD travaillant une dissertation avec un étudiant"
            caption="Une copie qui pense."
          />
          <div>
            <SectionHeading
              eyebrow="Les attendus du concours"
              title={
                <>
                  Être le meilleur sur <Highlight tone="navy">dix pages</Highlight>
                </>
              }
            />
            <p className="mt-5 text-base leading-relaxed text-cream/80">
              Réussir un concours, ce n'est pas être le plus érudit, ni même le
              meilleur dans la matière. C'est être le meilleur sur une dizaine de
              pages, face à une épreuve aux attendus très précis.
            </p>
            <p className="mt-4 text-base leading-relaxed text-cream/80">
              Or ces attendus ne se résument pas à connaître telle référence ou à
              exécuter tel exercice. Ce que le correcteur cherche, c'est une façon
              de penser. Une copie qui comprend ne cite pas un exemple : elle le
              relie, non pas aux seuls mots du sujet, mais aux enjeux que chaque
              fait soulève.
            </p>
            <blockquote className="mt-6 border-l-2 border-orange/60 pl-5 text-base italic leading-relaxed text-cream/85">
              Sur un sujet liant ressources énergétiques et développement, dire que
              l'Algérie court un risque si ses exportations de gaz faiblissent,
              c'est énoncer un fait. Le relier, c'est aller plus loin. Un risque
              pour l'État, dont le budget ne tiendrait qu'à une ressource unique et
              fragile. Un risque pour la société, car ces secteurs emploient peu et
              ne forment guère. Un risque géopolitique, par la dépendance qu'ils
              installent. <Highlight tone="navy">Voilà une copie qui pense.</Highlight>
            </blockquote>
          </div>
        </div>
      </Section>

      {/* ---------- ACCOMPAGNEMENT, PRATIQUE, EFFICACITÉ (cream) ---------- */}
      <Section tone="cream">
        <SectionHeading
          tone="cream"
          eyebrow="Notre méthode"
          title="Accompagnement, pratique, efficacité"
          subtitle="Trois leviers que nous avons vus, année après année, faire la différence. Réunis, ils donnent son nom à Ascension."
        />
        <div className="mt-12 space-y-8">
          {LEVIERS.map((l) => (
            <div
              key={l.label}
              className="grid gap-3 border-t border-navy/10 pt-8 md:grid-cols-[220px_1fr] md:gap-10"
            >
              <h3 className="font-display text-2xl text-orange-deep">{l.label}</h3>
              <p className="text-base leading-relaxed text-navy/75">{l.text}</p>
            </div>
          ))}
        </div>
        <p className="mt-10 max-w-3xl text-lg leading-relaxed text-navy/80">
          Accompagnement, pratique, efficacité : ces trois mots réunis,{" "}
          <Highlight>c'est Ascension</Highlight>.
        </p>
      </Section>

      {/* ---------- UNE MACHINE NE LIT PAS UN VISAGE (navy) ---------- */}
      <Section tone="navy">
        <div className="grid items-start gap-12 lg:grid-cols-2">
          <div>
            <SectionHeading
              eyebrow="L'humain, irremplaçable"
              title="Une machine ne lit pas un visage"
            />
            <p className="mt-5 text-base leading-relaxed text-cream/80">
              À l'ère du contenu généré en trois secondes, beaucoup d'offres en
              ligne se ressemblent : une vidéo enregistrée une fois pour toutes, du
              name-dropping de concepts mal compris, la promesse qu'il faudrait
              absolument l'une des deux ou trois prépas parisiennes, et pour le
              reste des contenus dopés à ChatGPT.
            </p>
            <p className="mt-4 text-base leading-relaxed text-cream/80">
              Ce qui reste, selon nous, ne se génère pas : l'expérience,
              l'accompagnement, des gens qui sont passés par là et qui sont vraiment
              présents. Un bon professeur lit sur un visage ce qui est compris et ce
              qui ne l'est pas, sait quel passage réexpliquer et quelle image fera
              mouche. C'est de l'empathie, et <Highlight tone="navy">une IA ne
              ressent pas</Highlight>.
            </p>
            <p className="mt-4 text-base leading-relaxed text-cream/80">
              <Highlight tone="navy">L'humain et le présentiel sont
              irremplaçables.</Highlight> Les faire vivre en ligne est difficile, et
              nous savons le faire : depuis trois ans, notre
              programme Talents accompagne à distance des sportifs de haut niveau,
              réunis quelques fois par an en séminaire, avec des documents à
              préparer, des cours en visio interactifs, des points mensuels.
              Ascension hérite de ce savoir-faire.
            </p>
          </div>
          <Figure
            src="/ascension/brand/accompagnement-semaine.jpg"
            alt="Un professeur WeiD accompagnant un étudiant"
            caption="L'empathie ne se génère pas."
          />
        </div>
      </Section>

      {/* ---------- L'ÉMULATION, JAMAIS L'HUMILIATION (cream) ---------- */}
      <Section tone="cream">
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
              Chacun garde ses souvenirs de prépa. Certains professeurs brisent une
              confiance : un « ma chérie » qui fait passer une élève pour sotte, une
              remarque qui laisse entendre à un autre qu'il n'y arrivera jamais.
              D'autres débloquent une vocation, une carrière, un rêve. Nous savons
              de quel côté nous voulons être.
            </p>
            <p className="mt-4 text-base leading-relaxed text-navy/75">
              <Highlight>
                La bienveillance est un mot galvaudé pour une attitude qui se perd.
              </Highlight>{" "}
              Nous voulons que nos étudiants se sentent, semaine après semaine, plus
              sûrs d'eux : car même quand les notes tardent, ils comprennent mieux
              aujourd'hui qu'hier, et mieux demain qu'aujourd'hui. Notre plus grande
              joie, c'est l'étudiant qui part en révisions en disant « j'ai peur,
              mais je me sens prêt », et qui revient admissible.
            </p>
          </div>
        </div>
      </Section>

      {/* ---------- BIEN PLUS QU'UNE ÉCOLE (navy) ---------- */}
      <Section tone="navy">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <SectionHeading
              eyebrow="Ce qui reste"
              title="Bien plus qu'une école"
            />
            <p className="mt-5 text-base leading-relaxed text-cream/80">
              Au-delà de l'école dont on rêve, et qu'on veut vous voir intégrer,
              vous repartirez avec une exigence, une façon de travailler, une façon
              de penser. Des réflexes qui vous donneront, bien après le concours, la
              capacité d'analyser et de prendre de la hauteur face à l'actualité et
              à ses simplifications. <Highlight tone="navy">C'est tout le sens du
              mot Ascension.</Highlight>
            </p>
          </div>
          <Figure
            src="/ascension/brand/pourquoi-outdoor.jpg"
            alt="Étudiants et encadrants WeiD lors d'un séminaire en extérieur"
            caption="Prendre de la hauteur."
          />
        </div>
      </Section>

      {/* ---------- ON NE VOUS VENDRA JAMAIS LA PEUR (cream) ---------- */}
      <Section tone="cream">
        <div className="mx-auto max-w-3xl text-center">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-orange-deep">
            Notre promesse
          </p>
          <h2 className="text-3xl leading-tight text-navy md:text-4xl">
            On ne vous vendra jamais la peur
          </h2>
          <p className="mt-5 text-lg leading-relaxed text-navy/75">
            Une myriade d'offres jouent sur la même corde : sans elles, ce serait
            l'échec assuré. Nous disons l'inverse. On peut réussir sans nous. Avec
            nous, c'est mieux. <Highlight>Beaucoup mieux.</Highlight>
          </p>
        </div>
      </Section>

      {/* ---------- LES TROIS PORTES D'ENTRÉE (navy-deep) ---------- */}
      <Section tone="navy-deep">
        <SectionHeading
          eyebrow="Aller plus loin"
          title="L'offre en détail"
          subtitle="Comment on vous accompagne au quotidien, ce que nous couvrons matière par matière, et la progression que nous obtenons."
        />
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          <LinkCard
            href="/notre-offre/accompagnement"
            title="L'accompagnement Ascension"
          >
            Concrètement, comment on vous accompagne : le diagnostic, la semaine
            type, les directs, les séminaires et le calendrier de l&apos;année.
          </LinkCard>
          <LinkCard href="/notre-offre/matieres" title="Les matières">
            Mathématiques, anglais, ESH, HGG, philosophie : peu de ressources,
            mais les bonnes, et tenues à jour par de vrais professeurs.
          </LinkCard>
          <LinkCard href="/notre-offre/resultats" title="Les résultats">
            La progression, notre signature : ce que gagnent nos étudiants entre
            le début de l&apos;année et le concours.
          </LinkCard>
        </div>
        <div className="mt-10 flex flex-wrap items-center gap-6">
          <CTAButton href="/nous-rencontrer" variant="primary">
            Prendre rendez-vous pour un entretien
          </CTAButton>
          <Link
            to="/admission"
            className="text-sm font-semibold text-orange-light underline-offset-4 hover:underline"
          >
            Comment nous rejoindre <span aria-hidden="true">&rarr;</span>
          </Link>
        </div>
      </Section>
    </>
  );
}
