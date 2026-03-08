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

  // Animations parallax plus dynamiques
  const imageY = useTransform(scrollYProgress, [0, 0.5, 1], [120, 0, -120]);
  const imageRotate = useTransform(scrollYProgress, [0, 0.3, 0.5, 0.7, 1], [-12, -4, 0, 4, 12]);
  const imageScale = useTransform(scrollYProgress, [0, 0.5, 1], [0.7, 1.1, 0.7]);
  const imageX = useTransform(scrollYProgress, [0, 0.5, 1], [-50, 0, 50]);
  
  const textY = useTransform(scrollYProgress, [0, 0.5, 1], [80, 0, -80]);
  const textScale = useTransform(scrollYProgress, [0, 0.5, 1], [0.9, 1, 0.9]);
  
  const button1X = useTransform(scrollYProgress, [0, 0.5, 1], [-100, 0, 100]);
  const button2X = useTransform(scrollYProgress, [0, 0.5, 1], [-60, 0, 60]);
  const button3X = useTransform(scrollYProgress, [0, 0.5, 1], [-20, 0, 20]);

  return (
    <section 
      ref={ref}
      className="py-20 md:py-28 overflow-hidden"
      style={{ backgroundColor: '#EDE4D3' }}
    >
      <div className="container mx-auto px-6">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col items-center gap-8">
            {/* Image des brochures avec animations dynamiques */}
            <motion.div
              style={{ 
                y: imageY, 
                rotate: imageRotate, 
                scale: imageScale,
                x: imageX
              }}
              className="relative"
            >
              <img 
                src={brochuresFan} 
                alt="Brochures des programmes WeiD" 
                className="w-80 md:w-[500px] transition-transform duration-300 hover:scale-110 rounded-lg"
              />
            </motion.div>

            {/* Contenu texte et CTAs */}
            <motion.div
              style={{ y: textY, scale: textScale }}
              className="text-center"
            >
              <h2 className="text-2xl md:text-4xl font-serif font-semibold text-navy-deep mb-8">
                Télécharger la brochure de nos <span className="text-gradient">programmes</span>
              </h2>

              <div className="flex flex-wrap gap-4 justify-center">
                <motion.div style={{ x: button1X }}>
                  <Button asChild size="lg" className="group shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105">
                    <Link to="/brochure?program=prepa-ecg">
                      Prépa ECG
                      <ArrowRight className="w-4 h-4 ml-2 transition-transform group-hover:translate-x-2" />
                    </Link>
                  </Button>
                </motion.div>
                
                <motion.div style={{ x: button2X }}>
                  <Button asChild variant="outline" size="lg" className="group border-2 border-navy-deep text-navy-deep hover:bg-navy-deep hover:text-white shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105">
                    <Link to="/brochure?program=prepa-mpsi">
                      Prépa MPSI
                      <ArrowRight className="w-4 h-4 ml-2 transition-transform group-hover:translate-x-2" />
                    </Link>
                  </Button>
                </motion.div>
                
                <motion.div style={{ x: button3X }}>
                  <Button asChild variant="outline" size="lg" className="group border-2 border-primary text-primary hover:bg-primary hover:text-white shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105">
                    <Link to="/brochure?program=school-talents">
                      WeiD School Talents
                      <ArrowRight className="w-4 h-4 ml-2 transition-transform group-hover:translate-x-2" />
                    </Link>
                  </Button>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
};
