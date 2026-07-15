import { useEffect, useRef, useState } from "react";
import { SectionHeading } from "@/components/ascension/ui";

/*
  ====================================================================
  APERÇU PLATEFORME — DISSERTATION (/preview-dissertation)
  Bouton « Aperçu plateforme » de la section dissertation (ESH/HGG) des
  Matières. On embarque tel quel le standalone HTML géopolitique fourni
  (carte mentale « La Chine », notions au clic, dépôt de plan).

  Le HTML est calé à 1280px (pixel-perfect, responsive non fait côté HTML).
  Pour éviter le défilement horizontal (demande Bénédicte), on MET À L'ÉCHELLE
  l'iframe pour qu'elle tienne dans la largeur disponible → seul le défilement
  vertical subsiste. Largeur élargie (jusqu'à ~1280px, sans agrandissement
  au-delà pour rester net). Hauteur mesurée sur le contenu réel (même origine).
  Filigrane « simplifié & non contractuel ».
  ====================================================================
*/

const DESIGN_W = 1280;

function GeoPreviewFrame() {
  const measureRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLIFrameElement>(null);
  const aliveRef = useRef(true);
  const [avail, setAvail] = useState(DESIGN_W);
  const [contentH, setContentH] = useState(820);

  // Largeur disponible → facteur d'échelle (jamais d'agrandissement au-delà de 1)
  useEffect(() => {
    aliveRef.current = true;
    const el = measureRef.current;
    if (!el) return;
    const update = () => {
      if (aliveRef.current) setAvail(el.clientWidth);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => {
      aliveRef.current = false;
      ro.disconnect();
    };
  }, []);

  const scale = Math.min(1, avail / DESIGN_W);

  // À la charge : on neutralise le centrage plein écran du standalone pour que
  // la hauteur du document reflète le contenu réel, puis on la mesure.
  const handleLoad = () => {
    const doc = frameRef.current?.contentDocument;
    if (!doc) return;
    const style = doc.createElement("style");
    style.textContent =
      "html,body{min-height:0!important;height:auto!important;display:block!important;}";
    doc.head?.appendChild(style);
    const measure = () => {
      if (!aliveRef.current) return;
      const h = Math.max(
        doc.documentElement?.scrollHeight ?? 0,
        doc.body?.scrollHeight ?? 0,
      );
      if (h > 40) setContentH(h);
    };
    measure();
    // Le bundler / les polices peuvent finir de poser la mise en page après coup.
    window.setTimeout(measure, 350);
    window.setTimeout(measure, 1000);
  };

  return (
    <div ref={measureRef} className="w-full">
      <div
        className="mx-auto overflow-hidden rounded-2xl bg-white shadow-xl ring-1 ring-navy/10"
        style={{ width: DESIGN_W * scale, height: contentH * scale }}
      >
        <iframe
          ref={frameRef}
          onLoad={handleLoad}
          src="/ascension/apercu/dissertation-geopolitique.html"
          title="Aperçu de l'espace dissertation — géopolitique (La Chine)"
          scrolling="no"
          loading="lazy"
          style={{
            width: DESIGN_W,
            height: contentH,
            transform: `scale(${scale})`,
            transformOrigin: "top left",
            border: 0,
            display: "block",
          }}
        />
      </div>
    </div>
  );
}

export default function PreviewDissertationPage() {
  return (
    <div className="min-h-screen bg-cream py-20 text-navy md:py-28">
      <div className="mx-auto max-w-3xl px-6">
        <SectionHeading
          eyebrow="Aperçu plateforme"
          title="Votre espace dissertation"
          subtitle="Un exemple en géopolitique (HGG) : la carte mentale du chapitre, les notions clés dévoilées au clic, et l'espace où vous déposez votre plan. La même logique vaut en ESH."
          align="center"
          tone="cream"
        />
      </div>

      <div className="mx-auto mt-12 w-full max-w-[1360px] px-4 md:px-6">
        <GeoPreviewFrame />

        {/* Filigrane « simplifié & non contractuel » — discret, en bas */}
        <p
          aria-hidden="true"
          className="pointer-events-none mt-3 text-center text-[0.7rem] italic tracking-wide text-navy/35"
        >
          Aperçu simplifié et non contractuel — le contenu réellement disponible
          est plus complet, et l&apos;interface définitive peut évoluer.
        </p>
      </div>
    </div>
  );
}
