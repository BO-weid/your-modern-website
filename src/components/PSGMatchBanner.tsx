/**
 * Bandeau décoratif "Match PSG / rentrée JPO" — à placer au-dessus de la carte JPO.
 * Pas de lien, pas d'animation. Purement visuel.
 */
export const PSGMatchBanner = () => {
  // SVG grain encodé pour une texture subtile
  const grainSvg = encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.35 0'/></filter><rect width='100%' height='100%' filter='url(#n)' opacity='0.6'/></svg>`
  );

  return (
    <div
      className="relative overflow-hidden rounded-2xl px-6 py-5 md:px-8 md:py-6 mb-4 text-white"
      style={{
        background:
          'radial-gradient(120% 140% at 0% 0%, #C73D8C 0%, #6B1F8C 32%, #2D1B7A 62%, #0F0E4D 100%)',
      }}
    >
      {/* Grain */}
      <div
        aria-hidden
        className="absolute inset-0 pointer-events-none mix-blend-overlay opacity-50"
        style={{ backgroundImage: `url("data:image/svg+xml;utf8,${grainSvg}")` }}
      />

      {/* Cercle néon jaune-lime débordant en haut à droite */}
      <div
        aria-hidden
        className="absolute pointer-events-none"
        style={{
          top: '-90px',
          right: '-90px',
          width: '230px',
          height: '230px',
          borderRadius: '50%',
          border: '2px solid #D4F542',
          boxShadow:
            '0 0 24px rgba(212,245,66,0.55), inset 0 0 24px rgba(212,245,66,0.25)',
        }}
      />

      {/* Traits orange diagonaux décoratifs */}
      <div
        aria-hidden
        className="absolute pointer-events-none hidden sm:block"
        style={{
          top: '38%',
          right: '60px',
          width: '90px',
          height: '3px',
          background: '#FF8C42',
          transform: 'rotate(-22deg)',
          borderRadius: '2px',
          boxShadow: '0 0 10px rgba(255,140,66,0.6)',
        }}
      />
      <div
        aria-hidden
        className="absolute pointer-events-none hidden sm:block"
        style={{
          top: '52%',
          right: '30px',
          width: '60px',
          height: '3px',
          background: '#E85D3C',
          transform: 'rotate(-22deg)',
          borderRadius: '2px',
          boxShadow: '0 0 10px rgba(232,93,60,0.55)',
        }}
      />

      {/* Contenu */}
      <div className="relative z-10">
        <p
          className="text-[11px] md:text-xs font-semibold uppercase mb-3"
          style={{ color: '#D4F542', letterSpacing: '0.22em' }}
        >
          ◆ Samedi 30 mai 2026
        </p>

        <p className="text-lg md:text-2xl font-semibold leading-snug pr-20 sm:pr-32">
          Votre rentrée se joue à{' '}
          <span className="font-bold" style={{ color: '#D4F542' }}>14h30</span>.
          <br />
          Paris jouera la sienne à{' '}
          <span className="font-bold" style={{ color: '#FF8C42' }}>18h</span>.
        </p>

        <div className="mt-4 h-px w-full bg-white/15" />

        <p className="mt-3 text-sm italic text-white/70">
          On vous libère à 17h, promis. Allez Paris.
        </p>
      </div>
    </div>
  );
};

export default PSGMatchBanner;
