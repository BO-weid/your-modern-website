import { motion, useScroll, useTransform, useInView } from 'framer-motion';
import { useRef } from 'react';
import { Award, Users, BookOpen, Target } from 'lucide-react';
import aboutStudentsJoy from '@/assets/about-students-joy.jpg';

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
  const sectionRef = useRef(null);
  const isInView = useInView(sectionRef, { once: true, margin: '-100px' });
  
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"]
  });
  
  const backgroundY = useTransform(scrollYProgress, [0, 1], ["0%", "30%"]);
  const textOpacity = useTransform(scrollYProgress, [0, 0.3, 0.6], [0, 1, 1]);
  const textY = useTransform(scrollYProgress, [0, 0.3], [50, 0]);

  return (
    <section id="about" className="relative overflow-hidden" ref={sectionRef}>
      {/* Hero avec photo parallax */}
      <div className="relative min-h-[80vh] flex items-center justify-center">
        {/* Background image avec effet parallax */}
        <motion.div 
          className="absolute inset-0 w-full h-[120%] -top-[10%]"
          style={{ y: backgroundY }}
        >
          <img 
            src={aboutStudentsJoy} 
            alt="Étudiants WeiD heureux lors d'un séminaire" 
            className="w-full h-full object-cover"
          />
          {/* Overlay gradient */}
          <div className="absolute inset-0 bg-gradient-to-b from-background/70 via-background/50 to-background" />
        </motion.div>

        {/* Contenu texte animé */}
        <motion.div 
          className="relative z-10 container mx-auto px-6 py-24 text-center"
          style={{ opacity: textOpacity, y: textY }}
        >
          <motion.span 
            initial={{ opacity: 0, y: 20 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6 }}
            className="inline-block text-sm uppercase tracking-[0.2em] text-primary font-semibold mb-4"
          >
            À propos
          </motion.span>
          
          <motion.h2 
            initial={{ opacity: 0, y: 30 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.8, delay: 0.1 }}
            className="text-4xl md:text-5xl lg:text-6xl font-semibold tracking-tight text-foreground mb-8"
          >
            Qui sommes-<span className="text-primary">nous</span> ?
          </motion.h2>
          
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="max-w-3xl mx-auto space-y-6 text-lg text-muted-foreground"
          >
            <p className="leading-relaxed">
              <strong className="text-foreground">WeiD</strong> – le plus ancien terme pour désigner la « connaissance », 
              est un établissement d'enseignement supérieur qui a fait de sa <strong className="text-foreground">classe préparatoire aux Grandes Écoles</strong> de Commerce 
              une des meilleures de France dès ses premières années d'existence.
            </p>
          </motion.div>
        </motion.div>
      </div>

      {/* Section avec les détails et valeurs */}
      <div className="relative bg-section-light-bg py-20">
        <div className="container mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-16 items-start">
            {/* Texte additionnel */}
            <motion.div
              initial={{ opacity: 0, x: -40 }}
              animate={isInView ? { opacity: 1, x: 0 } : {}}
              transition={{ duration: 0.8, delay: 0.3 }}
              className="space-y-6 text-section-light-muted"
            >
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
            </motion.div>

            {/* Values Grid */}
            <div className="grid sm:grid-cols-2 gap-6">
              {values.map((value, index) => (
                <motion.div
                  key={value.title}
                  initial={{ opacity: 0, y: 30 }}
                  animate={isInView ? { opacity: 1, y: 0 } : {}}
                  transition={{ duration: 0.6, delay: 0.4 + index * 0.1 }}
                  className="bg-white p-6 rounded-2xl shadow-md hover:shadow-lg transition-shadow group border border-gray-100"
                >
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                    <value.icon className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="text-xl font-serif font-semibold text-section-light-fg mb-2">
                    {value.title}
                  </h3>
                  <p className="text-section-light-muted text-sm leading-relaxed">
                    {value.description}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
