import { usePageTitle } from "@/lib/ascension/usePageTitle";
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
  - Récit en 5 temps : promesse (hero) → preuve chiffrée → le programme
    (les matières) → l'accompagnement (« vous ne préparez jamais seul »,
    sherpa) → ce qui nous distingue (zéro IA) → conversion.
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
   - Accompagnement/sherpa + rythme hebdo + professeurs nommés : repris
     mot pour mot de /notre-offre/accompagnement.
   - Crédibilité Cogitamus/ESCP (maths) & Paideia (culture G) : repris de
     /temoignages. ⚠️ Pour Ambroise Soubrier, NE PAS écrire « agrégé ».
   - Aucune citation verbatim (1ʳᵉ promo pas encore sortie) → on renvoie
     vers les vraies voix des anciens WeiD.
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

// Le programme = les matières, ce que vous travaillez. Certaines cartes portent
// un « tag » de crédibilité (repris de /temoignages, faits déjà validés).
const PROGRAMME: { title: string; desc: string; tag?: string }[] = [
  {
    title: "Mathématiques",
    desc: "Une quarantaine d'heures, par blocs de trois heures, pour reprendre les annales du concours avec un professeur et aller chercher, chapitre par chapitre, les points qui font gagner des places.",
    tag: "avec Ambroise Soubrier — Cogitamus, porté à l'ESCP",
  },
  {
    title: "ESH & HGG",
    desc: "Une semaine sur deux, un sujet de concours préparé puis traité en direct, en petit comité : on cherche le plan ensemble, on confronte les idées, vous repartez avec le corrigé et vos questions réglées.",
  },
  {
    title: "Méthode & dissertation",
    desc: "Les fiches et les corrigés rédigés par nos professeurs — pas une bibliothèque infinie, les bonnes ressources — et vos plans relus autant de fois qu'il le faut avant le jour J.",
  },
  {
    title: "Culture générale",
    desc: "Le thème de l'année — « Juger » en 2026 — déroulé en profondeur, en vidéo, avec les auteurs et les exemples qui font mouche dans une copie.",
    tag: "avec Paideia",
  },
  {
    title: "Daily English",
    desc: "Chaque jour, un point de grammaire, un mot et un fait d'actualité à retenir : l'anglais des épreuves par petites doses qui finissent par tout changer.",
  },
  {
    title: "La plateforme",
    desc: "Votre tâche du jour, vos flashcards, les directs et toute la bibliothèque au même endroit — vous savez toujours quoi travailler, et quel jour.",
  },
];

// Le rythme de la semaine — repris mot pour mot de la page Accompagnement.
const SEMAINE: { rythme: string; label: string; desc: string }[] = [
  {
    rythme: "Chaque jour",
    label: "Une tâche, un thème",
    desc: "La tâche du jour sur la plateforme et les flashcards d'un thème. Un cap quotidien, jamais l'overdose.",
  },
  {
    rythme: "Chaque week-end",
    label: "Un direct",
    desc: "Une semaine sur deux en mathématiques, l'autre en économie ou géopolitique. Le sujet à l'avance, préparé, puis corrigé en direct, ensemble.",
  },
  {
    rythme: "Chaque mois",
    label: "Votre point",
    desc: "Quarante-cinq minutes en tête-à-tête, en visio, avec Bénédicte Ourbak : objectifs, plan réajusté, progression, moral.",
  },
];

const RECEVREZ = [
  "Le programme complet : les matières, l'accompagnement, la plateforme",
  "Le déroulé d'une semaine type, du premier jour au concours",
  "La marche à suivre pour nous rejoindre",
];

