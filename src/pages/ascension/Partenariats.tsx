import { Section, SectionHeading, CTAButton } from "@/components/ascension/ui";

/*
  ====================================================================
  SOUS-PAGE : PARTENARIATS (/qui-sommes-nous/partenariats)
  Ex-page « Témoignages » (28/06/2026, consigne Bénédicte) : les vrais
  témoignages d'anciens WeiD vivent désormais sur le hub « Qu'est-ce
  qu'Ascension ? ». Cette page garde nos deux PARTENAIRES d'excellence :
    - Paideia   (culture générale / philosophie)
    - Cogitamus (mathématiques — Ambroise Soubrier, programme ESCP)
  Le renvoi vers les témoignages WeiD a été retiré.
  Rythme : navy (hero) → crème (Paideia) → navy (Cogitamus) → navy-deep (CTA).
  Titres SANS point final.
  ====================================================================
*/

type Tone = "navy" | "cream";

const toneStyles: Record<
  Tone,
  { card: string; eyebrow: string; title: string; body: string }
> = {
  navy: {
    card: "border-cream/15 bg-cream/[0.04] hover:border-orange/60 hover:bg-cream/[0.07]",
    eyebrow: "text-orange-light",
    title: "text-cream",
    body: "text-cream/70",
  },
  cream: {
    card: "border-navy/10 bg-white/60 hover:border-orange/50 hover:bg-white",
    eyebrow: "text-orange-deep",
    title: "text-navy",
    body: "text-navy/70",
  },
};

/* Mot/locution mis en valeur dans le corps : orange + semi-gras, teinte selon le fond. */
function Hl({ tone, children }: { tone: Tone; children: React.ReactNode }) {
  return (
    <strong
      className={`font-semibold ${tone === "navy" ? "text-orange-light" : "text-orange-deep"}`}
    >
      {children}
    </strong>
  );
}

/* Carte-partenaire : toute la carte est un lien externe (nouvel onglet). */
function PartenaireCard({
  tone,
  href,
  ariaLabel,
  media,
  eyebrow,
  title,
  body,
  cta,
}: {
  tone: Tone;
  href: string;
  ariaLabel: string;
  media: React.ReactNode;
  eyebrow: string;
  title: string;
  body: React.ReactNode;
  cta: string;
}) {
  const t = toneStyles[tone];
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={ariaLabel}
      className={`group grid overflow-hidden rounded-3xl border transition-colors md:grid-cols-2 ${t.card}`}
    >
      {media}
      <div className="flex flex-col justify-center p-8 md:p-10">
        <p
          className={`text-xs font-semibold uppercase tracking-[0.22em] ${t.eyebrow}`}
        >
          {eyebrow}
        </p>
        <h2 className={`mt-3 text-2xl leading-tight md:text-3xl ${t.title}`}>
          {title}
        </h2>
        <p className={`mt-4 text-base leading-relaxed ${t.body}`}>{body}</p>
        <span className="mt-6 inline-flex items-center gap-2 self-start rounded-full bg-orange px-6 py-3 text-sm font-semibold text-navy transition-colors group-hover:bg-orange-light">
          {cta}
          <span
            aria-hidden="true"
            className="transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
          >
            &#8599;
          </span>
        </span>
      </div>
    </a>
  );
}

/* Aperçu = capture d'un vrai site + fausse barre de navigateur (signale l'externe). */
function SiteMedia({
  src,
  alt,
  fakeUrl,
  objectPosition = "object-center",
}: {
  src: string;
  alt: string;
  fakeUrl: string;
  objectPosition?: string;
}) {
  return (
    <div className="relative aspect-[16/10] overflow-hidden md:aspect-auto md:h-full md:min-h-[19rem]">
      {/* Barre de navigateur factice */}
      <div className="absolute inset-x-0 top-0 z-20 flex items-center gap-3 bg-navy-deep/85 px-4 py-2.5 backdrop-blur">
        <span aria-hidden="true" className="flex gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-orange/60" />
          <span className="h-2.5 w-2.5 rounded-full bg-cream/25" />
          <span className="h-2.5 w-2.5 rounded-full bg-cream/15" />
        </span>
        <span className="truncate rounded-md bg-cream/10 px-2.5 py-1 text-xs text-cream/60">
          {fakeUrl}
        </span>
      </div>
      <img
        src={src}
        alt={alt}
        className={`h-full w-full object-cover ${objectPosition} transition-transform duration-500 group-hover:scale-[1.03]`}
      />
    </div>
  );
}

