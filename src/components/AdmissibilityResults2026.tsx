import { useRef, useEffect } from 'react';
import { motion, useInView, useMotionValue, useSpring, useTransform } from 'framer-motion';
import weidSymbol from '@/assets/weid-logo-symbol-white.svg';
import bgPhoto from '@/assets/campus-working-1.jpg';

interface Stat {
  value: number;
  suffix: string;
  label: React.ReactNode;
}

const stats: Stat[] = [
  { value: 54, suffix: '%', label: <>des carrés formés deux ans à WeiD admissibles au <strong>TOP 3</strong></> },
  { value: 64, suffix: '%', label: <>des étudiants de la promotion admissibles au <strong>TOP 5</strong></> },
  { value: 41, suffix: '%', label: <>des étudiants de la promotion admissibles au <strong>TOP 3</strong></> },
  { value: 16, suffix: '%', label: <>d'admissibles à <strong>HEC</strong></> },
  { value: 100, suffix: '%', label: <>des préparationnaires déclarés au concours</> },
];

const AnimatedNumber = ({ value, suffix, isInView }: { value: number; suffix: string; isInView: boolean }) => {
  const motionValue = useMotionValue(0);
  const spring = useSpring(motionValue, { damping: 30, stiffness: 80, mass: 1 });
  const display = useTransform(spring, (v) => `${Math.round(v)}${suffix}`);

  useEffect(() => {
    if (isInView) {
      const t = setTimeout(() => motionValue.set(value), 100);
      return () => clearTimeout(t);
    } else {
      motionValue.set(0);
    }
  }, [isInView, value, motionValue]);

  return <motion.span>{display}</motion.span>;
};

export const AdmissibilityResults2026 = () => {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-80px' });

  return (
    <section
      ref={ref}
      className="relative bg-section-dark-bg text-section-dark-fg py-16 md:py-24 overflow-hidden"
      aria-label="Résultats d'admissibilité 2026"
    >
      {/* Background photo with dark overlay */}
      <div className="absolute inset-0 z-0" aria-hidden="true">
        <img
          src={bgPhoto}
          alt=""
          className="w-full h-full object-cover opacity-25"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-section-dark-bg/90 via-section-dark-bg/75 to-section-dark-bg/95" />
      </div>

      <div className="container mx-auto px-6 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center max-w-3xl mx-auto mb-12 md:mb-16"
        >
          <span className="inline-block text-primary font-semibold text-sm md:text-base uppercase tracking-[0.2em] mb-4">
            Concours ECG 2026
          </span>
          <h2 className="text-3xl md:text-5xl font-serif font-bold text-section-dark-fg">
            Nos résultats d'<span className="text-primary">admissibilité</span>
          </h2>
        </motion.div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-x-6 gap-y-12 md:gap-x-10 md:gap-y-14 max-w-5xl mx-auto">
          {stats.map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: 0.1 + i * 0.08 }}
              className="text-center flex flex-col items-center"
            >
              <div
                className="text-6xl md:text-7xl lg:text-8xl font-display font-extrabold tracking-tight leading-none mb-4 tabular-nums bg-gradient-to-b from-primary via-primary to-primary/70 bg-clip-text text-transparent"
                style={{
                  filter: 'drop-shadow(0 1px 2px hsl(var(--primary) / 0.15))',
                }}
              >
                <AnimatedNumber value={stat.value} suffix={stat.suffix} isInView={isInView} />
              </div>
              <p className="text-sm md:text-base text-section-dark-fg/85 leading-snug max-w-[240px]">
                {stat.label}
              </p>
            </motion.div>
          ))}
        </div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7, delay: 0.6 }}
          className="mt-16 md:mt-24 max-w-3xl mx-auto"
        >
          <div className="relative border-t border-section-dark-fg/15 pt-10 md:pt-12">
            <div className="absolute left-1/2 -translate-x-1/2 -top-7 bg-section-dark-bg px-4">
              <img
                src={weidSymbol}
                alt="WeiD"
                className="h-10 w-10 opacity-90"
                loading="lazy"
              />
            </div>
            <p className="text-center text-base md:text-lg leading-relaxed text-section-dark-fg/85 italic font-serif">
              Dès son lancement, WeiD a été la <strong className="text-section-dark-fg not-italic">seule</strong> prépa privée hors contrat à rompre avec les systèmes de « double marques », « candidats libres » ou « classes probatoires ».
            </p>
            <div className="mt-6 space-y-2 text-center text-sm md:text-base text-section-dark-fg/75">
              <p>Nous ne recrutons pas des statistiques.</p>
              <p>Nous ne nous débarrassons pas de premières années « encombrantes » pour gonfler nos résultats.</p>
              <p className="text-section-dark-fg font-medium">Nous n'avons jamais eu qu'un seul nom.</p>
            </div>
            <p className="mt-8 text-center text-base md:text-lg text-primary font-semibold">
              Et si la prochaine ligne de ces résultats, c'était la vôtre&nbsp;?
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
};

export default AdmissibilityResults2026;
