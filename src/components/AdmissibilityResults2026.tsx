import { useRef, useEffect } from 'react';
import { motion, useInView, useMotionValue, useSpring, useTransform } from 'framer-motion';
import weidSymbol from '@/assets/weid-logo-symbol-white.svg';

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
  { value: 71, suffix: '%', label: <>des admissibles au TOP 3 n'avaient pas la mention Très Bien au baccalauréat</> },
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
      <div className="container mx-auto px-6">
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
              <div className="text-5xl md:text-6xl lg:text-7xl font-serif font-bold text-primary leading-none mb-4 tabular-nums">
                <AnimatedNumber value={stat.value} suffix={stat.suffix} isInView={isInView} />
              </div>
              <p className="text-sm md:text-base text-section-dark-fg/85 leading-snug max-w-[240px]">
                {stat.label}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default AdmissibilityResults2026;
