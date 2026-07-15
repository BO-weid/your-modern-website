
/*
  ====================================================================
  LES 4 PILIERS — version PREMIUM (consigne Bénédicte : « ça clique et
  c'est trop beau », pas « vibe-codé »). Transposition de l'effet
  ExpandableFlipCards du site WeiD « Qui sommes-nous » :
    - on survole une carte → elle se met en avant (zoom photo, halo
      orange, révélation du détail) ;
    - les autres s'effacent (opacité + léger flou + recul).
  Réalisé SANS framer-motion (non installé) : état React + transitions
  CSS/Tailwind uniquement. Tap sur mobile = même effet.

  TERMES EXACTS dictés par Bénédicte — ne pas « lisser » sans son aval.
  ====================================================================
*/

import { useState } from "react";
import { Link } from "react-router-dom";

type Pilier = {
  titre: string;
  essence: string;
  detail: string;
  image: string;
  /** Argument fort « écrit à la main » — révélé au survol (avec le détail). */
  note?: string;
  /** Lien partenaire discret (Paideia pour la philo). */
  chip?: { label: string; href: string };
  /** Pilier accompagnement : petits boutons « features » orange. */
  features?: string[];
  /** Bouton d'appel vers la page dédiée (révélé au survol). */
  cta?: { label: string; href: string };
};

const PILIERS: Pilier[] = [
  {
    titre: "Des cours de maths en direct le week-end",
    essence:
      "Des sessions intensives sur des annales de mathématiques avec un professeur en petit groupe",
    detail:
      "Un professeur de classe préparatoire vous accompagne tout au long de l'année — une quarantaine d'heures de cours — avec la méthode WeiD qui a fait gagner, en moyenne, près de sept points en mathématiques à nos khûbes",
    note: "C'est en forgeant qu'on devient forgeron ! Des annales d'épreuves de parisiennes tous les quinze jours, dans les conditions réelles, pour acquérir les bons réflexes avec un professeur à votre écoute.",
    image: "/ascension/brand/pilier-maths.jpg",
  },
  {
    titre: "Des sujets corrigés en direct en ESH/HGG",
    essence:
      "L'autre week-end : un sujet d'ESH ou de HGG préparé seul, puis repris avec vous en visioconférence",
    detail:
      "Le rendez-vous qui fait réellement progresser : un sujet donné à l'avance, votre plan préparé, puis corrigé en direct, en ESH comme en HGG, avec les astuces et conseils réutilisables sur tout sujet similaire.",
    note: "Envie de vous entraîner davantage ? Déposez des plans sur votre espace WeiD Ascension : ils sont repris individuellement par nos professeurs en moins de 24 heures (hors week-end)",
    image: "/ascension/brand/pilier-corrections.jpg",
  },
  {
    titre: "Toutes vos fiches en ESH/HGG, philo et anglais",
    essence:
      "Fiches de méthode, définitions et références prêtes, flashcards déjà créées, et le Daily English pour l'anglais",
    detail:
      "Tout est déjà là, rien à reconstruire : les définitions et références qui comptent, des corrigés écrits par des professeurs expérimentés, des flashcards prêtes à réviser, et le Daily English chaque jour pour l'anglais. En philosophie, le thème de l'année traité en profondeur par Timothée Gautier et Antoine Desjonquères, agrégés, professeurs en classe préparatoire à Franklin et à Stanislas",
    note: "Ici, pas d'anciens étudiants qui ont passé les cours de leurs profs à ChatGPT pour faire des générateurs de plans ! Nous croyons que l'expérience d'années d'enseignement est ce qui fait la qualité d'un contenu, et qu'une bonne maîtrise de peu fait mieux qu'un saupoudrage de beaucoup.",
    chip: { label: "En partenariat avec Paideia", href: "https://institut-paideia.fr/" },
    image: "/ascension/brand/pilier-connaissance.jpg",
  },
  {
    titre: "Un accompagnement en ligne, mais jamais à distance",
    essence:
      "Un point mensuel en tête-à-tête, une hotline pour vos questions et une communauté qui avance avec vous — du premier jour au concours",
    detail:
      "Le programme Ascension n'est pas une bibliothèque de contenus : du plan de travail initial aux séminaires intensifs, un accompagnement humain vous dit quoi faire, et comment le faire, pour réussir vos concours",
    features: [
      "Point mensuel",
      "Hotline WhatsApp",
      "Communauté d'étudiants",
      "Trois bilans avec les parents",
    ],
    cta: {
      label: "Découvrir notre accompagnement",
      href: "/notre-offre/accompagnement",
    },
    image: "/ascension/brand/pilier-communaute.jpg",
  },
];

function cx(...parts: (string | false | undefined)[]) {
  return parts.filter(Boolean).join(" ");
}

