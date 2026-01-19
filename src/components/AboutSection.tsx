import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';
import weidElevesDrone from '@/assets/weid-eleves-drone.jpg';

export const AboutSection = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-100px' });

  return (
    <section id="about" className="py-24 md:py-32 relative overflow-hidden bg-section-light-bg" ref={ref}>
      {/* Background decoration */}
      <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-primary/5 to-transparent pointer-events-none" />
      
      <div className="container mx-auto px-6">
        <div className="max-w-4xl mx-auto">
          {/* Content */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.8 }}
            className="text-center"
          >
            <span className="text-sm uppercase tracking-[0.2em] text-section-light-muted font-medium">À propos</span>
            <h2 className="text-4xl md:text-5xl lg:text-6xl font-semibold tracking-tight text-section-light-fg mt-4 mb-6">
              Qui sommes-<span className="text-primary">nous</span> ?
            </h2>
            <div className="space-y-6 text-section-light-muted text-left">
              <p className="text-lg leading-relaxed">
                <strong className="text-section-light-fg">WeiD</strong> – le plus ancien terme pour désigner la « connaissance », 
                est un établissement d'enseignement supérieur qui a fait de sa <strong className="text-section-light-fg">classe préparatoire aux Grandes Écoles</strong> de Commerce 
                une des meilleures de France dès ses premières années d'existence.
              </p>
              
              {/* Photo intégrée au texte */}
              <div className="relative aspect-[21/9] rounded-xl overflow-hidden my-8 shadow-lg">
                <img 
                  src={weidElevesDrone} 
                  alt="Étudiants WeiD formant le logo sur la pelouse du domaine" 
                  className="w-full h-full object-cover object-bottom"
                />
              </div>
              
              <p className="text-lg leading-relaxed">
                En 2025, WeiD a créé sa première classe préparatoire scientifique (MPSI) à effectifs volontairement réduits.
              </p>
              <p className="text-lg leading-relaxed">
                En 2024, WeiD a créé <strong className="text-section-light-fg">WeiD School Talents</strong>, un Bachelor d'un nouveau genre, 
                entièrement dédié aux <strong className="text-section-light-fg">artistes</strong> et <strong className="text-section-light-fg">sportifs de haut niveau</strong> désireux 
                de concilier une pratique artistique ou sportive de haut niveau et une formation académique d'excellence.
              </p>
              <p className="text-lg leading-relaxed">
                Intensité et émulation sont les maîtres-mots d'une équipe constituée pour renouer avec 
                une éducation <strong className="text-section-light-fg">académiquement ambitieuse, humainement respectueuse, socialement responsable</strong>.
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
