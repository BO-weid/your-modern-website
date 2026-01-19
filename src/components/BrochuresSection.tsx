import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';
import brochuresFan from '@/assets/brochures-fan.png';

export const BrochuresSection = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-100px' });

  return (
    <section className="py-20 md:py-28 bg-section-light-bg" ref={ref}>
      <div className="container mx-auto px-6">
        <div className="max-w-6xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Image des brochures */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={isInView ? { opacity: 1, x: 0 } : {}}
              transition={{ duration: 0.8 }}
              className="flex justify-center"
            >
              <img 
                src={brochuresFan} 
                alt="Brochures des programmes WeiD" 
                className="w-full max-w-md lg:max-w-lg drop-shadow-2xl"
              />
            </motion.div>

            {/* Contenu texte et CTAs */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              animate={isInView ? { opacity: 1, x: 0 } : {}}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="text-center lg:text-left"
            >
              <span className="text-sm uppercase tracking-[0.2em] text-primary font-medium">
                Documentation
              </span>
              <h2 className="text-3xl md:text-4xl lg:text-5xl font-serif font-semibold text-section-light-fg mt-4 mb-6">
                Télécharger la brochure de nos <span className="text-gradient">programmes</span>
              </h2>
              <p className="text-section-light-muted text-lg mb-8">
                Découvrez en détail nos formations, nos méthodes pédagogiques et les témoignages de nos étudiants.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
                <Button asChild variant="default" size="lg" className="group">
                  <Link to="/brochure?program=prepa-ecg">
                    Brochure Prépa ECG
                    <ArrowRight className="w-4 h-4 ml-2 transition-transform group-hover:translate-x-1" />
                  </Link>
                </Button>
                
                <Button asChild variant="outline" size="lg" className="group border-navy-deep text-navy-deep hover:bg-navy-deep hover:text-white">
                  <Link to="/brochure?program=prepa-mpsi">
                    Brochure Prépa MPSI
                    <ArrowRight className="w-4 h-4 ml-2 transition-transform group-hover:translate-x-1" />
                  </Link>
                </Button>
                
                <Button asChild variant="outline" size="lg" className="group border-primary text-primary hover:bg-primary hover:text-white">
                  <Link to="/brochure?program=school-talents">
                    Brochure School Talents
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
