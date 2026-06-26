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
    value: 65,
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
    <section id="stats" className="py-12 md:py-16 relative overflow-hidden bg-section-light-bg" ref={ref}>
      {/* Background Image */}
      <div className="absolute inset-0">
        <img 
          src={campusWorking3} 
          alt="Étudiants WeiD" 
          className="w-full h-full object-cover opacity-10"
        />
      </div>

      <div className="container mx-auto px-6 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-8"
        >
          <h2 className="text-2xl md:text-3xl font-semibold tracking-tight text-section-light-fg">
            WeiD Prépa en <span className="text-primary">chiffres</span>
          </h2>
        </motion.div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
          {stats.map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.4, delay: 0.1 * index }}
              className="text-center"
            >
              <span
                className="block text-6xl md:text-7xl lg:text-8xl font-display font-extrabold tracking-tight leading-none text-primary tabular-nums"
                style={{ textShadow: '0 1px 2px hsl(var(--primary) / 0.18)' }}
              >
                {stat.value}{stat.suffix}
              </span>
              <h3 className="text-sm md:text-base font-medium text-section-light-fg mt-2">
                {stat.label}
              </h3>
            </motion.div>
          ))}
        </div>

        {/* CTA Button */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.4, delay: 0.5 }}
          className="flex justify-center mt-8"
        >
          <Button variant="default" size="default" asChild className="group">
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
