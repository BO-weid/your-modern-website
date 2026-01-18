import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';
import { Shield, Users, Lightbulb, Heart, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import campusBlackboard3 from '@/assets/campus-blackboard-3.jpg';
import wstExigenceArtSport from '@/assets/wst-exigence-art-sport.jpg';
const raisons = [{
  icon: Shield,
  title: 'Concourir pour grandir',
  subtitle: 'La prépa, bastion de l\'exigence'
}, {
  icon: Users,
  title: 'Classes bien faites...',
  subtitle: '...non bien pleines !'
}, {
  icon: Heart,
  title: 'Édifier, Élever, Unir',
  subtitle: 'Trois maîtres-mots chez WeiD'
}, {
  icon: Lightbulb,
  title: 'Un autre état d\'esprit',
  subtitle: 'L\'éducation n\'est pas un marché'
}];
export const RaisonsEtreSection = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, {
    once: true,
    margin: '-100px'
  });
  return <section className="py-24 md:py-32 relative overflow-hidden" ref={ref}>
      <div className="absolute inset-0 bg-gradient-to-b from-background via-secondary/20 to-background pointer-events-none" />
      
      <div className="container mx-auto px-6 relative z-10">
        <motion.div initial={{
        opacity: 0,
        y: 30
      }} animate={isInView ? {
        opacity: 1,
        y: 0
      } : {}} transition={{
        duration: 0.8
      }} className="text-center mb-16">
          <span className="section-subheading">Réagir et agir</span>
          <h2 className="section-heading mt-4">
            Nos raisons <span className="text-gradient">d'être</span>
          </h2>
        </motion.div>


        {/* Two Columns Content with Images */}
        <div className="grid lg:grid-cols-2 gap-12">
          <motion.div initial={{
          opacity: 0,
          x: -30
        }} animate={isInView ? {
          opacity: 1,
          x: 0
        } : {}} transition={{
          duration: 0.8,
          delay: 0.3
        }} className="glass-card rounded-3xl overflow-hidden">
            <div className="relative h-48">
              <img src={campusBlackboard3} alt="Cours de mathématiques" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-card to-transparent" />
            </div>
            <div className="p-8">
              <h3 className="text-2xl font-serif font-semibold text-foreground mb-6">
                D'anciennes exigences méritent d'être défendues, de nouvelles d'être promues
              </h3>
              <div className="space-y-4 text-foreground/70 leading-relaxed">
                <p>Nous défendons les valeurs d'exigence et d'excellence qui font la force de la classe préparatoire à la française.<strong className="text-foreground">classes préparatoires françaises</strong>.
                </p>
                <p>Nous ne recrutons pas des statistiques. Nous nous appuyons sur la détermination de chacun, un environnement professoral enthousiaste et stimulant, nous ne confondons pas émulation et humiliation. Nous constituons des classes à effectifs limités, préférons l'artisanat à l'usine, résistons à la tendance de produire en série des étudiants nourris au travail en kit.<strong className="text-primary">émulation</strong> et humiliation. Nous constituons des classes à effectifs limités, 
                  préférons l'artisanat à l'usine, résistons à la tendance de produire en série des étudiants nourris au travail en kit.
                </p>
                <p>
                  WeiD Prépa est la seule privée hors contrat à pouvoir s'honorer de n'avoir jamais eu qu'un seul nom et 
                  aucun candidat non déclaré au concours pour fausser les résultats communiqués dans la presse spécialisée. 
                  <strong className="text-foreground"> Le privé défendant ce que fut l'esprit de service public.</strong>
                </p>
              </div>
              <Button variant="ghost" className="mt-6 p-0 h-auto text-primary group/btn" asChild>
                <Link to="/vision-pedagogique">
                  Notre vision pédagogique
                  <ArrowRight className="w-4 h-4 ml-2 transition-transform group-hover/btn:translate-x-1" />
                </Link>
              </Button>
            </div>
          </motion.div>

          <motion.div initial={{
          opacity: 0,
          x: 30
        }} animate={isInView ? {
          opacity: 1,
          x: 0
        } : {}} transition={{
          duration: 0.8,
          delay: 0.4
        }} className="glass-card rounded-3xl overflow-hidden">
            <div className="relative h-48">
              <img src={wstExigenceArtSport} alt="Étudiants WeiD School Talents au musée" className="w-full h-full object-cover object-[center_35%]" />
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
              <Button variant="ghost" className="mt-6 p-0 h-auto text-primary group/btn" asChild>
                <Link to="/formations/school-talents">
                  Découvrir WeiD School Talents
                  <ArrowRight className="w-4 h-4 ml-2 transition-transform group-hover/btn:translate-x-1" />
                </Link>
              </Button>
            </div>
          </motion.div>
        </div>
      </div>
    </section>;
};