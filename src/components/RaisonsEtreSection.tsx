import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';
import { Shield, Users, Lightbulb, Heart } from 'lucide-react';
import campusBlackboard3 from '@/assets/campus-blackboard-3.jpg';
import campusWorking4 from '@/assets/campus-working-4.jpg';

const raisons = [
  {
    icon: Shield,
    title: 'Concourir pour grandir',
    subtitle: 'La prépa, bastion de l\'exigence',
  },
  {
    icon: Users,
    title: 'Classes bien faites...',
    subtitle: '...non bien pleines !',
  },
  {
    icon: Heart,
    title: 'Édifier, Élever, Unir',
    subtitle: 'Trois maîtres-mots chez WeiD',
  },
  {
    icon: Lightbulb,
    title: 'Un autre état d\'esprit',
    subtitle: 'L\'éducation n\'est pas un marché',
  },
];

export const RaisonsEtreSection = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-100px' });

  return (
    <section className="py-24 md:py-32 relative overflow-hidden" ref={ref}>
      <div className="absolute inset-0 bg-gradient-to-b from-background via-secondary/20 to-background pointer-events-none" />
      
      <div className="container mx-auto px-6 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
          className="text-center mb-16"
        >
          <span className="section-subheading">Réagir et agir</span>
          <h2 className="section-heading mt-4">
            Nos raisons <span className="text-gradient">d'être</span>
          </h2>
        </motion.div>

        {/* Values Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          {raisons.map((raison, index) => (
            <motion.div
              key={raison.title}
              initial={{ opacity: 0, y: 30 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: 0.1 + index * 0.1 }}
              className="glass-card p-6 rounded-2xl text-center hover-lift group"
            >
              <div className="w-14 h-14 mx-auto rounded-xl bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                <raison.icon className="w-7 h-7 text-primary" />
              </div>
              <h3 className="text-lg font-serif font-semibold text-foreground mb-2">
                {raison.title}
              </h3>
              <p className="text-foreground/60 text-sm">
                {raison.subtitle}
              </p>
            </motion.div>
          ))}
        </div>

        {/* Two Columns Content with Images */}
        <div className="grid lg:grid-cols-2 gap-12">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="glass-card rounded-3xl overflow-hidden"
          >
            <div className="relative h-48">
              <img 
                src={campusBlackboard3} 
                alt="Cours de mathématiques" 
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-card to-transparent" />
            </div>
            <div className="p-8">
              <h3 className="text-2xl font-serif font-semibold text-foreground mb-6">
                D'anciennes exigences méritent d'être défendues, de nouvelles d'être promues
              </h3>
              <div className="space-y-4 text-foreground/70 leading-relaxed">
                <p>
                  Nous défendons les valeurs d'exigence, d'excellence et l'attractivité des <strong className="text-foreground">classes préparatoires françaises</strong>.
                </p>
                <p>
                  Nous nous appuyons sur la détermination de chacun, un environnement professoral enthousiaste et stimulant, 
                  nous ne confondons pas <strong className="text-primary">émulation</strong> et humiliation. Nous constituons des classes à effectifs limités, 
                  préférons l'artisanat à l'usine, résistons à la tendance de produire en série des étudiants nourris au travail en kit.
                </p>
                <p>
                  WeiD Prépa est la seule privée hors contrat à pouvoir s'honorer de n'avoir jamais eu qu'un seul nom et 
                  aucun candidat non déclaré au concours pour fausser les résultats communiqués dans la presse spécialisée. 
                  <strong className="text-foreground"> Le privé défendant ce que fut l'esprit de service public.</strong>
                </p>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="glass-card rounded-3xl overflow-hidden"
          >
            <div className="relative h-48">
              <img 
                src={campusWorking4} 
                alt="Étudiants concentrés" 
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-card to-transparent" />
            </div>
            <div className="p-8">
              <h3 className="text-2xl font-serif font-semibold text-foreground mb-6">
                Quand l'ambition académique rencontre l'excellence artistique et sportive
              </h3>
              <div className="space-y-4 text-foreground/70 leading-relaxed">
                <p>
                  Depuis trop longtemps, être artiste ou sportif de haut niveau suppose sacrifice d'aptitudes académiques. 
                  <strong className="text-primary"> WeiD School Talents</strong> est la formation spécialement pensée et créée pour rendre possible 
                  la pratique artistique ou sportive de haut niveau et une formation d'excellence.
                </p>
                <p>
                  Un Bachelor qui combine <strong className="text-foreground">le meilleur de la classe préparatoire avec le meilleur de la Grande École</strong>, 
                  pour mettre la même intensité dans la maîtrise d'un art et d'un sport que dans celle de compétences intellectuelles, 
                  valoriser l'inventivité, la singularité, le goût pour le dépassement de soi.
                </p>
                <p>
                  Le moment de vérité des compétences n'est pas à l'intégration d'une Grande École mais à sa sortie. 
                  La véritable <strong className="text-foreground">reconnaissance d'un diplôme</strong>, c'est celle du marché du travail.
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
