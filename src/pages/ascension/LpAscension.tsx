import { useEffect, useRef, useState } from "react";

import { usePageTitle } from "@/lib/ascension/usePageTitle";
import {
  trackAscensionViewContent,
  trackAscensionSchedule,
} from "@/lib/ascension/tracking";
import { Section, SectionHeading, Highlight } from "@/components/ascension/ui";
import { BrochureForm } from "@/components/ascension/BrochureForm";
import { ScrollCTA, LandingFloatingCTA } from "@/components/ascension/landing/LandingCTAs";
import { CompassRose } from "@/components/ascension/CompassRose";

/*
  ====================================================================
  LANDING PAGE — Acquisition Meta (fiche [52])
  Page d'atterrissage du trafic payant Instagram / Facebook.
  - Isolée (ni navbar ni footer — géré par SiteChrome ; layout /lp = noindex).
  - Pensée MOBILE D'ABORD, plus simple que les pages du site.
  - Récit en 6 temps : promesse (hero) → preuve chiffrée → le programme
    (les matières, resserrées sur /notre-offre/matieres) → les professeurs
    (carrousel à visage découvert, bios reprises de l'équipe pédagogique +
    « zéro cours IA ») → une présence à chaque étape (les 6 temps de
    l'accompagnement) → conversion.
  - DEUX portes de conversion dans la section #brochure : la demande de
    brochure (formulaire + PDF) ET la prise de RDV lemcal (échange 45 min,
    le même entretien que /nous-rencontrer et la page Accompagnement).
    La brochure reste l'objectif principal (hero + CTA flottant pointent
    dessus) ; le RDV est la porte « de vive voix » pour les plus décidés.
  - Écho exact avec l'annonce : le hero reprend la 1ʳᵉ phrase de la pub.
  RÈGLES (mémoire) : pas de prix, pas de « places limitées », IA invisible
  côté contenu (« écrit par de vrais professeurs »), pas d'anglicisme
  (« en direct », « en présentiel »), titres SANS point final, bordeaux
  réservé au seul bouton « Espace éducatif » (absent ici).
  COPIE RÉUTILISÉE (validée) :
   - Matières (« gagner des places ») : geste + détail repris de
     /notre-offre/matieres (maths annales top 5, dissertation ESH OU HGG,
     Daily English 3 temps ELVi, CG/philo Paideia). ⚠️ Thème CG 2027 =
     « l'humanité » (décision Bénédicte 01/07/2026 — plus « Juger »).
   - Professeurs (carrousel) : bios reprises mot pour mot de
     /qui-sommes-nous/equipe-pedagogique — les 3 profs « en direct »
     (Bénédicte Ourbak HGG, Jean-Baptiste Chaniot ESH, Ambroise Soubrier
     Maths). ⚠️ Ambroise Soubrier : NE PAS écrire « agrégé ».
   - Présence à chaque étape : les 6 temps (plateforme, directs week-end,
     suivi mensuel, séminaires, concours blanc, bilans) — repris de
     /notre-offre/accompagnement.
   - Aucune citation verbatim d'élève Ascension (1ʳᵉ promo pas encore
     sortie) → on renvoie vers les vraies voix des anciens WeiD.
  CHIFFRES (bandeau) — deux niveaux de preuve (choix Bénédicte, juin 2026) :
   1) CHIFFRE PHARE = +6,7 pts de progression moyenne en maths approfondies, du
      carré à la khûbe, sur trois promotions (agrégat WeiD, cf. khubeStats.ts).
      Remis EN AVANT, au-dessus des parcours individuels (« hyper important »).
   2) PARCOURS RÉELS nommés (exemples parmi d'autres), cartes khûbe Supabase :
      - Dissertation +9,5 et Géopolitique (HGG) +8 = Lazare Hochet-Raab (khûbe
        2025, intégré à l'ESSEC).
      - Économie (ESH) +7 = Lili-Rose Boudrie (khûbe 2025, intégrée à l'ESSEC).
   Lien « nos autres khûbes » → /notre-offre/resultats. Anglais retiré (juin 2026).
  ====================================================================
*/


