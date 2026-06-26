import { Link } from "react-router-dom";
import { Section, SectionHeading, CTAButton, LinkCard } from "@/components/ascension/ui";

/*
  ====================================================================
  HUB : QU'EST-CE QU'ASCENSION ? (/qui-sommes-nous)
  Page d'APERÇU (consigne Bénédicte : « page d'aperçu + menu »). Refonte
  « Notre offre » : l'onglet « Qui sommes-nous » devient « Qu'est-ce
  qu'Ascension ? » et accueille désormais les témoignages (l'onglet
  Témoignages a disparu). La méthode/conviction a migré vers « Notre offre ›
  L'accompagnement Ascension ». Sous-pages :
    - /qui-sommes-nous/histoire           (récit WeiD + distanciel + « copie ou
                                            original » + égalité des chances)
    - /qui-sommes-nous/equipe-pedagogique (l'équipe, dont Ambroise Soubrier)
    - /temoignages                        (ceux qui l'ont vécu)
  (URL /qui-sommes-nous conservée pour ne pas casser les liens existants.)
  ====================================================================
*/
export default function QuiSommesNousHub() {
  return (
    <>
      <Section tone="navy">
        <SectionHeading
          eyebrow="Qu'est-ce qu'Ascension ?"
          title="Des gens qui ont fait le concours — et qui le font réussir"
          subtitle="WeiD Ascension est porté par les professeurs et l'équipe de la prépa WeiD : docteurs, agrégés, diplômés des grandes écoles. Les mêmes méthodes, les mêmes contenus, désormais en ligne."
        />
      </Section>

      <Section tone="cream">
        <SectionHeading
          tone="cream"
          eyebrow="Faire connaissance"
          title="Trois portes pour comprendre qui nous sommes"
          subtitle="Notre histoire et nos convictions, l'équipe qui vous accompagne, et la voix de ceux qui sont passés par là."
        />
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          <LinkCard tone="cream" href="/qui-sommes-nous/histoire" title="Notre histoire">
            D&apos;où vient WeiD, pourquoi Ascension existe, et ce qui nous
            distingue des offres en ligne qui promettent la lune.
          </LinkCard>
          <LinkCard
            tone="cream"
            href="/qui-sommes-nous/equipe-pedagogique"
            title="L'équipe pédagogique"
          >
            Vos interlocuteurs à visage découvert : docteurs, agrégés et diplômés
            des grandes écoles, qui écrivent eux-mêmes les contenus.
          </LinkCard>
          <LinkCard tone="cream" href="/temoignages" title="Témoignages">
            Ceux qui ont pris de la hauteur : le parcours et la progression
            d&apos;étudiants passés par WeiD, dans leurs mots.
          </LinkCard>
        </div>
        <div className="mt-10 flex flex-wrap items-center gap-6">
          <CTAButton href="/notre-offre" variant="primary">
            Découvrir notre offre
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
