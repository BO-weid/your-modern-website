import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';
import { ArrowRight, GraduationCap, FlaskConical, Music } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';

const formations = [
  {
    icon: GraduationCap,
    title: 'WeiD Prépa ECG',
    subtitle: 'Classes Préparatoires Économiques',
    description: 'La Classe Préparatoire ECG où étudier n\'a plus la même signification. Une des meilleures de France avec 95% d\'admis au Top 7.',
    highlight: '95% Top 7',
    color: 'from-primary to-gold-light',
    link: '/formations/prepa-ecg',
  },
  {
    icon: FlaskConical,
    title: 'WeiD Prépa MPSI/MP2I',
    subtitle: 'Classes Préparatoires Scientifiques',
    description: 'La nouvelle Classe Préparatoire MPSI/MP2I à effectifs réduits (24 étudiants) pour un accompagnement sur-mesure.',
    highlight: '24 max',
    color: 'from-blue-500 to-cyan-400',
    link: '/formations/prepa-mpsi',
  },
  {
    icon: Music,
    title: 'WeiD School Talents',
    subtitle: 'Bachelor Artistes & Sportifs',
    description: 'Le Bachelor d\'un nouveau genre, entièrement dédié aux artistes et sportifs de haut niveau.',
    highlight: 'Unique',
    color: 'from-purple-500 to-pink-400',
    link: '/formations/school-talents',
  },
];

export const FormationsSection = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-100px' });

  return (
    <section id="formations" className="py-24 md:py-32 bg-secondary/30" ref={ref}>
      <div className="container mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
          className="text-center mb-16"
        >
          <span className="section-subheading">Un temps d'avance</span>
          <h2 className="section-heading mt-4">
            Nos <span className="text-gradient">Formations</span>
          </h2>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {formations.map((formation, index) => (
            <motion.div
              key={formation.title}
              initial={{ opacity: 0, y: 40 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: 0.2 + index * 0.15 }}
              className="group relative"
            >
              <Link to={formation.link} className="block h-full">
                <div className="glass-card rounded-3xl p-8 h-full flex flex-col hover-lift overflow-hidden">
                  {/* Gradient decoration */}
                  <div 
                    className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${formation.color} opacity-10 blur-3xl group-hover:opacity-20 transition-opacity`} 
                  />
                  
                  {/* Badge */}
                  <div className="absolute top-6 right-6">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold bg-gradient-to-r ${formation.color} text-background`}>
                      {formation.highlight}
                    </span>
                  </div>

                  {/* Icon */}
                  <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${formation.color} flex items-center justify-center mb-6`}>
                    <formation.icon className="w-7 h-7 text-background" />
                  </div>

                  {/* Content */}
                  <div className="flex-1">
                    <p className="text-primary text-sm font-medium mb-2">{formation.subtitle}</p>
                    <h3 className="text-2xl font-serif font-semibold text-foreground mb-4">
                      {formation.title}
                    </h3>
                    <p className="text-foreground/60 leading-relaxed mb-6">
                      {formation.description}
                    </p>
                  </div>

                  {/* CTA */}
                  <Button variant="ghost" className="justify-start p-0 h-auto text-primary group/btn">
                    En savoir plus
                    <ArrowRight className="w-4 h-4 ml-2 transition-transform group-hover/btn:translate-x-1" />
                  </Button>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};
