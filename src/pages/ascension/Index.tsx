import { Link } from "react-router-dom";
import { CompassRose } from "@/components/ascension/CompassRose";
import { PiliersInteractifs } from "@/components/ascension/PiliersInteractifs";
import { CommentCaSePasse } from "@/components/ascension/CommentCaSePasse";
import { BandeauChiffres } from "@/components/ascension/BandeauChiffres";
import { TopBanner } from "@/components/ascension/TopBanner";
import { Section, SectionHeading, CTAButton, Highlight } from "@/components/ascension/ui";
import { useKhubeResults } from "@/lib/ascension/studentResults";

/*
  ====================================================================
  PAGE : ACCUEIL (/)
  Promesse n°1 : "vous n'êtes pas à WeiD ? vous pouvez quand même viser
  l'école de vos ambitions." L'anti-"offre qui tourne toute seule" est un
  argument de SOUTIEN (à ne pas surpondérer), pas le titre.
  RÈGLES CLÉS (mémoire) :
   - PAS DE PRIX sur l'accueil (le prix vit sur /admission).
   - PAS d'argument "places limitées".
   - Angle preuve sociale = PROGRESSION (pas Top 3/5).
   - Titres = valeur perçue ; sous-titres = factuel.
   - Pas d'anglicismes ("en direct", pas "en live"). "Daily English" = OK
     (c'est le nom du produit).
   - IA = en coulisses : publiquement on dit "corrigé par de vrais profs".
  ====================================================================
*/

