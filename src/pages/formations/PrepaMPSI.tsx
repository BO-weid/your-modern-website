import { motion } from 'framer-motion';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { CTASection } from '@/components/CTASection';
import { Button } from '@/components/ui/button';
import { FlaskConical, Users, Cpu, Calendar, BookOpen, Target, CheckCircle, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const stats = [
  { value: '24', label: 'Étudiants max', icon: Users },
  { value: '2', label: 'Filières', icon: Cpu },
  { value: '2', label: 'Années de prépa', icon: Calendar },
  { value: '1:8', label: 'Ratio prof/élève', icon: Target },
];

const modules = [
  'Mathématiques avancées',
  'Physique-Chimie',
  'Informatique & Algorithmique',
  'Sciences de l\'Ingénieur',
  'Français-Philosophie',
  'Langues vivantes',
];

const avantages = [
  'Effectifs ultra-réduits de 24 étudiants maximum',
  'Double filière MPSI et MP2I au choix',
  'Laboratoires équipés dernière génération',
  'Projets pratiques et stages en entreprise',
  'Préparation spécifique aux ENS et Polytechnique',
  'Internat sur le campus du Château',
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
                24 max
              </span>
            </div>
            
            <h1 className="text-4xl md:text-6xl font-serif font-bold text-foreground mb-6">
              WeiD Prépa <span className="bg-gradient-to-r from-blue-500 to-cyan-400 bg-clip-text text-transparent">MPSI/MP2I</span>
            </h1>
            
            <p className="text-xl md:text-2xl text-foreground/70 leading-relaxed mb-8">
              La nouvelle Classe Préparatoire MPSI/MP2I à effectifs réduits pour un accompagnement sur-mesure 
              vers les plus grandes écoles d'ingénieurs.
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

      {/* Programme */}
      <section className="py-20 md:py-28">
        <div className="container mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-16">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <span className="text-blue-500 text-sm font-semibold tracking-wider uppercase">Programme</span>
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4 mb-6">
                Sciences & <span className="bg-gradient-to-r from-blue-500 to-cyan-400 bg-clip-text text-transparent">Innovation</span>
              </h2>
              <p className="text-foreground/70 leading-relaxed mb-8">
                Notre programme prépare aux concours des Grandes Écoles d'Ingénieurs (Polytechnique, ENS, Centrale, Mines...) 
                avec une approche pratique et moderne des sciences.
              </p>
              
              <div className="grid sm:grid-cols-2 gap-4">
                {modules.map((module, index) => (
                  <motion.div
                    key={module}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                    className="flex items-center gap-3 p-4 rounded-xl bg-secondary/50"
                  >
                    <BookOpen className="w-5 h-5 text-blue-500 flex-shrink-0" />
                    <span className="text-foreground/80">{module}</span>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <span className="text-blue-500 text-sm font-semibold tracking-wider uppercase">Avantages</span>
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4 mb-6">
                L'excellence <span className="bg-gradient-to-r from-blue-500 to-cyan-400 bg-clip-text text-transparent">scientifique</span>
              </h2>
              <p className="text-foreground/70 leading-relaxed mb-8">
                Découvrez ce qui fait la différence WeiD et pourquoi nos étudiants réussissent dans les meilleures écoles.
              </p>
              
              <div className="space-y-4">
                {avantages.map((avantage, index) => (
                  <motion.div
                    key={avantage}
                    initial={{ opacity: 0, x: 20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                    className="flex items-start gap-3 p-4 rounded-xl bg-gradient-to-r from-blue-500/5 to-cyan-400/5 border border-blue-500/10"
                  >
                    <CheckCircle className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
                    <span className="text-foreground/80">{avantage}</span>
                  </motion.div>
                ))}
              </div>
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
            <span className="text-blue-500 text-sm font-semibold tracking-wider uppercase">Deux parcours</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4 mb-6">
              Choisissez votre <span className="bg-gradient-to-r from-blue-500 to-cyan-400 bg-clip-text text-transparent">voie</span>
            </h2>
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
