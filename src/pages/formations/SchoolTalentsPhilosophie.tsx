import { motion } from 'framer-motion';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { CTASection } from '@/components/CTASection';
import { JPOBanner } from '@/components/JPOBanner';
import { SchoolTalentsSubNav } from '@/components/FormationSubNav';
import { Button } from '@/components/ui/button';
import { 
  Brain, Lightbulb, Users, MessageSquare, 
  Target, Heart, Sparkles, ArrowRight, Download, Quote, BookOpen, Compass, Star
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';

// Images pour le hero dynamique
import heroKayak from '@/assets/talents-action/talents-kayak-slalom-1.jpg';
import heroEquestre from '@/assets/talents-action/talents-equestre-1.jpg';
import heroPiano from '@/assets/talents-action/talents-piano-concentration.jpg';
import heroBoxe from '@/assets/talents-action/talents-ines-boxe.png';
import heroVolley from '@/assets/talents-action/talents-volley-smash.jpg';
import heroCheval from '@/assets/talents-action/talents-elena-saut.png';

import seminaireInsepTravail from '@/assets/travail/seminaire-insep-travail.jpg';
import davidColle from '@/assets/david-colle-direction.jpg';
import weidLogoSymbol from '@/assets/weid-logo-symbol.svg';
import attelageDavidSimon from '@/assets/attelage-david-simon.jpg';

// Photos pour le bloc Vision
import margauxCheval from '@/assets/talents-action/margaux-cheval.jpg';
import martinKayak from '@/assets/talents-action/talents-martin-kayak.png';
import evaLisaInauguration from '@/assets/talents-action/eva-lisa-inauguration.jpg';
import inesMedaille from '@/assets/talents-action/talents-ines-medaille.png';
import melvinVolley from '@/assets/talents-action/talents-volley-smash.jpg';

const heroImages = [heroKayak, heroEquestre, heroPiano, heroBoxe, heroVolley, heroCheval];

const competences = [
  {
    icon: Brain,
    title: "L'esprit critique",
    subtitle: "Capacité personnelle",
    description: "Savoir analyser des assertions, prendre des décisions dans un contexte de données limitées, maîtriser le raisonnement hypothético-déductif.",
    details: "Nuancer son analyse et son propos, manier le raisonnement hypothético-déductif avec concision, prendre des décisions de manière juste et raisonnée.",
    color: "from-blue-500 to-blue-600",
    bgColor: "bg-blue-500/10"
  },
  {
    icon: Lightbulb,
    title: "La pensée créative",
    subtitle: "Capacité personnelle",
    description: "Résoudre des problèmes, maîtriser les techniques de recherche et d'apprentissage, innover et concevoir.",
    details: "Rechercher une information manquante et se l'approprier, résoudre des problèmes complexes et savoir innover et penser autrement.",
    color: "from-amber-500 to-amber-600",
    bgColor: "bg-amber-500/10"
  },
  {
    icon: MessageSquare,
    title: "La communication efficace",
    subtitle: "Capacité interpersonnelle",
    description: "Manier correctement la langue. Maîtriser la communication non-verbale et l'art de convaincre.",
    details: "Utiliser efficacement le langage, maîtriser la communication non verbale.",
    color: "from-purple-500 to-purple-600",
    bgColor: "bg-purple-500/10"
  },
  {
    icon: Users,
    title: "L'interaction maîtrisée",
    subtitle: "Capacité interpersonnelle",
    description: "Négocier, convaincre et persuader. Travailler collectivement. Adopter une bonne éthique de travail.",
    details: "Savoir étayer son propos, travailler en équipe, adopter une éthique de travail convenable et respectueuse et avoir une conscience sociale et environnementale.",
    color: "from-emerald-500 to-emerald-600",
    bgColor: "bg-emerald-500/10"
  }
];

const SchoolTalentsPhilosophie = () => {
  const [currentHeroIndex, setCurrentHeroIndex] = useState(0);
  const [activeCompetence, setActiveCompetence] = useState<number | null>(null);

  // Auto-rotate hero images
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentHeroIndex((prev) => (prev + 1) % heroImages.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <main className="min-h-screen bg-background">
      <Navbar />
      <JPOBanner />
      <SchoolTalentsSubNav />
      
      {/* Hero Section with Dynamic Images */}
      <section className="relative pt-32 pb-20 md:pt-40 md:pb-28 overflow-hidden">
        <div className="absolute inset-0">
          {heroImages.map((img, index) => (
            <motion.img
              key={index}
              src={img}
              alt={`WeiD Talents ${index + 1}`}
              className="absolute inset-0 w-full h-full object-cover"
              initial={{ opacity: 0 }}
              animate={{ opacity: index === currentHeroIndex ? 0.4 : 0 }}
              transition={{ duration: 1.2, ease: "easeInOut" }}
            />
          ))}
          <div className="absolute inset-0 bg-gradient-to-b from-background/50 via-background/70 to-background" />
        </div>
        <div className="absolute top-20 right-0 w-96 h-96 bg-primary/20 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-72 h-72 bg-primary/10 rounded-full blur-3xl" />
        
        <div className="container mx-auto px-4 md:px-6 relative z-10">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-4xl mx-auto text-center"
          >
            <motion.span
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              className="inline-block text-primary font-medium tracking-widest uppercase text-sm mb-6"
            >
              WeiD School Talents
            </motion.span>
            
            <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold mb-6 text-foreground">
              Notre Philosophie
            </h1>
            
            <p className="text-xl md:text-2xl text-primary font-medium tracking-wide">
              Mettre l'excellence au carré
            </p>
          </motion.div>
        </div>
      </section>

      {/* BLOC VISION - Constat vs Solution */}
      <section className="relative overflow-hidden">
        {/* PARTIE 1: CONSTAT - Fond blanc avec photos sur les côtés */}
        <div className="py-20 md:py-28 bg-white relative">
          <div className="container mx-auto px-4 md:px-6">
            <div className="max-w-7xl mx-auto">
              {/* Header */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="text-center mb-12"
              >
                <div className="flex items-center justify-center gap-3 mb-6">
                  <div className="w-12 h-1 bg-navy-deep rounded" />
                  <span className="text-sm font-bold text-navy-deep uppercase tracking-widest">Le constat</span>
                  <div className="w-12 h-1 bg-navy-deep rounded" />
                </div>
              </motion.div>

              {/* Layout principal avec photos latérales */}
              <div className="grid lg:grid-cols-12 gap-8 items-stretch">
                {/* Photo gauche - Elena */}
                <motion.div
                  initial={{ opacity: 0, x: -50 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  className="lg:col-span-3 hidden lg:block"
                >
                  <div className="rounded-2xl overflow-hidden shadow-2xl h-full">
                    <img 
                      src={evaLisaInauguration} 
                      alt="Eva et Lisa - Musique" 
                      className="w-full h-full object-cover min-h-[500px]"
                    />
                  </div>
                </motion.div>

                {/* Contenu central */}
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  className="lg:col-span-6 flex flex-col justify-center"
                >
                  <div className="bg-background rounded-3xl p-8 md:p-12 shadow-xl border border-muted/30">
                    <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-navy-deep leading-tight mb-8 text-center">
                      Un choix qui ne devrait pas exister
                    </h2>
                    
                    <div className="space-y-6 text-lg text-navy-deep/80">
                      <p className="leading-relaxed">
                        D'un côté, <strong className="text-navy-deep">l'entraînement, les répétitions, la scène</strong>, 
                        la passion qui demande tout. De l'autre, <strong className="text-navy-deep">des études supérieures ambitieuses</strong> 
                        qui offrent beaucoup.
                      </p>
                      <p className="leading-relaxed">
                        Progresser et s'accomplir dans l'un est trop souvent renoncer à l'autre.
                      </p>
                      <div className="bg-navy-deep/5 rounded-xl p-6 border-l-4 border-navy-deep">
                        <p className="text-xl font-medium text-navy-deep leading-relaxed">
                          Car si l'art et le sport font souvent les plus beaux moments d'une vie, 
                          ils réservent aussi, parfois, leur lot de déceptions. Alors les sacrifices, 
                          assumés dans la jeunesse, <strong>coûtent cher.</strong>
                        </p>
                      </div>
                    </div>
                  </div>
                </motion.div>

                {/* Photo droite - Martin */}
                <motion.div
                  initial={{ opacity: 0, x: 50 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  className="lg:col-span-3 hidden lg:block"
                >
                  <div className="rounded-2xl overflow-hidden shadow-2xl h-full">
                    <img 
                      src={martinKayak} 
                      alt="Martin - Kayak" 
                      className="w-full h-full object-cover min-h-[500px]"
                    />
                  </div>
                </motion.div>
              </div>

              {/* Photos mobiles */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="lg:hidden mt-8 grid grid-cols-2 gap-4"
              >
                <div className="rounded-xl overflow-hidden shadow-xl">
                  <img 
                    src={evaLisaInauguration} 
                    alt="Eva et Lisa - Musique" 
                    className="w-full aspect-[3/4] object-cover"
                  />
                </div>
                <div className="rounded-xl overflow-hidden shadow-xl">
                  <img 
                    src={martinKayak} 
                    alt="Martin - Kayak" 
                    className="w-full aspect-[3/4] object-cover"
                  />
                </div>
              </motion.div>
            </div>
          </div>
          
          {/* Transition arrow */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 z-20"
          >
            <div className="w-20 h-20 bg-navy-deep rounded-full flex items-center justify-center shadow-2xl border-4 border-white">
              <ArrowRight className="w-8 h-8 text-white rotate-90" />
            </div>
          </motion.div>
        </div>

        {/* PARTIE 2: SOLUTION - Fond navy avec grande photo */}
        <div className="py-24 md:py-32 bg-navy-deep relative overflow-hidden">
          {/* Background image avec overlay */}
          <div className="absolute inset-0">
            <img 
              src={inesMedaille} 
              alt="Inès - Médaillée" 
              className="w-full h-full object-cover opacity-20"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-navy-deep via-navy-deep/95 to-navy-deep/80" />
          </div>

          <div className="container mx-auto px-4 md:px-6 relative z-10">
            <div className="max-w-6xl mx-auto">
              {/* Header */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="text-center mb-12"
              >
                <div className="flex items-center justify-center gap-3 mb-6">
                  <div className="w-12 h-1 bg-primary rounded" />
                  <span className="text-sm font-bold text-primary uppercase tracking-widest">La solution</span>
                  <div className="w-12 h-1 bg-primary rounded" />
                </div>
              </motion.div>

              {/* Content */}
              <div className="grid lg:grid-cols-2 gap-12 items-center">
                {/* Texte */}
                <motion.div
                  initial={{ opacity: 0, x: -30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  className="space-y-8"
                >
                  <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white leading-tight">
                    Nous agissons pour que ce ne soit plus le cas
                  </h2>
                  
                  <div className="space-y-5 text-lg text-white/80 leading-relaxed">
                    <p>
                      Nous croyons au contraire qu'<strong className="text-white">exceller dans l'un peut être 
                      le meilleur moyen d'exceller dans l'autre</strong>.
                    </p>
                    <p>
                      Artistes et sportifs partagent des qualités communes essentielles dans le monde de demain : 
                      <strong className="text-white"> discipline de travail, goût de l'effort, soin apporté aux détails, 
                      quête du dépassement</strong>.
                    </p>
                  </div>
                </motion.div>

                {/* Citation + Signature */}
                <motion.div
                  initial={{ opacity: 0, x: 30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.2 }}
                  className="space-y-8"
                >
                  <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-8 border border-white/20">
                    <Quote className="w-10 h-10 text-primary mb-4" />
                    <p className="text-xl md:text-2xl text-white font-medium leading-relaxed">
                      Un Bachelor en Management unissant <strong>l'exigence</strong> de la classe préparatoire, 
                      <strong> la professionnalisation</strong> des Grandes Écoles et des innovations permettant 
                      de faire de chaque talent le <strong>capital d'une vie</strong>.
                    </p>
                  </div>

                  {/* David Colle signature */}
                  <div className="flex items-center gap-5">
                    <div className="w-20 h-20 rounded-full overflow-hidden border-3 border-primary shadow-xl shrink-0">
                      <img 
                        src={davidColle} 
                        alt="David Colle" 
                        className="w-full h-full object-cover object-top"
                      />
                    </div>
                    <div>
                      <p className="text-2xl font-serif">
                        <span className="font-light text-white/80">David</span>{' '}
                        <span className="font-bold text-white">COLLE</span>
                      </p>
                      <p className="text-white/60">
                        Président et co-fondateur de WeiD
                      </p>
                    </div>
                  </div>
                </motion.div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section: Non s'adapter, repenser */}
      <section className="py-20 md:py-28">
        <div className="container mx-auto px-4 md:px-6">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="order-2 lg:order-1 relative"
            >
              <div className="absolute -inset-4 bg-gradient-to-br from-primary/20 to-primary/5 rounded-3xl blur-xl" />
              <img 
                src={seminaireInsepTravail} 
                alt="Étudiants WeiD Talents lors d'un séminaire" 
                className="relative rounded-2xl shadow-2xl w-full object-cover aspect-[4/3]"
              />
              <div className="absolute -bottom-6 -right-6 bg-card border border-border rounded-xl p-6 shadow-lg">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                    <Sparkles className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <p className="font-semibold text-foreground">Programme unique</p>
                    <p className="text-sm text-muted-foreground">Pensé sur mesure</p>
                  </div>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="order-1 lg:order-2"
            >
              <span className="text-primary font-medium tracking-widest uppercase text-sm mb-4 block">
                Notre approche
              </span>
              <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-6 text-foreground">
                Non s'adapter, repenser
              </h2>
              <div className="space-y-6 text-foreground/70 text-lg">
                <p>
                  La mission de WeiD School Talents est de permettre de concilier un double projet d'excellence.
                </p>
                <p>
                  Le programme n'a pas été adapté d'un programme existant. Il a directement été pensé 
                  pour répondre au mieux aux contraintes de nos étudiants artistes et sportifs de haut niveau.
                </p>
                <p>
                  Pour cela, une équipe dédiée assure l'accompagnement de tous les étudiants dans leur 
                  double projet, et ce, tout au long de leur cursus. Une communication avec les responsables 
                  artistiques et sportifs des étudiants est mise en place dès le début de la première année 
                  pour assurer une double réussite de l'étudiant pleine et entière.
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* NEW: Merged Competences Block - Visual and Dynamic */}
      <section className="py-20 md:py-28 bg-navy-deep relative overflow-hidden">
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-72 h-72 bg-primary/5 rounded-full blur-3xl" />
        
        <div className="container mx-auto px-4 md:px-6 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <span className="text-primary font-medium tracking-widest uppercase text-sm mb-4 block">
              Notre pédagogie unique
            </span>
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-6 text-white">
              Les 4 compétences fondatrices
            </h2>
            <p className="text-lg text-white/70 max-w-3xl mx-auto">
              Inspirée de la méthode Minerva, notre maquette pédagogique forme des adultes à la tête bien faite, 
              et non bien pleine. Chaque compétence est mise en application et évaluée tout au long du cursus.
            </p>
          </motion.div>

          {/* Competences Grid - Interactive Cards */}
          <div className="grid md:grid-cols-2 gap-6 lg:gap-8 max-w-5xl mx-auto mb-16">
            {competences.map((comp, index) => (
              <motion.div
                key={comp.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="group cursor-pointer"
                onMouseEnter={() => setActiveCompetence(index)}
                onMouseLeave={() => setActiveCompetence(null)}
              >
                <div className={`relative h-full rounded-2xl overflow-hidden transition-all duration-500 ${
                  activeCompetence === index ? 'scale-[1.02]' : ''
                }`}>
                  {/* Gradient background */}
                  <div className={`absolute inset-0 bg-gradient-to-br ${comp.color} opacity-20 group-hover:opacity-30 transition-opacity`} />
                  
                  {/* Content */}
                  <div className="relative p-8 bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl h-full">
                    <div className="flex items-start gap-5">
                      {/* Icon */}
                      <div className={`w-16 h-16 rounded-2xl ${comp.bgColor} flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform`}>
                        <comp.icon className="w-8 h-8 text-white" />
                      </div>
                      
                      {/* Text */}
                      <div className="flex-1">
                        <span className="text-xs font-medium text-primary uppercase tracking-wider">
                          {comp.subtitle}
                        </span>
                        <h3 className="text-xl md:text-2xl font-bold text-white mt-1 mb-3">
                          {comp.title}
                        </h3>
                        <p className="text-white/70 leading-relaxed">
                          {comp.description}
                        </p>
                        
                        {/* Expanded details on hover */}
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ 
                            height: activeCompetence === index ? 'auto' : 0,
                            opacity: activeCompetence === index ? 1 : 0
                          }}
                          transition={{ duration: 0.3 }}
                          className="overflow-hidden"
                        >
                          <p className="text-white/60 text-sm mt-4 pt-4 border-t border-white/10">
                            {comp.details}
                          </p>
                        </motion.div>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* CTA */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.4 }}
            className="text-center"
          >
            <Button asChild size="lg" className="gap-2 bg-primary hover:bg-primary/90">
              <a href="https://tally.so/r/meaMMO" target="_blank" rel="noopener noreferrer">
                <Download className="w-5 h-5" />
                Télécharger le programme complet
              </a>
            </Button>
          </motion.div>
        </div>
      </section>

      {/* NEW: Notre Histoire Block - Synthesized */}
      <section className="py-20 md:py-28 bg-section-light-bg relative overflow-hidden">
        {/* Background image */}
        <div className="absolute right-0 top-0 w-full md:w-2/3 h-full">
          <img 
            src={attelageDavidSimon} 
            alt="David Colle et Simon Chaussende" 
            className="w-full h-full object-cover opacity-20 md:opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-section-light-bg via-section-light-bg/80 to-transparent" />
        </div>
        
        <div className="container mx-auto px-4 md:px-6 relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                  <BookOpen className="w-6 h-6 text-primary" />
                </div>
                <span className="text-primary font-medium tracking-widest uppercase text-sm">
                  Notre histoire
                </span>
              </div>
              
              <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-6 text-section-light-fg">
                Une philosophie du temps long
              </h2>
              
              <div className="space-y-6 text-section-light-muted text-lg">
                <p>
                  WeiD est né de la rencontre de deux montagnards en novembre 2022. <strong className="text-section-light-fg">David Colle</strong> et <strong className="text-section-light-fg">Pierre-Henri Chappaz</strong> partagent une même conviction : les années de classe préparatoire demeurent les plus formatrices et les plus révélatrices.
                </p>
                <p>
                  En 2024, WeiD crée <strong className="text-primary">WeiD School Talents</strong>, un Bachelor en Management entièrement dédié aux sportifs et artistes de haut niveau. Cette formation révolutionnaire permet de ne rien sacrifier : ni l'excellence académique, ni la passion.
                </p>
                <p className="font-medium text-section-light-fg">
                  WeiD a été créé pour instaurer un <span className="text-primary">continuum</span> entre le lycée, la classe préparatoire, les Grandes Écoles et le monde professionnel – un véritable <span className="text-primary">écosystème</span> dédié à l'excellence, que l'on soit étudiant en prépa classique ou talent d'exception.
                </p>
              </div>

              <Link 
                to="/notre-histoire" 
                className="inline-flex items-center gap-2 mt-8 text-primary font-semibold hover:gap-3 transition-all"
              >
                Découvrir notre histoire complète
                <ArrowRight className="w-5 h-5" />
              </Link>
            </motion.div>

            {/* Key points */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="space-y-6"
            >
              {[
                {
                  icon: Star,
                  title: "WeiD School Talents",
                  description: "Un Bachelor unique dédié aux sportifs et artistes de haut niveau, alliant exigence académique et flexibilité."
                },
                {
                  icon: Target,
                  title: "Exigence & Bienveillance",
                  description: "Pousser à l'excellence et au dépassement de soi tout en étant humain et bienveillant."
                },
                {
                  icon: Users,
                  title: "Humanités, Maths, Tech",
                  description: "Mieux articuler les Humanités, les Mathématiques, le Management et les Technologies."
                },
                {
                  icon: Heart,
                  title: "Communauté active",
                  description: "Un écosystème rassemblant professeurs, étudiants et partenaires autour de la connaissance."
                }
              ].map((item, index) => (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.3 + index * 0.1 }}
                  className="bg-white rounded-xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                      <item.icon className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-bold text-section-light-fg mb-2">{item.title}</h3>
                      <p className="text-section-light-muted">{item.description}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      <CTASection />
      <Footer />
    </main>
  );
};

export default SchoolTalentsPhilosophie;