export function PiliersInteractifs() {
  const [active, setActive] = useState<number | null>(null);

  return (
    <div className="grid gap-5 md:grid-cols-2">
      {PILIERS.map((p, i) => {
        const isActive = active === i;
        const isDimmed = active !== null && !isActive;
        return (
          <article
            key={p.titre}
            onMouseEnter={() => setActive(i)}
            onMouseLeave={() => setActive(null)}
            onClick={() => setActive(isActive ? null : i)}
            className={cx(
              "group relative flex min-h-[21rem] cursor-pointer flex-col justify-end overflow-hidden rounded-3xl border md:min-h-[24rem]",
              "transition-[transform,opacity,filter,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
              isActive
                ? "z-10 border-orange-light/60 shadow-2xl shadow-orange/25 ring-1 ring-orange-light/40 md:scale-[1.015]"
                : "border-cream/12",
              isDimmed && "opacity-40 blur-[1.5px] md:scale-[0.98]",
            )}
          >
            {/* Photo de fond (zoom léger à l'ouverture) */}
            <img
              src={p.image}
              alt=""
              aria-hidden="true"
              className={cx(
                "pointer-events-none absolute inset-0 h-full w-full object-cover transition-transform duration-[1200ms] ease-out",
                isActive ? "scale-110" : "scale-100",
              )}
            />
            {/* Voiles navy : lisibilité + dominante charte */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-navy/30" />
            <div
              aria-hidden="true"
              className={cx(
                "pointer-events-none absolute inset-0 bg-gradient-to-t transition-opacity duration-500",
                isActive
                  ? "from-navy-deep/95 via-navy/75 to-navy/20"
                  : "from-navy-deep/95 via-navy/80 to-navy/50",
              )}
            />

            {/* Contenu */}
            <div className="relative z-10 p-7 md:p-8">
              <span className="font-display text-sm text-orange-light">
                0{i + 1}
              </span>
              <h3 className="mt-2 text-xl leading-snug md:text-2xl">{p.titre}</h3>
              <p className="mt-2 text-sm leading-relaxed text-cream/75">
                {p.essence}
              </p>

              {/* Détail révélé à l'ouverture (reveal CSS via grid-rows 0fr→1fr) */}
              <div
                className={cx(
                  "grid transition-all duration-500 ease-out",
                  isActive
                    ? "mt-4 [grid-template-rows:1fr] opacity-100"
                    : "mt-0 [grid-template-rows:0fr] opacity-0",
                )}
              >
                <div className="overflow-hidden">
                  <p className="text-sm leading-relaxed text-cream/85">
                    {p.detail}
                  </p>
                  {p.chip && (
                    <a
                      href={p.chip.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-cream/25 bg-cream/5 px-3 py-1 text-xs font-semibold text-cream/90 transition-colors hover:border-orange-light/60 hover:text-cream"
                    >
                      {p.chip.label}
                      <span aria-hidden="true">→</span>
                    </a>
                  )}

                  {/* Annotation « manuscrite » — argument fort, révélé AU SURVOL
                      (consigne Bénédicte 2026-06-23 : pour que les 4 piliers
                      tiennent ensemble au repos, les notes orange n'apparaissent
                      qu'à l'ouverture de la carte). */}
                  {p.note && (
                    <p className="mt-5 max-w-sm -rotate-1 font-[family-name:var(--font-caveat)] text-2xl leading-tight text-orange-light">
                      {p.note}
                    </p>
                  )}

                  {/* Pilier accompagnement : « features » en petits boutons
                      orange + bouton d'appel vers la page dédiée. */}
                  {p.features && (
                    <div className="mt-5 flex flex-wrap gap-2">
                      {p.features.map((f) => (
                        <span
                          key={f}
                          className="rounded-full border border-orange-light/40 bg-orange/10 px-3 py-1 text-xs font-semibold text-orange-light"
                        >
                          {f}
                        </span>
                      ))}
                    </div>
                  )}
                  {p.cta && (
                    <Link
                      to={p.cta.href}
                      onClick={(e) => e.stopPropagation()}
                      className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-orange px-4 py-2 text-xs font-semibold text-navy transition-colors hover:bg-orange-light"
                    >
                      {p.cta.label}
                      <span aria-hidden="true">→</span>
                    </Link>
                  )}
                </div>
              </div>

              {/* Indice d'interaction (s'efface à l'ouverture) */}
              <p
                className={cx(
                  "mt-5 text-[11px] font-semibold uppercase tracking-[0.18em] text-cream/45 transition-opacity duration-300",
                  isActive ? "opacity-0" : "opacity-100",
                )}
              >
                Survoler pour explorer
              </p>
            </div>
          </article>
        );
      })}
    </div>
  );
}
