import { Section, SectionHeading, CTAButton } from "@/components/ascension/ui";

/*
  ====================================================================
  PAGE : TÉMOIGNAGES (/temoignages) — PAGE UNIQUE
  RÉVISION (arbitrages Bénédicte, 7/6) → fiche [13 — Page Témoignages].
  Ascension n'a pas encore sa propre promo : on ne montre AUCUNE citation
  verbatim (ni Ascension, ni WeiD). À la place, 3 RENVOIS honnêtes vers de
  vraies sources extérieures :
    1. Étudiants  → renvoi vers les témoignages du site WeiD (wording « 1ʳᵉ promo »)
    2. Paideia    → renvoi vers institut-paideia.fr (culture générale / philo)
    3. Cogitamus  → preuve académique (ESCP / programme Chances Augmentées)
  Toutes les citations WeiD + la citation parent ont été SUPPRIMÉES.
  Rythme : navy (hero) → crème (WeiD) → navy (Paideia) → crème (Cogitamus) → navy (CTA).
  Titres SANS point final. Pour Ambroise on dit « professeur », pas « Sherpa ».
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

/* Carte-renvoi : toute la carte est un lien externe (nouvel onglet). */
function RenvoiCard({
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
  gradient = false,
  overlayEyebrow,
  overlayTitle,
}: {
  src: string;
  alt: string;
  fakeUrl: string;
  objectPosition?: string;
  gradient?: boolean;
  overlayEyebrow?: string;
  overlayTitle?: string;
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
      {gradient && (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-navy-deep via-navy-deep/40 to-navy-deep/10"
        />
      )}
      {overlayTitle && (
        <div className="absolute inset-x-0 bottom-0 p-6 md:p-8">
          {overlayEyebrow && (
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-orange-light">
              {overlayEyebrow}
            </p>
          )}
          <p className="mt-2 font-display text-2xl leading-tight text-cream md:text-3xl">
            {overlayTitle}
          </p>
        </div>
      )}
    </div>
  );
}

export default function Temoignages() {
  return (
    <>
      {/* ---------- HERO ---------- */}
      <Section tone="navy">
        <SectionHeading
          eyebrow="Témoignages"
          title={
            <>
              Ils ont pris de la{" "}
              <strong className="font-semibold text-orange">hauteur</strong>
            </>
          }
          subtitle={
            <>
              {"Ascension lance sa "}
              <strong className="font-semibold text-orange">
                première promotion
              </strong>
              {" : ses témoignages arriveront avec elle. En attendant, nous préférons vous montrer de "}
              <strong className="font-semibold text-orange">
                vraies voix
              </strong>
              {" : celles des anciens de la prépa WeiD, dont nous reprenons la méthode et l'équipe, et celles des élèves qui apprennent déjà avec nos contenus et nos professeurs."}
            </>
          }
        />
      </Section>

      {/* ---------- 1. LES ÉTUDIANTS : renvoi WeiD ---------- */}
      <Section tone="cream">
        <RenvoiCard
          tone="cream"
          href="https://weid.education/temoignages"
          ariaLabel="Lire les témoignages des étudiants WeiD (nouvel onglet)"
          eyebrow="Les étudiants"
          title="Notre première promotion vient de commencer"
          body={
            <>
              {"WeiD Ascension, c'est la pédagogie de la prépa WeiD portée en ligne : "}
              <Hl tone="cream">
                même méthode, mêmes contenus, mêmes professeurs
              </Hl>
              {", le même accompagnement au quotidien. Notre première promotion vient tout juste de démarrer — alors nous préférons vous renvoyer vers les témoignages, bien réels, des anciens de WeiD. "}
              <Hl tone="cream">Leur accompagnement était le nôtre.</Hl>
            </>
          }
          cta="Lire les témoignages des étudiants WeiD"
          media={
            <SiteMedia
              src="/ascension/brand/temoignages-weid.jpg"
              alt="Aperçu de la page témoignages du site WeiD Education"
              fakeUrl="weid.education/temoignages"
              gradient
              overlayEyebrow="Témoignages"
              overlayTitle="Un nom qui a déjà un sens"
            />
          }
        />
      </Section>

      {/* ---------- 2. CULTURE GÉNÉRALE : renvoi Paideia ---------- */}
      <Section tone="navy">
        <RenvoiCard
          tone="navy"
          href="https://institut-paideia.fr/"
          ariaLabel="Découvrir Paideia, notre partenaire en culture générale (nouvel onglet)"
          eyebrow="Culture générale & philosophie"
          title="Timothée Gautier & Antoine Desjonquères"
          body={
            <>
              {"Vos cours de culture générale et de philosophie sont ceux de "}
              <Hl tone="navy">Timothée Gautier et Antoine Desjonquères</Hl>
              {", agrégés de philosophie et de lettres, respectivement professeurs en classe préparatoire à Franklin et à Stanislas. Sur leur plateforme "}
              <Hl tone="navy">Paideia</Hl>
              {", notre partenaire, ils décryptent le thème de l'année en profondeur — en vidéo et en méthode. Nombre de leurs élèves ont intégré "}
              <Hl tone="navy">une école du Top 3</Hl>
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

      {/* ---------- 3. MATHÉMATIQUES : Cogitamus (preuve académique ESCP) ---------- */}
      <Section tone="cream">
        <RenvoiCard
          tone="cream"
          href="https://www.youtube.com/channel/UCiCqLqbx_hP9I-DpLAf1pkQ"
          ariaLabel="Voir la chaîne Cogitamus d'Ambroise Soubrier (nouvel onglet)"
          eyebrow="Mathématiques"
          title="Le choix d'une grande école"
          body={
            <>
              {"Le bloc mathématiques d'Ascension est assuré par "}
              <Hl tone="cream">Ambroise Soubrier</Hl>
              {", créateur de Cogitamus, suivi par des milliers d'étudiants d'ECG. Ses cours ont été portés sur "}
              <Hl tone="cream">{"le campus de l'ESCP"}</Hl>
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
      <Section tone="navy">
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
