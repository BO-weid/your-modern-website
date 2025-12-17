import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';
import { Award, Users, BookOpen, Target } from 'lucide-react';
import campusWorking1 from '@/assets/campus-working-1.jpg';
import campusBlackboard1 from '@/assets/campus-blackboard-1.jpg';

const values = [
  {
    icon: Award,
    title: 'Excellence',
    description: 'Une des meilleures prépas de France dès ses premières années d\'existence',
  },
  {
    icon: Users,
    title: 'Bienveillance',
    description: 'Émulation sans humiliation, accompagnement personnalisé',
  },
  {
    icon: BookOpen,
    title: 'Exigence',
    description: 'Hardskills & softskills pour former aux défis de demain',
  },
  {
    icon: Target,
    title: 'Transparence',
    description: '100% des étudiants passent le concours sous le nom WeiD',
  },
];

export const AboutSection = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-100px' });

  return (
    <section id="about" className="py-24 md:py-32 relative overflow-hidden" ref={ref}>
      {/* Background decoration */}
      <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-primary/5 to-transparent pointer-events-none" />
      
      <div className="container mx-auto px-6">
        {/* Photos row */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
          className="grid md:grid-cols-2 gap-6 mb-16"
        >
          <div className="relative h-64 md:h-80 rounded-3xl overflow-hidden group">
            <img 
              src={campusWorking1} 
              alt="Étudiants en travail collectif" 
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background/60 to-transparent" />
          </div>
          <div className="relative h-64 md:h-80 rounded-3xl overflow-hidden group">
            <img 
              src={campusBlackboard1} 
              alt="Étudiant au tableau" 
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background/60 to-transparent" />
          </div>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Left Content */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.8 }}
          >
            <span className="section-subheading">À propos</span>
            <h2 className="section-heading mt-4 mb-6">
              Qui sommes-<span className="text-gradient">nous</span> ?
            </h2>
            <div className="space-y-6 text-foreground/70">
              <p className="text-lg leading-relaxed">
                <strong className="text-foreground">WeiD</strong> – le plus ancien terme pour désigner la « connaissance », 
                est un établissement d'enseignement supérieur qui a fait de sa <strong className="text-primary">classe préparatoire aux Grandes Écoles</strong> de Commerce 
                une des meilleures de France dès ses premières années d'existence.
              </p>
              <p className="text-lg leading-relaxed">
                En 2025, WeiD a créé sa première classe préparatoire scientifique (MPSI) à effectifs volontairement réduits.
              </p>
              <p className="text-lg leading-relaxed">
                En 2024, WeiD a créé <strong className="text-foreground">WeiD School Talents</strong>, un Bachelor d'un nouveau genre, 
                entièrement dédié aux <strong className="text-primary">artistes</strong> et <strong className="text-primary">sportifs de haut niveau</strong> désireux 
                de concilier une pratique artistique ou sportive de haut niveau et une formation académique d'excellence.
              </p>
              <p className="text-lg leading-relaxed">
                Intensité et émulation sont les maîtres-mots d'une équipe constituée pour renouer avec 
                une éducation <strong className="text-foreground">académiquement ambitieuse, humainement respectueuse, socialement responsable</strong>.
              </p>
            </div>
          </motion.div>

          {/* Right Content - Values Grid */}
          <div className="grid sm:grid-cols-2 gap-6">
            {values.map((value, index) => (
              <motion.div
                key={value.title}
                initial={{ opacity: 0, y: 30 }}
                animate={isInView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.6, delay: 0.2 + index * 0.1 }}
                className="glass-card p-6 rounded-2xl hover-lift group"
              >
                <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                  <value.icon className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-xl font-serif font-semibold text-foreground mb-2">
                  {value.title}
                </h3>
                <p className="text-foreground/60 text-sm leading-relaxed">
                  {value.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
