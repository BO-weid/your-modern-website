import { motion } from 'framer-motion';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { CTASection } from '@/components/CTASection';
import { RankingTable } from '@/components/RankingTable';
import { Button } from '@/components/ui/button';
import { Trophy, ArrowRight, TrendingUp, Award, Users, Target, Star, CheckCircle, GraduationCap } from 'lucide-react';
import { Link } from 'react-router-dom';

const resultats2024 = [
  { ecole: 'HEC Paris', taux: '20%' },
  { ecole: 'ESSEC', taux: '35%' },
  { ecole: 'ESCP', taux: '40%' },
  { ecole: 'EM Lyon', taux: '75%' },
  { ecole: 'EDHEC', taux: '85%' },
  { ecole: 'Top 7', taux: '95%' },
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
  { label: 'Culture Générale', value: '+6 points' },
  { label: 'LV1', value: '+5,5 points' },
  { label: 'Maths EDHEC', value: '+6 points' },
  { label: 'ESH', value: '+9 points' },
];

const PrepaECGResultats = () => {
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
            className="max-w-4xl mx-auto text-center"
          >
            <Link to="/formations/prepa-ecg" className="inline-flex items-center gap-2 text-primary hover:text-primary/80 transition-colors mb-6">
              <ArrowRight className="w-4 h-4 rotate-180" />
              Retour à WeiD Prépa ECG
            </Link>
            
            <span className="section-subheading block mb-4">WEID</span>
            
            <h1 className="text-4xl md:text-6xl font-serif font-bold text-foreground mb-6">
              WeiD Prépa : nos <span className="text-gradient">résultats</span>
            </h1>
            
            <p className="text-lg md:text-xl text-primary font-semibold tracking-wider">
              UN SEUL NOM. NOS ÉTUDIANTS SONT BIEN PLUS QUE DES STATISTIQUES.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Highlights Stats */}
      <section className="py-16 bg-secondary/30">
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
                <div className="text-3xl md:text-4xl font-serif font-bold text-gradient mb-2">
                  {stat.value}
                </div>
                <div className="text-foreground/60 text-sm">{stat.label}</div>
              </motion.div>
            ))}
          </div>
          <p className="text-center text-primary font-medium mt-6">*Moyenne sur 3 ans des résultats au concours BCE selon le classement SIGEM</p>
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
              de devenir l'une des meilleures prépas ECG du pays.
            </p>
          </motion.div>

          {/* Global Progressions for Khûbe students */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="max-w-4xl mx-auto mb-16"
          >
            <div className="glass-card rounded-3xl p-8 text-center">
              <h3 className="text-xl font-serif font-semibold text-foreground mb-6">
                Progressions moyennes des étudiants de khûbe (3ème année)
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                {globalProgressions.map((prog, index) => (
                  <motion.div
                    key={prog.label}
                    initial={{ opacity: 0, scale: 0.9 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                    className="p-4 rounded-xl bg-primary/10"
                  >
                    <div className="text-2xl md:text-3xl font-serif font-bold text-primary mb-1">
                      {prog.value}
                    </div>
                    <div className="text-sm text-foreground/70">{prog.label}</div>
                  </motion.div>
                ))}
              </div>
              <p className="text-foreground/60 text-sm mt-6">
                Notes remarquables : <span className="text-primary font-semibold">20 et 16 en Culture Générale</span> • <span className="text-primary font-semibold">Double 16 en ESH</span>
              </p>
            </div>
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
              <a href="https://tally.so/r/wMXOW8" target="_blank" rel="noopener noreferrer">
                Je candidate
              </a>
            </Button>
          </motion.div>
        </div>
      </section>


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
            <p className="text-foreground/70 leading-relaxed">
              Le classement ECG 2025 place WeiD Prépa parmi les meilleures prépas de France avec un taux d'intégration 
              de <strong className="text-primary">35% au Top 3</strong> (HEC, ESSEC, ESCP) en moyenne sur 3 ans.
            </p>
          </motion.div>

          <div className="max-w-4xl mx-auto">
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
                WeiD Prépa : <span className="text-primary">35% au Top 3</span> en moyenne sur 3 ans
              </span>
              <Star className="w-6 h-6 text-primary" />
            </div>
          </motion.div>
        </div>
      </section>

      {/* Detailed Results */}
      <section className="py-20 md:py-28 bg-secondary/30">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-3xl mx-auto mb-12"
          >
            <span className="section-subheading">Résultats 2024</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4 mb-6">
              Nos taux d'<span className="text-gradient">admission</span>
            </h2>
            <p className="text-foreground/70 leading-relaxed">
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
                className="glass-card p-6 rounded-2xl text-center hover-lift"
              >
                <div className="text-3xl md:text-4xl font-serif font-bold text-gradient mb-2">
                  {result.taux}
                </div>
                <div className="text-foreground font-semibold">{result.ecole}</div>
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