// RDV via lemcal (même créneau « Entretien WeiD Ascension » que /nous-rencontrer).
// lemcal interdit l'iframe (CSP frame-ancestors) → on ouvre dans un nouvel onglet.
const BOOKING_URL = "https://app.lemcal.com/@benedicteourbak-weid/entretien-weid-ascen";

const STATS = [
  { value: "+9,5", subject: "Dissertation", who: "Lazare" },
  { value: "+8", subject: "Géopolitique", who: "Lazare" },
  { value: "+7", subject: "Économie (ESH)", who: "Lili-Rose" },
];

// Le programme = les matières (resserré sur /notre-offre/matieres). Chaque
// matière porte un GESTE (le déclic) ; certaines un « tag » de crédibilité.
const PROGRAMME: {
  title: string;
  geste: string;
  desc: string;
  tag?: { name: string; detail?: string };
}[] = [
  {
    title: "Mathématiques",
    geste: "Des annales de top 5, encore et encore",
    desc: "Un week-end sur deux, une annale de grande école traitée en direct, en conditions d'épreuve — rien à préparer. En petit groupe, le cours s'adapte à votre niveau, et une banque de corrigés vous laisse en refaire autant que vous voulez.",
    tag: {
      name: "Ambroise Soubrier",
      detail: "professeur en classe préparatoire et khôlleur chez WeiD · chaîne Cogitamus",
    },
  },
  {
    title: "La dissertation — ESH ou HGG",
    geste: "Une pédagogie efficace, centrée sur la conception de plans détaillés et de problématiques",
    desc: "Un exercice d'argumentation, pas d'érudition : on garde les références qui font la différence et on vous apprend à les mobiliser dans une copie. En tout, au moins trente plans détaillés corrigés et inédits — une quinzaine travaillés en direct avec vous dans l'année, autant déjà rédigés.",
    tag: {
      name: "Bénédicte Ourbak et Jean-Baptiste Chaniot",
      detail: "en HGG et en ESH",
    },
  },
  {
    title: "Daily English",
    geste: "Une carte chaque jour, un bloc de civi le week-end",
    desc: "L'anglais de l'épreuve ELVi par petites doses : reformulation, vocabulaire, grammaire — un point par jour — et un bloc de civilisation le week-end.",
    tag: {
      name: "Charlotte Audiard",
      detail: "normalienne et agrégée d'anglais · professeur à Stanislas et chez WeiD",
    },
  },
  {
    title: "Culture générale & philosophie",
    geste: "Tout le programme de philo, en vidéo et en méthode",
    desc: "Le thème de l'année — « l'humanité » en 2027 — déroulé en profondeur, avec les auteurs et les exemples qui font mouche dans une copie.",
    tag: {
      name: "Timothée Gautier et Antoine Desjonquères",
      detail: "agrégés · professeurs à Franklin et à Stanislas",
    },
  },
];

// Les professeurs qui assurent les cours EN DIRECT, semaine après semaine.
// Bios reprises mot pour mot de /qui-sommes-nous/equipe-pedagogique.
type Prof = { photo: string; name: string; role: string; bio: string };
const PROFESSEURS: Prof[] = [
  {
    photo: "/ascension/brand/equipe/benedicte-ourbak.jpg",
    name: "Bénédicte Ourbak",
    role: "Géopolitique (HGG) · Responsable du programme",
    bio: "Diplômée d’HEC Paris (14ᵉ au concours) et agrégée d’histoire (reçue 12ᵉ), ancienne avocate. Major de sa classe préparatoire au lycée Saint-Louis, elle est aujourd’hui professeure en classe préparatoire — ses khûbes y ont obtenu, en 2026, une moyenne supérieure à 13 au concours. Son manuel de dissertation paraît cette année aux PUF. Elle assure en direct le cours d’HGG d’Ascension, en carré comme en khûbe.",
  },
  {
    photo: "/ascension/brand/equipe/jean-baptiste-chaniot.jpg",
    name: "Jean-Baptiste Chaniot",
    role: "Économie (ESH)",
    bio: "Major du concours d’entrée à HEC Paris en 2018, doctorant en économie au CREST sous la direction du prix Nobel Philippe Aghion. Il assure en direct le cours d’ESH, en carré comme en khûbe : en 2026, sa classe de khûbes WeiD a décroché 13,5 de moyenne au concours. Sa pédagogie est tournée vers l’efficacité : expliciter les concepts les plus complexes pour les rendre simples à mobiliser le jour de l’épreuve.",
  },
  {
    photo: "/ascension/brand/equipe/ambroise-soubrier.jpg",
    name: "Ambroise Soubrier",
    role: "Mathématiques",
    bio: "Diplômé de l’ESCP, il enseigne en classe préparatoire et intervient comme khôlleur de mathématiques chez WeiD. Il signe la chaîne Cogitamus — des ressources de référence en maths ECG suivies par des milliers d’étudiants — et met cette pédagogie, moderne et limpide, au service des cours en direct d’Ascension.",
  },
];

