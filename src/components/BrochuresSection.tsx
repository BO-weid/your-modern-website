import { motion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';
import brochuresFan from '@/assets/brochures-fan-beige.jpg';

export const BrochuresSection = () => {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"]
  });

  // Animations parallax basées sur le scroll
  const imageY = useTransform(scrollYProgress, [0, 1], [60, -60]);
  const imageRotate = useTransform(scrollYProgress, [0, 0.5, 1], [-5, 0, 5]);
  const imageScale = useTransform(scrollYProgress, [0, 0.5, 1], [0.9, 1.05, 0.95]);
  const textY = useTransform(scrollYProgress, [0, 1], [40, -40]);
  const opacity = useTransform(scrollYProgress, [0, 0.2, 0.8, 1], [0.3, 1, 1, 0.3]);

  return (
    <section 
      ref={ref}
      className="py-16 md:py-20 overflow-hidden"
      style={{ backgroundColor: '#f0e6d8' }} // Couleur exacte du fond de l'image
    >
      <div className="container mx-auto px-6">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col lg:flex-row gap-10 items-center">
            {/* Image des brochures avec animations */}
            <motion.div
              style={{ 
                y: imageY, 
                rotate: imageRotate, 
                scale: imageScale,
                opacity 
              }}
              className="flex-shrink-0 relative"
            >
              {/* Ombre portée dynamique */}
              <motion.div 
                className="absolute inset-0 blur-2xl opacity-30 bg-navy-deep rounded-3xl"
                style={{ 
                  y: useTransform(scrollYProgress, [0, 1], [20, -20]),
                  scale: useTransform(scrollYProgress, [0, 0.5, 1], [0.8, 1, 0.8])
                }}
              />
              <img 
                src={brochuresFan} 
                alt="Brochures des programmes WeiD" 
                className="w-72 md:w-96 relative z-10 drop-shadow-2xl transition-transform duration-300 hover:scale-105"
              />
            </motion.div>

            {/* Contenu texte et CTAs */}
            <motion.div
              style={{ y: textY, opacity }}
              className="flex-1 text-center lg:text-left"
            >
              <motion.h2 
                className="text-2xl md:text-4xl font-serif font-semibold text-navy-deep mb-6"
                style={{
                  y: useTransform(scrollYProgress, [0, 1], [30, -30])
                }}
              >
                Télécharger la brochure de nos <span className="text-gradient">programmes</span>
              </motion.h2>

              <motion.div 
                className="flex flex-wrap gap-4 justify-center lg:justify-start"
                style={{
                  y: useTransform(scrollYProgress, [0, 1], [20, -20])
                }}
              >
                <Button asChild size="lg" className="group shadow-lg hover:shadow-xl transition-all duration-300">
                  <Link to="/brochure?program=prepa-ecg">
                    Prépa ECG
                    <ArrowRight className="w-4 h-4 ml-2 transition-transform group-hover:translate-x-2" />
                  </Link>
                </Button>
                
                <Button asChild variant="outline" size="lg" className="group border-2 border-navy-deep text-navy-deep hover:bg-navy-deep hover:text-white shadow-lg hover:shadow-xl transition-all duration-300">
                  <Link to="/brochure?program=prepa-mpsi">
                    Prépa MPSI
                    <ArrowRight className="w-4 h-4 ml-2 transition-transform group-hover:translate-x-2" />
                  </Link>
                </Button>
                
                <Button asChild variant="outline" size="lg" className="group border-2 border-primary text-primary hover:bg-primary hover:text-white shadow-lg hover:shadow-xl transition-all duration-300">
                  <Link to="/brochure?program=school-talents">
                    WeiD School Talents
                    <ArrowRight className="w-4 h-4 ml-2 transition-transform group-hover:translate-x-2" />
                  </Link>
                </Button>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
};