export default function Accueil() {
  // Cartes khûbe en live (Supabase WeiD) — on garde celles dont on connaît
  // l'école de départ pour l'avant→après « école par défaut → école visée ».
  const khubes = useKhubeResults(6);
  const leaps = khubes.filter((s) => s.before_description).slice(0, 3);

  return (
    <>
      {/* ---------- HERO (photo montagne + dégradé navy par-dessus) ---------- */}
      <section className="relative flex min-h-[80vh] items-center overflow-hidden bg-navy text-cream">
        {/* Photo de fond plein écran (ascension / sommets, t-shirt WeiD) */}
        <img
          src="/ascension/brand/hero-montagne.jpg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-[32%_center]"
        />
        {/* Voiles navy ALLÉGÉS (on veut voir l'étudiante, pas seulement la montagne) :
            teinte de base légère + dégradé gauche pour la lisibilité du texte + léger fond bas pour le raccord. */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-navy/20" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-r from-navy/85 via-navy/35 to-transparent" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy-deep/80 via-transparent to-transparent" />
        <div className="relative z-10 mx-auto w-full max-w-6xl px-6 py-20 md:py-28">
          <div className="max-w-3xl [text-shadow:0_2px_24px_rgba(9,26,41,0.65)]">
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.22em] text-orange-light">
              La prépa complémentaire en ligne qui vous prend par la main · ECG
              2ᵉ année
            </p>
            <h1 className="text-4xl leading-tight md:text-6xl">
              L&apos;école de vos rêves est à votre portée
            </h1>
            <p className="mt-6 text-lg text-cream/80 md:text-xl">
              La prépa <Highlight tone="navy">complémentaire</Highlight> en ligne
              de WeiD vous accompagne du premier cours au concours : chaque jour,
              vous savez
              quoi travailler, encadré par des{" "}
              <Highlight tone="navy">professeurs expérimentés</Highlight>, et
              réunis en présentiel lors de{" "}
              <Highlight tone="navy">séminaires intensifs</Highlight> et
              d&apos;un <Highlight tone="navy">concours blanc</Highlight> en
              conditions réelles
            </p>
            <div className="mt-10 flex flex-wrap gap-4">
              <CTAButton href="/nous-rencontrer" variant="primary">
                Nous rencontrer
              </CTAButton>
              <CTAButton href="/nous-rencontrer" variant="ghost">
                Recevoir la brochure
              </CTAButton>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- BANDEAU DÉFILANT (crème, sticky) — sous le hero ---------- */}
      <TopBanner />

      {/* ---------- RÉSULTATS KHÛBE EN TÊTE (navy) — preuve « école de vos rêves » ----------
          Consigne Bénédicte (2026-06-23) : remonter les résultats de nos khûbes
          et les éléments de progression juste après le hero, avant « Carré ou
          khûbe ». Cartes avant→après en live (Supabase WeiD) + trio de
          progression + renvoi vers la page Résultats. */}
      <Section tone="navy">
        <SectionHeading
          eyebrow="Nos résultats"
          title={
            <>
              Nos khûbes ont rejoint{" "}
              <Highlight tone="navy">l&apos;école de leurs rêves</Highlight>
            </>
          }
          subtitle={
            <>
              Partis d&apos;une école par défaut, ou d&apos;une première
              tentative manquée, ils ont intégré l&apos;école qu&apos;ils
              visaient vraiment — par la progression. Ce sont les résultats de la
              prépa WeiD, dont Ascension porte la méthode en ligne
            </>
          }
        />

        {/* Trio de progression (source : page Résultats / khubeStats WeiD) */}
        <div className="mt-10 grid gap-6 sm:grid-cols-3">
          {[
            { k: "+6,7 pts", v: "de moyenne en maths approfondies au concours, du carré à la khûbe (sur trois promotions)" },
            { k: "71 %", v: "de nos admissibles 2026 en parisienne n'avaient pas la mention Très Bien au bac" },
            { k: "1ʳᵉ", v: "prépa de France en progression Bac → Concours (Major-Prépa)" },
          ].map((s) => (
            <div
              key={s.k}
              className="rounded-2xl border border-cream/12 bg-cream/[0.04] p-6"
            >
              <p className="font-display text-4xl text-orange-light">{s.k}</p>
              <p className="mt-2 text-sm text-cream/70">{s.v}</p>
            </div>
          ))}
        </div>

        {/* Cartes khûbe « avant → après » (live Supabase, blanches sur navy) */}
        {leaps.length > 0 && (
          <div className="mt-6 grid gap-6 md:grid-cols-3">
            {leaps.map((s) => (
              <div
                key={s.id}
                className="flex flex-col items-center rounded-2xl border border-cream/12 bg-white p-7 text-center text-navy shadow-sm transition duration-200 hover:-translate-y-1 hover:border-orange/30 hover:shadow-lg"
              >
                <p className="text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-navy/45">
                  Au départ
                </p>
                <p className="mt-1 text-sm leading-snug text-navy/70">
                  {s.before_description}
                </p>
                <span
                  aria-hidden="true"
                  className="my-4 flex h-9 w-9 items-center justify-center rounded-full bg-orange/15 text-orange-deep"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-4 w-4"
                  >
                    <path d="M12 5v14M5 12l7 7 7-7" />
                  </svg>
                </span>
                <p className="text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-orange-deep">
                  Une khûbe plus tard
                </p>
                <p className="mt-1 font-display text-3xl leading-none text-navy">
                  {s.school_integrated}
                </p>
                <p className="mt-3 text-sm font-semibold text-navy/80">
                  {s.student_name} · khûbe {s.year}
                </p>
              </div>
            ))}
          </div>
        )}

        <div className="mt-10 flex flex-wrap items-center gap-6">
          <CTAButton href="/notre-offre/resultats" variant="primary">
            Voir tous nos résultats
          </CTAButton>
          <Link
            to="/temoignages"
            className="text-sm font-semibold text-orange-light underline-offset-4 hover:underline"
          >
            Lire les témoignages →
          </Link>
        </div>
      </Section>

      {/* ---------- POURQUOI ASCENSION (crème) — carré / cube autour de l'image ----------
          Refonte (consigne Bénédicte) : deux options de part et d'autre de l'image
          « esprit WeiD ». À GAUCHE le carré (entre en 2A, 1er concours) ; à DROITE
          le cube (retente le concours). Chacun mène à sa sous-page d'admission.
          Titres SANS point (règle générale). */}
      <Section tone="cream">
        <div className="mx-auto max-w-2xl text-center">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-orange-deep">
            Pourquoi Ascension
          </p>
          <h2 className="text-3xl leading-tight md:text-4xl">
            Carré ou khûbe, <Highlight>vous avez votre place</Highlight>
          </h2>
          <p className="mt-4 text-lg text-navy/70">
            Au tennis, on gagne le point au premier comme au second service. Dans
            chaque cas, nous vous montrons comment réaliser{" "}
            <Highlight>votre meilleur coup</Highlight>
          </p>
        </div>

        <div className="mt-12 grid items-center gap-10 lg:grid-cols-[1fr_minmax(260px,340px)_1fr]">
          {/* Option CARRÉ (premier concours) */}
          <div className="flex flex-col items-center text-center lg:items-end lg:text-right">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-navy/45">
              Vous entrez en deuxième année
            </p>
            <h3 className="mt-3 font-display text-2xl text-navy md:text-3xl">
              Réussir du premier coup
            </h3>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-navy/70">
              Vous visez haut dès cette année : perfectionnez la méthode et
              accédez aux meilleurs contenus pour{" "}
              <Highlight>ne rien laisser au hasard</Highlight> le jour J
            </p>
            <div className="mt-6">
              <CTAButton href="/admission/je-suis-carre" variant="primary">
                Je suis carré
              </CTAButton>
            </div>
          </div>

          {/* Image centrale — esprit WeiD */}
          <div className="relative overflow-hidden rounded-2xl shadow-xl ring-1 ring-navy/10">
            <img
              src="/ascension/brand/pourquoi-outdoor.jpg"
              alt="Encadrants WeiD accompagnant des étudiants lors d'un séminaire en extérieur"
              className="aspect-[3/4] w-full object-cover"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy/75 via-navy/10 to-transparent"
            />
            <div className="absolute bottom-5 left-5 right-5 flex items-center gap-3">
              <CompassRose
                variant="onDark"
                className="h-7 w-7 flex-none opacity-90"
              />
              <p className="text-sm font-medium leading-snug text-cream [text-shadow:0_1px_8px_rgba(9,26,41,0.6)]">
                L&apos;esprit WeiD : concourir seul, se préparer entouré
              </p>
            </div>
          </div>

          {/* Option CUBE (second concours) */}
          <div className="flex flex-col items-center text-center lg:items-start lg:text-left">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-navy/45">
              Vous retentez le concours
            </p>
            <h3 className="mt-3 font-display text-2xl text-navy md:text-3xl">
              La seconde fois sera la bonne
            </h3>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-navy/70">
              Le concours ne s&apos;est pas joué comme vous l&apos;espériez :
              recommencez avec l&apos;accompagnement qui{" "}
              <Highlight>change un classement en meilleure école</Highlight>
            </p>
            <div className="mt-6">
              <CTAButton href="/admission/je-suis-cube" variant="primary">
                Je suis khûbe
              </CTAButton>
            </div>
          </div>
        </div>
      </Section>

      {/* ---------- LES 4 PILIERS (navy) — cartes premium interactives ---------- */}
      <Section tone="navy">
        {/* Fil narratif dicté : ascendere → « franchir les mètres » → les piliers */}
        <div className="max-w-3xl">
          <p className="mb-3 flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.22em] text-orange-light">
            <CompassRose variant="onDark" className="h-5 w-5 opacity-90" />
            Ascendere · en latin, s&apos;élever
          </p>
          <h2 className="text-3xl leading-tight md:text-4xl">
            Franchir, un à un, les mètres qui vous séparent de{" "}
            <Highlight tone="navy">l&apos;école de vos ambitions</Highlight>
          </h2>
          <p className="mt-4 text-lg text-cream/70">
            WeiD Ascension, c&apos;est{" "}
            <Highlight tone="navy">quatre piliers</Highlight> pour vous hisser
            plus haut au concours
          </p>
        </div>

        <div className="mt-12">
          <PiliersInteractifs />
        </div>

        {/* V1 : l'onglet « Le programme » est neutralisé (roadmap [01] §4) →
            ce lien renvoie vers l'admission au lieu du programme détaillé.
            À rebrancher sur /le-programme en phase B. */}
        <div className="mt-10">
          <Link
            to="/admission"
            className="text-sm font-semibold text-orange-light underline-offset-4 hover:underline"
          >
            Voir comment nous rejoindre →
          </Link>
        </div>
      </Section>

      {/* ---------- BANDEAU CHIFFRES / ADN (CRÈME, count-up animé) ----------
          Rééquilibrage couleur : bandeau CRÈME entre deux blocs navy (piliers /
          « la copie ou l'original »). Les nombres « comptent » à l'entrée dans le
          viewport (façon bannière chiffres de weid.education). Voir
          BandeauChiffres.tsx (0 · 1ʳᵉ prépa pour l'accompagnement · 0). */}
      <BandeauChiffres />

      {/* ---------- NOTRE ADN : « LA COPIE OU L'ORIGINAL » (navy) ----------
          Déplacé AVANT « Comment ça se passe » (consigne Bénédicte). Adapté
          vers le manifeste « la copie ou l'original » : dans la foulée du
          bandeau chiffres, on dit ce qu'on N'EST PAS / ce qu'on EST. */}
      <Section tone="navy">
        <SectionHeading
          eyebrow="Notre identité"
          title={
            <>
              Voulez-vous la copie, ou{" "}
              <Highlight tone="navy">l&apos;original</Highlight> ?
            </>
          }
          subtitle={
            <>
              La révolution de l&apos;IA a vu fleurir les offres qui promettent
              un contenu illimité pour un coût quasi nul. La vraie question
              n&apos;est pas le prix,{" "}
              <Highlight tone="navy">c&apos;est l&apos;origine</Highlight> : qui
              a écrit ce que vous allez apprendre ? Et pourrez-vous
              l&apos;utiliser efficacement le jour J ? WeiD Ascension vous offre{" "}
              <Highlight tone="navy">
                le travail du savoir et de l&apos;expérience
              </Highlight>
              , servi par les outils les plus modernes.
            </>
          }
        />
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-cream/10 bg-cream/[0.02] p-8">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-cream/40">
              La copie
            </p>
            <ul className="mt-5 space-y-3 text-sm text-cream/55">
              {[
                "Les cours d'étudiants tout juste diplômés qui revendent ce qu'ils viennent d'apprendre",
                "40 définitions d'un même mot",
                "Une inflation du contenu produit - donc à retenir - qui frise l'indigestion",
                "Des générateurs IA supposément révolutionnaires qui fournissent des plans dont l'incohérence est repérée par les correcteurs",
      "De mauvaises habitudes en maths qui donnent une illusion de travail et nuisent à vos progrès",
              ].map((t) => (
                <li key={t} className="flex gap-3">
                  <span aria-hidden="true" className="text-cream/30">
                    —
                  </span>
                  <span className="line-through decoration-cream/20">{t}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-orange/50 bg-orange/[0.08] p-8">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-orange-light">
              L&apos;original — WeiD Ascension
            </p>
            <ul className="mt-5 space-y-3 text-sm text-cream/90">
              {[
                "De vrais professeurs de prépa qui écrivent les contenus",
                "Un accompagnement quotidien par une experte du passage des concours (HEC, barreau, agrégation) pour vous donner les meilleures méthodes de travail",
                "Des sujets inédits corrigés en direct tous les quinze jours",
                "Un professeur de mathématiques expert des annales ESCP",
      "Des séminaires intensifs deux fois dans l'année pour traiter les sujets les plus probables",
              ].map((t) => (
                <li key={t} className="flex gap-3">
                  <span aria-hidden="true" className="text-orange-light">
                    ✓
                  </span>
                  <span>{t}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="mt-10">
          <CTAButton href="/qui-sommes-nous" variant="secondary">
            Découvrir qui nous sommes
          </CTAButton>
        </div>
      </Section>

      {/* ---------- COMMENT ÇA SE PASSE (crème) — image + étapes au scroll ----------
          Image « travail en binôme » (consigne Bénédicte) placée à côté du titre,
          NON en fond. Puis les 5 étapes se révèlent au fil du scroll. */}
      <Section tone="cream">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <SectionHeading
              tone="cream"
              eyebrow="L'accompagnement WeiD Ascension"
              title={
                <>
                  Une présence <Highlight>à chaque étape</Highlight> de votre
                  semaine
                </>
              }
              subtitle={
                <>
                  Chaque jour, la plateforme vous indique quel élément étudier,
                  en suivant le plan de travail établi en début d&apos;année.
                  Daily English, cartes Anki intégrées... de
                  l&apos;entraînement quotidien au bilan mensuel,{" "}
                  <Highlight>vous n&apos;avancez jamais seul</Highlight>
                </>
              }
            />
          </div>
          <div className="relative">
            <div className="relative overflow-hidden rounded-2xl shadow-xl ring-1 ring-navy/10">
              <img
                src="/ascension/brand/accompagnement-semaine.jpg"
                alt="Une étudiante et un professeur WeiD travaillant ensemble sur un plan"
                className="aspect-[16/10] w-full object-cover"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy/60 via-navy/5 to-transparent"
              />
              <p className="absolute bottom-5 left-5 right-5 text-sm font-medium leading-snug text-cream [text-shadow:0_1px_8px_rgba(9,26,41,0.6)]">
                Un accompagnement individuel, du plan corrigé au point d&apos;étape
              </p>
            </div>
          </div>
        </div>
        {/* Les 5 étapes apparaissent au fur et à mesure du scroll, en
            frise verticale (cf. CommentCaSePasse). */}
        <CommentCaSePasse />

        {/* Renvoi vers la page détaillée de l'accompagnement (rythme + temps
            forts de l'année), dont cette frise est le condensé. */}
        <div className="mt-12 text-center">
          <Link
            to="/notre-offre/accompagnement"
            className="text-sm font-semibold text-orange-deep underline-offset-4 hover:underline"
          >
            Voir l&apos;accompagnement en détail →
          </Link>
        </div>
      </Section>

      {/* ---------- APERÇU DE LA PLATEFORME (navy) ---------- */}
      <Section tone="navy">
        <div className="grid items-center gap-12 md:grid-cols-2">
          <div>
            <SectionHeading
              eyebrow="La plateforme"
              title={
                <>
                  Tout au même endroit, accessible{" "}
                  <Highlight tone="navy">où que vous soyez</Highlight>
                </>
              }
              subtitle={
                <>
                  Cours, fiches, vidéos, dépôt de copies et bilan de progression
                  — sur un <Highlight tone="navy">espace sécurisé</Highlight>{" "}
                  réservé aux inscrits
                </>
              }
            />
            {/* V1 : page plateforme neutralisée (roadmap [01] §4) → on renvoie
                vers la prise de contact. À rebrancher en phase B. */}
            <div className="mt-8">
              <CTAButton href="/nous-rencontrer" variant="secondary">
                Nous rencontrer
              </CTAButton>
            </div>
          </div>
          {/* Aperçu plateforme = reproduction de l'espace de connexion, dans un
              cadre « fenêtre de navigateur » (le visuel de la plateforme elle-même
              viendra plus tard). Reproduit les deux cartes de /connexion. */}
          <Link
            to="/connexion"
            aria-label="Accéder à l'espace de connexion"
            className="group block overflow-hidden rounded-2xl border border-cream/12 bg-navy-deep shadow-2xl shadow-navy-deep/40 ring-1 ring-cream/10 transition-all duration-300 hover:-translate-y-1 hover:border-orange-light/50 hover:shadow-orange/20 hover:ring-orange-light/40"
          >
            {/* Barre de navigateur factice */}
            <div className="flex items-center gap-3 border-b border-cream/10 bg-navy px-4 py-3">
              <span aria-hidden="true" className="flex gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-cream/20" />
                <span className="h-2.5 w-2.5 rounded-full bg-cream/20" />
                <span className="h-2.5 w-2.5 rounded-full bg-cream/20" />
              </span>
              <span className="flex flex-1 items-center justify-center gap-1.5 rounded-md bg-navy-deep/70 px-3 py-1 text-[11px] text-cream/45">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  className="h-3 w-3"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <rect x="5" y="11" width="14" height="9" rx="2" />
                  <path d="M8 11V8a4 4 0 1 1 8 0v3" />
                </svg>
                Espace éducatif · WeiD Ascension
              </span>
            </div>
            {/* Contenu : reproduction des deux cartes de /connexion */}
            <div className="grid gap-3 p-5 sm:grid-cols-2">
              {/* Carte « se connecter » */}
              <div className="rounded-xl border border-cream/12 bg-cream/[0.05] p-4">
                <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-orange-light">
                  J&apos;ai déjà mes accès
                </p>
                <p className="mt-1.5 font-display text-sm text-cream md:text-base">
                  Votre espace éducatif
                </p>
                <div className="mt-3 space-y-2">
                  <div className="rounded-md border border-cream/15 bg-navy-deep px-2.5 py-1.5 text-[10px] text-cream/40">
                    Adresse e-mail
                  </div>
                  <div className="rounded-md border border-cream/15 bg-navy-deep px-2.5 py-1.5 text-[10px] text-cream/40">
                    Mot de passe
                  </div>
                  <div className="rounded-full bg-orange px-3 py-1.5 text-center text-[10px] font-semibold text-navy">
                    Se connecter
                  </div>
                </div>
              </div>
              {/* Carte « rejoindre » */}
              <div className="rounded-xl border border-cream/12 bg-navy p-4">
                <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-orange-light">
                  Je découvre Ascension
                </p>
                <p className="mt-1.5 font-display text-sm text-cream md:text-base">
                  Rejoindre Ascension
                </p>
                <p className="mt-2 text-[10px] leading-relaxed text-cream/55">
                  Les accès sont ouverts après un échange et la validation de
                  l&apos;inscription
                </p>
                <div className="mt-3 space-y-1.5">
                  <div className="rounded-full bg-orange px-3 py-1.5 text-center text-[10px] font-semibold text-navy">
                    Nous rencontrer
                  </div>
                  <div className="rounded-full border border-cream/25 px-3 py-1.5 text-center text-[10px] font-semibold text-cream/80">
                    Comment s&apos;inscrire
                  </div>
                </div>
              </div>
            </div>
          </Link>
        </div>
      </Section>

      {/* ---------- CTA FINAL (navy + bouton orange) ---------- */}
      <Section tone="navy-deep">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl md:text-4xl">
            Parlons de{" "}
            <Highlight tone="navy">l&apos;école que vous visez</Highlight>
          </h2>
          <p className="mt-4 text-lg text-cream/70">
            Quarante-cinq minutes pour voir si Ascension peut vous y emmener
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <CTAButton href="/nous-rencontrer" variant="primary">
              Réserver un appel
            </CTAButton>
            <CTAButton href="/admission/processus-admission" variant="ghost">
              Comment s&apos;inscrire
            </CTAButton>
          </div>
        </div>
      </Section>
    </>
  );
}
