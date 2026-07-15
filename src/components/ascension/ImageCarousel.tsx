
/*
  Carrousel d'images — léger, sans librairie. Pensé MOBILE D'ABORD :
   - défilement au doigt (swipe gauche/droite) ;
   - avance automatique douce (fondu enchaîné), suspendue si l'utilisateur
     a demandé « moins d'animations » (prefers-reduced-motion) ;
   - flèches au survol sur desktop, pastilles cliquables.
  Reprend le cadre visuel de l'image « esprit WeiD » (coins arrondis, voile
  bas + légende incrustée avec la rose des vents).
*/

import { useEffect, useRef, useState } from "react";
import { CompassRose } from "@/components/ascension/CompassRose";

export type Slide = { src: string; alt: string };

export function ImageCarousel({
  slides,
  caption,
  aspect = "aspect-[3/4]",
}: {
  slides: Slide[];
  /** Légende incrustée en bas (avec la rose des vents). */
  caption?: string;
  aspect?: string;
}) {
  const [idx, setIdx] = useState(0);
  const [reduce, setReduce] = useState(false);
  const touchX = useRef<number | null>(null);
  const n = slides.length;

  useEffect(() => {
    setReduce(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  // Avance automatique : un setTimeout relancé à chaque changement d'index
  // (donc remis à zéro quand on navigue à la main).
  useEffect(() => {
    if (reduce || n <= 1) return;
    const t = setTimeout(() => setIdx((i) => (i + 1) % n), 5000);
    return () => clearTimeout(t);
  }, [idx, n, reduce]);

  const go = (d: number) => setIdx((i) => (i + d + n) % n);

  return (
    <div className="group relative overflow-hidden rounded-2xl shadow-xl ring-1 ring-navy/10">
      <div
        className={`relative w-full ${aspect}`}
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
        {slides.map((s, i) => (
          <img
            key={s.src}
            src={s.src}
            alt={i === idx ? s.alt : ""}
            aria-hidden={i === idx ? undefined : true}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ease-out ${
              i === idx ? "opacity-100" : "opacity-0"
            }`}
          />
        ))}

        {/* Voile bas : lisibilité de la légende */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-navy/75 via-navy/10 to-transparent"
        />

        {caption && (
          <div className="absolute bottom-5 left-5 right-5 flex items-center gap-3">
            <CompassRose
              variant="onDark"
              className="h-7 w-7 flex-none opacity-90"
            />
            <p className="text-sm font-medium leading-snug text-cream [text-shadow:0_1px_8px_rgba(9,26,41,0.6)]">
              {caption}
            </p>
          </div>
        )}

        {/* Flèches (desktop, révélées au survol) */}
        {n > 1 && (
          <>
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Image précédente"
              className="absolute left-3 top-1/2 hidden -translate-y-1/2 rounded-full bg-navy/45 p-2 text-cream opacity-0 backdrop-blur-sm transition hover:bg-navy/75 focus-visible:opacity-100 group-hover:opacity-100 md:block"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
                <path d="M15 18l-6-6 6-6" />
              </svg>
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Image suivante"
              className="absolute right-3 top-1/2 hidden -translate-y-1/2 rounded-full bg-navy/45 p-2 text-cream opacity-0 backdrop-blur-sm transition hover:bg-navy/75 focus-visible:opacity-100 group-hover:opacity-100 md:block"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
                <path d="M9 18l6-6-6-6" />
              </svg>
            </button>
          </>
        )}

        {/* Pastilles (en haut à droite pour ne pas heurter la légende) */}
        {n > 1 && (
          <div className="absolute right-4 top-4 flex gap-1.5">
            {slides.map((s, i) => (
              <button
                key={s.src}
                type="button"
                onClick={() => setIdx(i)}
                aria-label={`Aller à l'image ${i + 1}`}
                aria-current={i === idx}
                className={`h-2 rounded-full transition-all duration-300 ${
                  i === idx ? "w-5 bg-cream" : "w-2 bg-cream/45 hover:bg-cream/70"
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
