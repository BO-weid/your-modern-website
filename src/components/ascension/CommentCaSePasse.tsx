
/*
  « Comment ça se passe » — FRISE VERTICALE : les étapes s'enchaînent, reliées
  par un trait, et se révèlent une à une au scroll (stagger), comme une
  séquence. IntersectionObserver + transitions CSS, sans librairie d'animation.
  Respecte prefers-reduced-motion (affichage immédiat).

  Mots en GRAS + ORANGE dans les textes (consigne Bénédicte, façon site WeiD)
  pour accrocher l'œil. TERMES dictés par Bénédicte — ne pas « lisser » sans aval.
*/

import { type ReactNode, useEffect, useRef, useState } from "react";

// Accentuation des mots dans le texte : GRAS BLEU (navy), pas orange — l'orange
// est réservé aux DATES/cadences (consigne Bénédicte).
const hi = "font-bold text-navy";

// Reprise du déroulé clair de la brochure : « ce que vous avez, dès le premier
// jour ». Chaque étape = un intitulé + une cadence (à droite) + la description.
const ETAPES: { titre: string; cadence: string; quoi: ReactNode }[] = [
  {
    titre: "La plateforme",
    cadence: "En continu",
    quoi: (
      <>
        Les fiches et cours rédigés par nos professeurs, le{" "}
        <strong className={hi}>Daily English</strong> et les enregistrements des
        directs du week-end — avec votre{" "}
        <strong className={hi}>tâche du jour</strong> et vos flashcards. Vous
        savez toujours quoi travailler
      </>
    ),
  },
  {
    titre: "Les cours en direct du week-end",
    cadence: "Chaque week-end",
    quoi: (
      <>
        Un sujet de concours préparé seul puis{" "}
        <strong className={hi}>corrigé en direct</strong> avec un professeur —
        maths une semaine, économie ou géopolitique l&apos;autre
      </>
    ),
  },
  {
    titre: "Le suivi qui ne lâche pas",
    cadence: "Chaque mois",
    quoi: (
      <>
        Un <strong className={hi}>point mensuel</strong> en tête-à-tête, une
        hotline et un accompagnement humain qui veille sur le moral autant que
        sur les notes. <strong className={hi}>Personne ne décroche en silence</strong>
      </>
    ),
  },
  {
    titre: "Les séminaires en présentiel",
    cadence: "2× dans l'année",
    quoi: (
      <>
        Deux séminaires de deux jours dans les locaux de WeiD pour travailler les
        sujets les plus probables — la{" "}
        <strong className={hi}>promotion enfin réunie</strong>, en chair et en os
      </>
    ),
  },
  {
    titre: "Le concours blanc",
    cadence: "Mi-janvier",
    quoi: (
      <>
        En <strong className={hi}>conditions réelles</strong>, corrigé par nos
        professeurs — pour se mesurer avant le jour&nbsp;J
      </>
    ),
  },
  {
    titre: "Trois bilans dans l'année",
    cadence: "3× dans l'année",
    quoi: (
      <>
        Au lancement, avant Noël, puis avant les révisions : on fait le point,
        franchement, sur la trajectoire —{" "}
        <strong className={hi}>avec l&apos;étudiant et avec ses parents</strong>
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
          key={f.titre}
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
          <div className="min-w-0 flex-1 pt-1">
            <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
              <p className="font-display text-lg text-navy">{f.titre}</p>
              <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-orange-deep">
                {f.cadence}
              </span>
            </div>
            <p className="mt-1.5 text-sm leading-relaxed text-navy/70">{f.quoi}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