export default function Partenariats() {
  return (
    <>
      {/* ---------- HERO ---------- */}
      <Section tone="navy">
        <SectionHeading
          eyebrow="Partenariats"
          title={
            <>
              Des partenaires d&apos;{" "}
              <strong className="font-semibold text-orange">excellence</strong>
            </>
          }
          subtitle="Pour les matières où d'autres font mieux que personne, Ascension s'appuie sur des partenaires choisis : Paideia en culture générale et philosophie, Cogitamus en mathématiques."
        />
      </Section>

      {/* ---------- 1. CULTURE GÉNÉRALE : Paideia ---------- */}
      <Section tone="cream">
        <PartenaireCard
          tone="cream"
          href="https://institut-paideia.fr/"
          ariaLabel="Découvrir Paideia, notre partenaire en culture générale (nouvel onglet)"
          eyebrow="Culture générale & philosophie"
          title="Timothée Gautier & Antoine Desjonquères"
          body={
            <>
              {"Vos cours de culture générale et de philosophie sont ceux de "}
              <Hl tone="cream">Timothée Gautier et Antoine Desjonquères</Hl>
              {", agrégés de philosophie et de lettres, respectivement professeurs en classe préparatoire à Franklin et à Stanislas. Sur leur plateforme "}
              <Hl tone="cream">Paideia</Hl>
              {", notre partenaire, ils décryptent le thème de l'année en profondeur — en vidéo et en méthode. Nombre de leurs élèves ont intégré "}
              <Hl tone="cream">une école du Top 3</Hl>
              {", et nos étudiants ont testé l'efficacité de leurs masterclass."}
            </>
          }
          cta="Découvrir Paideia"
          media={
            <SiteMedia
              src="/ascension/brand/temoignages-paideia.jpg"
              alt="Aperçu des témoignages d'élèves sur le site de Paideia"
              fakeUrl="institut-paideia.fr"
              objectPosition="object-top"
            />
          }
        />
      </Section>

      {/* ---------- 2. MATHÉMATIQUES : Cogitamus (preuve académique ESCP) ---------- */}
      <Section tone="navy">
        <PartenaireCard
          tone="navy"
          href="https://www.youtube.com/channel/UCiCqLqbx_hP9I-DpLAf1pkQ"
          ariaLabel="Voir la chaîne Cogitamus d'Ambroise Soubrier (nouvel onglet)"
          eyebrow="Mathématiques"
          title="Le choix d'une grande école"
          body={
            <>
              {"Le bloc mathématiques d'Ascension est assuré par "}
              <Hl tone="navy">Ambroise Soubrier</Hl>
              {", créateur de Cogitamus, suivi par des milliers d'étudiants d'ECG. Ses cours ont été portés sur "}
              <Hl tone="navy">{"le campus de l'ESCP"}</Hl>
              {", dans le cadre du programme Chances Augmentées de l'école et de sa fondation."}
            </>
          }
          cta="Voir Cogitamus"
          media={
            <div className="flex items-center justify-center bg-white p-10 md:min-h-[19rem]">
              <img
                src="/ascension/brand/cogitamus-logo.png"
                alt="Logo Cogitamus — maths prépa ECG"
                className="max-h-40 w-auto object-contain transition-transform duration-500 group-hover:scale-[1.04]"
              />
            </div>
          }
        />
      </Section>

      {/* ---------- CTA FINAL ---------- */}
      <Section tone="navy-deep">
        <SectionHeading
          align="center"
          eyebrow="La suite"
          title="Rencontrons-nous"
          subtitle="Un échange pour voir si Ascension peut faire la différence pour vous."
        />
        <div className="mt-8 flex justify-center">
          <CTAButton href="/nous-rencontrer" variant="primary">
            Nous rencontrer
          </CTAButton>
        </div>
      </Section>
    </>
  );
}
