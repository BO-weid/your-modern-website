import { motion } from 'framer-motion';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { CTASection } from '@/components/CTASection';
import { Button } from '@/components/ui/button';
import { GraduationCap, Users, Trophy, Calendar, BookOpen, Target, CheckCircle, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const stats = [
  { value: '95%', label: 'Admis Top 7', icon: Trophy },
  { value: '24', label: 'Étudiants max', icon: Users },
  { value: '2', label: 'Années de prépa', icon: Calendar },
  { value: '100%', label: 'Taux de réussite', icon: Target },
];

const modules = [
  'Économie approfondie',
  'Histoire-Géographie-Géopolitique',
  'Mathématiques approfondies',
  'Mathématiques appliquées',
  'Culture générale',
  'Langues vivantes (2)',
  'Informatique',
];

const avantages = [
  'Effectifs réduits pour un suivi personnalisé',
  'Professeurs issus des meilleures prépas parisiennes',
  'Concours blancs hebdomadaires',
  'Coaching individuel et orientation',
  'Cadre d\'exception au Château',
  'Préparation aux oraux intensive',
];

const PrepaECG = () => {
  return (
    <main className="min-h-screen bg-background">
      <Navbar />
      
      {/* Hero Section */}
      <section className="relative pt-32 pb-20 md:pt-40 md:pb-28 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-background to-gold/5" />
        <div className="absolute top-20 right-0 w-96 h-96 bg-primary/20 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-72 h-72 bg-gold/20 rounded-full blur-3xl" />
        
        <div className="container mx-auto px-6 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-4xl"
          >
            <Link to="/#formations" className="inline-flex items-center gap-2 text-primary hover:text-primary/80 transition-colors mb-6">
              <ArrowRight className="w-4 h-4 rotate-180" />
              Retour aux formations
            </Link>
            
            <div className="flex items-center gap-4 mb-6">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-gold-light flex items-center justify-center">
                <GraduationCap className="w-8 h-8 text-background" />
              </div>
              <span className="px-4 py-2 rounded-full text-sm font-semibold bg-gradient-to-r from-primary to-gold-light text-background">
                95% Top 7
              </span>
            </div>
            
            <h1 className="text-4xl md:text-6xl font-serif font-bold text-foreground mb-6">
              WeiD Prépa <span className="text-gradient">ECG</span>
            </h1>
            
            <p className="text-xl md:text-2xl text-foreground/70 leading-relaxed mb-8">
              La Classe Préparatoire Économiques et Commerciales où étudier n'a plus la même signification. 
              Une des meilleures de France avec 95% d'admis au Top 7.
            </p>
            
            <div className="flex flex-wrap gap-4">
              <Button size="lg" className="rounded-full">
                Candidater maintenant
              </Button>
              <Button size="lg" variant="outline" className="rounded-full">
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
                <div className="w-12 h-12 mx-auto mb-4 rounded-xl bg-primary/10 flex items-center justify-center">
                  <stat.icon className="w-6 h-6 text-primary" />
                </div>
                <div className="text-3xl md:text-4xl font-serif font-bold text-gradient mb-2">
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
              <span className="section-subheading">Programme</span>
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4 mb-6">
                Une formation <span className="text-gradient">complète</span>
              </h2>
              <p className="text-foreground/70 leading-relaxed mb-8">
                Notre programme ECG prépare aux concours des Grandes Écoles de Commerce (HEC, ESSEC, ESCP, EM Lyon, EDHEC...) 
                avec une pédagogie innovante et un suivi individualisé.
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
                    <BookOpen className="w-5 h-5 text-primary flex-shrink-0" />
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
              <span className="section-subheading">Avantages</span>
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4 mb-6">
                Pourquoi <span className="text-gradient">WeiD</span> ?
              </h2>
              <p className="text-foreground/70 leading-relaxed mb-8">
                Découvrez ce qui fait la différence WeiD et pourquoi nos étudiants réussissent là où d'autres échouent.
              </p>
              
              <div className="space-y-4">
                {avantages.map((avantage, index) => (
                  <motion.div
                    key={avantage}
                    initial={{ opacity: 0, x: 20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                    className="flex items-start gap-3 p-4 rounded-xl bg-gradient-to-r from-primary/5 to-gold/5 border border-primary/10"
                  >
                    <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                    <span className="text-foreground/80">{avantage}</span>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Admission */}
      <section className="py-20 md:py-28 bg-secondary/30">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-3xl mx-auto mb-16"
          >
            <span className="section-subheading">Admission</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4 mb-6">
              Rejoignez l'<span className="text-gradient">excellence</span>
            </h2>
            <p className="text-foreground/70 leading-relaxed">
              L'admission se fait sur dossier et entretien. Nous recherchons des étudiants motivés, 
              curieux et prêts à s'investir pleinement dans leur réussite.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              { step: '01', title: 'Candidature', desc: 'Déposez votre dossier en ligne avec vos bulletins et lettre de motivation' },
              { step: '02', title: 'Entretien', desc: 'Rencontrez notre équipe pédagogique pour un entretien personnalisé' },
              { step: '03', title: 'Admission', desc: 'Recevez votre réponse sous 15 jours et préparez votre rentrée' },
            ].map((item, index) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.15 }}
                className="glass-card rounded-3xl p-8 text-center"
              >
                <div className="text-5xl font-serif font-bold text-gradient mb-4">{item.step}</div>
                <h3 className="text-xl font-semibold text-foreground mb-3">{item.title}</h3>
                <p className="text-foreground/60">{item.desc}</p>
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

export default PrepaECG;
