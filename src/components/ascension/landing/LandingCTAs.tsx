
/*
  CTA de la landing page (fiche [52]).

  - ScrollCTA : bouton qui fait défiler en douceur jusqu'au formulaire (#brochure).
    Un seul objectif sur la page = recevoir le programme détaillé.
  - LandingFloatingCTA : barre flottante qui apparaît une fois le hero dépassé
    (surtout utile sur mobile), et s'efface quand on arrive près du formulaire
    pour ne pas le recouvrir.
*/

import { useEffect, useState } from "react";

const FORM_ID = "brochure";

function scrollToForm() {
  document
    .getElementById(FORM_ID)
    ?.scrollIntoView({ behavior: "smooth", block: "start" });
}

export function ScrollCTA({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <button type="button" onClick={scrollToForm} className={className}>
      {children}
    </button>
  );
}

export function LandingFloatingCTA() {
  const [pastHero, setPastHero] = useState(false);
  const [formVisible, setFormVisible] = useState(false);

  useEffect(() => {
    // Apparaît une fois le hero dépassé.
    const onScroll = () => setPastHero(window.scrollY > 560);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    // Disparaît dès que le formulaire entre à l'écran (inutile de le doubler).
    const form = document.getElementById(FORM_ID);
    let observer: IntersectionObserver | undefined;
    if (form) {
      observer = new IntersectionObserver(
        ([entry]) => setFormVisible(entry.isIntersecting),
        { rootMargin: "0px 0px -25% 0px" },
      );
      observer.observe(form);
    }
    return () => {
      window.removeEventListener("scroll", onScroll);
      observer?.disconnect();
    };
  }, []);

  const show = pastHero && !formVisible;

  return (
    <div
      aria-hidden={!show}
      className={`fixed inset-x-0 bottom-0 z-40 border-t border-cream/10 bg-navy-deep/95 px-4 py-3 backdrop-blur transition-all duration-300 md:hidden ${
        show
          ? "translate-y-0 opacity-100"
          : "pointer-events-none translate-y-full opacity-0"
      }`}
    >
      <button
        type="button"
        onClick={scrollToForm}
        className="w-full rounded-full bg-orange px-6 py-3 text-sm font-semibold text-navy transition-colors hover:bg-orange-light"
      >
        Recevoir le programme détaillé
      </button>
    </div>
  );
}
