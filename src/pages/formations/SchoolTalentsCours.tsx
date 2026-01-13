import { motion, AnimatePresence } from 'framer-motion';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { CTASection } from '@/components/CTASection';
import { JPOBanner } from '@/components/JPOBanner';
import { SchoolTalentsSubNav } from '@/components/FormationSubNav';
import { Button } from '@/components/ui/button';
import { 
  BookOpen, Briefcase, Star, Download, ArrowRight,
  Monitor, MapPin, Calendar, Video, MessageCircle, Users,
  Target, Sparkles, ChevronDown
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

// Images pour le hero dynamique
import heroKayak from '@/assets/talents-action/talents-kayak-slalom-1.jpg';
import heroEquestre from '@/assets/talents-action/talents-equestre-1.jpg';
import heroPiano from '@/assets/talents-action/talents-piano-concentration.jpg';
import heroBoxe from '@/assets/talents-action/talents-ines-boxe.png';
import heroVolley from '@/assets/talents-action/talents-volley-smash.jpg';
import heroCheval from '@/assets/talents-action/talents-elena-saut.png';

// Photos travail
import coursVisio from '@/assets/talents-action/cours-visio.jpg';
import seminaireGroupeForce from '@/assets/talents-action/seminaire-groupe-force.jpg';

const heroImages = [heroKayak, heroEquestre, heroPiano, heroBoxe, heroVolley, heroCheval];

// Les trois piliers avec description développée
const pillars = [
  {
    icon: Briefcase,
    title: "Management",
    color: "bg-[#1a3a5c]",
    description: "Ce pilier reprend les acquis fondamentaux enseignés dans les meilleures Grandes Écoles de Commerce. Les cours sont dispensés par des professionnels en activité, experts dans leur domaine, garantissant un ancrage concret dans la réalité du monde de l'entreprise. L'objectif : acquérir des compétences opérationnelles et développer une vision stratégique des organisations.",
  },
  {
    icon: BookOpen,
    title: "Humanités",
    color: "bg-[#2a4a6c]",
    description: "Des cours exclusivement assurés par des professeurs de classe préparatoire – agrégés et expérimentés – pour acquérir une éducation interdisciplinaire rigoureuse. Ce pilier cultive l'esprit critique, la capacité d'analyse et une compréhension approfondie des grands enjeux contemporains. La rigueur intellectuelle de la prépa au service de l'épanouissement personnel.",
  },
  {
    icon: Star,
    title: "Valorisation des Talents",
    color: "bg-primary",
    description: "Un pilier unique, conçu spécifiquement pour les artistes et sportifs de haut niveau. Il permet d'acquérir des compétences personnelles concrètes à valoriser dans toute carrière : prise de parole en public, gestion de son image, création de contenu, maîtrise des outils digitaux. Ces compétences transversales sont essentielles pour réussir sa reconversion ou développer son projet passion.",
  }
];

// Curriculum sur 4 ans avec cours par pilier
const curriculumYears = [
  {
    year: 1,
    title: "ÉDIFIER",
    experience: "EXPÉRIENCE PROFESSIONNELLE OU ASSOCIATIVE DE 2 MOIS",
    management: [
      "L'entreprise : financement, fonctionnement & développement",
      "Fondamentaux du marketing",
      "Comptabilité",
      "Data modelization (Excel)"
    ],
    humanites: [
      "Mathématiques I",
      "Géopolitique & géostratégie contemporaines",
      "Fondamentaux de l'économie contemporaine",
      "L'environnement : enjeux économiques, politiques & sociaux I",
      "Philosophie & littérature I",
      "Global issues & geopolitics (in English) I",
      "Méthodes de travail & d'organisation"
    ],
    valorisation: [
      "Prise de parole en public : allier connaissances, conscience de soi & éloquence",
      "Ateliers en séminaire",
      "Académie - Création de contenu"
    ]
  },
  {
    year: 2,
    title: "ÉLEVER",
    experience: "EXPÉRIENCE PROFESSIONNELLE OU ASSOCIATIVE DE 2 MOIS",
    management: [
      "Gestion de projet",
      "Stratégie d'entreprise & modèles économiques innovants",
      "Comptabilité II"
    ],
    humanites: [
      "Mathématiques II",
      "Géopolitique & business international",
      "Entreprendre : aspects économiques & sociétaux",
      "Philosophie & littérature II",
      "Global issues and geopolitics (in English) II"
    ],
    valorisation: [
      "Concevoir un produit avec l'IA",
      "Connaissance & éloquence : monter en puissance",
      "Ateliers en séminaire",
      "Académie - Gestion de son budget personnel"
    ]
  },
  {
    year: 3,
    title: "CONSOLIDER",
    experience: "EXPÉRIENCE PROFESSIONNELLE OU ASSOCIATIVE DE 2 MOIS",
    management: [
      "Stratégies & techniques de vente",
      "Finance d'entreprise & analyse financière",
      "Management en équipe",
      "Construire un business plan",
      "Entrepreneuriat & innovation",
      "Growth marketing"
    ],
    humanites: [
      "Mathématiques III",
      "Build his (her) career in business (in English) I"
    ],
    valorisation: [
      "Ateliers en séminaire",
      "Maîtrise des outils IA",
      "Académie - Créer un évènement",
      "Préparation au TAGE MAGE & TOEIC (optionnel)"
    ]
  },
  {
    year: 4,
    title: "SE PROJETER",
    experience: "EXPÉRIENCE PROFESSIONNELLE DE 4 MOIS",
    management: [
      "Résolution de problèmes en entreprise : conflit d'intérêts, changement concurrentiel, évolution technologique",
      "Contrôle de gestion et pilotage de la performance",
      "Droit des contrats/sociétés",
      "Marketing stratégique",
      "Gestion du personnel",
      "Data et analyse de données"
    ],
    humanites: [
      "Statistiques",
      "Philosophie & sens en entreprise",
      "Build his (her) career in business (in English) II"
    ],
    valorisation: [
      "Dossier professionnel & rapport d'activités",
      "Ateliers en séminaire",
      "Préparation aux évaluations nationales",
      "Préparation aux entretiens pour l'entrée en Master (optionnel)"
    ]
  }
];

const SchoolTalentsCours = () => {
  const [currentHeroIndex, setCurrentHeroIndex] = useState(0);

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
      
      {/* Hero Section */}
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
              Les Cours
            </h1>
            
            <p className="text-xl md:text-2xl text-primary font-medium tracking-wide mb-8">
              Mettre l'excellence au carré
            </p>

            <Button asChild size="lg" variant="outline" className="gap-2">
              <a href="https://tally.so/r/meaMMO" target="_blank" rel="noopener noreferrer">
                <Download className="w-5 h-5" />
                Télécharger la plaquette
              </a>
            </Button>
          </motion.div>
        </div>
      </section>

      {/* 1. Les trois piliers - Design visuel */}
      <section className="py-16 md:py-24 bg-muted/30">
        <div className="container mx-auto px-6 md:px-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <span className="text-primary font-medium tracking-widest uppercase text-sm mb-4 block">
              Programme académique
            </span>
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-serif font-bold text-foreground mb-6">
              Trois piliers <span className="text-primary">fondamentaux</span>
            </h2>
            <p className="text-foreground/70 max-w-3xl mx-auto text-lg">
              Un programme construit autour de trois axes complémentaires pour former des talents complets, polyvalents et prêts à relever tous les défis.
            </p>
          </motion.div>

          <div className="grid lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {pillars.map((pillar, index) => (
              <motion.div
                key={pillar.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.15 }}
                className="group"
              >
                <div className="h-full bg-card border border-border rounded-2xl overflow-hidden hover:shadow-xl transition-all duration-300">
                  {/* Header coloré */}
                  <div className={`${pillar.color} p-6 text-center`}>
                    <div className="w-16 h-16 mx-auto bg-white/20 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                      <pillar.icon className="w-8 h-8 text-white" />
                    </div>
                    <h3 className="text-2xl font-serif font-bold text-white uppercase tracking-wide">
                      {pillar.title}
                    </h3>
                  </div>
                  
                  {/* Description */}
                  <div className="p-6">
                    <p className="text-foreground/70 leading-relaxed">
                      {pillar.description}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. Un parcours sur 4 ans - Design visuel avec accordéon */}
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-6 md:px-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <span className="text-primary font-medium tracking-widest uppercase text-sm mb-4 block">
              Le cursus
            </span>
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-serif font-bold text-foreground">
              UN PARCOURS SUR <span className="text-primary italic">4 ANS</span>
            </h2>
          </motion.div>

          <div className="max-w-6xl mx-auto space-y-6">
            <Accordion type="single" collapsible className="space-y-4">
              {curriculumYears.map((year, index) => (
                <AccordionItem 
                  key={year.year} 
                  value={`year-${year.year}`}
                  className="border-0"
                >
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                  >
                    <AccordionTrigger className="hover:no-underline p-0 [&[data-state=open]>div]:bg-navy-deep [&[data-state=open]>div]:text-white">
                      <div className="w-full bg-card border border-border rounded-2xl p-6 flex items-center gap-6 transition-all duration-300 hover:shadow-lg">
                        {/* Numéro d'année */}
                        <div className="flex-shrink-0 w-20 h-20 bg-primary/10 rounded-xl flex flex-col items-center justify-center border-2 border-primary/30">
                          <span className="text-3xl font-bold text-primary">{year.year}</span>
                          <span className="text-xs font-bold text-primary uppercase">Année</span>
                        </div>
                        
                        {/* Titre */}
                        <div className="flex-1 text-left">
                          <h3 className="text-2xl md:text-3xl font-serif font-bold uppercase tracking-wide">
                            {year.title}
                          </h3>
                        </div>
                        
                        {/* Chevron */}
                        <ChevronDown className="w-6 h-6 text-primary transition-transform duration-200" />
                      </div>
                    </AccordionTrigger>
                    
                    <AccordionContent>
                      <div className="mt-4 bg-white border border-border rounded-2xl overflow-hidden">
                        {/* Grille des 3 piliers */}
                        <div className="grid md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-border">
                          {/* Management */}
                          <div className="p-6">
                            <div className="bg-[#1a3a5c] text-white font-bold uppercase text-center py-2 rounded-lg mb-4 text-sm tracking-wide">
                              Management
                            </div>
                            <ul className="space-y-2">
                              {year.management.map((course, i) => (
                                <li key={i} className="flex items-start gap-2 text-foreground/70 text-sm">
                                  <span className="text-primary mt-1">•</span>
                                  {course}
                                </li>
                              ))}
                            </ul>
                          </div>
                          
                          {/* Humanités */}
                          <div className="p-6">
                            <div className="bg-[#2a4a6c] text-white font-bold uppercase text-center py-2 rounded-lg mb-4 text-sm tracking-wide">
                              Humanités
                            </div>
                            <ul className="space-y-2">
                              {year.humanites.map((course, i) => (
                                <li key={i} className="flex items-start gap-2 text-foreground/70 text-sm">
                                  <span className="text-primary mt-1">•</span>
                                  {course}
                                </li>
                              ))}
                            </ul>
                          </div>
                          
                          {/* Valorisation */}
                          <div className="p-6">
                            <div className="bg-primary text-white font-bold uppercase text-center py-2 rounded-lg mb-4 text-sm tracking-wide">
                              Valorisation
                            </div>
                            <ul className="space-y-2">
                              {year.valorisation.map((course, i) => (
                                <li key={i} className="flex items-start gap-2 text-foreground/70 text-sm">
                                  <span className="text-primary mt-1">•</span>
                                  {course}
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                        
                        {/* Expérience requise */}
                        <div className="bg-primary/10 border-t border-border px-6 py-4 text-center">
                          <span className="text-primary font-bold uppercase text-sm tracking-wide">
                            {year.experience}
                          </span>
                        </div>
                      </div>
                    </AccordionContent>
                  </motion.div>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </div>
      </section>

      {/* 3. Une formule hybride */}
      <section className="py-16 md:py-24 bg-muted/30">
        <div className="container mx-auto px-6 md:px-10 max-w-6xl">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <span className="text-primary/80 text-sm font-semibold tracking-wider uppercase">La méthode pédagogique</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-3">
              Une formule hybride qui s'adapte aux <span className="line-through text-foreground/50">contraintes</span> <span className="text-primary">envies de chacun</span>
            </h2>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-12">
            {/* Bloc Cours en visioconférence */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center"
            >
              <div className="w-16 h-16 mx-auto mb-6 bg-primary/10 rounded-2xl flex items-center justify-center">
                <Monitor className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-2xl font-serif font-bold text-foreground mb-2">
                Des cours en visioconférence<br />(possibles en présence <span className="inline-flex items-center bg-primary text-white text-xs font-bold px-2 py-0.5 rounded-full ml-1">NEW</span>)
              </h3>
              <p className="text-primary font-semibold uppercase tracking-wide text-sm mb-6">
                4 matinées par semaine
              </p>
              
              <div className="aspect-[16/10] rounded-2xl overflow-hidden mb-6">
                <img src={coursVisio} alt="Cours en visioconférence" className="w-full h-full object-cover" />
              </div>
              
              <ul className="text-left space-y-4 text-foreground/80">
                <li className="flex items-start gap-3">
                  <Calendar className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                  <span><strong className="text-foreground">4 matinées</strong> par semaine</span>
                </li>
                <li className="flex items-start gap-3">
                  <Video className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                  <span><strong className="text-foreground">Replay disponibles</strong> en cas d'absence</span>
                </li>
                <li className="flex items-start gap-3">
                  <MessageCircle className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                  <span>Pensés pour la visioconférence, les cours sont <strong className="text-foreground">intenses et participatifs</strong></span>
                </li>
                <li className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                  <span><strong className="text-foreground">Pour ceux qui le souhaitent</strong>, les cours peuvent également être suivis en présence dans notre campus à Paris <span className="inline-flex items-center bg-primary text-white text-xs font-bold px-2 py-0.5 rounded-full ml-1">NEW</span></span>
                </li>
              </ul>
            </motion.div>

            {/* Bloc 5 séminaires intensifs */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="text-center"
            >
              <div className="w-16 h-16 mx-auto mb-6 bg-primary/10 rounded-2xl flex items-center justify-center">
                <Users className="w-8 h-8 text-primary" />
              </div>
              <h3 className="text-2xl font-serif font-bold text-foreground mb-2">
                5 séminaires<br />intensifs annuels
              </h3>
              <p className="text-primary font-semibold uppercase tracking-wide text-sm mb-6">
                De 3 jours chacun
              </p>
              
              <div className="aspect-[16/10] rounded-2xl overflow-hidden mb-6">
                <img src={seminaireGroupeForce} alt="Séminaire intensif" className="w-full h-full object-cover" />
              </div>
              
              <ul className="text-left space-y-4 text-foreground/80">
                <li className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                  <span><strong className="text-foreground">Lieux d'exception :</strong> HEC, Musée du Louvre, base militaire, etc.</span>
                </li>
                <li className="flex items-start gap-3">
                  <Target className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                  <span>Une <strong className="text-foreground">thématique spécifique</strong> à chaque séminaire (collectif, carrière, quête de sens, performance, etc.)</span>
                </li>
                <li className="flex items-start gap-3">
                  <Sparkles className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                  <span><strong className="text-foreground">Au programme :</strong> Ateliers, missions, conférences, rencontres, ...</span>
                </li>
              </ul>
            </motion.div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-section-light-bg">
        <div className="container mx-auto px-4 md:px-6 text-center">
          <Button asChild size="lg" className="gap-2">
            <a href="https://tally.so/r/meaMMO" target="_blank" rel="noopener noreferrer">
              Télécharger le programme complet
              <ArrowRight className="w-5 h-5" />
            </a>
          </Button>
        </div>
      </section>

      <CTASection />
      <Footer />
    </main>
  );
};

export default SchoolTalentsCours;