// Une présence à chaque étape — les 6 temps de l'accompagnement
// (repris de /notre-offre/accompagnement).
const PRESENCE: { label: string; cadence: string; desc: string }[] = [
  {
    label: "La plateforme",
    cadence: "En continu",
    desc: "Les fiches et cours rédigés par nos professeurs, le Daily English et les enregistrements des directs du week-end — avec votre tâche du jour et vos flashcards. Vous savez toujours quoi travailler.",
  },
  {
    label: "Les cours en direct du week-end",
    cadence: "Chaque week-end",
    desc: "Un sujet de concours préparé seul puis corrigé en direct avec un professeur — maths une semaine, économie ou géopolitique l'autre.",
  },
  {
    label: "Le suivi qui ne lâche pas",
    cadence: "Chaque mois",
    desc: "Un point mensuel en tête-à-tête, une hotline et un accompagnement humain qui veille sur le moral autant que sur les notes. Personne ne décroche en silence.",
  },
  {
    label: "Les séminaires en présentiel",
    cadence: "2× dans l'année",
    desc: "Deux séminaires de deux jours dans les locaux de WeiD pour travailler les sujets les plus probables — la promotion enfin réunie, en chair et en os.",
  },
  {
    label: "Le concours blanc",
    cadence: "Mi-janvier",
    desc: "En conditions réelles, corrigé par nos professeurs — pour se mesurer avant le jour J.",
  },
  {
    label: "Trois bilans dans l'année",
    cadence: "3× dans l'année",
    desc: "Au lancement, avant Noël, puis avant les révisions : on fait le point, franchement, sur la trajectoire — avec l'étudiant et avec ses parents.",
  },
];

const RECEVREZ = [
  "Le programme complet : les matières, l'accompagnement, la plateforme",
  "Le déroulé d'une semaine type, du premier jour au concours",
  "La marche à suivre pour nous rejoindre",
];

/* ----------------------------------------------------------------------
   Carrousel des professeurs — léger, sans librairie (même esprit que
   ImageCarousel) : tête + rôle + bio, avance auto (suspendue si
   prefers-reduced-motion), swipe au doigt, flèches au survol, pastilles.
   ---------------------------------------------------------------------- */
