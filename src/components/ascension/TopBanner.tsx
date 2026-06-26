/*
  Bandeau "Espace éducatif" — placé SOUS le hero sur l'accueil (cf. Index),
  et STICKY (top-[75px], juste sous la Navbar) → reste visible au scroll.
  Charte : fond CRÈME, accroches en NAVY qui DÉFILENT en continu (ticker).
  ⚠️ Les CTA ("Nous rencontrer" / "Espace éducatif") ont été DÉPLACÉS dans la
  navbar (visibles en permanence) → ce bandeau ne fait plus QUE défiler des
  accroches, sur toute la largeur. Police = SIMPLE (Inter), pas Playfair
  (consigne Bénédicte).
  Le défilement est en CSS pur (keyframes `marquee` dans index.css) : le contenu
  est dupliqué 2× pour une boucle sans couture ; pause au survol.
*/
const MESSAGES = [
  "Des contenus intégralement écrits par des professeurs de prépa",
  "Tous les quinze jours, un sujet inédit corrigé en direct",
  "Près de sept points gagnés en mathématiques en khûbe",
  "Les meilleures ressources, déjà fichées pour être apprises",
  "Daily English et flashcards quotidiennes",
  "Un point d'étape mensuel sur votre progression avec un professeur et alumni d'HEC",
  "Des séminaires de deux jours pour traiter les sujets les plus probables",
];

// Un "groupe" d'accroches (chaque accroche précédée d'une puce orange).
function Group({ hidden = false }: { hidden?: boolean }) {
  return (
    <div className="flex shrink-0" aria-hidden={hidden || undefined}>
      {MESSAGES.map((m, i) => (
        <span key={i} className="flex items-center whitespace-nowrap px-6">
          <span aria-hidden="true" className="mr-3 text-orange-deep">
            ●
          </span>
          <span className="text-sm font-medium text-navy md:text-base">{m}</span>
        </span>
      ))}
    </div>
  );
}

export function TopBanner() {
  return (
    <div className="sticky top-[75px] z-40 border-y border-navy/10 bg-cream">
      <div className="relative mx-auto max-w-6xl overflow-hidden px-6 py-3">
        <div className="marquee-track flex w-max animate-[marquee_38s_linear_infinite] hover:[animation-play-state:paused]">
          <Group />
          <Group hidden />
        </div>
        {/* Dégradés crème sur les bords pour une entrée/sortie douce */}
        <div className="pointer-events-none absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-cream to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-cream to-transparent" />
      </div>
    </div>
  );
}
