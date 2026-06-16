import { useEffect, useRef, useState } from 'react';
import { motion, useInView, useMotionValue, useSpring, useTransform } from 'framer-motion';

interface Stat {
  value: number;
  suffix: string;
  label: React.ReactNode;
}

const stats: Stat[] = [
  {
    value: 54,
    suffix: '%',
    label: (
      <>des carrés formés deux ans à WeiD admissibles au <strong>TOP 3</strong></>
    ),
  },
  {
    value: 41,
    suffix: '%',
    label: (
      <>des étudiants de la promotion admissibles au <strong>TOP 3</strong></>
    ),
  },
  {
    value: 16,
    suffix: '%',
    label: <>d'admissibles à <strong>HEC</strong></>,
  },
  {
    value: 64,
    suffix: '%',
    label: (
      <>des étudiants de la promotion admissibles au <strong>TOP 5</strong></>
    ),
  },
  {
    value: 71,
    suffix: '%',
    label: (
      <>des admissibles au TOP 3 n'avaient pas la mention Très Bien au baccalauréat</>
    ),
  },
  {
    value: 100,
    suffix: '%',
    label: <>des préparationnaires déclarés au concours</>,
  },
  {
    value: 90,
    suffix: '%',
    label: <>de première année passés en deuxième année</>,
  },
];

const AnimatedNumber = ({ value, suffix, isInView }: { value: number; suffix: string; isInView: boolean }) => {
  const motionValue = useMotionValue(0);
  const spring = useSpring(motionValue, { damping: 30, stiffness: 90, mass: 1 });
  const display = useTransform(spring, (v) => `${Math.round(v)}${suffix}`);

  useEffect(() => {
    motionValue.set(0);
    if (isInView) {
      const t = setTimeout(() => motionValue.set(value), 50);
      return () => clearTimeout(t);
    }
  }, [isInView, value, motionValue]);

  return <motion.span>{display}</motion.span>;
};

export const AdmissibilityResults2026 = () => {
  const [index, setIndex] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { margin: '-80px' });

  useEffect(() => {
    const id = setInterval(() => {
      setIndex((i) => (i + 1) % stats.length);
    }, 4500);
    return () => clearInterval(id);
  }, []);

  const current = stats[index];

  return (
    <section
      ref={ref}
      className="relative bg-section-dark-bg text-section-dark-fg py-12 md:py-16 overflow-hidden"
      aria-label="Résultats d'admissibilité 2026"
    >
      <div className="container mx-auto px-6">
        <div className="text-center mb-8">
          <span className="text-secondary font-semibold text-xs md:text-sm uppercase tracking-widest">
            Nos résultats d'admissibilité 2026
          </span>
        </div>

        <div className="relative max-w-4xl mx-auto min-h-[180px] md:min-h-[200px] flex items-center justify-center">
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.6 }}
            className="text-center"
          >
            <div className="text-6xl md:text-8xl lg:text-9xl font-serif font-bold text-primary leading-none mb-4">
              <AnimatedNumber value={current.value} suffix={current.suffix} isInView={isInView} />
            </div>
            <p className="text-base md:text-xl max-w-2xl mx-auto text-section-dark-fg/90">
              {current.label}
            </p>
          </motion.div>
        </div>

        {/* Dots */}
        <div className="flex justify-center gap-2 mt-8">
          {stats.map((_, i) => (
            <button
              key={i}
              onClick={() => setIndex(i)}
              aria-label={`Statistique ${i + 1}`}
              className={`h-1.5 rounded-full transition-all ${
                i === index ? 'w-8 bg-primary' : 'w-1.5 bg-section-dark-fg/30 hover:bg-section-dark-fg/50'
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default AdmissibilityResults2026;
