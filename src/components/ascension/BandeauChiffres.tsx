
/*
  Bandeau « chiffres » de l'accueil (CRÈME) — repris de l'esprit de la bannière
  chiffres du site principal weid.education. Trois colonnes :
    - gauche  : « 0 » contenu écrit par une IA sans connaître les sources ;
    - centre  : « 1ʳᵉ » prépa de France pour l'accompagnement (mis en avant) ;
    - droite  : « 0 » cours d'anciens professeurs revendus.
  Les deux « 0 » sont des zéros rhétoriques. Le « 1ʳᵉ » central est fixe lui
  aussi (plus de count-up : ce n'est plus un grand nombre qui défile).
  Stagger en fondu pour les trois colonnes via IntersectionObserver, et respect
  de prefers-reduced-motion. Aucune librairie d'animation.
*/

import { useEffect, useRef, useState } from "react";

export function BandeauChiffres() {
  const ref = useRef<HTMLElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const reveal = "transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]";
  const pose = shown ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0";

  return (
    <section ref={ref} className="border-y border-navy/10 bg-cream text-navy">
      <div className="mx-auto max-w-6xl px-6 py-14">
        <div className="grid items-center gap-10 text-center sm:grid-cols-3">
          {/* Zéro IA sans vérification (gauche) */}
          <div
            className={`${reveal} ${pose}`}
            style={{ transitionDelay: shown ? "0ms" : "0ms" }}
          >
            <p className="font-display text-4xl text-orange-deep">0</p>
            <p className="mt-2 text-sm leading-relaxed text-navy/70">
              contenu écrit par une IA sans connaître les sources.
            </p>
          </div>

          {/* 1ʳᵉ prépa pour l'accompagnement (centre, mis en avant) */}
          <div
            className={`${reveal} ${pose} sm:scale-110`}
            style={{ transitionDelay: shown ? "120ms" : "0ms" }}
          >
            <p className="font-display text-5xl text-orange-deep md:text-6xl">
              1<span className="align-super text-3xl">ʳᵉ</span>
            </p>
            <p className="mt-2 text-sm leading-relaxed text-navy/70">
              prépa de France pour l&apos;accompagnement.
            </p>
          </div>

          {/* Zéro PI revendue (droite) */}
          <div
            className={`${reveal} ${pose}`}
            style={{ transitionDelay: shown ? "240ms" : "0ms" }}
          >
            <p className="font-display text-4xl text-orange-deep">0</p>
            <p className="mt-2 text-sm leading-relaxed text-navy/70">
              cours d&apos;anciens professeurs revendus par leurs étudiants.
            </p>
          </div>
        </div>

        {/* Phrase « esprit WeiD » qui relie les chiffres à notre ADN */}
        <p className="mx-auto mt-10 max-w-2xl text-center font-display text-lg leading-snug text-navy md:text-xl">
          La pédagogie s'apprend : transmettre un savoir-faire ne s'improvise pas. WeiD Ascension s'appuie sur les outils les plus modernes pour diffuser le savoir patiemment construit de nos professeurs
        </p>
      </div>
    </section>
  );
}