function ProfsCarousel() {
  const [idx, setIdx] = useState(0);
  const [reduce, setReduce] = useState(false);
  const touchX = useRef<number | null>(null);
  const n = PROFESSEURS.length;

  useEffect(() => {
    setReduce(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  useEffect(() => {
    if (reduce || n <= 1) return;
    const t = setTimeout(() => setIdx((i) => (i + 1) % n), 6000);
    return () => clearTimeout(t);
  }, [idx, n, reduce]);

  const go = (d: number) => setIdx((i) => (i + d + n) % n);
  const p = PROFESSEURS[idx];

  return (
    <div className="mx-auto mt-10 max-w-3xl">
      <div
        className="group relative overflow-hidden rounded-3xl border border-navy/10 bg-white/70 shadow-xl ring-1 ring-navy/5"
        onTouchStart={(e) => {
          touchX.current = e.touches[0].clientX;
        }}
        onTouchEnd={(e) => {
          if (touchX.current === null) return;
          const dx = e.changedTouches[0].clientX - touchX.current;
          if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
          touchX.current = null;
        }}
      >
        <div className="grid items-center gap-6 p-6 sm:grid-cols-[auto_1fr] sm:gap-8 sm:p-9">
          <img
            src={p.photo}
            alt={p.name}
            className="mx-auto h-28 w-28 flex-none rounded-full object-cover object-top ring-1 ring-navy/10 sm:h-40 sm:w-40"
          />
          <div className="min-w-0 text-center sm:text-left">
            <h3 className="font-display text-2xl leading-tight text-navy">{p.name}</h3>
            <p className="mt-1 text-xs font-semibold uppercase tracking-[0.14em] text-orange-deep">
              {p.role}
            </p>
            <p className="mt-4 text-sm leading-relaxed text-navy/80 sm:min-h-[7rem]">
              {p.bio}
            </p>
          </div>
        </div>

        {/* Flèches (desktop, révélées au survol) */}
        <button
          type="button"
          onClick={() => go(-1)}
          aria-label="Professeur précédent"
          className="absolute left-3 top-1/2 hidden -translate-y-1/2 rounded-full bg-navy/40 p-2 text-cream opacity-0 backdrop-blur-sm transition hover:bg-navy/70 focus-visible:opacity-100 group-hover:opacity-100 md:block"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
            <path d="M15 18l-6-6 6-6" />
          </svg>
        </button>
        <button
          type="button"
          onClick={() => go(1)}
          aria-label="Professeur suivant"
          className="absolute right-3 top-1/2 hidden -translate-y-1/2 rounded-full bg-navy/40 p-2 text-cream opacity-0 backdrop-blur-sm transition hover:bg-navy/70 focus-visible:opacity-100 group-hover:opacity-100 md:block"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
            <path d="M9 18l6-6-6-6" />
          </svg>
        </button>
      </div>

      {/* Pastilles */}
      <div className="mt-5 flex justify-center gap-2">
        {PROFESSEURS.map((m, i) => (
          <button
            key={m.name}
            type="button"
            onClick={() => setIdx(i)}
            aria-label={`Voir ${m.name}`}
            aria-current={i === idx}
            className={`h-2 rounded-full transition-all duration-300 ${
              i === idx ? "w-6 bg-orange" : "w-2 bg-navy/20 hover:bg-navy/40"
            }`}
          />
        ))}
      </div>
    </div>
  );
}

export default function LandingAscension() {
  usePageTitle("WeiD Ascension, prépa privée en ligne — Réussir votre deuxième année d'ECG");

  // Meta : arrivée sur la landing du trafic payant (ViewContent, une fois).
  useEffect(() => {
    trackAscensionViewContent();
  }, []);

  return (
    <>
      {/* ---------- HERO (photo montagne + voiles navy) ---------- */}
      <section className="relative flex min-h-[86vh] items-center overflow-hidden bg-navy text-cream">
        <img
          src="/ascension/brand/hero-montagne.jpg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-[32%_center]"
        />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-navy/45" />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy-deep/90 via-navy/40 to-navy/30"
        />
        <div className="relative z-10 mx-auto w-full max-w-3xl px-6 py-24 text-center md:py-32">
          <div className="[text-shadow:0_2px_24px_rgba(9,26,41,0.7)]">
            <p className="mb-4 text-base font-bold uppercase tracking-[0.16em] text-orange md:text-lg">
              Prépa complémentaire en ligne · ECG 2ᵉ année et khûbe
            </p>
            <h1 className="text-4xl leading-tight md:text-6xl">
              L&apos;école de vos rêves est à votre portée
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg text-cream/85 md:text-xl">
              Tout ce qu&apos;il faut pour réussir vos concours sur une seule
              plateforme — et les professeurs de la prépa WeiD, en cours en
              direct chaque week-end jusqu&apos;au jour J.
            </p>
            <div className="mt-10 flex flex-col items-center gap-3">
              <ScrollCTA className="inline-flex items-center justify-center rounded-full bg-orange px-8 py-4 text-base font-semibold text-navy shadow-lg shadow-navy-deep/40 transition-colors hover:bg-orange-light">
                Recevoir le programme détaillé
              </ScrollCTA>
              <p className="text-xs text-cream/60">
                Gratuit et sans engagement
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- PREUVE CHIFFRÉE (crème) ----------
          Deux niveaux : (1) le CHIFFRE PHARE +6,7 pts maths sur trois promos,
          mis en avant au-dessus des parcours ; (2) des parcours réels nommés
          (Lazare, Lili-Rose) en illustration → lien vers la page Résultats. */}
      <section className="bg-cream text-navy">
        <div className="mx-auto max-w-4xl px-6 py-14 md:py-16">
          <p className="text-center text-xl leading-snug md:text-2xl">
            En <Highlight>khûbe à WeiD</Highlight>, nos élèves gagnent des points
            là où le concours se joue
          </p>

          {/* Chiffre phare : la progression maths sur trois promotions */}
          <div className="mx-auto mt-10 max-w-xl rounded-2xl border border-orange/30 bg-orange/[0.06] px-6 py-8 text-center">
            <p className="font-display text-6xl leading-none text-orange-deep md:text-7xl">
              +6,7 pts
            </p>
            <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-navy/70 md:text-base">
              de progression moyenne en mathématiques approfondies, du carré à la
              khûbe — sur nos trois dernières promotions.
            </p>
          </div>

          {/* Des parcours réels, en illustration */}
          <p className="mt-12 text-center text-xs font-semibold uppercase tracking-[0.18em] text-navy/45">
            Dans le détail, des parcours réels
          </p>
          <div className="mx-auto mt-6 grid max-w-2xl grid-cols-3 gap-4 md:gap-8">
            {STATS.map((s) => (
              <div key={s.subject} className="text-center">
                <p className="font-display text-4xl text-orange-deep md:text-5xl">
                  {s.value}
                </p>
                <p className="mt-1 text-sm font-semibold text-navy/80 md:text-base">
                  {s.subject}
                </p>
                <p className="text-xs text-navy/55">{s.who}</p>
              </div>
            ))}
          </div>
          <p className="mx-auto mt-8 max-w-2xl text-center text-sm text-navy/55">
            Progressions réelles de nos khûbes 2025 — Lazare et Lili-Rose,
            intégrés à l&apos;ESSEC — entre la deuxième année et le concours.
            Des exemples parmi d&apos;autres.
          </p>
          <div className="mt-6 text-center">
            <ScrollCTA className="inline-flex items-center gap-2 text-sm font-semibold text-orange-deep underline underline-offset-4 transition-colors hover:text-orange">
              En savoir plus sur la progression de nos khûbes
              <span aria-hidden="true">&#8594;</span>
            </ScrollCTA>
          </div>
        </div>
      </section>

      {/* ---------- LE PROGRAMME : LES MATIÈRES (navy) ---------- */}
      <Section tone="navy">
        <SectionHeading
          align="center"
          eyebrow="Le programme"
          title="Tout ce qu'il faut pour gagner des places"
          subtitle="Peu de ressources, mais les bonnes : les matières qui pèsent le plus au concours, prises en main par de vrais professeurs de prépa."
        />
        <div className="mt-12 grid gap-5 sm:grid-cols-2">
          {PROGRAMME.map((item) => (
            <div
              key={item.title}
              className="rounded-2xl border border-cream/15 bg-cream/[0.04] p-6"
            >
              <h3 className="text-lg leading-snug text-cream">{item.title}</h3>
              <p className="mt-2 font-display text-base leading-snug text-orange-light">
                {item.geste}
              </p>
              <p className="mt-3 text-sm leading-relaxed text-cream/70">
                {item.desc}
              </p>
              {item.tag && (
                <p className="mt-4 flex items-start gap-2 text-sm text-orange-light">
                  <span
                    aria-hidden="true"
                    className="mt-1.5 h-1 w-1 flex-none rounded-full bg-orange-light"
                  />
                  <span>
                    avec{" "}
                    <strong className="font-semibold text-orange-light">
                      {item.tag.name}
                    </strong>
                    {item.tag.detail && (
                      <span className="text-cream/55"> — {item.tag.detail}</span>
                    )}
                  </span>
                </p>
              )}
            </div>
          ))}
        </div>
        <div className="mt-12 flex justify-center">
          <ScrollCTA className="inline-flex items-center justify-center rounded-full bg-orange px-8 py-4 text-base font-semibold text-navy transition-colors hover:bg-orange-light">
            Recevoir le programme détaillé
          </ScrollCTA>
        </div>
      </Section>

      {/* ---------- LES PROFESSEURS (crème, carrousel) ----------
          Différenciateur « zéro cours IA » + visages des 3 profs en direct. */}
      <Section tone="cream">
        <SectionHeading
          align="center"
          tone="cream"
          eyebrow="De vrais professeurs, zéro cours généré par IA"
          title="Les professeurs de la prépa WeiD, en cours en direct tous les week-ends jusqu'au jour J"
          subtitle="Tout ce que vous travaillez est écrit et corrigé par de vrais professeurs de classe préparatoire — pas de générateur de plans, mais un accompagnement qui vous fait progresser. Voici ceux qui assurent vos cours en direct."
        />
        <ProfsCarousel />
        <div className="mt-8 text-center">
          <ScrollCTA className="inline-flex items-center gap-2 text-sm font-semibold text-orange-deep underline underline-offset-4 transition-colors hover:text-orange">
            En savoir plus sur nos professeurs
            <span aria-hidden="true">&#8594;</span>
          </ScrollCTA>
        </div>
      </Section>

      {/* ---------- UNE PRÉSENCE À CHAQUE ÉTAPE (navy) ----------
          Les 6 temps de l'accompagnement, en regard de l'accompagnement
          individuel (image « plan corrigé »). */}
      <Section tone="navy">
        <SectionHeading
          align="center"
          eyebrow="L'accompagnement"
          title="Une présence à chaque étape de votre semaine"
          subtitle="Chaque jour, la plateforme vous indique quoi étudier, en suivant le plan de travail établi en début d'année. Daily English, cartes Anki intégrées… de l'entraînement quotidien au bilan mensuel, vous n'avancez jamais seul."
        />

        {/* Aperçu de la plateforme (image fournie par Bénédicte) — non contractuel */}
        <figure className="mx-auto mt-12 max-w-5xl">
          <div className="overflow-hidden rounded-2xl bg-navy-deep shadow-2xl ring-1 ring-cream/10">
            <div className="flex items-center gap-3 border-b border-cream/10 bg-navy px-4 py-3">
              <span aria-hidden="true" className="flex gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-cream/20" />
                <span className="h-2.5 w-2.5 rounded-full bg-cream/20" />
                <span className="h-2.5 w-2.5 rounded-full bg-cream/20" />
              </span>
              <span className="flex-1 rounded-md bg-navy-deep/70 px-3 py-1 text-center text-[11px] text-cream/45">
                ascension · espace éducatif
              </span>
            </div>
            <img
              src="/ascension/brand/apercu-plateforme.png"
              alt="Aperçu de l'espace étudiant Ascension"
              className="w-full"
            />
          </div>
        </figure>

        <div className="mt-12 grid items-start gap-12 lg:grid-cols-[minmax(0,22rem)_1fr]">
          {/* L'accompagnement individuel — image « du plan corrigé au point d'étape » */}
          <div className="lg:sticky lg:top-28">
            <div className="relative overflow-hidden rounded-3xl shadow-xl ring-1 ring-cream/10">
              <img
                src="/ascension/brand/pilier-corrections.jpg"
                alt="Une étudiante et un professeur WeiD travaillant ensemble sur un plan"
                className="aspect-[4/5] w-full object-cover"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy-deep/90 via-navy/20 to-transparent"
              />
              <div className="absolute inset-x-0 bottom-0 flex items-center gap-3 p-6">
                <CompassRose variant="onDark" className="h-7 w-7 flex-none opacity-90" />
                <p className="text-sm font-medium leading-snug text-cream [text-shadow:0_1px_8px_rgba(9,26,41,0.6)]">
                  Un accompagnement individuel, du plan corrigé au point d&apos;étape.
                </p>
              </div>
            </div>
          </div>

          {/* Les 6 temps */}
          <ol className="relative space-y-7">
            <span
              aria-hidden="true"
              className="absolute left-[17px] top-4 bottom-4 w-px bg-cream/15"
            />
            {PRESENCE.map((s, i) => (
              <li key={s.label} className="relative flex gap-5">
                <span
                  aria-hidden="true"
                  className="relative z-10 mt-0.5 flex h-9 w-9 flex-none items-center justify-center rounded-full bg-navy font-display text-base font-bold text-orange-light ring-1 ring-orange/40"
                >
                  {i + 1}
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    <h3 className="text-lg leading-tight text-cream">{s.label}</h3>
                    <span className="rounded-full border border-orange/30 bg-orange/[0.06] px-2.5 py-0.5 text-[0.7rem] font-semibold uppercase tracking-[0.12em] text-orange-light">
                      {s.cadence}
                    </span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-cream/75">
                    {s.desc}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </Section>

      {/* ---------- FORMULAIRE BROCHURE (navy-deep) ---------- */}
      <section id="brochure" className="scroll-mt-6 bg-navy-deep text-cream">
        <div className="mx-auto grid max-w-6xl gap-12 px-6 py-20 md:grid-cols-2 md:py-28">
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-orange-light">
              Le programme détaillé
            </p>
            <h2 className="text-3xl leading-tight md:text-4xl">
              Recevez tout le programme d&apos;Ascension
            </h2>
            <p className="mt-5 text-lg leading-relaxed text-cream/80">
              Découvrez en quelques minutes tout ce qu&apos;Ascension met en
              place pour vous faire gagner des places.
            </p>
            <ul className="mt-8 space-y-3">
              {RECEVREZ.map((line) => (
                <li key={line} className="flex items-start gap-3 text-cream/85">
                  <span
                    aria-hidden="true"
                    className="mt-1 flex h-5 w-5 flex-none items-center justify-center rounded-full bg-orange text-xs text-navy"
                  >
                    &#10003;
                  </span>
                  <span className="text-sm leading-relaxed">{line}</span>
                </li>
              ))}
            </ul>

            {/* Deuxième porte de conversion : prendre rendez-vous (lemcal) */}
            <div className="mt-10 rounded-2xl border border-cream/15 bg-cream/[0.04] p-6">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-orange-light">
                Ou parlons-en de vive voix
              </p>
              <p className="mt-3 text-base leading-relaxed text-cream/85">
                Réservez quarante-cinq minutes avec un professeur de prépa. On
                part de l&apos;école que vous visez et de votre niveau actuel, on
                regarde les <strong className="font-semibold text-cream">points à
                gagner matière par matière</strong>, et on vous dit franchement
                si Ascension peut vous y mener. Sans engagement.
              </p>
              <a
                href={BOOKING_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackAscensionSchedule("Prendre rendez-vous (LP)")}
                className="mt-5 inline-flex items-center justify-center gap-2 rounded-full border border-orange px-6 py-3 text-sm font-semibold text-orange-light transition-colors hover:bg-orange hover:text-navy"
              >
                Prendre rendez-vous
                <span aria-hidden="true">&#8599;</span>
              </a>
            </div>
          </div>

          <div className="rounded-3xl bg-cream p-6 text-navy shadow-2xl md:p-8">
            <h3 className="text-xl">Faites auditer votre plan de travail</h3>
            <p className="mt-1 text-sm text-navy/60">
              Recevez le programme d&apos;Ascension, puis envoyez-nous votre plan
              de travail : nous vous dirons, concrètement, quoi améliorer.
            </p>
            <BrochureForm />
          </div>
        </div>
      </section>

      {/* ---------- PIED DE PAGE MINIMAL (landing isolée) ---------- */}
      <footer className="bg-navy text-cream">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 px-6 py-10 text-center text-sm text-cream/60 md:flex-row md:justify-between md:text-left">
          <div className="flex items-center gap-2">
            <CompassRose variant="onDark" className="h-6 w-6 opacity-90" />
            <span className="font-display text-base text-cream">WeiD Ascension</span>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
            <a
              href="/mentions-legales"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-cream"
            >
              Mentions légales
            </a>
            <a
              href="/politique-de-confidentialite"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-cream"
            >
              Politique de confidentialité
            </a>
          </div>
        </div>
      </footer>

      {/* CTA flottant (mobile) — apparaît après le hero */}
      <LandingFloatingCTA />
    </>
  );
}
