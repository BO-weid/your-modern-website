import { motion } from 'framer-motion';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { CTASection } from '@/components/CTASection';
import { Button } from '@/components/ui/button';
import { Music, Users, Star, Calendar, BookOpen, Palette, CheckCircle, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const stats = [
  { value: 'Unique', label: 'En France', icon: Star },
  { value: '3', label: 'Années de Bachelor', icon: Calendar },
  { value: 'Flex', label: 'Emploi du temps', icon: Users },
  { value: '100%', label: 'Personnalisé', icon: Palette },
];

const modules = [
  'Management & Entrepreneuriat',
  'Marketing & Communication',
  'Gestion de carrière artistique',
  'Droit du sport & spectacle',
  'Finance personnelle',
  'Personal branding',
];

const avantages = [
  'Emploi du temps adapté à vos compétitions/représentations',
  'Cours en présentiel et distanciel selon vos besoins',
  'Accompagnement carrière double compétence',
  'Réseau d\'anciens sportifs et artistes professionnels',
  'Stage et alternance possibles',
  'Diplôme reconnu par l\'État',
];

const profils = [
  { icon: '⚽', title: 'Sportifs de haut niveau', desc: 'Football, Tennis, Athlétisme, Sports collectifs...' },
  { icon: '🎵', title: 'Artistes musicaux', desc: 'Chanteurs, Musiciens, Producteurs, DJ...' },
  { icon: '🎭', title: 'Artistes du spectacle', desc: 'Comédiens, Danseurs, Circassiens...' },
  { icon: '🎨', title: 'Créateurs', desc: 'Influenceurs, Créateurs de contenu, Artistes visuels...' },
];

const SchoolTalents = () => {
  return (
    <main className="min-h-screen bg-background">
      <Navbar />
      
      {/* Hero Section */}
      <section className="relative pt-32 pb-20 md:pt-40 md:pb-28 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-purple-500/10 via-background to-pink-400/5" />
        <div className="absolute top-20 right-0 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-72 h-72 bg-pink-400/20 rounded-full blur-3xl" />
        
        <div className="container mx-auto px-6 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-4xl"
          >
            <Link to="/#formations" className="inline-flex items-center gap-2 text-purple-500 hover:text-purple-400 transition-colors mb-6">
              <ArrowRight className="w-4 h-4 rotate-180" />
              Retour aux formations
            </Link>
            
            <div className="flex items-center gap-4 mb-6">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-400 flex items-center justify-center">
                <Music className="w-8 h-8 text-background" />
              </div>
              <span className="px-4 py-2 rounded-full text-sm font-semibold bg-gradient-to-r from-purple-500 to-pink-400 text-background">
                Unique
              </span>
            </div>
            
            <h1 className="text-4xl md:text-6xl font-serif font-bold text-foreground mb-6">
              WeiD School <span className="bg-gradient-to-r from-purple-500 to-pink-400 bg-clip-text text-transparent">Talents</span>
            </h1>
            
            <p className="text-xl md:text-2xl text-foreground/70 leading-relaxed mb-8">
              Le Bachelor d'un nouveau genre, entièrement dédié aux artistes et sportifs de haut niveau. 
              Conciliez votre passion et vos études supérieures.
            </p>
            
            <div className="flex flex-wrap gap-4">
              <Button size="lg" className="rounded-full bg-gradient-to-r from-purple-500 to-pink-400 hover:from-purple-600 hover:to-pink-500">
                Candidater maintenant
              </Button>
              <Button size="lg" variant="outline" className="rounded-full border-purple-500/30 text-foreground hover:bg-purple-500/10">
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
                <div className="w-12 h-12 mx-auto mb-4 rounded-xl bg-purple-500/10 flex items-center justify-center">
                  <stat.icon className="w-6 h-6 text-purple-500" />
                </div>
                <div className="text-3xl md:text-4xl font-serif font-bold bg-gradient-to-r from-purple-500 to-pink-400 bg-clip-text text-transparent mb-2">
                  {stat.value}
                </div>
                <div className="text-foreground/60 text-sm">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Profils */}
      <section className="py-20 md:py-28">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-3xl mx-auto mb-16"
          >
            <span className="text-purple-500 text-sm font-semibold tracking-wider uppercase">Pour qui ?</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4 mb-6">
              Une formation pour les <span className="bg-gradient-to-r from-purple-500 to-pink-400 bg-clip-text text-transparent">talents</span>
            </h2>
            <p className="text-foreground/70">
              Que vous soyez sportif de haut niveau, artiste en devenir ou créateur de contenu, 
              notre Bachelor s'adapte à votre parcours unique.
            </p>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {profils.map((profil, index) => (
              <motion.div
                key={profil.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="glass-card rounded-3xl p-6 text-center group hover-lift"
              >
                <div className="text-5xl mb-4">{profil.icon}</div>
                <h3 className="text-lg font-semibold text-foreground mb-2">{profil.title}</h3>
                <p className="text-foreground/60 text-sm">{profil.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Programme */}
      <section className="py-20 md:py-28 bg-secondary/30">
        <div className="container mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-16">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <span className="text-purple-500 text-sm font-semibold tracking-wider uppercase">Programme</span>
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4 mb-6">
                Compétences <span className="bg-gradient-to-r from-purple-500 to-pink-400 bg-clip-text text-transparent">business</span>
              </h2>
              <p className="text-foreground/70 leading-relaxed mb-8">
                Acquérez les compétences essentielles pour gérer votre carrière, développer votre marque personnelle 
                et préparer votre reconversion.
              </p>
              
              <div className="grid sm:grid-cols-2 gap-4">
                {modules.map((module, index) => (
                  <motion.div
                    key={module}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                    className="flex items-center gap-3 p-4 rounded-xl bg-background/50"
                  >
                    <BookOpen className="w-5 h-5 text-purple-500 flex-shrink-0" />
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
              <span className="text-purple-500 text-sm font-semibold tracking-wider uppercase">Avantages</span>
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4 mb-6">
                Flexibilité <span className="bg-gradient-to-r from-purple-500 to-pink-400 bg-clip-text text-transparent">totale</span>
              </h2>
              <p className="text-foreground/70 leading-relaxed mb-8">
                Votre emploi du temps s'adapte à vos contraintes sportives ou artistiques, pas l'inverse.
              </p>
              
              <div className="space-y-4">
                {avantages.map((avantage, index) => (
                  <motion.div
                    key={avantage}
                    initial={{ opacity: 0, x: 20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                    className="flex items-start gap-3 p-4 rounded-xl bg-gradient-to-r from-purple-500/5 to-pink-400/5 border border-purple-500/10"
                  >
                    <CheckCircle className="w-5 h-5 text-purple-500 flex-shrink-0 mt-0.5" />
                    <span className="text-foreground/80">{avantage}</span>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <CTASection />
      <Footer />
    </main>
  );
};

export default SchoolTalents;
