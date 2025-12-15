import { motion } from 'framer-motion';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { CTASection } from '@/components/CTASection';
import { Button } from '@/components/ui/button';
import { FlaskConical, Users, Cpu, Calendar, BookOpen, Target, CheckCircle, ArrowRight, Shield, Heart, Lightbulb } from 'lucide-react';
import { Link } from 'react-router-dom';

const stats = [
  { value: '50%', label: "d'étudiants par classe en moins", icon: Users },
  { value: '100%', label: 'de préparation aux oraux en plus', icon: Target },
  { value: '100%', label: 'transparents sur nos résultats', icon: Shield },
  { value: '24', label: 'étudiants maximum', icon: Calendar },
];

const modules = [
  'Mathématiques',
  'Physique-Chimie',
  'Informatique',
  'Sciences de l\'Ingénieur',
  'Français-Philosophie',
  'Langues vivantes',
];

const valeurs = [
  { icon: Shield, title: 'Concourir pour grandir', subtitle: 'La prépa, bastion de l\'exigence' },
  { icon: Users, title: 'Classes bien faites...', subtitle: '...non bien pleines !' },
  { icon: Heart, title: 'Édifier, Élever, Unir', subtitle: 'Trois maîtres-mots chez WeiD' },
  { icon: Lightbulb, title: 'Un autre état d\'esprit', subtitle: 'L\'éducation n\'est pas un marché' },
];

