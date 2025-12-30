import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';
import { Trophy } from 'lucide-react';

import talentsInesMedaille from '@/assets/talents-action/talents-ines-medaille.png';
import talentsCoursePodium from '@/assets/talents-action/talents-course-podium.jpg';
import talentsMartinKayak from '@/assets/talents-action/talents-martin-kayak.png';

const reussites = [
  {
    image: talentsInesMedaille,
    name: 'Inès',
    title: 'Championne de France de boxe',
    description: 'Étudiante en 1ère année WeiD Talents',
  },
  {
    image: talentsCoursePodium,
    name: 'Imad',
    title: 'Médaillé aux France de cross',
    description: 'Athlète de 800m, cross',
  },
  {
    image: talentsMartinKayak,
    name: 'Martin',
    title: 'Équipe de France de canoë-kayak',
    description: 'Champion national de slalom',
  },
];

export const TalentsReussitesSection = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-100px' });

  return (
    <section ref={ref} className="py-20 md:py-28">
      <div className="container mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
          className="text-center mb-16"
        >
          <span className="text-primary text-sm font-semibold tracking-wider uppercase flex items-center justify-center gap-2">
            <Trophy className="w-4 h-4" />
            Réussites
          </span>
          <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4">
            Nos talents <span className="text-primary">récompensés</span>
          </h2>
          <p className="text-foreground/60 max-w-2xl mx-auto mt-4">
            Des étudiants qui excellent dans leur discipline et brillent au plus haut niveau
          </p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-6">
          {reussites.map((item, index) => (
            <motion.div
              key={item.name}
              initial={{ opacity: 0, y: 30 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: index * 0.15 }}
              className="group relative h-[400px] md:h-[480px] rounded-3xl overflow-hidden"
            >
              <img
                src={item.image}
                alt={item.name}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              
              {/* Gradient overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent" />
              
              {/* Content */}
              <div className="absolute bottom-0 left-0 right-0 p-6 md:p-8">
                <div className="flex items-center gap-2 mb-2">
                  <Trophy className="w-5 h-5 text-primary" />
                  <span className="text-primary font-semibold text-sm">{item.title}</span>
                </div>
                <h3 className="text-2xl font-serif font-bold text-foreground mb-1">
                  {item.name}
                </h3>
                <p className="text-foreground/70 text-sm">
                  {item.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
