import { useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, useInView, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import weidSymbol from '@/assets/weid-logo-symbol-white.svg';
import bgPhoto from '@/assets/campus-working-1.jpg';

interface Stat {
  value: number;
  suffix: string;
  label: React.ReactNode;
}

const primaryStats: Stat[] = [
  { value: 54, suffix: '%', label: <>des deuxièmes années formés deux ans à WeiD admissibles au <strong className="text-primary font-bold underline decoration-primary/60 decoration-2 underline-offset-4">TOP 3</strong></> },
  { value: 41, suffix: '%', label: <>de tous les étudiants de la promotion admissibles au <strong className="text-primary font-bold underline decoration-primary/60 decoration-2 underline-offset-4">TOP 3</strong></> },
];

const secondaryStats: Stat[] = [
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
      className="relative bg-background py-16 md:py-24"
      aria-label="Résultats d'admissibilité 2026"
    >
      <div className="container mx-auto px-6">
        <div className="relative overflow-hidden rounded-2xl md:rounded-3xl bg-section-dark-bg text-section-dark-fg shadow-2xl ring-1 ring-section-dark-fg/10">
          {/* Background photo with dark overlay */}
          <div className="absolute inset-0 z-0" aria-hidden="true">
            <img
              src={bgPhoto}
              alt=""
              className="w-full h-full object-cover opacity-20"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-section-dark-bg/95 via-section-dark-bg/85 to-section-dark-bg/95" />
          </div>

          <div className="relative z-10 px-6 py-14 md:px-12 md:py-20 lg:px-16">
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

            {/* Primary stats — hero numbers */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-16 max-w-4xl mx-auto mb-14 md:mb-20">
              {primaryStats.map((stat, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  animate={isInView ? { opacity: 1, y: 0 } : {}}
                  transition={{ duration: 0.6, delay: 0.15 + i * 0.1 }}
                  className="text-center flex flex-col items-center"
                >
                  <div
                    className="text-7xl md:text-8xl lg:text-9xl font-display font-extrabold tracking-tight leading-none mb-5 tabular-nums bg-gradient-to-b from-primary via-primary to-primary/70 bg-clip-text text-transparent"
                    style={{ filter: 'drop-shadow(0 2px 4px hsl(var(--primary) / 0.2))' }}
                  >
                    <AnimatedNumber value={stat.value} suffix={stat.suffix} isInView={isInView} />
                  </div>
                  <p className="text-base md:text-lg text-section-dark-fg/90 leading-snug max-w-[280px]">
                    {stat.label}
                  </p>
                </motion.div>
              ))}
            </div>

            {/* Secondary stats — smaller */}
            <div className="grid grid-cols-2 gap-6 md:gap-10 max-w-2xl mx-auto mb-12 md:mb-14 pt-8 border-t border-section-dark-fg/10">
              {secondaryStats.map((stat, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 15 }}
                  animate={isInView ? { opacity: 1, y: 0 } : {}}
                  transition={{ duration: 0.5, delay: 0.4 + i * 0.08 }}
                  className="text-center flex flex-col items-center"
                >
                  <div className="text-3xl md:text-4xl font-display font-bold text-primary/90 tabular-nums mb-2">
                    <AnimatedNumber value={stat.value} suffix={stat.suffix} isInView={isInView} />
                  </div>
                  <p className="text-xs md:text-sm text-section-dark-fg/75 leading-snug max-w-[220px]">
                    {stat.label}
                  </p>
                </motion.div>
              ))}
            </div>

            {/* CTA link to full results */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: 0.6 }}
              className="text-center mb-14 md:mb-16"
            >
              <Link
                to="/formations/prepa-ecg/resultats"
                className="inline-flex items-center gap-2 text-primary hover:text-primary/80 font-semibold text-sm md:text-base transition-colors group"
              >
                Voir tous nos résultats
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </motion.div>

            {/* Compact closing paragraph */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.7, delay: 0.7 }}
              className="max-w-2xl mx-auto"
            >
              <div className="relative border-t border-section-dark-fg/15 pt-8">
                <div className="absolute left-1/2 -translate-x-1/2 -top-5 bg-section-dark-bg px-3">
                  <img src={weidSymbol} alt="WeiD" className="h-8 w-8 opacity-90" loading="lazy" />
                </div>
                <p className="text-center text-sm md:text-base leading-relaxed text-section-dark-fg/85 italic font-serif">
                  Dès son lancement, WeiD a été la <strong className="text-section-dark-fg not-italic">seule</strong> prépa privée hors contrat à rompre avec les « doubles marques », « candidats libres » et « classes probatoires ». Nous ne recrutons pas des statistiques.
                </p>
                <p className="mt-5 text-center text-base md:text-lg text-primary font-semibold">
                  Et si la prochaine ligne, c'était la vôtre&nbsp;?
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AdmissibilityResults2026;
