import { motion, useInView, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { useRef, useEffect } from 'react';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import campusWorking3 from '@/assets/campus-working-3.jpg';

interface AnimatedNumberProps {
  value: number;
  suffix?: string;
  isInView: boolean;
}

const AnimatedNumber = ({ value, suffix = '', isInView }: AnimatedNumberProps) => {
  const motionValue = useMotionValue(0);
  const springValue = useSpring(motionValue, { damping: 50, stiffness: 100 });
  const displayValue = useTransform(springValue, (v) => Math.round(v));
  
  useEffect(() => {
    if (isInView) {
      motionValue.set(value);
    }
  }, [isInView, value, motionValue]);

  return (
    <motion.span className="text-5xl md:text-6xl lg:text-7xl font-serif font-bold text-gradient">
      {useTransform(displayValue, (v) => `${v}${suffix}`)}
    </motion.span>
  );
};

const stats = [
  {
    value: 35,
    suffix: '%',
    label: 'Intégrés au Top 3',
    description: 'Moyenne sur 3 ans',
  },
  {
    value: 69,
    suffix: '%',
    label: 'Intégrés au Top 5',
    description: 'Moyenne sur 3 ans',
  },
  {
    value: 28,
    suffix: '',
    label: 'Étudiants maximum',
    description: 'Par classe',
  },
  {
    value: 100,
    suffix: '%',
    label: 'Étudiants inscrits sous un seul nom.',
    description: 'Unique dans le privé hors contrat',
  },
];

export const StatsSection = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-100px' });

  return (
    <section id="stats" className="py-24 md:py-32 relative overflow-hidden bg-section-light-bg" ref={ref}>
      {/* Background Image */}
      <div className="absolute inset-0">
        <img 
          src={campusWorking3} 
          alt="Étudiants WeiD" 
          className="w-full h-full object-cover opacity-15"
        />
      </div>
      {/* Background Effects */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-primary/5 rounded-full blur-3xl" />
      </div>

      <div className="container mx-auto px-6 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
          className="text-center mb-20"
        >
          <span className="text-sm uppercase tracking-[0.2em] text-section-light-muted font-medium">Nos résultats ECG</span>
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-semibold tracking-tight text-section-light-fg mt-4">
            WeiD en <span className="text-primary">chiffres</span>
          </h2>
        </motion.div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-4">
          {stats.map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 40 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: 0.1 * index }}
              className="text-center group"
            >
              <div className="relative">
                <span className="text-5xl md:text-6xl lg:text-7xl font-serif font-bold text-primary">
                  {stat.value}{stat.suffix}
                </span>
                {/* Glow effect on hover */}
                <div className="absolute inset-0 bg-primary/0 group-hover:bg-primary/10 blur-3xl transition-colors duration-500" />
              </div>
              <h3 className="text-lg font-semibold text-section-light-fg mt-4 mb-2">
                {stat.label}
              </h3>
              <p className="text-section-light-muted text-sm">
                {stat.description}
              </p>
            </motion.div>
          ))}
        </div>

        {/* CTA Button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.5 }}
          className="flex justify-center mt-12"
        >
          <Button variant="default" size="lg" asChild className="group">
            <Link to="/formations/prepa-ecg/resultats">
              Précision sur nos résultats
              <ArrowRight className="w-4 h-4 ml-2 transition-transform group-hover:translate-x-1" />
            </Link>
          </Button>
        </motion.div>
      </div>
    </section>
  );
};
