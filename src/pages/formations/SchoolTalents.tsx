import { motion } from 'framer-motion';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { CTASection } from '@/components/CTASection';
import { Button } from '@/components/ui/button';
import { Music, Users, Star, Calendar, BookOpen, Palette, CheckCircle, ArrowRight, Video, Award } from 'lucide-react';
import { Link } from 'react-router-dom';

const stats = [
  { value: '25', label: 'étudiants max par session', icon: Users },
  { value: 'RNCP 6', label: 'formation reconnue par l\'État', icon: Award },
  { value: '4 ans', label: 'pour le parcours Bachelor', icon: Calendar },
  { value: 'Flex', label: 'emploi du temps adapté', icon: Video },
];

const piliers = [
  {
    title: 'Humanités',
    desc: 'Des cours uniquement assurés par des professeurs de classe préparatoire pour acquérir une éducation interdisciplinaire rigoureuse.',
    courses: ['Géopolitique contemporaine', 'Grands enjeux économiques', 'Défis environnementaux', 'Mathématiques appliquées'],
  },
  {
    title: 'Management',
    desc: 'Ce pilier reprend les acquis fondamentaux des Grandes Écoles. Les cours sont assurés par des professionnels en entreprise.',
    courses: ['Finance d\'entreprise', 'Stratégies et techniques de vente', 'Marketing Stratégique', 'Comptabilité analytique'],
  },
  {
    title: 'Valorisation des Talents',
    desc: 'Des compétences personnelles à valoriser dans toute carrière artistique ou sportive.',
    courses: ['Prise de parole en public', 'Création de contenu', 'Savoir construire un Business Plan', 'Concevoir un produit avec l\'IA'],
  },
];

const cursus = [
  { annee: '1ère année', titre: 'Bâtir', objectif: 'Assimiler des fondations intangibles tant académiques que « business »', experience: 'Professionnelle ou associative/solidaire (1-2 mois)' },
  { annee: '2ème année', titre: 'S\'élever', objectif: 'S\'appuyer sur les fondamentaux pour se confronter au monde professionnel', experience: 'Professionnelle ou associative/solidaire (2 mois)' },
  { annee: '3ème année', titre: 'Agir', objectif: 'Acquérir des compétences professionnelles avancées', experience: 'Professionnelle (2 mois) ou associative/solidaire' },
  { annee: '4ème année', titre: 'Se projeter', objectif: 'Construire ou affiner son projet et préparer l\'avenir', experience: 'Professionnelle (2 mois minimum)' },
];

const testimonials = [
  { quote: "Avec WeiD School Talents, j'ai trouvé l'équilibre parfait entre ma vie de sportive de haut niveau et mes ambitions académiques.", author: 'Margaux Bourguignon', role: 'Cavalière de niveau international' },
  { quote: "WeiD School Talents m'a permis d'aborder avec sérénité mon double projet sportif et académique !", author: 'Martin Cornu', role: 'Athlète équipe de France de canoë-kayak' },
  { quote: "Grâce à WeiD School Talents, j'ai pu accéder à un enseignement de grande qualité tout en poursuivant ma passion pour l'athlétisme !", author: 'Imad Hammouche', role: 'Athlète de niveau régional (800m et cross)' },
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
                L'excellence au carré
              </span>
            </div>
            
            <h1 className="text-4xl md:text-6xl font-serif font-bold text-foreground mb-6">
              WeiD School <span className="bg-gradient-to-r from-purple-500 to-pink-400 bg-clip-text text-transparent">Talents</span>
            </h1>
            
            <p className="text-xl md:text-2xl text-foreground/70 leading-relaxed mb-8">
              Avec son Bachelor en Management pour artistes et sportifs, WeiD School Talents s'inspire de la forte identité des classes préparatoires de WeiD. 
              L'intensité et la créativité que supposent la pratique d'un sport ou d'un art sont mises au service de l'excellence.
            </p>
            
            <div className="flex flex-wrap gap-4">
              <Button size="lg" className="rounded-full bg-gradient-to-r from-purple-500 to-pink-400 hover:from-purple-600 hover:to-pink-500">
                Candidater
              </Button>
              <Button size="lg" variant="outline" className="rounded-full border-purple-500/30 text-foreground hover:bg-purple-500/10">
                Télécharger le programme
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

      {/* Philosophie */}
      <section className="py-20 md:py-28">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="max-w-4xl mx-auto text-center mb-16"
          >
            <span className="text-purple-500 text-sm font-semibold tracking-wider uppercase">La philosophie du programme</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4 mb-6">
              Un Bachelor d'un <span className="bg-gradient-to-r from-purple-500 to-pink-400 bg-clip-text text-transparent">nouveau genre</span>
            </h2>
            <p className="text-foreground/70 leading-relaxed">
              WeiD School Talents est un Bachelor en Management – <strong className="text-foreground">reconnu par l'État</strong> – d'un nouveau genre en termes d'exigence académique. 
              Tout est pensé pour pouvoir mener de front carrière artistique ou sportive et formation d'excellence pour investir avec la même détermination dans une passion que dans l'excellence académique.
            </p>
          </motion.div>

          {/* Les trois piliers */}
          <div className="grid md:grid-cols-3 gap-8">
            {piliers.map((pilier, index) => (
              <motion.div
                key={pilier.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.15 }}
                className="glass-card rounded-3xl p-8"
              >
                <h3 className="text-2xl font-serif font-bold bg-gradient-to-r from-purple-500 to-pink-400 bg-clip-text text-transparent mb-4">
                  {pilier.title}
                </h3>
                <p className="text-foreground/70 mb-6">{pilier.desc}</p>
                <ul className="space-y-2">
                  {pilier.courses.map((course) => (
                    <li key={course} className="flex items-center gap-2 text-foreground/60 text-sm">
                      <CheckCircle className="w-4 h-4 text-purple-500 flex-shrink-0" />
                      {course}
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Cursus */}
      <section className="py-20 md:py-28 bg-secondary/30">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <span className="text-purple-500 text-sm font-semibold tracking-wider uppercase">Le cursus du Bachelor</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4">
              4 années pour <span className="bg-gradient-to-r from-purple-500 to-pink-400 bg-clip-text text-transparent">exceller</span>
            </h2>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {cursus.map((annee, index) => (
              <motion.div
                key={annee.annee}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="glass-card rounded-2xl p-6"
              >
                <div className="text-sm text-purple-500 font-semibold mb-2">{annee.annee}</div>
                <h3 className="text-xl font-serif font-bold text-foreground mb-3">{annee.titre}</h3>
                <p className="text-foreground/70 text-sm mb-4">{annee.objectif}</p>
                <p className="text-foreground/50 text-xs">{annee.experience}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Témoignages */}
      <section className="py-20 md:py-28">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <span className="text-purple-500 text-sm font-semibold tracking-wider uppercase">Nos étudiants parlent de nous</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4">
              <span className="bg-gradient-to-r from-purple-500 to-pink-400 bg-clip-text text-transparent">Témoignages</span>
            </h2>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((t, index) => (
              <motion.div
                key={t.author}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.15 }}
                className="glass-card rounded-3xl p-8"
              >
                <p className="text-foreground/70 italic mb-6">"{t.quote}"</p>
                <div>
                  <p className="font-semibold text-foreground">{t.author}</p>
                  <p className="text-purple-500 text-sm">{t.role}</p>
                </div>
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

export default SchoolTalents;
