import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';
import weidElevesDrone from '@/assets/weid-classroom-professor.jpg';

export const AboutSection = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-100px' });

  return (
    <section id="about" className="py-24 md:py-32 relative overflow-hidden bg-section-light-bg" ref={ref}>
      {/* Background decoration */}
      <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-primary/5 to-transparent pointer-events-none" />
      
      <div className="container mx-auto px-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
          className="text-center mb-16"
        >
          <span className="text-sm uppercase tracking-[0.2em] text-section-light-muted font-medium">À propos</span>
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-semibold tracking-tight text-section-light-fg mt-4">
            Qui sommes-<span className="text-primary">nous</span> ?
          </h2>
        </motion.div>

        {/* Two-column layout: Navy card + Photo */}
        <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-stretch max-w-6xl mx-auto">
          {/* Left: Navy blue text card */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="bg-navy-deep rounded-2xl p-8 md:p-10 flex flex-col justify-center"
          >
            <div className="space-y-5 text-white/90">
              <p className="text-lg leading-relaxed">
                <strong className="text-white">WeiD</strong> est un groupe d'enseignement supérieur qui a fait de sa <strong className="text-white">classe préparatoire aux Grandes Écoles</strong> de Commerce 
                une des meilleures de France dès ses premières années d'existence.
              </p>
              <p className="text-lg leading-relaxed">
                En 2025, WeiD a créé sa première classe préparatoire scientifique (MPSI) à effectifs volontairement réduits.
              </p>
              <p className="text-lg leading-relaxed">
                En 2024, WeiD a créé <strong className="text-white">WeiD School Talents</strong>, un Bachelor d'un nouveau genre, 
                entièrement dédié aux <strong className="text-primary">artistes</strong> et <strong className="text-primary">sportifs de haut niveau</strong> désireux 
                de concilier une pratique artistique ou sportive de haut niveau et une formation académique d'excellence.
              </p>
              <p className="text-lg leading-relaxed">
                Intensité et émulation sont les maîtres-mots d'une équipe constituée pour renouer avec 
                une éducation <strong className="text-white">académiquement ambitieuse, humainement respectueuse, socialement responsable</strong>.
              </p>
            </div>
          </motion.div>

          {/* Right: Photo */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="relative rounded-2xl overflow-hidden min-h-[400px] lg:min-h-full"
          >
            <img 
              src={weidElevesDrone} 
              alt="Étudiants WeiD formant le logo sur la pelouse du domaine" 
              className="w-full h-full object-cover object-bottom absolute inset-0"
            />
          </motion.div>
        </div>
      </div>
    </section>
  );
};
