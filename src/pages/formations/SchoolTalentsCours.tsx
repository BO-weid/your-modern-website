import { motion } from 'framer-motion';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { CTASection } from '@/components/CTASection';
import { JPOBanner } from '@/components/JPOBanner';
import { SchoolTalentsSubNav } from '@/components/FormationSubNav';
import { Button } from '@/components/ui/button';
import { 
  BookOpen, Briefcase, Star, Download, ArrowRight,
  Monitor, MapPin, Calendar, Video, MessageCircle, Users,
  Target, Sparkles, ChevronDown, CheckCircle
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

// Photos travail pour les piliers
import hecPresentation from '@/assets/travail/hec-presentation.jpg';
import coursTableauWeid from '@/assets/travail/cours-tableau-weid.jpg';
import coursInsepPresentation from '@/assets/travail/cours-insep-presentation.jpg';

// Photos formule hybride
import coursVisio from '@/assets/talents-action/cours-visio.jpg';
import seminaireGroupeForce from '@/assets/talents-action/seminaire-groupe-force.jpg';

const heroImages = [heroKayak, heroEquestre, heroPiano, heroBoxe, heroVolley, heroCheval];

// Les trois piliers avec style identique à SchoolTalents
const piliers = [
  {
    title: 'Management',
    desc: 'Ce pilier reprend les acquis fondamentaux des Grandes Écoles. Les cours sont assurés par des professionnels en entreprise.',
    courses: [
      "L'entreprise : financement, fonctionnement & développement",
      'Fondamentaux du marketing',
      'Comptabilité & Data modelization',
      "Gestion de projet & Stratégie d'entreprise",
    ],
    image: hecPresentation,
  },
  {
    title: 'Humanités',
    desc: "Des cours uniquement assurés par des professeurs de classe préparatoire pour acquérir une éducation interdisciplinaire rigoureuse.",
    courses: [
      'Mathématiques',
      "Fondamentaux de l'économie contemporaine",
      'Enjeux environnementaux',
      'Global issues & geopolitics (in English)',
      'Philosophie & littérature',
    ],
    image: coursTableauWeid,
  },
  {
    title: 'Valorisation des Talents',
    desc: 'Des compétences personnelles à valoriser dans toute carrière artistique ou sportive.',
    courses: [
      'Prise de parole en public & éloquence',
      'Création de contenu',
      "Concevoir un produit avec l'IA",
      'Académie - Gestion de son budget personnel',
    ],
    image: coursInsepPresentation,
  },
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
  const [expandedYears, setExpandedYears] = useState<number[]>([]);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentHeroIndex((prev) => (prev + 1) % heroImages.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const toggleYear = (year: number) => {
    setExpandedYears(prev => 
      prev.includes(year) 
        ? prev.filter(y => y !== year)
        : [...prev, year]
    );
  };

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

      {/* 1. Les trois piliers - Fond beige/crème */}
      <section className="py-12 md:py-16 bg-section-light-bg">
        <div className="container mx-auto px-6 md:px-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-3xl mx-auto mb-16"
          >
            <span className="text-primary text-sm font-semibold tracking-wider uppercase">Programme académique</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-section-light-fg mt-4 mb-6">
              Trois piliers <span className="text-primary">fondamentaux</span>
            </h2>
            <p className="text-section-light-muted">
              Un programme construit autour de trois axes complémentaires pour former des talents complets et polyvalents.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {piliers.map((pilier, index) => (
              <motion.div
                key={pilier.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.15 }}
                className="bg-white rounded-3xl overflow-hidden shadow-lg border border-gray-100"
              >
                <div className="relative aspect-[16/9] overflow-hidden">
                  <img src={pilier.image} alt={pilier.title} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-primary/20" />
                </div>
                <div className="p-8">
                  <h3 className="text-2xl font-serif font-bold text-primary mb-4">
                    {pilier.title}
                  </h3>
                  <p className="text-gray-600 mb-6">{pilier.desc}</p>
                  <ul className="space-y-2">
                    {pilier.courses.map((course) => (
                      <li key={course} className="flex items-start gap-2 text-gray-700 text-sm">
                        <CheckCircle className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                        {course}
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. Un parcours sur 4 ans - Design visuel amélioré */}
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

          <div className="max-w-6xl mx-auto space-y-8">
            {curriculumYears.map((yearData, index) => {
              const isExpanded = expandedYears.includes(yearData.year);
              
              return (
                <motion.div
                  key={yearData.year}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="bg-card border border-border rounded-2xl overflow-hidden shadow-lg"
                >
                  {/* Header de l'année */}
                  <div className="bg-navy-deep p-6 flex items-center gap-6">
                    <div className="flex-shrink-0 w-20 h-20 bg-primary rounded-xl flex flex-col items-center justify-center">
                      <span className="text-3xl font-bold text-white">{yearData.year}</span>
                      <span className="text-xs font-bold text-white/80 uppercase">Année</span>
                    </div>
                    <div className="flex-1">
                      <h3 className="text-2xl md:text-3xl font-serif font-bold text-white uppercase tracking-wide">
                        {yearData.title}
                      </h3>
                    </div>
                  </div>

                  {/* Grille des 3 piliers - Toujours visible avec quelques cours */}
                  <div className="grid md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-border bg-white">
                    {/* Management */}
                    <div className="p-6">
                      <div className="bg-[#1a3a5c] text-white font-bold uppercase text-center py-3 rounded-lg mb-4 text-sm tracking-wide">
                        Management
                      </div>
                      <ul className="space-y-3">
                        {(isExpanded ? yearData.management : yearData.management.slice(0, 3)).map((course, i) => (
                          <li key={i} className="flex items-start gap-2 text-foreground text-sm">
                            <span className="text-primary mt-0.5 text-lg">•</span>
                            {course}
                          </li>
                        ))}
                        {!isExpanded && yearData.management.length > 3 && (
                          <li className="text-muted-foreground text-sm italic">
                            + {yearData.management.length - 3} autre{yearData.management.length - 3 > 1 ? 's' : ''} cours...
                          </li>
                        )}
                      </ul>
                    </div>
                    
                    {/* Humanités */}
                    <div className="p-6">
                      <div className="bg-[#2a4a6c] text-white font-bold uppercase text-center py-3 rounded-lg mb-4 text-sm tracking-wide">
                        Humanités
                      </div>
                      <ul className="space-y-3">
                        {(isExpanded ? yearData.humanites : yearData.humanites.slice(0, 3)).map((course, i) => (
                          <li key={i} className="flex items-start gap-2 text-foreground text-sm">
                            <span className="text-primary mt-0.5 text-lg">•</span>
                            {course}
                          </li>
                        ))}
                        {!isExpanded && yearData.humanites.length > 3 && (
                          <li className="text-muted-foreground text-sm italic">
                            + {yearData.humanites.length - 3} autre{yearData.humanites.length - 3 > 1 ? 's' : ''} cours...
                          </li>
                        )}
                      </ul>
                    </div>
                    
                    {/* Valorisation */}
                    <div className="p-6">
                      <div className="bg-primary text-white font-bold uppercase text-center py-3 rounded-lg mb-4 text-sm tracking-wide">
                        Valorisation
                      </div>
                      <ul className="space-y-3">
                        {(isExpanded ? yearData.valorisation : yearData.valorisation.slice(0, 3)).map((course, i) => (
                          <li key={i} className="flex items-start gap-2 text-foreground text-sm">
                            <span className="text-primary mt-0.5 text-lg">•</span>
                            {course}
                          </li>
                        ))}
                        {!isExpanded && yearData.valorisation.length > 3 && (
                          <li className="text-muted-foreground text-sm italic">
                            + {yearData.valorisation.length - 3} autre{yearData.valorisation.length - 3 > 1 ? 's' : ''} cours...
                          </li>
                        )}
                      </ul>
                    </div>
                  </div>

                  {/* Bouton Voir plus / moins */}
                  {(yearData.management.length > 3 || yearData.humanites.length > 3 || yearData.valorisation.length > 3) && (
                    <div className="bg-white border-t border-border px-6 py-3 text-center">
                      <button
                        onClick={() => toggleYear(yearData.year)}
                        className="inline-flex items-center gap-2 text-primary font-semibold hover:text-primary/80 transition-colors"
                      >
                        {isExpanded ? 'Voir moins' : 'Voir plus'}
                        <ChevronDown className={`w-5 h-5 transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`} />
                      </button>
                    </div>
                  )}
                  
                  {/* Expérience requise */}
                  <div className="bg-primary/10 border-t border-primary/20 px-6 py-4 text-center">
                    <span className="text-primary font-bold uppercase text-sm tracking-wide">
                      {yearData.experience}
                    </span>
                  </div>
                </motion.div>
              );
            })}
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
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <Button 
              asChild 
              size="lg" 
              className="gap-3 bg-primary hover:bg-primary/90 text-white font-semibold px-8 py-6 text-lg rounded-full shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-105"
            >
              <a href="https://tally.so/r/meaMMO" target="_blank" rel="noopener noreferrer">
                <Download className="w-5 h-5" />
                Télécharger la brochure
                <ArrowRight className="w-5 h-5 ml-1" />
              </a>
            </Button>
          </motion.div>
        </div>
      </section>

      <CTASection />
      <Footer />
    </main>
  );
};

export default SchoolTalentsCours;
