import { motion } from 'framer-motion';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { CTASection } from '@/components/CTASection';
import { PageHero } from '@/components/PageHero';
import { RankingTable } from '@/components/RankingTable';
import { Button } from '@/components/ui/button';
import { Trophy, ArrowRight, TrendingUp, Award, Users, Target, Star, CheckCircle, GraduationCap } from 'lucide-react';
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

const studentProgressions = [
  {
    name: 'Fouad Nadra Ya',
    photo: null, // Placeholder - à remplacer par la vraie photo
    before: 'Aucune admission en 2022',
    after: 'EDHEC et EM Lyon 2023',
    detail: 'Classé ~900 à HEC',
    progressions: [
      { subject: 'ESH HEC', points: '+8' },
      { subject: 'Maths HEC', points: '+5,7' },
      { subject: 'Culture Générale', points: '+7' },
      { subject: 'LV1', points: '+3,5' },
      { subject: 'LV2', points: '+5,2' },
    ]
  },
  {
    name: 'Céline Chen',
    photo: null,
    before: 'Admise à Kedge en 2022',
    after: 'EDHEC et EM Lyon 2023',
    progressions: [
      { subject: 'Culture Générale', points: '+3' },
      { subject: 'Maths Appli ESSEC', points: '+6' },
    ]
  },
  {
    name: 'Marie-Alice Gautier',
    photo: null,
    before: 'Aucune admission en 2022',
    after: 'EDHEC et EM Lyon 2023',
    progressions: []
  },
];

const globalProgressions = [
  { label: 'Culture Générale', value: '+3,9 points' },
  { label: 'LV1', value: '+5,5 points' },
  { label: 'Maths HEC', value: '+4,8 points' },
  { label: 'ESH', value: '+4 points' },
];

const PrepaECGResultats = () => {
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

      {/* Classement officiel - Above individual results */}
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
                  <div className="text-3xl md:text-4xl font-serif font-bold text-primary mb-2">
                    {prog.value}
                  </div>
                  <div className="text-sm text-section-light-muted">{prog.label}</div>
                </motion.div>
              ))}
            </div>
            <p className="text-section-light-muted text-sm mt-8 text-center">
              Notes remarquables : <span className="text-primary font-semibold">20 et 16 en Culture Générale</span> • <span className="text-primary font-semibold">Double 16 en ESH</span>
            </p>
          </motion.div>
        </div>
      </section>

      {/* Individual Student Progressions */}
      <section className="py-20 md:py-28">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-3xl mx-auto mb-12"
          >
            <span className="section-subheading">Progressions individuelles</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4 mb-6">
              Quelques résultats <span className="text-gradient">individuels</span>
            </h2>
            <p className="text-foreground/70 leading-relaxed">
              Bravo à tous nos étudiants qui ont réussi avec brio leurs concours, et qui ont permis à WeiD 
              de devenir l'une des meilleures prépas ECG.
            </p>
          </motion.div>

          {/* Individual Student Cards */}
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {studentProgressions.map((student, index) => (
              <motion.div
                key={student.name}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.15 }}
                className="glass-card rounded-3xl p-6 hover-lift"
              >
                {/* Photo placeholder */}
                <div className="w-24 h-24 mx-auto mb-4 rounded-full bg-gradient-to-br from-primary/30 to-gold/30 flex items-center justify-center overflow-hidden">
                  {student.photo ? (
                    <img src={student.photo} alt={student.name} className="w-full h-full object-cover" />
                  ) : (
                    <GraduationCap className="w-10 h-10 text-primary" />
                  )}
                </div>

                {/* Name */}
                <h3 className="text-xl font-serif font-semibold text-foreground text-center mb-4">
                  {student.name}
                </h3>

                {/* Progression Before/After */}
                <div className="bg-secondary/50 rounded-xl p-4 mb-4">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xs uppercase tracking-wider text-muted-foreground">Avant</span>
                  </div>
                  <p className="text-sm text-foreground/70 mb-3">{student.before}</p>
                  
                  <div className="flex items-center gap-2 mb-2">
                    <TrendingUp className="w-4 h-4 text-primary" />
                    <span className="text-xs uppercase tracking-wider text-primary font-semibold">Après WeiD</span>
                  </div>
                  <p className="text-sm text-foreground font-semibold">{student.after}</p>
                  {student.detail && (
                    <p className="text-xs text-muted-foreground mt-1">{student.detail}</p>
                  )}
                </div>

                {/* Score Progressions */}
                {student.progressions.length > 0 && (
                  <div className="space-y-2">
                    {student.progressions.map((prog) => (
                      <div 
                        key={prog.subject} 
                        className="flex items-center justify-between text-sm p-2 rounded-lg bg-primary/5"
                      >
                        <span className="text-foreground/70">{prog.subject}</span>
                        <span className="font-bold text-primary">{prog.points} pts</span>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            ))}
          </div>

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
                Plus que des <span className="text-gradient">statistiques</span>
              </h2>
              <div className="space-y-4 text-foreground/70 leading-relaxed">
                <p>
                  Chez WeiD, nous croyons que chaque étudiant est unique. Nos résultats reflètent notre engagement 
                  envers une <strong className="text-foreground">pédagogie individualisée</strong> et un accompagnement personnalisé.
                </p>
                <p>
                  Nous ne cherchons pas à être la plus grande prépa, mais la plus <strong className="text-primary">efficace</strong> pour chaque étudiant 
                  qui nous fait confiance. Notre taux d'intégration au Top 3 de 35% en moyenne sur 3 ans témoigne de cette exigence.
                </p>
                <p>
                  Avec des <strong className="text-foreground">effectifs réduits</strong> et un suivi rapproché, nous permettons à nos étudiants 
                  de révéler leur plein potentiel et d'atteindre leurs objectifs.
                </p>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <div className="glass-card rounded-3xl p-8">
                <h3 className="text-2xl font-serif font-semibold text-foreground mb-6">
                  Ce qui nous distingue
                </h3>
                <div className="space-y-4">
                  {[
                    '50% d\'étudiants en moins par classe',
                    '100% de préparation aux oraux en plus',
                    'Transparence totale sur nos résultats',
                    'Accompagnement individualisé',
                    'Corps professoral d\'exception',
                  ].map((item, index) => (
                    <motion.div
                      key={item}
                      initial={{ opacity: 0, x: 20 }}
                      whileInView={{ opacity: 1, x: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: index * 0.1 }}
                      className="flex items-center gap-3"
                    >
                      <CheckCircle className="w-5 h-5 text-primary flex-shrink-0" />
                      <span className="text-foreground/80">{item}</span>
                    </motion.div>
                  ))}
                </div>
                <Button className="rounded-full w-full mt-8" size="lg" asChild>
                  <Link to="/formations/prepa-ecg">
                    Découvrir WeiD Prépa ECG
                  </Link>
                </Button>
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
