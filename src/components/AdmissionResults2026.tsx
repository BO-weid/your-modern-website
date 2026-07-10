import { useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, useInView, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import weidSymbol from '@/assets/weid-logo-symbol-transparent-white.png';
import bgPhoto from '@/assets/campus-working-1.jpg';

interface Stat {
  value: number;
  suffix: string;
  decimals?: number;
  label: React.ReactNode;
  tone?: 'primary' | 'white';
}

const primaryStats: Stat[] = [
  { value: 46, suffix: '%', tone: 'white', label: <>des deuxièmes années formés deux ans à WeiD admis au <strong className="text-primary font-bold underline decoration-primary/60 decoration-2 underline-offset-4">TOP 3</strong></> },
  { value: 38, suffix: '%', tone: 'primary', label: <>de tous les étudiants de la promotion admis au <strong className="text-primary font-bold underline decoration-primary/60 decoration-2 underline-offset-4">TOP 3</strong></> },
];

const secondaryStats: Stat[] = [
  { value: 93.8, suffix: '%', decimals: 1, tone: 'primary', label: <>des admissibles au <strong>TOP 3</strong> y ont été admis après nos préparations aux oraux</> },
  { value: 100, suffix: '%', tone: 'white', label: <>des préparationnaires déclarés au concours</> },
];

const AnimatedNumber = ({ value, suffix, decimals = 0, isInView }: { value: number; suffix: string; decimals?: number; isInView: boolean }) => {
  const motionValue = useMotionValue(0);
  const spring = useSpring(motionValue, { damping: 30, stiffness: 80, mass: 1 });
  const display = useTransform(spring, (v) => `${v.toFixed(decimals).replace('.', ',')}${suffix}`);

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

export const AdmissionResults2026 = () => {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-80px' });

  return (
    <section
      ref={ref}
      className="relative bg-background py-16 md:py-24"
      aria-label="Résultats d'admission 2026"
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
                Nos résultats d'<span className="text-primary">admission</span>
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
                    className={`text-7xl md:text-8xl lg:text-9xl font-display font-extrabold tracking-tight leading-none mb-5 tabular-nums ${
                      stat.tone === 'white'
                        ? 'text-white'
                        : 'bg-gradient-to-b from-primary via-primary to-primary/70 bg-clip-text text-transparent'
                    }`}
                    style={
                      stat.tone === 'white'
                        ? { filter: 'drop-shadow(0 2px 10px rgba(0,0,0,0.35))' }
                        : { filter: 'drop-shadow(0 2px 4px hsl(var(--primary) / 0.2))' }
                    }
                  >
                    <AnimatedNumber value={stat.value} suffix={stat.suffix} decimals={stat.decimals} isInView={isInView} />
                  </div>
                  <p className="text-lg md:text-xl text-section-dark-fg/90 leading-snug max-w-[320px]">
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
                  <div className={`text-5xl md:text-6xl font-display font-bold tabular-nums mb-2 ${stat.tone === 'white' ? 'text-white' : 'text-primary/90'}`}>
                    <AnimatedNumber value={stat.value} suffix={stat.suffix} decimals={stat.decimals} isInView={isInView} />
                  </div>
                  <p className="text-sm md:text-base text-section-dark-fg/80 leading-snug max-w-[240px]">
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
                className="group inline-flex items-center gap-2 rounded-full border-[1.5px] border-primary/55 bg-primary/[0.06] px-7 py-3.5 text-primary font-bold text-sm md:text-base transition-colors hover:bg-primary hover:text-background"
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
              className="max-w-3xl mx-auto"
            >
              <div className="relative border-t border-section-dark-fg/15 pt-8">
                <div className="absolute left-1/2 -translate-x-1/2 -top-6 bg-background px-3">
                  <img src={weidSymbol} alt="WeiD" className="h-11 w-11" loading="lazy" />
                </div>
                <p className="text-center text-base md:text-lg leading-relaxed text-section-dark-fg/90 font-serif">
                  Nous formons ceux que nous recrutons : pour certains, la prépa est un « business de classement » : nombre absolu d'admis sans indiquer le nombre de candidats présentés, « doubles marques », « candidats libres » et « classes probatoires »… WeiD est la <strong className="text-primary font-semibold">seule</strong> classe préparatoire privée qui n'a jamais eu recours à ces pratiques.
                </p>
                <p className="mt-5 text-center text-base md:text-lg text-primary font-semibold">
                  Et si la prochaine ligne, c'était la vôtre&nbsp;?
                </p>
                <p className="mt-4 text-center text-sm md:text-base text-section-dark-fg/75">
                  Découvrez{' '}
                  <Link
                    to="/vision-pedagogique"
                    className="text-primary font-semibold underline decoration-primary/50 underline-offset-4 transition-colors hover:decoration-primary"
                  >
                    la pédagogie qui rend ces résultats possibles
                  </Link>
                  .
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AdmissionResults2026;