export default function LandingAscension() {
  usePageTitle("WeiD Ascension — Réussir votre deuxième année d'ECG");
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
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.22em] text-orange-light">
              Prépa complémentaire en ligne · ECG 2ᵉ année et khûbe
            </p>
            <h1 className="text-4xl leading-tight md:text-6xl">
              L&apos;école dont vous rêvez n&apos;est qu&apos;à quelques places
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg text-cream/85 md:text-xl">
              Tout ce qu&apos;il faut pour réussir vos concours, réuni sur une
              seule plateforme — et de vrais professeurs qui marchent devant
              vous jusqu&apos;au jour J.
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
            <a
              href="/notre-offre/resultats"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-sm font-semibold text-orange-deep underline underline-offset-4 hover:text-orange"
            >
              Voir la progression de nos autres khûbes
              <span aria-hidden="true">&#8599;</span>
            </a>
          </div>
        </div>
      </section>

      {/* ---------- LE PROGRAMME : LES MATIÈRES (navy) ---------- */}
      <Section tone="navy">
        <SectionHeading
          align="center"
          eyebrow="Le programme"
          title="Tout ce qu'il faut pour gagner des places"
          subtitle="Les matières qui pèsent le plus au concours, prises en main par de vrais professeurs de prépa."
        />
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {PROGRAMME.map((item) => (
            <div
              key={item.title}
              className="rounded-2xl border border-cream/15 bg-cream/[0.04] p-6"
            >
              <h3 className="text-lg leading-snug text-cream">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-cream/70">
                {item.desc}
              </p>
              {item.tag && (
                <p className="mt-3 flex items-center gap-2 text-xs font-medium text-orange-light">
                  <span
                    aria-hidden="true"
                    className="h-1 w-1 flex-none rounded-full bg-orange-light"
                  />
                  {item.tag}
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

      {/* ---------- L'ACCOMPAGNEMENT : LE SHERPA (crème) ---------- */}
      <Section tone="cream">
        <SectionHeading
          align="center"
          tone="cream"
          eyebrow="L'accompagnement"
          title="Vous ne préparez jamais seul"
          subtitle="Les outils sont à votre disposition, le chemin est tracé, et un guide marche devant. Trois rendez-vous reviennent, du lundi au dimanche."
        />
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {SEMAINE.map((s) => (
            <div
              key={s.rythme}
              className="rounded-2xl border border-navy/10 bg-white/60 p-7"
            >
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-orange-deep">
                {s.rythme}
              </p>
              <h3 className="mt-2 font-display text-xl text-navy">{s.label}</h3>
              <p className="mt-3 text-sm leading-relaxed text-navy/75">
                {s.desc}
              </p>
            </div>
          ))}
        </div>
        <p className="mx-auto mt-10 max-w-3xl text-center text-base leading-relaxed text-navy/75">
          Le programme est dirigé par Bénédicte Ourbak — diplômée d&apos;HEC,
          agrégée d&apos;histoire, ancienne avocate, dont le manuel de
          dissertation paraît cette année aux PUF. C&apos;est elle qui construit
          votre plan de travail et tient votre point mensuel.
        </p>
        <p className="mx-auto mt-4 max-w-3xl text-center text-base leading-relaxed text-navy/75">
          Les directs, eux, sont animés par vos professeurs&nbsp;: Bénédicte
          Ourbak en géopolitique, Jean-Baptiste Chaniot ou David Colle en
          économie, Ambroise Soubrier en mathématiques. Et deux fois dans
          l&apos;année, on quitte l&apos;écran&nbsp;: un séminaire de 48&nbsp;h
          dans nos locaux.
        </p>
      </Section>

      {/* ---------- ZÉRO IA / DE VRAIS PROFESSEURS (navy) ---------- */}
      <section className="bg-navy text-cream">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 py-20 md:grid-cols-2 md:py-28">
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-orange-light">
              Ce qui nous distingue
            </p>
            <h2 className="text-3xl leading-tight md:text-4xl">
              Zéro cours généré par IA, de vrais professeurs
            </h2>
            <p className="mt-5 text-lg leading-relaxed text-cream/80">
              Tout ce que vous travaillez est{" "}
              <Highlight tone="navy">écrit et corrigé par de vrais professeurs</Highlight>{" "}
              de classes préparatoires. L&apos;IA est cantonnée à ce qu&apos;elle
              sait faire&nbsp;: de la mise en forme. Ici,{" "}
              <Highlight tone="navy">pas de générateur de plans</Highlight>, mais
              un accompagnement personnalisé pour réellement progresser.
            </p>
            <a
              href="https://weid.education/temoignages"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-orange-light underline underline-offset-4 hover:text-orange"
            >
              Lire les témoignages des anciens WeiD
              <span aria-hidden="true">&#8599;</span>
            </a>
          </div>
          <div className="relative overflow-hidden rounded-3xl shadow-xl ring-1 ring-cream/10">
            <img
              src="/ascension/brand/classes-petit-comite.jpg"
              alt="Un professeur accompagnant des étudiants en petit groupe"
              className="aspect-[4/3] w-full object-cover"
            />
          </div>
        </div>
      </section>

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
                className="mt-5 inline-flex items-center justify-center gap-2 rounded-full border border-orange px-6 py-3 text-sm font-semibold text-orange-light transition-colors hover:bg-orange hover:text-navy"
              >
                Prendre rendez-vous
                <span aria-hidden="true">&#8599;</span>
              </a>
            </div>
          </div>

          <div className="rounded-3xl bg-cream p-6 text-navy shadow-2xl md:p-8">
            <h3 className="text-xl">Demander la brochure</h3>
            <p className="mt-1 text-sm text-navy/60">
              Quelques informations, et elle est à vous.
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
