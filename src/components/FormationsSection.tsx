import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import campusWorking2 from '@/assets/campus-working-2.jpg';
import campusBlackboard2 from '@/assets/campus-blackboard-2.jpg';
import talentsWeidStudents from '@/assets/talents-weid-students.png';

const formations = [
  {
    title: 'WeiD Prépa ECG',
    subtitle: 'Classes Préparatoires Économiques',
    description: 'La Classe Préparatoire ECG où étudier n\'a plus la même signification. Une des meilleures de France en seulement trois ans d\'existence.',
    highlight: '35% Top 3',
    link: '/formations/prepa-ecg',
    image: campusWorking2,
  },
  {
    title: 'WeiD Prépa MPSI/MP',
    subtitle: 'Classes Préparatoires Scientifiques',
    description: 'Une Classe Préparatoire à effectif réduit (28 étudiants max) pour un accompagnement sur mesure par un corps professoral d\'exception.',
    highlight: '28 max.',
    link: '/formations/prepa-mpsi',
    image: campusBlackboard2,
  },
  {
    title: 'WeiD School Talents',
    subtitle: 'Bachelor Artistes & Sportifs',
    description: 'Le Bachelor d\'un nouveau genre, entièrement dédié aux artistes et sportifs de haut niveau.',
    highlight: 'L\'école',
    link: '/formations/weid-school-talents',
    image: talentsWeidStudents,
  },
];

export const FormationsSection = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-100px' });

  return (
    <section id="formations" className="py-24 md:py-32 bg-navy-deep" ref={ref}>
      <div className="container mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
          className="text-center mb-16"
        >
          <span className="text-sm uppercase tracking-[0.2em] text-white/60 font-medium">Un temps d'avance</span>
          <h2 className="text-4xl md:text-5xl lg:text-6xl font-serif font-semibold tracking-tight text-white mt-4">
            Nos <span className="text-primary">Formations</span>
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {formations.map((formation, index) => (
            <motion.div
              key={formation.title}
              initial={{ opacity: 0, y: 40 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: 0.2 + index * 0.15 }}
              className="group relative"
            >
              <Link to={formation.link} className="block h-full">
                <div className="bg-section-light-bg rounded-3xl h-full flex flex-col hover-lift overflow-hidden shadow-lg">
                  {/* Image */}
                  <div className="relative h-48 overflow-hidden">
                    <img 
                      src={formation.image} 
                      alt={formation.title}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-section-light-bg to-transparent" />
                    {/* Badge */}
                    <div className="absolute top-4 right-4">
                      <span className="px-3 py-1 rounded-full text-xs font-semibold bg-primary text-primary-foreground">
                        {formation.highlight}
                      </span>
                    </div>
                  </div>

                  <div className="p-8 flex-1 flex flex-col">
                    {/* Content */}
                    <div className="flex-1">
                      <p className="text-primary text-sm font-medium mb-2">{formation.subtitle}</p>
                      <h3 className="text-2xl font-serif font-semibold text-navy-deep mb-4">
                        {formation.title}
                      </h3>
                      <p className="text-navy-deep/70 leading-relaxed mb-6">
                        {formation.description}
                      </p>
                    </div>

                    {/* CTA */}
                    <Button variant="ghost" className="justify-start p-0 h-auto text-primary group/btn">
                      En savoir plus
                      <ArrowRight className="w-4 h-4 ml-2 transition-transform group-hover/btn:translate-x-1" />
                    </Button>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
