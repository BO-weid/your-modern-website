
/*
  « Comment ça se passe » — FRISE VERTICALE : les étapes s'enchaînent, reliées
  par un trait, et se révèlent une à une au scroll (stagger), comme une
  séquence. IntersectionObserver + transitions CSS, sans librairie d'animation.
  Respecte prefers-reduced-motion (affichage immédiat).

  Mots en GRAS + ORANGE dans les textes (consigne Bénédicte, façon site WeiD)
  pour accrocher l'œil. TERMES dictés par Bénédicte — ne pas « lisser » sans aval.
*/

import { type ReactNode, useEffect, useRef, useState } from "react";

const hi = "font-semibold text-orange-deep";

// Rythme aligné sur la page « L'accompagnement Ascension »
// (/notre-offre/accompagnement) : mêmes intitulés, même découpage.
const ETAPES: { quand: string; quoi: ReactNode }[] = [
  {
    quand: "Chaque jour",
    quoi: (
      <>
        La <strong className={hi}>tâche du jour</strong> sur la plateforme, les
        flashcards d&apos;un thème et le{" "}
        <strong className={hi}>Daily English</strong> : un cap quotidien, jamais
        l&apos;overdose
      </>
    ),
  },
  {
    quand: "Chaque week-end",
    quoi: (
      <>
        Un <strong className={hi}>direct</strong> : une semaine sur deux en
        mathématiques, l&apos;autre en économie ou géopolitique. Le sujet à
        l&apos;avance, préparé, puis corrigé{" "}
        <strong className={hi}>en direct, ensemble</strong>
      </>
    ),
  },
  {
    quand: "Chaque mois",
    quoi: (
      <>
        Quarante-cinq minutes en{" "}
        <strong className={hi}>tête-à-tête</strong> avec Bénédicte Ourbak :
        objectifs, plan réajusté, progression et moral — et des points courts
        dès que ça coince
      </>
    ),
  },
  {
    quand: "Au fil de l'eau",
    quoi: (
      <>
        <strong className={hi}>Paideia</strong>, la bibliothèque de fiches et de
        méthodes, et des sessions de culture générale en visio
      </>
    ),
  },
  {
    quand: "Deux fois dans l'année",
    quoi: (
      <>
        Un <strong className={hi}>séminaire intensif</strong> de 48&nbsp;h dans
        nos locaux, pour traiter les sujets les plus probables
      </>
    ),
  },
  {
    quand: "À mi-parcours",
    quoi: (
      <>
        Un <strong className={hi}>concours blanc</strong> en conditions réelles,
        corrigé par nos professeurs : vous vous mesurez à l&apos;épreuve avant le
        jour&nbsp;J
      </>
    ),
  },
];

function cx(...parts: (string | false | undefined)[]) {
  return parts.filter(Boolean).join(" ");
}

export function CommentCaSePasse() {
  const ref = useRef<HTMLOListElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    // Accessibilité : pas d'animation si l'utilisateur la refuse.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(true);
      return;
    }
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <ol ref={ref} className="mx-auto mt-14 max-w-2xl">
      {ETAPES.map((f, i) => (
        <li
          key={f.quand}
          className={cx(
            "relative flex gap-5 pb-9 last:pb-0",
            "transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]",
            shown ? "translate-x-0 opacity-100" : "translate-x-4 opacity-0",
          )}
          style={{ transitionDelay: shown ? `${i * 150}ms` : "0ms" }}
        >
          {/* Trait de liaison vers l'étape suivante */}
          {i < ETAPES.length - 1 && (
            <span
              aria-hidden="true"
              className="absolute left-[18px] top-10 bottom-0 w-px -translate-x-1/2 bg-navy/15"
            />
          )}
          {/* Pastille numérotée (l'anneau crème masque le trait derrière) */}
          <span className="relative z-10 flex h-9 w-9 flex-none items-center justify-center rounded-full bg-orange font-display text-sm text-navy ring-4 ring-cream">
            {i + 1}
          </span>
          <div className="pt-1">
            <p className="font-display text-lg text-navy">{f.quand}</p>
            <p className="mt-1.5 text-sm leading-relaxed text-navy/70">{f.quoi}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