const PrepaMPSI = () => {
  return (
    <main className="min-h-screen bg-background">
      <Navbar />
      
      {/* Hero Section */}
      <section className="relative pt-32 pb-20 md:pt-40 md:pb-28 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 via-background to-cyan-400/5" />
        <div className="absolute top-20 right-0 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-72 h-72 bg-cyan-400/20 rounded-full blur-3xl" />
        
        <div className="container mx-auto px-6 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-4xl"
          >
            <Link to="/#formations" className="inline-flex items-center gap-2 text-blue-500 hover:text-blue-400 transition-colors mb-6">
              <ArrowRight className="w-4 h-4 rotate-180" />
              Retour aux formations
            </Link>
            
            <div className="flex items-center gap-4 mb-6">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center">
                <FlaskConical className="w-8 h-8 text-background" />
              </div>
              <span className="px-4 py-2 rounded-full text-sm font-semibold bg-gradient-to-r from-blue-500 to-cyan-400 text-background">
                Challengé, encadré, préparé
              </span>
            </div>
            
            <h1 className="text-4xl md:text-6xl font-serif font-bold text-foreground mb-6">
              WeiD Prépa <span className="bg-gradient-to-r from-blue-500 to-cyan-400 bg-clip-text text-transparent">Scientifique</span>
            </h1>
            
            <p className="text-xl md:text-2xl text-foreground/70 leading-relaxed mb-8">
              Après avoir fait de sa classe préparatoire commerciale l'une des meilleures de France dès la première année d'existence, 
              WeiD a rassemblé les professeurs les plus expérimentés pour <strong className="text-blue-500">ouvrir en septembre 2025</strong> sa classe prépa scientifique avec la même ambition.
            </p>
            
            <div className="flex flex-wrap gap-4">
              <Button size="lg" className="rounded-full bg-gradient-to-r from-blue-500 to-cyan-400 hover:from-blue-600 hover:to-cyan-500">
                Candidater maintenant
              </Button>
              <Button size="lg" variant="outline" className="rounded-full border-blue-500/30 text-foreground hover:bg-blue-500/10">
                Télécharger la brochure
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 bg-secondary/30">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="text-center"
              >
                <div className="w-12 h-12 mx-auto mb-4 rounded-xl bg-blue-500/10 flex items-center justify-center">
                  <stat.icon className="w-6 h-6 text-blue-500" />
                </div>
                <div className="text-3xl md:text-4xl font-serif font-bold bg-gradient-to-r from-blue-500 to-cyan-400 bg-clip-text text-transparent mb-2">
                  {stat.value}
                </div>
                <div className="text-foreground/60 text-sm">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Corps Professoral */}
      <section className="py-20 md:py-28">
        <div className="container mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <span className="text-blue-500 text-sm font-semibold tracking-wider uppercase">Excellence pédagogique</span>
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4 mb-6">
                Le corps <span className="bg-gradient-to-r from-blue-500 to-cyan-400 bg-clip-text text-transparent">professoral</span>
              </h2>
              <div className="space-y-4 text-foreground/70 leading-relaxed">
                <p>
                  Pour sa première année d'existence, le corps professoral en prépa scientifique est constitué <strong className="text-foreground">sans concessions</strong>. 
                  Il rassemble des professeurs chevronnés ayant enseigné à <strong className="text-blue-500">Henri IV</strong> (Mathématiques), 
                  à <strong className="text-blue-500">Louis Le Grand</strong> (Physique), de Saint Louis (Littérature) entourés de plus jeunes diplômés de l'X.
                </p>
                <p>
                  Rassemblés chez WeiD pour leur passion de la discipline qu'ils enseignent, la capacité de la transmettre, 
                  l'enthousiasme qu'ils savent susciter, leur implication auprès des étudiants, ils sont des professeurs ne confondant pas <strong className="text-foreground">émulation et humiliation</strong>.
                </p>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="glass-card rounded-3xl p-8"
            >
              <h3 className="text-2xl font-serif font-semibold text-foreground mb-6">
                Les mathématiques
              </h3>
              <p className="text-foreground/70 leading-relaxed">
                Compte tenu de la place importante des mathématiques en classe préparatoire MPSI/MP2I, l'équipe de WeiD est fière de pouvoir compter sur un <strong className="text-foreground">« professeur légendaire »</strong> dans sa discipline. 
                Philippe Gallic a enseigné la quasi totalité de sa carrière en classes préparatoires, d'abord en filière HEC puis en filière scientifique, 
                au total plus d'une vingtaine d'années au <strong className="text-blue-500">lycée Henri IV</strong>.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Filières */}
      <section className="py-20 md:py-28 bg-secondary/30">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-3xl mx-auto mb-16"
          >
            <span className="text-blue-500 text-sm font-semibold tracking-wider uppercase">Quelle filière ?</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4 mb-6">
              Choisissez votre <span className="bg-gradient-to-r from-blue-500 to-cyan-400 bg-clip-text text-transparent">voie</span>
            </h2>
            <p className="text-foreground/70">
              Pour la première année d'existence de sa classe prépa scientifique, WeiD se concentre uniquement sur une classe préparatoire <strong className="text-foreground">MPSI et MP2I</strong> afin d'assurer l'accompagnement de nos étudiants vers le concours avec un nombre restreint d'étudiants.
              WeiD assurera dès la rentrée 2026 une continuité de parcours avec les filières MPI et MP.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {[
              { 
                title: 'MPSI', 
                subtitle: 'Maths, Physique, Sciences de l\'Ingénieur',
                desc: 'La voie royale vers les écoles d\'ingénieurs généralistes avec un focus sur les mathématiques et la physique.',
                color: 'from-blue-500 to-blue-600'
              },
              { 
                title: 'MP2I', 
                subtitle: 'Maths, Physique, Informatique',
                desc: 'La nouvelle filière pour les passionnés d\'informatique avec un programme renforcé en algorithmique et programmation.',
                color: 'from-cyan-400 to-cyan-500'
              },
            ].map((filiere, index) => (
              <motion.div
                key={filiere.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.15 }}
                className="glass-card rounded-3xl p-8 relative overflow-hidden group"
              >
                <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br ${filiere.color} opacity-10 blur-3xl group-hover:opacity-20 transition-opacity`} />
                <div className={`text-4xl font-serif font-bold bg-gradient-to-r ${filiere.color} bg-clip-text text-transparent mb-2`}>
                  {filiere.title}
                </div>
                <p className="text-foreground/60 text-sm mb-4">{filiere.subtitle}</p>
                <p className="text-foreground/70">{filiere.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <CTASection />
      <Footer />
    </main>
  );
};

export default PrepaMPSI;
