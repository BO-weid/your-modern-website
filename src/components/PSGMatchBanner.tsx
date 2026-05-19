/**
 * Bandeau "Match PSG / rentrée JPO" — minimal, dégradé + texte.
 */
export const PSGMatchBanner = () => {
  const grainSvg = encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.35 0'/></filter><rect width='100%' height='100%' filter='url(#n)' opacity='0.6'/></svg>`
  );

  return (
    <div
      className="relative overflow-hidden rounded-2xl px-5 py-4 md:px-6 md:py-5 mb-4 text-white"
      style={{
        background:
          'radial-gradient(120% 140% at 0% 0%, #C73D8C 0%, #6B1F8C 32%, #2D1B7A 62%, #0F0E4D 100%)',
      }}
    >
      <div
        aria-hidden
        className="absolute inset-0 pointer-events-none mix-blend-overlay opacity-50"
        style={{ backgroundImage: `url("data:image/svg+xml;utf8,${grainSvg}")` }}
      />

      <div className="relative z-10">
        <p className="text-sm md:text-base font-semibold leading-snug">
          Votre rentrée se joue à{' '}
          <span className="font-bold" style={{ color: '#D4F542' }}>14h30</span>.{' '}
          Paris jouera la sienne à{' '}
          <span className="font-bold" style={{ color: '#FF8C42' }}>18h</span>.
        </p>

        <div className="mt-3 h-px w-full bg-white/15" />

        <p className="mt-2 text-xs md:text-sm italic text-white/70">
          On vous libère à 17h, promis. Allez Paris.
        </p>
      </div>
    </div>
  );
};

export default PSGMatchBanner;
