import { motion } from 'framer-motion';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { CTASection } from '@/components/CTASection';
import { CampusSection } from '@/components/CampusSection';
import { JPOBanner } from '@/components/JPOBanner';
import { PrepaMPSISubNav } from '@/components/FormationSubNav';
import { Button } from '@/components/ui/button';
import { FlaskConical, Users, Calendar, BookOpen, Target, CheckCircle, ArrowRight, Shield, Heart, Lightbulb, GraduationCap, Clock, Euro, Atom, Brain, Cpu, Globe, Zap, Star, Building2, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';
import weidStudentsGroup from '@/assets/weid-students-group.jpg';
import campusWorking3 from '@/assets/campus-working-3.jpg';
import campusClassroom from '@/assets/campus-classroom.jpg';
import { useProfessors } from '@/hooks/useProfessors';
import { Skeleton } from '@/components/ui/skeleton';

// Logos écoles
import logoPolytechnique from '@/assets/ecoles/logo-polytechnique.png';
import logoENS from '@/assets/ecoles/logo-ens.png';
import logoCentraleSupelec from '@/assets/ecoles/logo-centralesupelec.png';
import logoMinesPonts from '@/assets/ecoles/logo-mines-ponts.png';
import logoCCINP from '@/assets/ecoles/logo-ccinp.png';
import logoE3aPolytech from '@/assets/ecoles/logo-e3a-polytech.png';

const stats = [
  { value: '24', label: 'étudiants maximum par classe', icon: Users },
  { value: '3h', label: "d'anglais/français (vs 2h ailleurs)", icon: Globe },
  { value: '100%', label: 'transparents sur nos résultats', icon: Shield },
  { value: '24/7', label: 'accès aux locaux', icon: Clock },
];

const valeurs = [
  { icon: Shield, title: 'Concourir pour grandir', subtitle: 'La prépa, bastion de l\'exigence' },
  { icon: Users, title: 'Classes bien faites...', subtitle: '...non bien pleines !' },
  { icon: Heart, title: 'Édifier, Élever, Unir', subtitle: 'Trois maîtres-mots chez WeiD' },
  { icon: Lightbulb, title: 'Un autre état d\'esprit', subtitle: 'L\'éducation n\'est pas un marché' },
];

const ecolesCibles = [
  { name: 'Polytechnique', subtitle: 'X', logo: logoPolytechnique },
  { name: 'ENS', subtitle: 'Ulm, Lyon, Saclay, Rennes', logo: logoENS },
  { name: 'Centrale-Supélec', subtitle: 'Concours Centrale', logo: logoCentraleSupelec },
  { name: 'Mines-Ponts', subtitle: '28 écoles', logo: logoMinesPonts },
  { name: 'CCINP', subtitle: '70 écoles', logo: logoCCINP },
  { name: 'E3A-Polytech', subtitle: '69 écoles', logo: logoE3aPolytech },
];

const emploiDuTemps = [
  { jour: 'Lundi', matin: 'DS (4h)', aprem: 'Physique' },
  { jour: 'Mardi', matin: 'Mathématiques', aprem: 'Informatique / SII' },
  { jour: 'Mercredi', matin: 'Physique', aprem: 'Khôlles' },
  { jour: 'Jeudi', matin: 'Mathématiques', aprem: 'Français-Philo' },
  { jour: 'Vendredi', matin: 'Mathématiques', aprem: 'LV / Chimie' },
  { jour: 'Samedi', matin: 'DS ou Khôlles', aprem: '—' },
];

// Mapping des établissements d'origine des professeurs
const professorEstablishments: Record<string, string> = {
  'Pierre Rizkallah': 'Ginette',
  'Philippe Gallic': 'Henri IV',
  'Catherine Velay': 'Louis Le Grand',
  'Daniel Sadoun': 'Saint-Louis',
  'Axel Delmotte': 'WeiD',
};

const PrepaMPSI = () => {
  const { data: professors, isLoading: isLoadingProfessors } = useProfessors('prepa-mpsi');
  const featuredProfessors = professors?.slice(0, 4) || [];

  return (
    <main className="min-h-screen bg-background">
      <Navbar />
      <JPOBanner />
      <PrepaMPSISubNav />
      
      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center overflow-hidden">
        <div className="absolute inset-0">
          <img 
            src={weidStudentsGroup} 
            alt="Les étudiants de WeiD Prépa Scientifique" 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-background/80 via-background/50 to-transparent" />
        </div>
        
        <div className="container mx-auto px-6 relative z-10 py-32">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-2xl"
          >
            <div className="flex flex-wrap items-center gap-3 mb-6">
              <div className="w-16 h-16 rounded-2xl bg-primary flex items-center justify-center">
                <FlaskConical className="w-8 h-8 text-primary-foreground" />
              </div>
            </div>
            
            <h1 className="text-4xl md:text-6xl font-serif font-bold text-foreground mb-6">
              WeiD Prépa <span className="text-primary">Scientifique</span>
            </h1>
            
            <p className="text-xl md:text-2xl text-foreground/80 leading-relaxed mb-4">
              <strong className="text-primary">Exigence, excellence, émulation</strong>
            </p>
            
            <p className="text-lg text-foreground/70 leading-relaxed mb-8">
              Après avoir fait de sa classe préparatoire commerciale l'une des meilleures de France dès la première année d'existence, 
              WeiD a rassemblé les professeurs les plus expérimentés pour sa classe prépa scientifique MPSI.
            </p>
            
            <div className="flex flex-wrap gap-4">
              <Button size="lg" className="rounded-full" asChild>
                <Link to="/candidature?program=prepa-mpsi">Candidater maintenant</Link>
              </Button>
              <Button size="lg" variant="outline" className="rounded-full border-primary text-primary hover:bg-primary hover:text-primary-foreground" asChild>
                <Link to="/brochure?program=prepa-mpsi">Télécharger la brochure</Link>
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 bg-section-light-bg">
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
                <div className="text-3xl md:text-4xl font-serif font-bold text-primary mb-2">
                  {stat.value}
                </div>
                <div className="text-section-light-muted text-sm">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Pourquoi choisir WeiD */}
      <section className="py-20 md:py-28">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-3xl mx-auto mb-16"
          >
            <span className="text-primary text-sm font-semibold tracking-wider uppercase">Exigeant, stimulant, enthousiasmant</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4 mb-6">
              Pourquoi choisir <span className="text-primary">WeiD</span> ?
            </h2>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {valeurs.map((valeur, index) => (
              <motion.div
                key={valeur.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="glass-card p-6 rounded-2xl text-center hover-lift group"
              >
                <div className="w-14 h-14 mx-auto rounded-xl bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                  <valeur.icon className="w-7 h-7 text-primary" />
                </div>
                <h3 className="text-lg font-serif font-semibold text-foreground mb-2">
                  {valeur.title}
                </h3>
                <p className="text-foreground/60 text-sm">
                  {valeur.subtitle}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Écoles Cibles */}
      <section className="py-20 md:py-28 bg-section-light-bg">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-3xl mx-auto mb-16"
          >
            <span className="text-primary text-sm font-semibold tracking-wider uppercase">Vos ambitions</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-section-light-fg mt-4 mb-6">
              Les <span className="text-primary">écoles cibles</span>
            </h2>
            <p className="text-section-light-muted">
              La prépa MPSI ouvre les portes des plus grandes écoles d'ingénieurs françaises, 
              de Polytechnique aux ENS en passant par Centrale-Supélec et les Mines.
            </p>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {ecolesCibles.map((ecole, index) => (
              <motion.div
                key={ecole.name}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="bg-white rounded-2xl p-6 border border-border hover:border-primary/30 transition-all group flex flex-col items-center text-center"
              >
                <div className="h-20 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
                  <img 
                    src={ecole.logo} 
                    alt={`Logo ${ecole.name}`}
                    className="max-h-20 max-w-[140px] object-contain"
                  />
                </div>
                <h3 className="text-xl font-serif font-bold text-section-light-fg mb-1">{ecole.name}</h3>
                <p className="text-primary text-sm font-medium">{ecole.subtitle}</p>
              </motion.div>
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mt-10"
          >
            <Button size="lg" className="rounded-full" asChild>
              <Link to="/formations/prepa-mpsi/objectifs">
                <Target className="w-5 h-5 mr-2" />
                Découvrir tous les concours
              </Link>
            </Button>
          </motion.div>
        </div>
      </section>

      {/* Corps Professoral */}
      <section className="py-20 md:py-28">
        <div className="container mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-16 items-start">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <span className="text-primary text-sm font-semibold tracking-wider uppercase">Excellence pédagogique</span>
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4 mb-6">
                Le corps <span className="text-primary">professoral</span>
              </h2>
              <div className="space-y-4 text-foreground/70 leading-relaxed">
                <p>
                  Pour sa première année d'existence, le corps professoral en prépa scientifique est constitué <strong className="text-foreground">sans concessions</strong>. 
                  Il rassemble des professeurs chevronnés ayant enseigné à <strong className="text-primary">Henri IV</strong> (Mathématiques), 
                  à <strong className="text-primary">Louis Le Grand</strong> (Physique), à <strong className="text-primary">Ginette</strong> (Chimie), à <strong className="text-primary">Saint-Louis</strong> (Littérature) entourés de plus jeunes diplômés de l'X.
                </p>
                <p>
                  Rassemblés chez WeiD pour leur passion de la discipline qu'ils enseignent, la capacité de la transmettre, 
                  l'enthousiasme qu'ils savent susciter, leur implication auprès des étudiants, ils sont des professeurs ne confondant pas <strong className="text-foreground">émulation et humiliation</strong>.
                </p>
              </div>
              
              <div className="flex gap-4 mt-8">
                <Button className="rounded-full" asChild>
                  <Link to="/formations/prepa-mpsi/professeurs">Découvrir nos professeurs</Link>
                </Button>
                <Button variant="outline" className="rounded-full border-primary text-primary hover:bg-primary hover:text-primary-foreground" asChild>
                  <Link to="/assister-cours?program=prepa-mpsi">Assister à un cours</Link>
                </Button>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="space-y-6"
            >
              {isLoadingProfessors ? (
                <div className="grid grid-cols-2 gap-4">
                  {[1, 2, 3, 4].map((i) => (
                    <Skeleton key={i} className="h-40 rounded-2xl" />
                  ))}
                </div>
              ) : featuredProfessors.length > 0 ? (
                <div className="grid grid-cols-2 gap-4">
                  {featuredProfessors.map((professor, index) => (
                    <motion.div
                      key={professor.id}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: index * 0.1 }}
                      className="glass-card rounded-2xl p-4 text-center group hover:border-primary/30 transition-all relative"
                    >
                      {professorEstablishments[professor.name] && (
                        <div className="absolute -top-2 -right-2 bg-primary text-primary-foreground text-[10px] font-semibold px-2 py-0.5 rounded-full shadow-md">
                          {professorEstablishments[professor.name]}
                        </div>
                      )}
                      {professor.photo_url ? (
                        <img 
                          src={professor.photo_url} 
                          alt={professor.name}
                          className="w-16 h-16 rounded-full object-cover mx-auto mb-3 group-hover:scale-105 transition-transform"
                        />
                      ) : (
                        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center mx-auto mb-3 group-hover:scale-105 transition-transform">
                          <GraduationCap className="w-8 h-8 text-primary" />
                        </div>
                      )}
                      <h4 className="font-semibold text-foreground text-sm">{professor.name}</h4>
                      <p className="text-xs text-primary">{professor.subject}</p>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <div className="glass-card rounded-3xl p-8">
                  <h3 className="text-2xl font-serif font-semibold text-foreground mb-6">
                    Les mathématiques
                  </h3>
                  <p className="text-foreground/70 leading-relaxed">
                    Compte tenu de la place importante des mathématiques en classe préparatoire MPSI, l'équipe de WeiD est fière de pouvoir compter sur un <strong className="text-foreground">« professeur légendaire »</strong> dans sa discipline. 
                    Philippe Gallic a enseigné la quasi totalité de sa carrière en classes préparatoires, d'abord en filière HEC puis en filière scientifique, 
                    au total plus d'une vingtaine d'années au <strong className="text-primary">lycée Henri IV</strong>.
                  </p>
                </div>
              )}
            </motion.div>
          </div>
        </div>
      </section>

      {/* Emploi du temps */}
      <section className="py-20 md:py-28 bg-section-light-bg">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-3xl mx-auto mb-12"
          >
            <span className="text-primary text-sm font-semibold tracking-wider uppercase">Organisation</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-section-light-fg mt-4 mb-6">
              L'emploi du temps <span className="text-primary">type</span>
            </h2>
            <p className="text-section-light-muted">
              Un rythme soutenu mais équilibré, avec des DS le lundi matin, des khôlles régulières 
              et des RDV pédagogiques individuels pour un suivi personnalisé.
            </p>
          </motion.div>

          <div className="max-w-4xl mx-auto">
            <div className="bg-white rounded-2xl border border-border overflow-hidden">
              <div className="grid grid-cols-3 bg-primary/5 border-b border-border">
                <div className="p-4 font-semibold text-section-light-fg">Jour</div>
                <div className="p-4 font-semibold text-section-light-fg text-center">Matin</div>
                <div className="p-4 font-semibold text-section-light-fg text-center">Après-midi</div>
              </div>
              {emploiDuTemps.map((jour, index) => (
                <motion.div
                  key={jour.jour}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.05 }}
                  className="grid grid-cols-3 border-b border-border last:border-b-0 hover:bg-primary/5 transition-colors"
                >
                  <div className="p-4 font-medium text-section-light-fg">{jour.jour}</div>
                  <div className="p-4 text-center text-section-light-muted">{jour.matin}</div>
                  <div className="p-4 text-center text-section-light-muted">{jour.aprem}</div>
                </motion.div>
              ))}
            </div>
            
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="mt-6 p-4 bg-primary/10 rounded-xl text-center"
            >
              <p className="text-section-light-muted text-sm">
                <strong className="text-primary">Étude surveillée facultative</strong> de 19h30 à 21h30 pour les internes et demi-pensionnaires
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Filière MPSI → MP */}
      <section className="py-20 md:py-28">
        <div className="container mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <span className="text-primary text-sm font-semibold tracking-wider uppercase">Notre filière</span>
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4 mb-6">
                Le parcours <span className="text-primary">MPSI → MP</span>
              </h2>
              <div className="space-y-4 text-foreground/70 leading-relaxed">
                <p>
                  Pour la première année d'existence de sa classe prépa scientifique, WeiD se concentre uniquement sur une classe préparatoire <strong className="text-foreground">MPSI</strong> afin d'assurer l'accompagnement de nos étudiants vers le concours avec un nombre restreint d'étudiants.
                </p>
                <p>
                  WeiD assurera dès la rentrée <strong className="text-primary">2026</strong> une continuité de parcours avec la filière <strong className="text-primary">MP</strong>.
                </p>
              </div>
              
              <div className="mt-8 space-y-4">
                <div className="flex items-center gap-4 p-4 rounded-xl bg-primary/5 border border-primary/20">
                  <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-bold">1</div>
                  <div>
                    <h4 className="font-semibold text-foreground">MPSI - 1ère année</h4>
                    <p className="text-sm text-foreground/60">Options : SII ou Informatique</p>
                  </div>
                </div>
                <div className="flex justify-center">
                  <ArrowRight className="w-6 h-6 text-primary rotate-90" />
                </div>
                <div className="flex items-center gap-4 p-4 rounded-xl bg-primary/5 border border-primary/20">
                  <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-bold">2</div>
                  <div>
                    <h4 className="font-semibold text-foreground">MP / MPI - 2ème année</h4>
                    <p className="text-sm text-foreground/60">Ouverture prévue rentrée 2026</p>
                  </div>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <img 
                src={campusClassroom} 
                alt="Salle de classe WeiD" 
                className="rounded-3xl shadow-xl"
              />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Khôlles & Suivi */}
      <section className="py-20 md:py-28 bg-section-light-bg">
        <div className="container mx-auto px-6">
          <div className="grid md:grid-cols-2 gap-12">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="bg-white rounded-3xl p-8 border border-border"
            >
              <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mb-6">
                <BookOpen className="w-7 h-7 text-primary" />
              </div>
              <h3 className="text-2xl font-serif font-bold text-section-light-fg mb-4">
                Le système de <span className="text-primary">khôlles</span>
              </h3>
              <p className="text-section-light-muted leading-relaxed mb-4">
                Les khôlles (oraux d'entraînement) sont au cœur de la préparation aux concours. 
                Chaque semaine, vous passerez plusieurs khôlles dans les matières principales.
              </p>
              <ul className="space-y-3">
                {['Khôlles garanties pour tous', 'Préparation intensive aux oraux', 'Feedback personnalisé immédiat'].map((item, i) => (
                  <li key={i} className="flex items-center gap-3 text-section-light-muted">
                    <CheckCircle className="w-5 h-5 text-primary flex-shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="bg-white rounded-3xl p-8 border border-border"
            >
              <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mb-6">
                <Target className="w-7 h-7 text-primary" />
              </div>
              <h3 className="text-2xl font-serif font-bold text-section-light-fg mb-4">
                Suivi <span className="text-primary">individualisé</span>
              </h3>
              <p className="text-section-light-muted leading-relaxed mb-4">
                Chez WeiD, chaque étudiant bénéficie d'un accompagnement personnalisé 
                pour maximiser sa progression et atteindre ses objectifs.
              </p>
              <ul className="space-y-3">
                {['RDV pédagogiques individuels hebdomadaires', 'Reprises individualisées des copies', 'Coaching orientation et concours'].map((item, i) => (
                  <li key={i} className="flex items-center gap-3 text-section-light-muted">
                    <CheckCircle className="w-5 h-5 text-primary flex-shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Tarifs */}
      <section className="py-20 md:py-28">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="max-w-3xl mx-auto text-center"
          >
            <span className="text-primary text-sm font-semibold tracking-wider uppercase">Investissement</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4 mb-6">
              Tarifs <span className="text-primary">2025-2026</span>
            </h2>
            
            <div className="bg-gradient-to-br from-primary/5 to-gold/5 rounded-3xl p-8 md:p-12 border border-primary/20">
              <div className="flex items-center justify-center gap-2 mb-4">
                <Euro className="w-8 h-8 text-primary" />
                <span className="text-5xl md:text-6xl font-serif font-bold text-primary">14 200</span>
                <span className="text-2xl text-foreground/60">€/an</span>
              </div>
              <p className="text-foreground/70 mb-6">
                Frais de scolarité annuels (hors hébergement et restauration)
              </p>
              
              <div className="bg-white rounded-2xl p-6 border border-border mb-6">
                <h4 className="font-semibold text-foreground mb-2">💰 Bourses WeiD</h4>
                <p className="text-foreground/60 text-sm">
                  WeiD propose un système de bourses <strong className="text-foreground">plus large que les critères CROUS</strong> 
                  pour permettre à tous les talents d'accéder à l'excellence.
                </p>
              </div>
              
              <div className="flex flex-wrap justify-center gap-4">
                <Button size="lg" className="rounded-full" asChild>
                  <Link to="/candidature?program=prepa-mpsi">Candidater</Link>
                </Button>
                <Button size="lg" variant="outline" className="rounded-full border-primary text-primary hover:bg-primary hover:text-primary-foreground" asChild>
                  <Link to="/formations/prepa-mpsi/admission">Processus d'admission</Link>
                </Button>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <CampusSection />
      <CTASection />
      <Footer />
    </main>
  );
};

export default PrepaMPSI;
