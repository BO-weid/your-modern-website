import { Link } from "react-router-dom";
import type { ReactNode } from "react";

type Tone = "navy" | "navy-deep" | "cream";

const toneClasses: Record<Tone, string> = {
  navy: "bg-navy text-cream",
  "navy-deep": "bg-navy-deep text-cream",
  cream: "bg-cream text-navy",
};

/*
  Section = bande pleine largeur.
  RAPPEL CHARTE : alterner navy (DOMINANT) et crème (secondaire).
  Garder une majorité de bandes navy.
*/
export function Section({
  tone = "navy",
  className = "",
  children,
}: {
  tone?: Tone;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section className={`${toneClasses[tone]} ${className}`}>
      <div className="mx-auto max-w-6xl px-6 py-20 md:py-28">{children}</div>
    </section>
  );
}

/*
  RÈGLE DE COPYWRITING (consigne Bénédicte) :
    title    = VALEUR PERÇUE / bénéfice étudiant (émotionnel, accrocheur) → Playfair
    subtitle = LE FACTUEL, ce que c'est concrètement → Inter
    eyebrow  = micro-label de repérage (optionnel)
*/
export function SectionHeading({
  eyebrow,
  title,
  subtitle,
  tone = "navy",
  align = "left",
}: {
  eyebrow?: string;
  title: ReactNode;
  subtitle?: ReactNode;
  tone?: Tone;
  align?: "left" | "center";
}) {
  const accent = tone === "cream" ? "text-orange-deep" : "text-orange-light";
  const muted = tone === "cream" ? "text-navy/70" : "text-cream/70";
  return (
    <div className={`${align === "center" ? "mx-auto text-center" : ""} max-w-3xl`}>
      {eyebrow && (
        <p className={`mb-3 text-xs font-semibold uppercase tracking-[0.22em] ${accent}`}>
          {eyebrow}
        </p>
      )}
      <h2 className="text-3xl leading-tight md:text-4xl">{title}</h2>
      {subtitle && <p className={`mt-4 text-lg ${muted}`}>{subtitle}</p>}
    </div>
  );
}

/*
  Highlight = mot/segment mis en avant DANS un texte (corps de texte) pour
  accrocher l'œil (façon site WeiD principal).
  CHARTE (consigne Bénédicte) : l'orange est joli sur fond NAVY, moins sur
  fond CRÈME → sur fond CRÈME on accentue en NAVY + GRAS ; sur fond NAVY on
  garde l'orange clair. (S'applique à tout le site.)
*/
export function Highlight({
  children,
  tone = "cream",
}: {
  children: ReactNode;
  tone?: "cream" | "navy";
}) {
  const cls =
    tone === "navy" ? "font-semibold text-orange-light" : "font-bold text-navy";
  return <strong className={cls}>{children}</strong>;
}

export function CTAButton({
  href,
  children,
  variant = "primary",
  external = false,
}: {
  href: string;
  children: ReactNode;
  variant?: "primary" | "secondary" | "ghost";
  external?: boolean;
}) {
  const base =
    "inline-flex items-center justify-center rounded-full px-6 py-3 text-sm font-semibold transition-colors";
  const styles = {
    primary: "bg-orange text-navy hover:bg-orange-light",
    secondary: "bg-cream text-navy hover:bg-cream-dark",
    ghost: "border border-cream/40 text-cream hover:bg-cream/10",
  } as const;
  const cls = `${base} ${styles[variant]}`;

  if (external) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>
        {children}
      </a>
    );
  }
  return (
    <Link to={href} className={cls}>
      {children}
    </Link>
  );
}

export function Card({
  title,
  children,
  tone = "navy",
}: {
  title: string;
  children: ReactNode;
  tone?: Tone;
}) {
  const border =
    tone === "cream"
      ? "border-navy/10 bg-white/50"
      : "border-cream/15 bg-cream/[0.04]";
  return (
    <div className={`rounded-2xl border p-6 ${border}`}>
      <h3 className="text-xl">{title}</h3>
      <div className="mt-3 text-sm leading-relaxed opacity-80">{children}</div>
    </div>
  );
}

/*
  LinkCard = carte CLIQUABLE (toute la carte est un lien) avec une flèche qui
  glisse au survol. Sert sur les pages d'aperçu (hubs) qui renvoient vers leurs
  sous-pages. Variante de Card, mais c'est un <Link>.
*/
export function LinkCard({
  href,
  title,
  children,
  tone = "navy",
}: {
  href: string;
  title: string;
  children: ReactNode;
  tone?: Tone;
}) {
  const border =
    tone === "cream"
      ? "border-navy/10 bg-white/50 hover:border-orange/40 hover:bg-white/70"
      : "border-cream/15 bg-cream/[0.04] hover:border-orange/60 hover:bg-cream/[0.07]";
  const arrow = tone === "cream" ? "text-orange-deep" : "text-orange-light";
  return (
    <Link
      to={href}
      className={`group flex flex-col rounded-2xl border p-6 transition-colors ${border}`}
    >
      <h3 className="flex items-center justify-between gap-3 text-xl">
        <span>{title}</span>
        <span
          aria-hidden="true"
          className={`flex-none ${arrow} transition-transform duration-200 group-hover:translate-x-1`}
        >
          &rarr;
        </span>
      </h3>
      <div className="mt-3 text-sm leading-relaxed opacity-80">{children}</div>
    </Link>
  );
}

/*
  PorteCard = carte CLIQUABLE « crème pleine » pensée pour être posée
  DIRECTEMENT sur un fond NAVY (hero) — bloc crème opaque qui tranche sur le
  bleu. Variante de LinkCard, mais fond plein (bg-cream) au lieu de translucide.
*/
export function PorteCard({
  href,
  title,
  children,
}: {
  href: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <Link
      to={href}
      className="group flex flex-col rounded-2xl border border-cream/10 bg-cream p-6 text-navy shadow-lg shadow-navy-deep/30 transition-all duration-200 hover:-translate-y-1 hover:shadow-xl"
    >
      <h3 className="flex items-center justify-between gap-3 text-xl text-navy">
        <span>{title}</span>
        <span
          aria-hidden="true"
          className="flex-none text-orange-deep transition-transform duration-200 group-hover:translate-x-1"
        >
          &rarr;
        </span>
      </h3>
      <div className="mt-3 text-sm leading-relaxed text-navy/70">{children}</div>
    </Link>
  );
}

export const LOREM =
  "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.";

export const LOREM_SHORT =
  "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.";

export function Lorem({ className = "" }: { className?: string }) {
  return <p className={`leading-relaxed opacity-80 ${className}`}>{LOREM}</p>;
}
