import { Link } from "react-router-dom";
import { Section, SectionHeading, CTAButton, Card, Highlight } from "@/components/ascension/ui";

/*
  ====================================================================
  SOUS-PAGE : JE SUIS CARRÉ (/admission/je-suis-carre)
  Cible : l'étudiant en 2e année ECG qui passe le concours pour la 1re fois.
  Angle : « Réussir du premier coup » — sécuriser méthode + contenus, gagner
  des places dès le premier passage. Ascension = COMPLÉMENT de sa prépa.
  Rituel premium central = « L'Atelier du plan » en direct (ESH + HGG, tous
  les 15 jours). La correction individuelle est un extra à la demande, pas
  l'inclus phare → ne pas promettre « à volonté sous 24 h » en standard.
  Pas de prix sur cet onglet ; tout renvoie à un échange (/nous-rencontrer).
  ====================================================================
*/
export default function JeSuisCarre() {
  return (
    <>
      {/* ---------- HERO (photo montagne + dégradé navy) ----------
          Image ajoutée (demande Bénédicte) : la montagne pour le carré —
          l'ascension qui commence. Même photo que le hero d'accueil. */}
      <section className="relative flex min-h-[58vh] items-center overflow-hidden bg-navy text-cream">
        <img
          src="/ascension/brand/hero-montagne.jpg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-[32%_center]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-navy/25"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-navy/85 via-navy/40 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy-deep/80 via-transparent to-transparent"
        />
        <div className="relative z-10 mx-auto w-full max-w-6xl px-6 py-20 md:py-28">
          <div className="max-w-3xl [text-shadow:0_2px_24px_rgba(9,26,41,0.65)]">
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.22em] text-orange-light">
              Je suis carré
            </p>
            <h1 className="text-4xl leading-tight md:text-5xl">
              Réussir <Highlight tone="navy">du premier coup</Highlight>
            </h1>
            <p className="mt-6 text-lg text-cream/85">
              Le jour J, la différence se fait sur des habitudes consolidées en
              mathématiques et en anglais, une méthode impeccable en
              dissertation, et un choix de références originales.
            </p>
          </div>
        </div>
      </section>

      {/* ---------- POURQUOI MAINTENANT ---------- */}
      <Section tone="cream">
        <SectionHeading
          tone="cream"
          eyebrow="Pourquoi dès cette année"
          title="Ne pas attendre pour viser l'excellence"
          subtitle="Une grande partie du temps passé en classe sert à acquérir des connaissances. Ascension vous donne celles qui sont nécessaires, et n'attend pas pour les mettre en pratique"
        />
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          <Card tone="cream" title="Sécuriser les maths">
            Faire régulièrement des sujets de mathématiques est le levier numéro un pour gagner des places. Notre professeur dédié vous
            accompagne en direct pour faire de cette matière exigeante un atout de votre progression
            </Card>
          <Card tone="cream" title="Appliquer la méthode en dissertation">
            Toutes les deux semaines en ESH et HGG a lieu l&apos;Atelier du plan : vous préparez un plan détaillé sur un sujet inédit, corrigé en direct et disponible en replay
          </Card>
          <Card tone="cream" title="Couvrir toutes les matières">
            Daily English, ESH, HGG, philosophie, méthode : nous proposons un corpus resserré et
            tenu à jour des dernières actualités, pour savoir exactement quoi travailler, quand le travailler, sans vous éparpiller
            </Card>
        </div>
      </Section>

      {/* ---------- COMMENT ÇA S'ARTICULE AVEC LA PRÉPA ---------- */}
      <Section tone="navy">
        <div className="max-w-3xl">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-orange-light">
            En complément, pas à la place
          </p>
          <h2 className="text-3xl leading-tight md:text-4xl">
            Ascension s&apos;ajoute à votre prépa,{" "}
            <Highlight tone="navy">sans la dédoubler</Highlight>
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-cream/75">
            Vous gardez votre prépa et vos professeurs. Ascension vient combler
            <Highlight tone="navy"> les angles morts</Highlight> : le chapitre de maths où vous décrochez, la méthode qui ne
            rentre pas, les plans détaillés que vous aimeriez voir corrigés. Du premier jour de l'année à la date du concours, nous vous accompagnons dans votre travail : plan initial sur l'année, points mensuels de progression et d'objectifs, bilan chiffré d'assiduité sur la plateforme, <Highlight tone="navy">hotline quotidienne avec un alumni d'HEC</Highlight>, et séminaires bi-annuels pour traiter les sujets les plus difficiles. Vous serez parés à toute éventualité pour aller sereinement passer les concours.
          </p>
        </div>
      </Section>

      {/* ---------- CTA ---------- */}
      <Section tone="cream">
        <SectionHeading
          tone="cream"
          eyebrow="La suite"
          title="Discutons de vos objectifs"
          subtitle="Quarante-cinq minutes pour parler de vos ambitions et de la manière dont Ascension peut vous y conduire"
        />
        <div className="mt-10 flex flex-wrap items-center gap-6">
          <CTAButton href="/nous-rencontrer" variant="primary">
            Nous rencontrer
          </CTAButton>
          <Link
            to="/temoignages"
            className="text-sm font-semibold text-orange-deep underline-offset-4 hover:underline"
          >
            Lire les témoignages &rarr;
          </Link>
        </div>
      </Section>
    </>
  );
}
