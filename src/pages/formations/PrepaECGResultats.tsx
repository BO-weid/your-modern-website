import { motion } from 'framer-motion';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { CTASection } from '@/components/CTASection';
import { PageHero } from '@/components/PageHero';
import { RankingTable } from '@/components/RankingTable';
import { ValueAddedRankingTable } from '@/components/ValueAddedRankingTable';
import { Button } from '@/components/ui/button';
import { StudentResultCard } from '@/components/StudentResultCard';
import { useAllResults } from '@/hooks/useStudentResults';
import { Trophy, ArrowRight, TrendingUp, Award, Users, Target, Star, CheckCircle, GraduationCap, Loader2, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import heroImage1 from '@/assets/travail/hec-etudiants.jpg';
import heroImage2 from '@/assets/travail/hec-presentation.jpg';
import heroImage3 from '@/assets/gallery-amphitheater.jpg';

const resultats2024 = [
  { ecole: 'HEC Paris', taux: '20%' },
  { ecole: 'ESSEC', taux: '35%' },
  { ecole: 'ESCP', taux: '40%' },
  { ecole: 'EM Lyon', taux: '75%' },
  { ecole: 'EDHEC', taux: '85%' },
  { ecole: 'Top 8', taux: '95%' },
];

const highlights = [
  { icon: Trophy, value: '35%', label: 'intégrés au Top 3*' },
  { icon: TrendingUp, value: '65%', label: 'intégrés au Top 5*' },
  { icon: Award, value: '95%', label: 'intégrés au Top 8*' },
  { icon: Users, value: '100%', label: 'transparents sur nos résultats' },
];

const globalProgressions = [
  { label: 'Culture Générale', value: '+3,9' },
  { label: 'LV1', value: '+5,5' },
  { label: 'Maths HEC', value: '+4,8' },
  { label: 'ESH', value: '+4' },
];

const PrepaECGResultats = () => {
  const { data: allResults, isLoading } = useAllResults();

  return (
    <main className="min-h-screen bg-background">
      <Navbar />
      
      {/* Hero Section */}
      <PageHero
        images={[heroImage1, heroImage2, heroImage3]}
        breadcrumb={{ label: 'Retour à WeiD Prépa ECG', href: '/formations/prepa-ecg' }}
        subheading="WEID"
        title="WeiD Prépa : nos"
        titleHighlight="résultats"
        subtitle="UN SEUL NOM. NOS ÉTUDIANTS SONT BIEN PLUS QUE DES STATISTIQUES."
        centered
        minHeight="min-h-[50vh]"
        overlayOpacity={45}
      />

      {/* Highlights Stats */}
      <section className="py-16 bg-section-light-bg">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {highlights.map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="text-center"
              >
                <div className="w-14 h-14 mx-auto mb-4 rounded-xl bg-primary/10 flex items-center justify-center">
                  <stat.icon className="w-7 h-7 text-primary" />
                </div>
                <div className="text-3xl md:text-4xl font-serif font-bold text-primary mb-2">
                  {stat.value}
                </div>
                <div className="text-section-light-muted text-sm">{stat.label}</div>
              </motion.div>
            ))}
          </div>
          <p className="text-center text-primary font-medium mt-6">*Moyenne sur 3 ans des résultats au concours BCE selon le classement SIGEM</p>
        </div>
      </section>

      {/* Classement officiel */}
      <section className="py-20 md:py-28">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-3xl mx-auto mb-12"
          >
            <span className="section-subheading">Classement officiel</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4 mb-6">
              WeiD parmi les <span className="text-gradient">meilleures prépas</span> de France
            </h2>
          </motion.div>

          <div className="max-w-5xl mx-auto">
            <RankingTable />
          </div>

          {/* Badge highlight */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="mt-12 text-center"
          >
            <div className="inline-flex items-center gap-3 px-6 py-4 rounded-2xl bg-gradient-to-r from-primary/20 to-gold/20 border border-primary/30">
              <Star className="w-6 h-6 text-primary" />
              <span className="text-lg font-semibold text-foreground">
                WeiD Prépa : <span className="text-primary">9ème</span> au classement SIGEM 2025 (+6 places)
              </span>
              <Star className="w-6 h-6 text-primary" />
            </div>
          </motion.div>
        </div>
      </section>

      {/* Classement Valeur Ajoutée */}
      <section className="py-20 md:py-28 bg-section-light-bg">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-3xl mx-auto mb-12"
          >
            <span className="section-subheading">Classement Major-Prépa 2025</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-section-light-fg mt-4 mb-6">
              WeiD, <span className="text-gradient">1ère prépa de France</span> pour la progression
            </h2>
            <p className="text-section-light-muted leading-relaxed">
              Selon le{' '}
              <a 
                href="https://major-prepa.com/classement/classement-2025-progression-bac-concours-prepas-ecg/" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-primary hover:underline font-medium"
              >
                classement Major-Prépa 2025
              </a>
              , média de référence des classes préparatoires, le <strong className="text-section-light-fg">Rang Moyen Initial (RMI)</strong> correspond au niveau des étudiants à la sortie du lycée, 
              et le <strong className="text-section-light-fg">Rang Moyen Final (RMF)</strong> traduit les performances aux concours de ces mêmes 
              étudiants deux ans plus tard. Le <strong className="text-section-light-fg">bonus/malus boursiers (B/M boursiers)</strong> valorise 
              les établissements où l'ouverture sociale est plus importante que la moyenne nationale.
            </p>
          </motion.div>

          <div className="max-w-5xl mx-auto">
            <ValueAddedRankingTable showTitle={false} />
          </div>

          {/* Badge highlight */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="mt-12 text-center"
          >
            <div className="inline-flex items-center gap-3 px-6 py-4 rounded-2xl bg-gradient-to-r from-gold/20 to-primary/20 border border-gold/30">
              <Sparkles className="w-6 h-6 text-gold" />
              <span className="text-lg font-semibold text-section-light-fg">
                WeiD Prépa : <span className="text-primary">1ère</span> au classement valeur ajoutée 2025
              </span>
              <Sparkles className="w-6 h-6 text-gold" />
            </div>
          </motion.div>
        </div>
      </section>

      {/* Mathématiques Approfondies Results */}
      <section className="py-20 md:py-28 bg-background">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-3xl mx-auto mb-16"
          >
            <span className="section-subheading">Admissibilité 2024</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4 mb-6">
              Épreuve de <span className="text-gradient">mathématiques approfondies</span>
            </h2>
          </motion.div>

          {/* Main Score - Hero style */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="max-w-4xl mx-auto mb-16"
          >
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary/20 via-primary/10 to-transparent border border-primary/20 p-8 md:p-12">
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/10 via-transparent to-transparent" />
              <div className="relative flex flex-col md:flex-row items-center justify-center gap-6 md:gap-10">
                <motion.span 
                  initial={{ scale: 0.8, opacity: 0 }}
                  whileInView={{ scale: 1, opacity: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.2, type: "spring", stiffness: 100 }}
                  className="text-7xl md:text-9xl font-serif font-bold text-primary drop-shadow-lg"
                >
                  18,35<span className="text-3xl md:text-5xl">/20</span>
                </motion.span>
                <div className="text-center md:text-left">
                  <p className="text-2xl md:text-3xl font-semibold text-primary mb-1">de moyenne générale</p>
                  <p className="text-foreground/60 text-lg">toutes écoles confondues</p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Breakdown Stats - Cards style */}
          <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            {[
              { value: "18,3", label: "moyenne des étudiants", sublabel: "en 2e année", delay: 0.1 },
              { value: "19", label: "moyenne des étudiants", sublabel: "à l'épreuve d'HEC", delay: 0.2 },
              { value: "18,5", label: "moyenne des étudiants", sublabel: "de cube", delay: 0.3 },
            ].map((stat, index) => (
              <motion.div
                key={stat.sublabel}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: stat.delay }}
                className="group"
              >
                <div className="relative p-8 rounded-2xl bg-card border border-border hover:border-primary/50 transition-all duration-300 text-center hover-lift">
                  <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                  <span className="relative text-5xl md:text-6xl font-serif font-bold text-primary block mb-4">
                    {stat.value}<span className="text-2xl md:text-3xl">/20</span>
                  </span>
                  <p className="relative text-foreground/70 text-sm">
                    {stat.label}<br />
                    <span className="font-semibold text-foreground">{stat.sublabel}</span>
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Global Progressions for Khûbe students */}
      <section className="py-20 md:py-28 bg-section-light-bg">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-3xl mx-auto mb-12"
          >
            <span className="section-subheading">Khûbe (3ème année)</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-section-light-fg mt-4 mb-6">
              Progressions <span className="text-gradient">moyennes</span>
            </h2>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="max-w-4xl mx-auto"
          >
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {globalProgressions.map((prog, index) => (
                <motion.div
                  key={prog.label}
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="p-6 rounded-2xl bg-white border border-border text-center hover:shadow-lg transition-shadow"
                >
                  <div className="text-3xl md:text-4xl font-serif font-bold text-primary">
                    {prog.value}
                  </div>
                  <div className="text-2xl md:text-3xl font-serif font-bold text-primary mb-3">
                    points
                  </div>
                  <div className="text-sm text-section-light-muted">{prog.label}</div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Quelques résultats individuels */}
      <section className="py-20 md:py-28">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-3xl mx-auto mb-12"
          >
            <span className="section-subheading">Résultats individuels</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4 mb-6">
              Quelques <span className="text-gradient">résultats individuels</span>
            </h2>
            <p className="text-foreground/70 leading-relaxed">
              Bravo à tous nos étudiants qui ont réussi avec brio leurs concours, et qui ont permis à WeiD 
              de devenir l'une des meilleures prépas ECG.
            </p>
          </motion.div>

          {isLoading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="w-8 h-8 text-primary animate-spin" />
            </div>
          ) : (
            <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
              {allResults?.map((student, index) => (
                <StudentResultCard 
                  key={student.id} 
                  student={student} 
                  index={index} 
                  variant={student.student_type} 
                />
              ))}
            </div>
          )}

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mt-12"
          >
            <Button size="lg" className="rounded-full" asChild>
              <Link to="/candidature">
                Je candidate
              </Link>
            </Button>
          </motion.div>
        </div>
      </section>

      {/* Detailed Results */}
      <section className="py-20 md:py-28 bg-section-light-bg">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-3xl mx-auto mb-12"
          >
            <span className="text-primary text-sm font-semibold tracking-wider uppercase">Résultats 2024</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-section-light-fg mt-4 mb-6">
              Nos taux d'<span className="text-primary">admission</span>
            </h2>
            <p className="text-section-light-muted leading-relaxed">
              Découvrez les performances de nos étudiants aux différents concours des Grandes Écoles de Commerce.
            </p>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-4xl mx-auto">
            {resultats2024.map((result, index) => (
              <motion.div
                key={result.ecole}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="bg-white rounded-2xl p-6 text-center hover:shadow-lg transition-shadow border border-gray-200"
              >
                <div className="text-3xl md:text-4xl font-serif font-bold text-primary mb-2">
                  {result.taux}
                </div>
                <div className="text-section-light-fg font-semibold">{result.ecole}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Philosophy Section */}
      <section className="py-20 md:py-28">
        <div className="container mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <span className="section-subheading">Notre philosophie</span>
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4 mb-6">
                Ce qui nous <span className="text-gradient">distingue</span>
              </h2>
              <div className="space-y-6 text-foreground/70 leading-relaxed">
                <p>
                  Chez WeiD, nous croyons que <strong className="text-foreground">chaque étudiant peut exceller</strong>. 
                  Notre pédagogie personnalisée permet d'identifier et de combler les lacunes tout en 
                  capitalisant sur les points forts de chacun.
                </p>
                <p>
                  Nos résultats ne sont pas le fruit du hasard : ils reflètent un <strong className="text-primary">engagement 
                  quotidien</strong> de notre équipe pédagogique et une méthode éprouvée qui a fait ses preuves 
                  année après année.
                </p>
                <div className="space-y-3 pt-4">
                  {[
                    'Effectifs réduits pour un suivi personnalisé',
                    'Équipe de professeurs agrégés et normaliens',
                    'Préparation intensive aux oraux',
                    'Accompagnement psychologique et motivation',
                  ].map((point) => (
                    <div key={point} className="flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                      <span>{point}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap gap-4 mt-8">
                <Button size="lg" className="rounded-full" asChild>
                  <Link to="/formations/prepa-ecg">
                    <GraduationCap className="w-5 h-5 mr-2" />
                    Découvrir la prépa
                  </Link>
                </Button>
                <Button size="lg" variant="outline" className="rounded-full" asChild>
                  <Link to="/candidature">
                    Candidater
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Link>
                </Button>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="relative"
            >
              <div className="relative h-96 rounded-3xl overflow-hidden">
                <img 
                  src={heroImage1} 
                  alt="Étudiants WeiD" 
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent" />
                <div className="absolute bottom-6 left-6 right-6">
                  <div className="glass-card rounded-2xl p-4">
                    <p className="text-foreground font-semibold flex items-center gap-2">
                      <Trophy className="w-5 h-5 text-primary" />
                      Plus de 15 intégrés à HEC en 3 ans
                    </p>
                  </div>
                </div>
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

export default PrepaECGResultats;
