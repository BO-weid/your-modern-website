import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';
import brochuresFan from '@/assets/brochures-fan-transparent.png';

export const BrochuresSection = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-100px' });

  return (
    <section className="py-12 md:py-16 bg-section-light-bg" ref={ref}>
      <div className="container mx-auto px-6">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col lg:flex-row gap-8 items-center">
            {/* Image des brochures */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={isInView ? { opacity: 1, x: 0 } : {}}
              transition={{ duration: 0.6 }}
              className="flex-shrink-0"
            >
              <img 
                src={brochuresFan} 
                alt="Brochures des programmes WeiD" 
                className="w-64 md:w-80 drop-shadow-xl"
              />
            </motion.div>

            {/* Contenu texte et CTAs */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={isInView ? { opacity: 1, x: 0 } : {}}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="flex-1 text-center lg:text-left"
            >
              <h2 className="text-2xl md:text-3xl font-serif font-semibold text-section-light-fg mb-4">
                Télécharger la brochure de nos <span className="text-gradient">programmes</span>
              </h2>

              <div className="flex flex-wrap gap-3 justify-center lg:justify-start">
                <Button asChild size="default" className="group">
                  <Link to="/brochure?program=prepa-ecg">
                    Prépa ECG
                    <ArrowRight className="w-4 h-4 ml-2 transition-transform group-hover:translate-x-1" />
                  </Link>
                </Button>
                
                <Button asChild variant="outline" size="default" className="group border-navy-deep text-navy-deep hover:bg-navy-deep hover:text-white">
                  <Link to="/brochure?program=prepa-mpsi">
                    Prépa MPSI
                    <ArrowRight className="w-4 h-4 ml-2 transition-transform group-hover:translate-x-1" />
                  </Link>
                </Button>
                
                <Button asChild variant="outline" size="default" className="group border-primary text-primary hover:bg-primary hover:text-white">
                  <Link to="/brochure?program=school-talents">
                    WeiD School Talents
                    <ArrowRight className="w-4 h-4 ml-2 transition-transform group-hover:translate-x-1" />
                  </Link>
                </Button>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
};
