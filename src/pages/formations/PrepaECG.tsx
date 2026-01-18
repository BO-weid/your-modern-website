import { motion } from 'framer-motion';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { CTASection } from '@/components/CTASection';
import { CampusSection } from '@/components/CampusSection';
import { RankingTable } from '@/components/RankingTable';
import { PrepaECGSubNav } from '@/components/FormationSubNav';
import { JPOBanner } from '@/components/JPOBanner';
import { ProgrammeOfficielCTA } from '@/components/ProgrammeOfficielCTA';
import { FormationTestimonialsSection } from '@/components/FormationTestimonialsSection';
import { Button } from '@/components/ui/button';
import { GraduationCap, Users, Trophy, Calendar, BookOpen, Target, CheckCircle, ArrowRight, Home, CreditCard, Shield, Lightbulb, Heart, Star, Clock, Euro, MapPin, Zap, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';
import { stages } from '@/data/stages';
import etudiantesTravailBinome from '@/assets/etudiantes-travail-binome.jpg';
import professeurCorrectionCopies from '@/assets/professeur-correction-copies.jpg';
import campusWorking2 from '@/assets/campus-working-2.jpg';
import weidStudentsGroup from '@/assets/weid-students-group.jpg';
import majeureTech2025 from '@/assets/majeure-tech-2025.jpg';
const stats = [{
  value: '35%',
  label: "admis au Top 3 en moyenne sur 3 ans",
  icon: Trophy
}, {
  value: '100%',
  label: 'transparents sur nos résultats',
  icon: Target
}, {
  value: '50%',
  label: "d'étudiants par classe en moins",
  icon: Users
}, {
  value: '93%',
  label: "d'admis au Top 8 en moyenne sur 3 ans",
  icon: Calendar
}];
const modules = ['Économie, Sociologie et Histoire (ESH)', 'Histoire-Géographie-Géopolitique (HGG)', 'Mathématiques approfondies', 'Mathématiques appliquées', 'Culture générale', 'Langues vivantes (2)', 'Préparation aux oraux'];
const valeurs = [{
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
const profils = [{
  title: 'Lycéens',
  desc: 'Élèves en classe de Terminale (option mathématiques obligatoire).'
}, {
  title: 'Réorientation post-bac',
  desc: 'Possibilité d\'intégrer la première année après une année dans une autre filière.'
}, {
  title: 'Admission directe',
  desc: 'Certains étudiants candidatent pour intégrer directement la deuxième année.'
}, {
  title: 'Candidats « khûbes »',
  desc: 'Étudiants souhaitant repasser les concours après une première tentative.'
}];
const PrepaECG = () => {
  return <main className="min-h-screen bg-background">
      <Navbar />
      <JPOBanner />
      <PrepaECGSubNav />
      
      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center overflow-hidden">
        {/* Background Image */}
        <div className="absolute inset-0">
          <img src={weidStudentsGroup} alt="Les étudiants de WeiD Prépa ECG" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-background/60 via-background/40 to-transparent" />
        </div>
        
        <div className="container mx-auto px-6 relative z-10 py-32">
          <motion.div initial={{
          opacity: 0,
          y: 30
        }} animate={{
          opacity: 1,
          y: 0
        }} transition={{
          duration: 0.8
        }} className="max-w-2xl">
            
            
            <h1 className="text-4xl md:text-6xl font-serif font-bold text-foreground mb-6">
              WeiD Prépa <span className="text-gradient">ECG</span>
            </h1>
            
            <p className="text-xl md:text-2xl text-foreground/70 leading-relaxed mb-8">
              La Classe Préparatoire ECG où étudier n'a plus la même signification. 
              Une des meilleures de France avec <strong className="text-primary">69% d'admis au Top 5</strong> en moyenne sur 3 ans.
            </p>
            
            <div className="flex flex-wrap gap-4">
              <Button size="lg" className="rounded-full" asChild>
                <Link to="/candidature?program=prepa-ecg">Candidater maintenant</Link>
              </Button>
              <Button size="lg" variant="outline" className="rounded-full border-foreground/30 hover:bg-foreground/10" asChild>
                <Link to="/brochure?program=prepa-ecg">Télécharger la brochure</Link>
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats - Beige */}
      <section className="py-16 bg-section-light-bg">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => <motion.div key={stat.label} initial={{
            opacity: 0,
            y: 20
          }} whileInView={{
            opacity: 1,
            y: 0
          }} viewport={{
            once: true
          }} transition={{
            delay: index * 0.1
          }} className="text-center">
                <div className="w-12 h-12 mx-auto mb-4 rounded-xl bg-primary/10 flex items-center justify-center">
                  <stat.icon className="w-6 h-6 text-primary" />
                </div>
                <div className="text-3xl md:text-4xl font-serif font-bold text-primary mb-2">
                  {stat.value}
                </div>
                <div className="text-section-light-muted text-sm">{stat.label}</div>
              </motion.div>)}
          </div>

          {/* CTA Programme Officiel - simple button */}
          <div className="mt-12">
            <ProgrammeOfficielCTA variant="button" program="ecg" buttonLink="/brochure?program=programme-officiel-ecg" />
          </div>
        </div>
      </section>

      {/* Résultats Section - Plus modeste */}
      <section className="py-20 md:py-28">
        <div className="container mx-auto px-6">
          <motion.div initial={{
          opacity: 0,
          y: 30
        }} whileInView={{
          opacity: 1,
          y: 0
        }} viewport={{
          once: true
        }} className="text-center max-w-3xl mx-auto mb-12">
            <span className="section-subheading">Nos résultats</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4 mb-6">
              Une prépa d'<span className="text-gradient">excellence</span>
            </h2>
            <p className="text-foreground/70 leading-relaxed mb-8">
              WeiD Prépa s'est imposée parmi les meilleures classes préparatoires de France 
              avec des résultats remarquables aux concours des Grandes Écoles de Commerce.
            </p>
          </motion.div>

          <div className="max-w-4xl mx-auto">
            <RankingTable compact showTitle={false} />
          </div>

          <motion.div initial={{
          opacity: 0,
          y: 20
        }} whileInView={{
          opacity: 1,
          y: 0
        }} viewport={{
          once: true
        }} className="text-center mt-10">
            <Button size="lg" className="rounded-full" asChild>
              <Link to="/formations/prepa-ecg/resultats">
                <Trophy className="w-5 h-5 mr-2" />
                Voir tous nos résultats
              </Link>
            </Button>
          </motion.div>
        </div>
      </section>

      {/* Corps Professoral - Beige */}
      <section className="py-20 md:py-28 bg-section-light-bg">
        <div className="container mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <motion.div initial={{
            opacity: 0,
            x: -30
          }} whileInView={{
            opacity: 1,
            x: 0
          }} viewport={{
            once: true
          }}>
              <span className="text-primary text-sm font-semibold tracking-wider uppercase">Excellence pédagogique</span>
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-section-light-fg mt-4 mb-6">
                Le corps <span className="text-primary">professoral</span>
              </h2>
              <div className="space-y-4 text-section-light-muted leading-relaxed">
                <p>Le corps professoral en prépa ECG est constitué sans concessions. Les professeurs ont en commun la passion de la discipline qu'ils enseignent, la capacité de la transmettre, l'enthousiasme qu'ils savent susciter, leur implication auprès des étudiants et les résultats qui ont fait leur notoriété.<strong className="text-section-light-fg">sans concessions</strong>. 
                  Rassemblés pour leur passion de la discipline qu'ils enseignent, la capacité de la transmettre, 
                  l'enthousiasme qu'ils savent susciter, leur implication auprès des étudiants, les résultats qui ont fait leur notoriété.
                </p>
                <p>Des professeurs ne confondant pas émulation et humiliation. WeiD, c'est une volonté partagée de valoriser les « vrais bons » professeurs, les expérimentés comme ceux en devenir, ceux qui savent rendre clair ce qui peut sembler complexe, et révéler ce qu'il peut y avoir de complexe derrière ce qui paraît simple.<strong className="text-primary">émulation et humiliation</strong>. 
                  WeiD, c'est une volonté partagée de valoriser les « vrais bons » professeurs, les expérimentés comme ceux en devenir, 
                  ceux grâce auxquels vous apprendrez à rendre clair ce qui peut sembler complexe, et à révéler ce qu'il peut y avoir de complexe derrière ce qui paraît trop simple.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 mt-8">
                <Link to="/formations/prepa-ecg/professeurs" className="text-primary font-medium hover:underline underline-offset-4 inline-flex items-center gap-1">
                  Découvrir nos professeurs
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <span className="text-section-light-muted">•</span>
                <Link to="/assister-cours?program=prepa-ecg" className="text-primary font-medium hover:underline underline-offset-4 inline-flex items-center gap-1">
                  Assister à un cours
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </motion.div>

            <motion.div initial={{
            opacity: 0,
            x: 30
          }} whileInView={{
            opacity: 1,
            x: 0
          }} viewport={{
            once: true
          }} className="space-y-6">
              {/* Photo grid */}
              <div className="grid grid-cols-2 gap-4">
                <div className="relative h-48 rounded-2xl overflow-hidden">
                  <img src={etudiantesTravailBinome} alt="Étudiantes en travail collaboratif" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
                </div>
                <div className="relative h-48 rounded-2xl overflow-hidden">
                  <img src={professeurCorrectionCopies} alt="Professeur corrigeant des copies" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
                </div>
              </div>
              
              {/* Card Organisation Pédagogique */}
              <div className="bg-white rounded-2xl p-6 border border-gray-200 shadow-sm">
                <div className="flex items-start gap-4 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <BookOpen className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h3 className="text-lg font-serif font-semibold text-section-light-fg">
                      Les parcours de la prépa ECG
                    </h3>
                    <p className="text-section-light-muted text-sm mt-1">
                      Toutes les options, toutes les combinaisons
                    </p>
                  </div>
                </div>
                
                <div className="space-y-3 text-section-light-muted text-sm leading-relaxed">
                  <p>
                    Chez WeiD, <strong className="text-section-light-fg">toutes les options sont proposées</strong>, toutes les combinaisons sont possibles.
                  </p>
                  <p>
                    Entre ESH et HGG, il est possible pour les étudiants de Terminale qui hésitent de bénéficier de nos conseils à partir de Janvier.
                  </p>
                  <p>
                    Pour les étudiants de première année, dans un premier temps, il n'est pas demandé de choisir entre <strong className="text-primary">mathématiques appliquées</strong> et <strong className="text-primary">mathématiques approfondies</strong>.
                  </p>
                </div>
                
                <div className="flex flex-wrap gap-3 mt-5 pt-4 border-t border-gray-100">
                  <Link to="/vision-pedagogique" className="text-primary font-medium text-sm hover:underline underline-offset-4 inline-flex items-center gap-1">
                    Notre vision pédagogique
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                  <span className="text-section-light-muted">•</span>
                  <Link to="/brochure?program=prepa-ecg" className="text-primary font-medium text-sm hover:underline underline-offset-4 inline-flex items-center gap-1">
                    Télécharger la brochure
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <section className="py-20 md:py-28">
        <div className="container mx-auto px-6">
          <motion.div initial={{
          opacity: 0,
          y: 30
        }} whileInView={{
          opacity: 1,
          y: 0
        }} viewport={{
          once: true
        }} className="text-center max-w-3xl mx-auto mb-16">
            <span className="section-subheading">Exigeant, stimulant, enthousiasmant</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4 mb-6">
              Pourquoi choisir <span className="text-gradient">WeiD</span> ?
            </h2>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
            {valeurs.map((valeur, index) => <motion.div key={valeur.title} initial={{
            opacity: 0,
            y: 30
          }} whileInView={{
            opacity: 1,
            y: 0
          }} viewport={{
            once: true
          }} transition={{
            delay: index * 0.1
          }} className="glass-card p-6 rounded-2xl text-center hover-lift group">
                <div className="w-14 h-14 mx-auto rounded-xl bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                  <valeur.icon className="w-7 h-7 text-primary" />
                </div>
                <h3 className="text-lg font-serif font-semibold text-foreground mb-2">
                  {valeur.title}
                </h3>
                <p className="text-foreground/60 text-sm">
                  {valeur.subtitle}
                </p>
              </motion.div>)}
          </div>
        </div>
      </section>

      {/* Immersion en cours - Vidéos */}
      <section className="py-20 md:py-28">
        <div className="container mx-auto px-6">
          <motion.div initial={{
          opacity: 0,
          y: 30
        }} whileInView={{
          opacity: 1,
          y: 0
        }} viewport={{
          once: true
        }} className="text-center max-w-3xl mx-auto mb-12">
            <span className="section-subheading">Immersion</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4 mb-4">
              Assistez à nos <span className="text-gradient">cours</span>
            </h2>
            <p className="text-foreground/70">
              Découvrez l'atmosphère de nos classes et le niveau d'excellence de notre enseignement.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto mb-12">
            {/* Vidéo David Colle - ESH */}
            <motion.div initial={{
            opacity: 0,
            y: 30
          }} whileInView={{
            opacity: 1,
            y: 0
          }} viewport={{
            once: true
          }}>
              <div className="relative aspect-video rounded-2xl overflow-hidden shadow-lg mb-4">
                <iframe src="https://www.youtube.com/embed/eCKxkZ7QTPA" title="Cours d'ESH avec David Colle" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen className="absolute inset-0 w-full h-full" />
              </div>
              <h3 className="font-semibold text-foreground text-lg">Cours d'ESH</h3>
              <p className="text-primary text-sm">David Colle</p>
            </motion.div>

            {/* Vidéo Bénédicte Ourbak - HGG */}
            <motion.div initial={{
            opacity: 0,
            y: 30
          }} whileInView={{
            opacity: 1,
            y: 0
          }} viewport={{
            once: true
          }} transition={{
            delay: 0.1
          }}>
              <div className="relative aspect-video rounded-2xl overflow-hidden shadow-lg mb-4">
                <iframe src="https://www.youtube.com/embed/XHbWypRsBXs" title="Cours d'HGG avec Bénédicte Ourbak" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen className="absolute inset-0 w-full h-full" />
              </div>
              <h3 className="font-semibold text-foreground text-lg">Cours d'HGG</h3>
              <p className="text-primary text-sm">Bénédicte Ourbak</p>
            </motion.div>
          </div>

          <motion.div initial={{
          opacity: 0,
          y: 20
        }} whileInView={{
          opacity: 1,
          y: 0
        }} viewport={{
          once: true
        }} className="text-center">
            <Button size="lg" className="rounded-full" asChild>
              <Link to="/assister-cours?program=prepa-ecg">
                <Calendar className="w-5 h-5 mr-2" />
                Assister à un cours
              </Link>
            </Button>
          </motion.div>
        </div>
      </section>

      {/* Parcours possibles */}
      <section className="py-20 md:py-28">
        <div className="container mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-16">
            <motion.div initial={{
            opacity: 0,
            x: -30
          }} whileInView={{
            opacity: 1,
            x: 0
          }} viewport={{
            once: true
          }}>
              <span className="section-subheading">Parcours possibles</span>
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4 mb-6">
                Tous les parcours <span className="text-gradient">disponibles</span>
              </h2>
              <p className="text-foreground/70 leading-relaxed mb-8">
                Chez WeiD, <strong className="text-foreground">toutes les options sont proposées</strong>, toutes les combinaisons sont possibles.
              </p>
              
              <div className="grid grid-cols-2 gap-4">
                {[{
                math: "Mathématiques approfondies",
                eco: "ESH"
              }, {
                math: "Mathématiques approfondies",
                eco: "HGG"
              }, {
                math: "Mathématiques appliquées",
                eco: "ESH"
              }, {
                math: "Mathématiques appliquées",
                eco: "HGG"
              }].map((parcours, index) => <motion.div key={`${parcours.math}-${parcours.eco}`} initial={{
                opacity: 0,
                scale: 0.95
              }} whileInView={{
                opacity: 1,
                scale: 1
              }} viewport={{
                once: true
              }} transition={{
                delay: index * 0.1
              }} className="p-5 rounded-xl border border-primary/30 bg-secondary/30 hover:bg-secondary/50 hover:border-primary/50 transition-all text-center">
                    <span className="block text-foreground font-medium">{parcours.math}</span>
                    <span className="text-primary font-bold text-lg">&amp; {parcours.eco}</span>
                  </motion.div>)}
              </div>
            </motion.div>

            <motion.div initial={{
            opacity: 0,
            x: 30
          }} whileInView={{
            opacity: 1,
            x: 0
          }} viewport={{
            once: true
          }}>
              <span className="section-subheading">Qui peut postuler ?</span>
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4 mb-6">
                Profils <span className="text-gradient">recherchés</span>
              </h2>
              <p className="text-foreground/70 leading-relaxed mb-8">
                WeiD recrute des étudiants déterminés, avec une volonté de se dépasser et une curiosité intellectuelle.
              </p>
              
              <div className="space-y-4">
                {profils.map((profil, index) => <motion.div key={profil.title} initial={{
                opacity: 0,
                x: 20
              }} whileInView={{
                opacity: 1,
                x: 0
              }} viewport={{
                once: true
              }} transition={{
                delay: index * 0.1
              }} className="flex items-start gap-3 p-4 rounded-xl bg-gradient-to-r from-primary/5 to-gold/5 border border-primary/10">
                    <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-foreground">{profil.title}</strong>
                      <p className="text-foreground/60 text-sm mt-1">{profil.desc}</p>
                    </div>
                  </motion.div>)}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* M&M's - Majeures & Mentors - Beige */}
      <section className="py-20 md:py-28 bg-section-light-bg">
        <div className="container mx-auto px-6">
          <motion.div initial={{
          opacity: 0,
          y: 30
        }} whileInView={{
          opacity: 1,
          y: 0
        }} viewport={{
          once: true
        }} className="text-center max-w-3xl mx-auto mb-12">
            <span className="text-primary text-sm font-semibold tracking-wider uppercase">Innovation pédagogique</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-section-light-fg mt-4 mb-6">
              M & M's : Majeures & <span className="text-primary">Mentors</span>
            </h2>
          </motion.div>

          <div className="grid lg:grid-cols-2 gap-8 max-w-6xl mx-auto">
            {/* Image avec légende */}
            <motion.div initial={{
            opacity: 0,
            x: -30
          }} whileInView={{
            opacity: 1,
            x: 0
          }} viewport={{
            once: true
          }} className="rounded-3xl overflow-hidden">
              <div className="relative">
                <img src={majeureTech2025} alt="Majeure Tech - Décembre 2025" className="w-full h-auto rounded-2xl" />
                <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent rounded-2xl" />
                <div className="absolute bottom-0 left-0 right-0 p-6">
                  <p className="text-sm text-foreground/80 mb-3">
                    <strong className="text-primary">Majeure Tech</strong> — Décembre 2025
                  </p>
                  <div className="flex items-center gap-4 flex-wrap">
                    <span className="text-xs text-foreground/60 uppercase tracking-wider">Animée par</span>
                    <div className="flex items-center gap-3">
                      <span className="px-3 py-1.5 bg-background/50 backdrop-blur-sm rounded-full text-sm font-semibold text-foreground border border-primary/20">
                        Mistral AI
                      </span>
                      <span className="px-3 py-1.5 bg-background/50 backdrop-blur-sm rounded-full text-sm font-semibold text-foreground border border-primary/20">
                        Joko
                      </span>
                      <span className="px-3 py-1.5 bg-background/50 backdrop-blur-sm rounded-full text-sm font-semibold text-foreground border border-primary/20">
                        Dust
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Texte */}
            <motion.div initial={{
            opacity: 0,
            x: 30
          }} whileInView={{
            opacity: 1,
            x: 0
          }} viewport={{
            once: true
          }} className="bg-card/80 backdrop-blur-sm rounded-3xl p-8 md:p-10 flex flex-col justify-center border border-border/30">
              <p className="text-foreground/80 leading-relaxed mb-6">
                WeiD a été la première prépa à vous permettre d'entrer chaque mois en relation avec d'anciens préparationnaires, 
                et des professionnels dans le cadre de <strong className="text-foreground">majeures</strong> – Environnement, Droit, Finance, Entrepreneuriat, « Tech »… – 
                pour donner du sens à vos années de classe préparatoire, découvrir des métiers, préparer en connaissance de cause vos entretiens de personnalité comme votre avenir.
              </p>
              <p className="text-foreground/80 leading-relaxed">
                Une équipe de <strong className="text-primary">mentors</strong> d'écoles diverses a été constituée sous la direction d'une jeune étudiante ayant intégré HEC, 
                pour accompagner durant toute la préparation, partager leur expérience et aider à progresser dans les matières faibles.
              </p>
              <div className="flex flex-wrap gap-4 mt-8">
                <Button className="rounded-full" asChild>
                  <Link to="/formations/prepa-ecg/majeures">
                    Découvrir les majeures
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Link>
                </Button>
                <Button variant="outline" className="rounded-full border-primary text-primary hover:bg-primary hover:text-primary-foreground">
                  Rencontrer les mentors
                </Button>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Section Khûbe */}
      <section className="py-20 md:py-28">
        <div className="container mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <motion.div initial={{
            opacity: 0,
            x: -30
          }} whileInView={{
            opacity: 1,
            x: 0
          }} viewport={{
            once: true
          }}>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-gold-light flex items-center justify-center">
                  <Zap className="w-6 h-6 text-background" />
                </div>
                <span className="section-subheading">Année de khûbe</span>
              </div>
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-6">
                La classe <span className="text-gradient">Khûbe</span>
              </h2>
              <div className="space-y-4 text-foreground/70 leading-relaxed">
                <p>
                  Transformer une première tentative en <strong className="text-foreground">tremplin vers l'excellence</strong>. 
                  Notre classe khûbe offre un accompagnement sur-mesure pour les étudiants qui souhaitent 
                  retenter leur chance avec les meilleures chances de succès.
                </p>
                <p>
                  Avec un <strong className="text-primary">effectif limité à 15 étudiants</strong>, 
                  notre programme khûbe permet un suivi personnalisé unique : diagnostic approfondi des copies, 
                  plan de progression individualisé et coaching régulier.
                </p>
              </div>
              
              {/* Mini stats */}
              <div className="grid grid-cols-3 gap-4 mt-8 mb-8">
                <div className="text-center p-4 rounded-xl bg-secondary/50">
                  <div className="text-2xl font-serif font-bold text-gradient">15</div>
                  <div className="text-xs text-foreground/60">max étudiants</div>
                </div>
                <div className="text-center p-4 rounded-xl bg-secondary/50">
                  <div className="text-2xl font-serif font-bold text-gradient">90%</div>
                  <div className="text-xs text-foreground/60">progression Top 5</div>
                </div>
                <div className="text-center p-4 rounded-xl bg-secondary/50">
                  <div className="text-2xl font-serif font-bold text-gradient">+3</div>
                  <div className="text-xs text-foreground/60">rangs gagnés</div>
                </div>
              </div>

              <Button size="lg" className="rounded-full" asChild>
                <Link to="/formations/prepa-ecg/khube">
                  Découvrir notre classe khûbe
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Link>
              </Button>
            </motion.div>

            <motion.div initial={{
            opacity: 0,
            x: 30
          }} whileInView={{
            opacity: 1,
            x: 0
          }} viewport={{
            once: true
          }} className="glass-card rounded-3xl p-8">
              <h3 className="text-xl font-serif font-semibold text-foreground mb-6">
                Pourquoi khûber chez WeiD ?
              </h3>
              <div className="space-y-4">
                {[{
                icon: Target,
                text: "Diagnostic approfondi de vos copies de concours"
              }, {
                icon: BookOpen,
                text: "Programme 100% personnalisé selon vos lacunes"
              }, {
                icon: Users,
                text: "Effectif ultra-réduit pour un suivi optimal"
              }, {
                icon: TrendingUp,
                text: "Méthodes éprouvées avec résultats prouvés"
              }].map((item, index) => <div key={index} className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <item.icon className="w-5 h-5 text-primary" />
                    </div>
                    <span className="text-foreground/70">{item.text}</span>
                  </div>)}
              </div>
              <div className="mt-8 pt-6 border-t border-border">
                <p className="text-sm text-foreground/60 mb-4">
                  Résultats 2024 : nos khûbes ont intégré HEC, ESSEC, ESCP, EM Lyon...
                </p>
                <Button variant="outline" className="rounded-full w-full" asChild>
                  <Link to="/formations/prepa-ecg/khube">
                    Voir les témoignages
                  </Link>
                </Button>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stages Section - Beige */}
      <section className="py-20 md:py-28 bg-section-light-bg">
        <div className="container mx-auto px-6">
          <motion.div initial={{
          opacity: 0,
          y: 30
        }} whileInView={{
          opacity: 1,
          y: 0
        }} viewport={{
          once: true
        }} className="text-center max-w-3xl mx-auto mb-12">
            <span className="text-primary text-sm font-semibold tracking-wider uppercase">Préparation complémentaire</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-section-light-fg mt-4 mb-6">
              Nos <span className="text-primary">Stages</span>
            </h2>
            <p className="text-section-light-muted leading-relaxed">
              Des programmes intensifs pour vous préparer à l'excellence : stages de pré-rentrée, 
              accompagnement annuel et formules sur mesure.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
            {stages.slice(0, 3).map((stage, index) => <motion.div key={stage.id} initial={{
            opacity: 0,
            y: 30
          }} whileInView={{
            opacity: 1,
            y: 0
          }} viewport={{
            once: true
          }} transition={{
            delay: index * 0.1
          }}>
                <Link to={`/formations/prepa-ecg/stages/${stage.id}`}>
                  <div className="bg-white rounded-2xl p-6 h-full hover-lift group cursor-pointer border border-gray-200">
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                      <GraduationCap className="w-6 h-6 text-primary" />
                    </div>
                    <h3 className="text-xl font-serif font-bold text-section-light-fg mb-2 group-hover:text-primary transition-colors">
                      {stage.title}
                    </h3>
                    <p className="text-primary text-sm font-medium mb-3">{stage.subtitle}</p>
                    <div className="space-y-1 mb-4 text-sm">
                      <div className="flex items-center gap-2 text-section-light-muted">
                        <Euro className="w-4 h-4 text-primary" />
                        <span>{stage.price}</span>
                      </div>
                      <div className="flex items-center gap-2 text-section-light-muted">
                        <Calendar className="w-4 h-4 text-primary" />
                        <span>{stage.dates}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-primary font-semibold text-sm">
                      En savoir plus
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </Link>
              </motion.div>)}
          </div>

          <motion.div initial={{
          opacity: 0,
          y: 20
        }} whileInView={{
          opacity: 1,
          y: 0
        }} viewport={{
          once: true
        }} className="text-center">
            <Button size="lg" className="rounded-full" asChild>
              <Link to="/formations/prepa-ecg/stages">Voir tous nos stages <ArrowRight className="w-5 h-5 ml-2" /></Link>
            </Button>
          </motion.div>
        </div>
      </section>

      {/* Admission */}
      <section className="py-20 md:py-28">
        <div className="container mx-auto px-6">
          <motion.div initial={{
          opacity: 0,
          y: 30
        }} whileInView={{
          opacity: 1,
          y: 0
        }} viewport={{
          once: true
        }} className="text-center max-w-3xl mx-auto mb-16">
            <span className="section-subheading">Admission</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4 mb-6">
              Intégrer WeiD Prépa <span className="text-gradient">ECG</span>
            </h2>
            <p className="text-foreground/70 leading-relaxed">
              Notre classe préparatoire ne figure pas dans Parcoursup : la candidature s'effectue directement auprès de WeiD via notre site internet.
              Notre mot d'ordre est de <strong className="text-foreground">recruter avec discernement</strong>.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {[{
            icon: Target,
            title: 'Recruter avec discernement',
            desc: 'Une présélection sur dossier, un long entretien qui doit révéler votre motivation. Ici, nous ne vous faisons pas croire qu\'il suffit de payer pour réussir.'
          }, {
            icon: CreditCard,
            title: 'Être responsable financièrement',
            desc: 'WeiD est la première prépa privée hors contrat à avoir mis un système d\'exonération des frais de scolarité, partiel ou total s\'appuyant sur les revenus fiscaux des parents.'
          }, {
            icon: Home,
            title: 'À vos côtés pour le logement',
            desc: 'WeiD dispose d\'un partenariat avec une résidence étudiante et des propriétaires à proximité des locaux. 60% de nos étudiants ne sont pas parisiens.'
          }].map((item, index) => <motion.div key={item.title} initial={{
            opacity: 0,
            y: 30
          }} whileInView={{
            opacity: 1,
            y: 0
          }} viewport={{
            once: true
          }} transition={{
            delay: index * 0.15
          }} className="glass-card rounded-3xl p-8">
                <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center mb-6">
                  <item.icon className="w-7 h-7 text-primary" />
                </div>
                <h3 className="text-xl font-semibold text-foreground mb-3">{item.title}</h3>
                <p className="text-foreground/60">{item.desc}</p>
              </motion.div>)}
          </div>

          <motion.div initial={{
          opacity: 0,
          y: 30
        }} whileInView={{
          opacity: 1,
          y: 0
        }} viewport={{
          once: true
        }} className="text-center mt-12">
            <Button size="lg" className="rounded-full">
              Candidater maintenant
            </Button>
          </motion.div>
        </div>
      </section>

      {/* Se projeter en prépa - Beige */}
      <section className="py-20 md:py-28 bg-section-light-bg">
        <div className="container mx-auto px-6">
          <div className="max-w-4xl mx-auto text-center">
            <motion.div initial={{
            opacity: 0,
            y: 30
          }} whileInView={{
            opacity: 1,
            y: 0
          }} viewport={{
            once: true
          }}>
              <span className="text-primary text-sm font-semibold tracking-wider uppercase">Découvrir WeiD</span>
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-section-light-fg mt-4 mb-6">
                Se projeter en prépa : <span className="text-primary">assister à un cours</span>
              </h2>
              <p className="text-section-light-muted leading-relaxed mb-8">
                Suis-je fait pour la classe préparatoire ? Les cours vont-ils me plaire ? Cet établissement est-il fait pour moi ?
                Autant de questions auxquelles il est difficile de répondre simplement en consultant un site internet. 
                L'engagement que représente la classe préparatoire nécessite de s'y projeter à l'avance. 
                C'est pourquoi nous offrons aux étudiants de Terminale la possibilité d'<strong className="text-section-light-fg">assister à un cours de classe préparatoire</strong>, dans la limite des places disponibles.
              </p>
              <div className="flex flex-wrap gap-4 justify-center">
                <Button size="lg" className="rounded-full">
                  S'inscrire en auditeur libre
                </Button>
                <Button size="lg" variant="outline" className="rounded-full">
                  Être rappelé
                </Button>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <FormationTestimonialsSection program="prepa-ecg" />
      <CampusSection />
      <CTASection />
      <Footer />
    </main>;
};
export default PrepaECG;