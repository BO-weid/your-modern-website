import { motion, AnimatePresence } from 'framer-motion';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { SchoolTalentsCTA } from '@/components/SchoolTalentsCTA';
import { JPOBanner } from '@/components/JPOBanner';
import { TalentsProfessorsSection } from '@/components/TalentsProfessorsSection';
import { SchoolTalentsSubNav } from '@/components/FormationSubNav';
import { SEOHead, schoolTalentsSEO, schoolTalentsStructuredData } from '@/components/SEOHead';
import { Button } from '@/components/ui/button';
import { 
  Users, Star, Calendar, CheckCircle, ArrowRight, 
  Video, Award, GraduationCap, Briefcase, MessageCircle, 
  Clock, MapPin, ChevronDown, Monitor, Target, Sparkles,
  Globe, BookOpen, Rocket, Music
} from 'lucide-react';
import { Link } from 'react-router-dom';
import React, { useState, useEffect } from 'react';
import { useMemo } from 'react';
import { useTalentsTestimonials } from '@/hooks/useTalentsTestimonials';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

// Images pour le hero dynamique
import heroKayak from '@/assets/talents-action/talents-kayak-slalom-1.jpg';
import heroEquestre from '@/assets/talents-action/talents-equestre-1.jpg';
import heroPiano from '@/assets/talents-action/talents-piano-concentration.jpg';
import heroBoxe from '@/assets/talents-action/talents-ines-boxe.png';
import heroVolley from '@/assets/talents-action/talents-volley-smash.jpg';
import heroCheval from '@/assets/talents-action/talents-elena-saut.png';
import davidColle from '@/assets/david-colle.png';

// Import photos travail
import coursInsepEcran from '@/assets/travail/cours-insep-ecran.jpg';
import coursInsepEntraide from '@/assets/travail/cours-insep-entraide.jpg';
import coursInsepPresentation from '@/assets/travail/cours-insep-presentation.jpg';
import coachingIndividuel1 from '@/assets/travail/coaching-individuel-1.jpg';
import coachingIndividuel2 from '@/assets/travail/coaching-individuel-2.jpg';
import coursTableauWeid from '@/assets/travail/cours-tableau-weid.jpg';
import groupeInsepWeid from '@/assets/travail/groupe-insep-weid.jpg';
import etudianteSourire from '@/assets/travail/etudiante-sourire.jpg';
import hecIntervenant from '@/assets/travail/hec-intervenant.jpg';
import hecEtudiants from '@/assets/travail/hec-etudiants.jpg';
import hecPresentation from '@/assets/travail/hec-presentation.jpg';
import etudiantSourireDebout from '@/assets/travail/etudiant-sourire-debout.jpg';
import margauxCheval from '@/assets/talents-action/margaux-cheval.jpg';
import evaLisaInauguration from '@/assets/talents-action/eva-lisa-inauguration.jpg';

// Import photo sÃ©minaire
import seminaireContrejour from '@/assets/seminaires/seminaire-contrejour.jpg';

// Import photos formule hybride
import coursVisio from '@/assets/talents-action/cours-visio.jpg';
import seminaireGroupeForce from '@/assets/talents-action/seminaire-groupe-force.jpg';

// Logo WeiD Talents pour le cercle
import logoWeidTalents from '@/assets/logo-weid-talents-blanc.png';
import SchemaJsonLd from '@/components/SchemaJsonLd';
import { generateCourseSchema, schoolTalentsCourse, generateBreadcrumbSchema } from '@/lib/schemas';

const infosClÃ©s = [
  { 
    label: "FORMATION", 
    value: "Reconnue par l'Ãtat", 
    detail: "Titre RNCP de niveau 6",
    icons: [Award]
  },
  { 
    label: "DURÃE", 
    value: "4 ans", 
    detail: "Bachelor en Management",
    icons: [Calendar]
  },
  { 
    label: "EFFECTIF", 
    value: "20 Ã©lÃ¨ves", 
    detail: "Maximum par cours",
    icons: [Users]
  },
  { 
    label: "FORMAT", 
    value: "Distanciel + PrÃ©sentiel", 
    detail: "FlexibilitÃ© et esprit de promotion",
    icons: [Video, Users]
  },
  { 
    label: "INNOVATION", 
    value: "Bachelor", 
    detail: "RÃ©servÃ© aux artistes et sportifs de haut niveau",
    icons: [Star]
  },
  { 
    label: "RENTRÃE", 
    value: "Septembre 2026", 
    detail: "Candidatures ouvertes",
    icons: [GraduationCap]
  },
];

const piliers = [
  {
    title: 'Management',
    desc: 'Ce pilier reprend les acquis fondamentaux des Grandes Ãcoles. Les cours sont assurÃ©s par des professionnels en entreprise.',
    courses: [
      "L'entreprise : financement, fonctionnement & dÃ©veloppement",
      'Fondamentaux du marketing',
      'ComptabilitÃ© & Data modelization',
      "Gestion de projet & StratÃ©gie d'entreprise",
    ],
    image: hecPresentation,
  },
  {
    title: 'HumanitÃ©s',
    desc: "Des cours uniquement assurÃ©s par des professeurs de classe prÃ©paratoire pour acquÃ©rir une Ã©ducation interdisciplinaire rigoureuse.",
    courses: [
      'MathÃ©matiques',
      "Fondamentaux de l'Ã©conomie contemporaine",
      'Enjeux environnementaux',
      'Global issues & geopolitics (in English)',
      'Philosophie & littÃ©rature',
    ],
    image: coursTableauWeid,
  },
  {
    title: 'Valorisation des Talents',
    desc: 'Des compÃ©tences personnelles Ã  valoriser dans toute carriÃ¨re artistique ou sportive.',
    courses: [
      'Prise de parole en public & Ã©loquence',
      'CrÃ©ation de contenu',
      "Concevoir un produit avec l'IA",
      'AcadÃ©mie - Gestion de son budget personnel',
    ],
    image: coursInsepPresentation,
  },
];

// Les tÃ©moignages sont maintenant chargÃ©s dynamiquement via useTalentsTestimonials

const pourquoiChoisir = [
  {
    title: "Pour la qualitÃ© de l'enseignement",
    desc: "Une Ã©cole ne se choisit pas pour son apparence, mais pour la soliditÃ© de ce qu'elle transmet. Nos cours sont assurÃ©s par des professeurs agrÃ©gÃ©s issus des meilleures classes prÃ©paratoires, Ã©paulÃ©s par des professionnels de renom.",
    icon: GraduationCap,
    image: hecIntervenant,
  },
  {
    title: "Pour une flexibilitÃ© exigeante & assumÃ©e",
    desc: "Nous savons ce que signifie Ã©voluer Ã  haut niveau, dans le sport comme dans l'art. Chaque absence doit Ãªtre rattrapÃ©e avec les cours enregistrÃ©s et nous veillons Ã  ce que l'ensemble des notions soient maÃ®trisÃ©es.",
    icon: Clock,
    image: coursInsepEcran,
  },
  {
    title: "Pour un accompagnement concret & constant",
    desc: "Chaque Ã©tudiant bÃ©nÃ©ficie d'un suivi personnalisÃ©, assurÃ© directement par le directeur du programme. Ce temps permet de retravailler les mÃ©thodes, de fixer des objectifs prÃ©cis et d'apporter une Ã©coute attentive.",
    icon: MessageCircle,
    image: coachingIndividuel1,
  },
];

const apresBachelor = [
  { 
    title: "l'International", 
    subtitle: "Poursuite Ã ",
    icon: Globe,
    gradient: "from-blue-600 to-cyan-500",
    desc: <>Que ce soit pour complÃ©ter leur formation dans une <strong>UniversitÃ©/Ãcole Ã©trangÃ¨re</strong> ou dÃ©velopper leur projet passion, les Ã©tudiants ayant suivi le programme WeiD Talents seront en pleine mesure d'exprimer leur potentiel de par l'<strong>ouverture d'esprit</strong> et la <strong>capacitÃ© d'adaptation</strong> qu'ils auront dÃ©veloppÃ©es.</>,
  },
  { 
    title: 'Master dans une Grande Ãcole', 
    subtitle: "Poursuite en",
    icon: BookOpen,
    gradient: "from-primary to-amber-500",
    desc: <>Les Ã©tudiants possÃ¨dent les <strong>compÃ©tences</strong> et la <strong>maturitÃ©</strong> nÃ©cessaires pour intÃ©grer des <strong>Masters dans des Grandes Ãcoles ou UniversitÃ©s</strong>. Nous proposons une prÃ©paration ciblÃ©e aux examens d'entrÃ©e (<strong>GMAT, TOEFL</strong>) ainsi qu'aux entretiens d'admission.</>,
  },
  { 
    title: 'Vie Active', 
    subtitle: "EntrÃ©e dans la",
    icon: Rocket,
    gradient: "from-emerald-500 to-teal-400",
    desc: <>Le Bachelor WeiD prÃ©pare Ã©galement les Ã©tudiants Ã  entrer directement dans le <strong>monde professionnel</strong>. Que ce soit pour dÃ©velopper leur <strong>projet passion</strong> ou rejoindre un autre secteur, ils disposent de toutes les <strong>compÃ©tences pratiques et transversales</strong> pour rÃ©ussir.</>,
  },
];

// Secteurs avec icÃ´nes pour le cercle visuel
const secteursCircle = [
  { 
    title: 'Entrepreneuriat', 
    icon: Target,
    postes: ['CrÃ©ation de sa propre entreprise', 'Consultant indÃ©pendant', "Manager personnel d'un sportif ou artiste"],
    angle: 270 // gauche
  },
  { 
    title: 'Marketing & Communication', 
    icon: MessageCircle,
    postes: ['Responsable marketing', 'Community manager', 'ChargÃ©(e) de communication Ã©vÃ©nementielle'],
    angle: 330 // haut droite
  },
  { 
    title: 'Vente & DÃ©veloppement Commercial', 
    icon: Briefcase,
    postes: ['Business developer / Commercial junior', 'ChargÃ©(e) de partenariats ou sponsoring'],
    angle: 30 // droite haut
  },
  { 
    title: 'Finance & Gestion', 
    icon: GraduationCap,
    postes: ['ContrÃ´leur de gestion junior', 'Assistant en finance d\'entreprise', 'ChargÃ©(e) de budget ou reporting'],
    angle: 90 // droite
  },
  { 
    title: 'Management & Administration', 
    icon: Users,
    postes: ['Assistant chef de projet / Chef de projet junior', 'Responsable administratif et logistique', 'Assistant de direction'],
    angle: 210 // gauche bas
  },
];

const faqs = [
  {
    question: "Quel diplÃ´me les Ã©tudiants obtiennent-ils prÃ©cisÃ©ment ?",
    answer: "Ce parcours Bachelor prÃ©pare Ã  la certification RNCP niveau 6, ChargÃ© de Gestion et Management. Cette certification est enregistrÃ©e au RNCP et dÃ©livrÃ©e par l'organisme FORMATIVES. WeiD est Ã©galement certifiÃ© QUALIOPI."
  },
  {
    question: "La formation est-elle sur Parcoursup ?",
    answer: "WeiD Talents n'est PAS sur Parcoursup. Pour nous, les maÃ®tres-mots du recrutement sont sÃ©lectivitÃ© et discernement. La sÃ©lection s'opÃ¨re au terme d'un examen du dossier, de tests et d'un entretien d'une heure."
  },
  {
    question: "Je suis entrepreneur ou j'ai un fort engagement associatif, puis-je candidater ?",
    answer: "OUI. Le programme WeiD Talents est rÃ©servÃ© Ã  ceux qui pratiquent une discipline artistique ou sportive de haut niveau ou qui, ayant dÃ©jÃ  une activitÃ© entrepreneuriale ou un fort engagement associatif, veulent parfaire leurs compÃ©tences."
  },
  {
    question: "Que se passe-t-il si je dois cesser mon activitÃ© de haut niveau ?",
    answer: "Nous mettons tout en Åuvre pour adapter le projet de l'Ã©tudiant selon ses aspirations. L'Ã©tudiant a encore toute sa place dans le parcours s'il est amenÃ© Ã  cesser, brutalement ou non, la pratique de sa discipline."
  },
  {
    question: "Est-ce possible de prendre une annÃ©e de cÃ©sure ?",
    answer: "OUI. Il est tout Ã  fait possible de prendre une annÃ©e de cÃ©sure. Nous apportons notre expÃ©rience et notre rÃ©seau Ã  ceux qui voudraient la mettre Ã  profit pour effectuer des stages, en France ou Ã  l'Ã©tranger."
  },
];

const heroImages = [heroKayak, heroEquestre, heroPiano, heroBoxe, heroVolley, heroCheval];

const SchoolTalents = () => {
  const courseSchema = useMemo(() => generateCourseSchema(schoolTalentsCourse), []);
  const breadcrumbSchema = useMemo(() => generateBreadcrumbSchema([
    { name: 'Accueil', url: 'https://weid.education' },
    { name: 'Formations', url: 'https://weid.education/#formations' },
    { name: 'School Talents', url: 'https://weid.education/formations/school-talents' }
  ]), []);

  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [currentHeroIndex, setCurrentHeroIndex] = useState(0);
  const [currentTestimonialIndex, setCurrentTestimonialIndex] = useState(0);
  const [activeSecteur, setActiveSecteur] = useState<number | null>(null);

  // Charger les tÃ©moignages dynamiquement depuis la base de donnÃ©es
  const { data: testimonials = [] } = useTalentsTestimonials();

  // Auto-rotate hero images
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentHeroIndex((prev) => (prev + 1) % heroImages.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  // Auto-rotate testimonials
  useEffect(() => {
    if (testimonials.length === 0) return;
    const interval = setInterval(() => {
      setCurrentTestimonialIndex((prev) => (prev + 1) % testimonials.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [testimonials.length]);

  return (
    <main className="min-h-screen bg-background">
      <SchemaJsonLd schema={courseSchema} />
      <SchemaJsonLd schema={breadcrumbSchema} />
      <SEOHead 
        {...schoolTalentsSEO.presentation}
        canonical="https://weid.education/formations/weid-school-talents"
        structuredData={schoolTalentsStructuredData}
      />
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
        
        <div className="container mx-auto px-6 md:px-10 relative z-10">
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
              <span className="px-4 py-2 rounded-full text-sm font-semibold bg-primary text-primary-foreground">
                Bachelor en Management
              </span>
            </div>
            
            <h1 className="text-4xl md:text-6xl font-serif font-bold text-foreground mb-4">
              WeiD <span className="text-primary">Talents</span>
            </h1>
            
            <p className="text-2xl md:text-3xl font-serif text-foreground/90 mb-6">
              L'excellence acadÃ©mique au service de la rÃ©ussite artistique & sportive
            </p>
            
            <p className="text-lg text-foreground/70 leading-relaxed mb-8 max-w-3xl">
              Le Bachelor qui combine distanciel et prÃ©sentiel, pensÃ© pour les artistes et sportifs de haut niveau 
              qui souhaitent bÃ©nÃ©ficier d'un enseignement d'excellence tout en poursuivant pleinement leur projet passion.
            </p>
            
            <div className="flex flex-wrap gap-4">
              <Button size="lg" className="rounded-full" asChild>
                <Link to="/candidature?program=school-talents">
                  Candidater
                </Link>
              </Button>
              <Button size="lg" variant="outline" className="rounded-full border-primary text-primary hover:bg-primary hover:text-primary-foreground" asChild>
                <Link to="/brochure?program=school-talents">
                  TÃ©lÃ©charger la brochure
                </Link>
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 1. Notre Vision - Ne rien sacrifier */}
      <section className="py-12 md:py-16 bg-section-light-bg">
        <div className="container mx-auto px-6 md:px-10">
          <div className="max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <span className="text-primary text-sm font-semibold tracking-wider uppercase">Notre vision</span>
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-section-light-fg mt-4 mb-6">
                Ne rien <span className="text-primary">sacrifier</span>
              </h2>
              <div className="space-y-4 text-section-light-muted leading-relaxed">
                <p>
                  D'un cÃ´tÃ©, l'entraÃ®nement, les rÃ©pÃ©titions, la scÃ¨ne, la passion qui demande tout. 
                  De l'autre, des Ã©tudes supÃ©rieures ambitieuses qui offrent beaucoup. 
                  <strong className="text-section-light-fg"> Progresser et s'accomplir dans l'un est trop souvent renoncer Ã  l'autre.</strong> Nous agissons pour que ce ne soit plus le cas.
                </p>
                <p>
                  Nous croyons au contraire qu'exceller dans l'un peut Ãªtre le meilleur moyen d'exceller dans l'autre. 
                  Car si l'art et le sport font souvent les plus beaux moments d'une vie, ils rÃ©servent aussi, parfois, leur lot de dÃ©ceptions.
                </p>
                <p>
                  Artistes et sportifs partagent des <strong className="text-primary">qualitÃ©s communes essentielles</strong> dans le monde de demain : 
                  discipline de travail, goÃ»t de l'effort, soin apportÃ© aux dÃ©tails, quÃªte du dÃ©passement.
                </p>
              </div>
              
              {/* Photos grid */}
              <div className="grid grid-cols-2 gap-4 mt-8">
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.2 }}
                  className="relative aspect-[4/3] rounded-2xl overflow-hidden"
                >
                  <img src={margauxCheval} alt="Margaux - Ã©quitation" className="w-full h-full object-cover" />
                </motion.div>
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.3 }}
                  className="relative aspect-[4/3] rounded-2xl overflow-hidden"
                >
                  <img src={evaLisaInauguration} alt="Eva et Lisa - inauguration" className="w-full h-full object-cover" />
                </motion.div>
              </div>

              {/* David Colle quote - below photos */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.4 }}
                className="mt-8"
              >
                <div className="bg-navy-deep rounded-3xl p-8">
                  <div className="flex items-start gap-4 mb-6">
                    <img 
                      src={davidColle} 
                      alt="David Colle" 
                      className="w-20 h-20 rounded-full object-cover"
                    />
                    <div>
                      <p className="font-semibold text-white">David Colle</p>
                      <p className="text-primary text-sm">PrÃ©sident et co-fondateur de WeiD</p>
                      <p className="text-white/60 text-xs">Professeur d'Ã©conomie</p>
                    </div>
                  </div>
                  <blockquote className="text-white/90 italic leading-relaxed">
                    "Un Bachelor en Management unissant <span className="text-primary font-medium not-italic">l'exigence</span> de la classe prÃ©paratoire, 
                    <span className="text-primary font-medium not-italic">la professionnalisation</span> des Grandes Ãcoles et des innovations permettant de faire 
                    de chaque talent le <span className="text-primary font-medium not-italic">capital d'une vie</span>."
                  </blockquote>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. Infos clÃ©s du programme */}
      <section className="py-8 md:py-12 bg-section-light-bg">
        <div className="container mx-auto px-6 md:px-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <span className="text-primary/80 text-sm font-semibold tracking-wider uppercase">Le programme</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-section-light-fg mt-3">
              Informations <span className="text-primary">clÃ©s</span>
            </h2>
          </motion.div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {infosClÃ©s.map((info, index) => (
              <motion.div
                key={info.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.08 }}
                className="bg-white rounded-2xl p-6 shadow-sm hover:shadow-md transition-all group"
              >
                <div className="flex flex-col gap-3">
                  <div className="flex flex-row gap-2">
                    {info.icons.map((Icon, i) => (
                      <div key={i} className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                        <Icon className="w-6 h-6 text-primary" />
                      </div>
                    ))}
                  </div>
                  <div>
                    <p className="text-lg font-serif font-bold text-section-light-fg leading-tight">{info.value}</p>
                    <p className="text-sm text-section-light-muted mt-1">{info.detail}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Une formule hybride */}
      <section className="py-12 md:py-16">
        <div className="container mx-auto px-6 md:px-10 max-w-6xl">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <span className="text-primary/80 text-sm font-semibold tracking-wider uppercase">La mÃ©thode pÃ©dagogique</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-3">
              Une formule hybride qui s'adapte aux <span className="line-through text-foreground/50">contraintes</span> <span className="text-primary">envies de chacun</span>
            </h2>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-12">
            {/* Bloc Cours en visioconfÃ©rence */}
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
                Des cours en visioconfÃ©rence<br />(possibles en prÃ©sence <span className="inline-flex items-center bg-primary text-white text-xs font-bold px-2 py-0.5 rounded-full ml-1">NEW</span>)
              </h3>
              <p className="text-primary font-semibold uppercase tracking-wide text-sm mb-6">
                4 matinÃ©es par semaine
              </p>
              
              <div className="aspect-[16/10] rounded-2xl overflow-hidden mb-6">
                <img src={coursVisio} alt="Cours en visioconfÃ©rence" className="w-full h-full object-cover" />
              </div>
              
              <ul className="text-left space-y-4 text-foreground/80">
                <li className="flex items-start gap-3">
                  <Calendar className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                  <span><strong className="text-foreground">4 matinÃ©es</strong> par semaine</span>
                </li>
                <li className="flex items-start gap-3">
                  <Video className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                  <span><strong className="text-foreground">Replay disponibles</strong> en cas d'absence</span>
                </li>
                <li className="flex items-start gap-3">
                  <MessageCircle className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                  <span>PensÃ©s pour la visioconfÃ©rence, les cours sont <strong className="text-foreground">intenses et participatifs</strong></span>
                </li>
                <li className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                  <span><strong className="text-foreground">Pour ceux qui le souhaitent</strong>, les cours peuvent Ã©galement Ãªtre suivis en prÃ©sence dans notre campus Ã  Paris <span className="inline-flex items-center bg-primary text-white text-xs font-bold px-2 py-0.5 rounded-full ml-1">NEW</span></span>
                </li>
              </ul>
            </motion.div>

            {/* Bloc 5 sÃ©minaires intensifs */}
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
                5 sÃ©minaires<br />intensifs annuels
              </h3>
              <p className="text-primary font-semibold uppercase tracking-wide text-sm mb-6">
                De 3 jours chacun
              </p>
              
              <div className="aspect-[16/10] rounded-2xl overflow-hidden mb-6">
                <img src={seminaireGroupeForce} alt="SÃ©minaire intensif" className="w-full h-full object-cover" />
              </div>
              
              <ul className="text-left space-y-4 text-foreground/80">
                <li className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                  <span><strong className="text-foreground">Lieux d'exception :</strong> HEC, MusÃ©e du Louvre, base militaire, etc.</span>
                </li>
                <li className="flex items-start gap-3">
                  <Target className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                  <span>Une <strong className="text-foreground">thÃ©matique spÃ©cifique</strong> Ã  chaque sÃ©minaire (collectif, carriÃ¨re, quÃªte de sens, performance, etc.)</span>
                </li>
                <li className="flex items-start gap-3">
                  <Sparkles className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                  <span><strong className="text-foreground">Au programme :</strong> Ateliers, missions, confÃ©rences, rencontres, ...</span>
                </li>
              </ul>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 4. Nos Ã©tudiants - TÃ©moignages dynamiques */}
      {testimonials.length > 0 && (
      <section className="py-16 md:py-24 bg-section-light-bg overflow-hidden">
        <div className="container mx-auto px-6 md:px-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <span className="text-primary text-sm font-semibold tracking-wider uppercase">Ils tÃ©moignent</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-section-light-fg mt-4">
              Nos <span className="text-primary">Ã©tudiants</span>
            </h2>
          </motion.div>

          {/* Carrousel principal - Image pleine largeur avec citation intÃ©grÃ©e */}
          <div className="max-w-5xl mx-auto mb-12">
            <motion.div 
              className="relative aspect-[3/4] sm:aspect-[4/3] md:aspect-[16/9] rounded-3xl overflow-hidden shadow-2xl"
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
            >
              {testimonials.map((t, index) => (
                <motion.img
                  key={t.id}
                  src={t.image}
                  alt={t.author}
                  className={`absolute inset-0 w-full h-full object-cover ${
                    (t.author === 'Imad' || t.author === 'Francesca') ? 'object-top' : 'object-center'
                  }`}
                  initial={{ opacity: 0, scale: 1.1 }}
                  animate={{ 
                    opacity: index === currentTestimonialIndex ? 1 : 0,
                    scale: index === currentTestimonialIndex ? 1 : 1.1
                  }}
                  transition={{ duration: 0.8, ease: "easeInOut" }}
                />
              ))}
              
              {/* Overlay gradient pour lisibilitÃ© du texte */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
              
              {/* Badge sport en haut */}
              {testimonials[currentTestimonialIndex] && (
              <motion.div 
                className="absolute top-6 left-6 bg-primary text-white px-4 py-2 rounded-full font-semibold text-sm shadow-lg"
                key={currentTestimonialIndex}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 }}
              >
                {testimonials[currentTestimonialIndex].sport}
              </motion.div>
              )}
              
              {/* Contenu en bas de l'image : nom, rÃ´le et citation */}
              {testimonials[currentTestimonialIndex] && (
              <motion.div 
                className="absolute bottom-0 left-0 right-0 p-6 md:p-10"
                key={`content-${currentTestimonialIndex}`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <div className="max-w-3xl">
                  <p className="text-white/90 text-base md:text-xl lg:text-2xl italic leading-relaxed mb-4">
                    "{testimonials[currentTestimonialIndex].quote}"
                  </p>
                  <div className="flex items-center gap-4">
                    <div>
                      <p className="text-white text-xl md:text-2xl font-serif font-bold">
                        {testimonials[currentTestimonialIndex].author}
                      </p>
                      <p className="text-white/70 text-sm md:text-base">
                        {testimonials[currentTestimonialIndex].role} â¢ {testimonials[currentTestimonialIndex].year}
                      </p>
                    </div>
                  </div>
                </div>
                
                {/* Indicateurs de progression */}
                <div className="flex gap-2 mt-6">
                  {testimonials.map((_, index) => (
                    <button
                      key={index}
                      onClick={() => setCurrentTestimonialIndex(index)}
                      className={`h-1 rounded-full transition-all duration-500 ${
                        index === currentTestimonialIndex 
                          ? 'bg-white w-10' 
                          : 'bg-white/40 hover:bg-white/60 w-6'
                      }`}
                      aria-label={`Voir tÃ©moignage ${index + 1}`}
                    />
                  ))}
                </div>
              </motion.div>
              )}
            </motion.div>
          </div>

          {/* Miniatures cliquables */}
          <div className="grid grid-cols-3 md:grid-cols-6 gap-4 max-w-4xl mx-auto">
            {testimonials.map((t, index) => (
              <button
                key={t.id}
                onClick={() => setCurrentTestimonialIndex(index)}
                className={`relative aspect-square rounded-2xl overflow-hidden transition-all duration-300 ${
                  index === currentTestimonialIndex 
                    ? 'ring-4 ring-primary ring-offset-2 scale-105' 
                    : 'opacity-60 hover:opacity-100 hover:scale-102'
                }`}
              >
                <img 
                  src={t.image} 
                  alt={t.author}
                  className={`w-full h-full object-cover ${
                    (t.author === 'Imad' || t.author === 'Francesca') ? 'object-top' : 'object-center'
                  }`}
                />
                <div className={`absolute inset-0 transition-opacity duration-300 ${
                  index === currentTestimonialIndex 
                    ? 'bg-transparent' 
                    : 'bg-black/20'
                }`} />
                <div className="absolute bottom-2 left-2 right-2">
                  <p className="text-white text-xs font-semibold truncate drop-shadow-lg">
                    {t.author}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>
      )}

      {/* 5. Trois piliers fondamentaux */}
      <section className="py-12 md:py-16">
        <div className="container mx-auto px-6 md:px-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-3xl mx-auto mb-16"
          >
            <span className="text-primary text-sm font-semibold tracking-wider uppercase">Programme acadÃ©mique</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4 mb-6">
              Trois piliers <span className="text-primary">fondamentaux</span>
            </h2>
            <p className="text-foreground/70">
              Un programme construit autour de trois axes complÃ©mentaires pour former des talents complets et polyvalents.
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
                className="bg-card rounded-3xl overflow-hidden border border-border"
              >
                <div className="relative aspect-[16/9] overflow-hidden">
                  <img src={pilier.image} alt={pilier.title} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-primary/20" />
                </div>
                <div className="p-8">
                  <h3 className="text-2xl font-serif font-bold text-primary mb-4">
                    {pilier.title}
                  </h3>
                  <p className="text-muted-foreground mb-6">{pilier.desc}</p>
                  <ul className="space-y-2">
                    {pilier.courses.map((course) => (
                      <li key={course} className="flex items-start gap-2 text-muted-foreground text-sm">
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

      {/* 6. Notre Ã©quipe pÃ©dagogique */}
      <section className="py-16 md:py-24 bg-section-light-bg">
        <div className="container mx-auto px-6 md:px-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <span className="text-primary text-sm font-semibold tracking-wider uppercase">Excellence acadÃ©mique</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-section-light-fg mt-4 mb-4">
              Notre Ã©quipe <span className="text-primary">pÃ©dagogique</span>
            </h2>
            <p className="text-section-light-muted max-w-3xl mx-auto">
              Des professeurs d'exception : (1) agrÃ©gÃ©s et enseignants dans les meilleures classes prÃ©paratoires pour les professeurs du pilier HumanitÃ©s, (2) professionnels en entreprise et experts en leur domaine pour les professeurs du pilier Business
            </p>
          </motion.div>

          <TalentsProfessorsSection />
        </div>
      </section>

      {/* 7. AprÃ¨s le Bachelor - Design visuel dynamique */}
      <section className="py-20 md:py-28 bg-navy-deep overflow-hidden">
        <div className="container mx-auto px-6 md:px-10">
          {/* Header Ã©lÃ©gant */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <span className="text-primary text-sm font-semibold tracking-wider uppercase mb-4 block">DÃ©bouchÃ©s</span>
            <h2 className="text-4xl md:text-6xl font-serif text-white">
              AprÃ¨s le <span className="text-primary font-bold">Bachelor</span>
            </h2>
          </motion.div>

          {/* 3 parcours - Cards avec icÃ´nes et dÃ©gradÃ©s */}
          <div className="grid md:grid-cols-3 gap-6 mb-24">
            {apresBachelor.map((item, index) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.15, duration: 0.6 }}
                className="group relative"
              >
                {/* Card avec gradient de fond */}
                <div className={`relative overflow-hidden rounded-2xl p-8 border border-white/20 hover:border-white/40 transition-all duration-500 h-full flex flex-col bg-gradient-to-br ${item.gradient}`}>
                  {/* Overlay pour lisibilitÃ© */}
                  <div className="absolute inset-0 bg-navy-deep/60 group-hover:bg-navy-deep/50 transition-colors duration-500" />
                  
                  {/* IcÃ´ne (abaissÃ©e pour rester visible dans la carte) */}
                  <div className="absolute top-10 md:top-12 left-1/2 -translate-x-1/2 z-10">
                    <div className={`w-12 h-12 md:w-14 md:h-14 rounded-full bg-gradient-to-br ${item.gradient} flex items-center justify-center shadow-xl ring-4 ring-navy-deep`}>
                      <item.icon className="w-6 h-6 md:w-7 md:h-7 text-white" />
                    </div>
                  </div>
                  
                  {/* Contenu */}
                  <div className="pt-20 md:pt-24 text-center flex-1 flex flex-col relative z-10">
                    <p className="text-white/70 font-semibold text-xs uppercase tracking-widest mb-1">
                      {item.subtitle}
                    </p>
                    <h3 className="text-white font-serif font-bold text-2xl mb-5">
                      {item.title}
                    </h3>
                    <p className="text-white/80 text-sm leading-relaxed flex-1 [&>strong]:text-white [&>strong]:font-semibold">
                      {item.desc}
                    </p>
                  </div>

                  {/* Effet de brillance au hover */}
                  <div className="absolute inset-0 bg-gradient-to-t from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
                </div>
              </motion.div>
            ))}
          </div>

          {/* Secteurs & Fonctions - Cercle interactif */}
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h3 className="text-2xl md:text-4xl font-serif text-white mb-2">
              Exemples de <span className="text-primary font-bold italic">Secteurs & Fonctions</span>
            </h3>
            <p className="text-white/50 text-sm">Survolez ou cliquez pour dÃ©couvrir les mÃ©tiers</p>
          </motion.div>

          {/* Cercle resserrÃ© avec logo central et icÃ´nes */}
          <div className="relative max-w-2xl mx-auto" style={{ aspectRatio: '1/1' }}>
            {/* Cercle extÃ©rieur pour les icÃ´nes - plus proche du centre */}
            <div className="absolute rounded-full border border-white/20" style={{ inset: '18%' }} />
            
            {/* Cercle central plein avec logo WeiD Talents - lÃ©gÃ¨rement abaissÃ© */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none" style={{ paddingTop: '4%' }}>
              <div className="w-36 h-36 md:w-44 md:h-44 rounded-full bg-navy-deep border-2 border-white/30 flex items-center justify-center shadow-2xl">
                <img 
                  src={logoWeidTalents} 
                  alt="Bachelor WeiD Talents" 
                  className="w-28 h-28 md:w-36 md:h-36 object-contain"
                />
              </div>
            </div>

            {/* IcÃ´nes positionnÃ©es prÃ©cisÃ©ment en cercle */}
            {secteursCircle.map((secteur, index) => {
              // 5 Ã©lÃ©ments = 72Â° entre chaque, commence en haut (-90Â°)
              const angle = -90 + (index * 72);
              const radius = 32; // % - cercle plus resserrÃ©
              const radian = (angle * Math.PI) / 180;
              // Position prÃ©cise en pourcentage du conteneur
              const x = 50 + radius * Math.cos(radian);
              const y = 50 + radius * Math.sin(radian);
              
              const isActive = activeSecteur === index;
              
              // DÃ©terminer la position du panel selon l'angle
              const isTop = angle < -45 || angle > 315;
              const isBottom = angle > 45 && angle < 135;
              const isLeft = angle > 135 && angle < 225;
              const isRight = angle > -45 && angle < 45;

              return (
                <motion.div
                  key={secteur.title}
                  initial={{ opacity: 0, scale: 0 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.2 + index * 0.1, type: "spring", stiffness: 200 }}
                  className="absolute cursor-pointer group z-10 w-12 h-12 md:w-14 md:h-14"
                  style={{
                    top: `${y}%`,
                    left: `${x}%`,
                    transform: 'translate(-50%, -50%)',
                  }}
                  onMouseEnter={() => setActiveSecteur(index)}
                  onMouseLeave={() => setActiveSecteur(null)}
                  onClick={() => setActiveSecteur(isActive ? null : index)}
                >
                  {/* IcÃ´ne (centrÃ©e pile sur le cercle) */}
                  <motion.div
                    animate={{ scale: isActive ? 1.1 : 1 }}
                    transition={{ duration: 0.3 }}
                    className={`w-full h-full rounded-full flex items-center justify-center shadow-xl transition-all duration-300 ${
                      isActive
                        ? 'bg-primary ring-4 ring-primary/40 shadow-primary/30 shadow-2xl'
                        : 'bg-primary/90 group-hover:bg-primary'
                    }`}
                  >
                    <secteur.icon className="w-5 h-5 md:w-6 md:h-6 text-white" />
                  </motion.div>

                  {/* Label toujours visible (n'influence pas le centrage de l'icÃ´ne) */}
                  <div className="absolute top-full left-1/2 -translate-x-1/2 mt-3 text-center w-28 md:w-36">
                    <p
                      className={`text-[9px] md:text-[10px] font-bold uppercase tracking-wide transition-colors duration-300 leading-tight ${
                        isActive ? 'text-primary' : 'text-white'
                      }`}
                    >
                      {secteur.title}
                    </p>
                  </div>

                  {/* Panel des mÃ©tiers au survol/clic */}
                  <AnimatePresence>
                    {isActive && (
                      <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        transition={{ duration: 0.25 }}
                        className="absolute z-50"
                        style={{ 
                          top: isTop || isLeft || isRight ? '100%' : 'auto',
                          bottom: isBottom ? '100%' : 'auto',
                          left: '50%',
                          transform: 'translateX(-50%)',
                          marginTop: isTop || isLeft || isRight ? '8px' : 0,
                          marginBottom: isBottom ? '8px' : 0,
                          minWidth: '240px',
                          maxWidth: '280px'
                        }}
                      >
                        <div className="bg-navy-deep/95 backdrop-blur-xl rounded-xl p-4 border border-primary/40 shadow-2xl shadow-primary/20">
                          <div className="flex items-center gap-3 mb-3">
                            <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
                              <secteur.icon className="w-4 h-4 text-primary" />
                            </div>
                            <h4 className="text-white font-bold text-sm">
                              {secteur.title}
                            </h4>
                          </div>
                          <div className="space-y-2">
                            {secteur.postes.map((poste, i) => (
                              <motion.div
                                key={poste}
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: i * 0.08 }}
                                className="flex items-start gap-2"
                              >
                                <ArrowRight className="w-3 h-3 text-primary mt-1 flex-shrink-0" />
                                <span className="text-white/90 text-xs leading-tight">
                                  {poste}
                                </span>
                              </motion.div>
                            ))}
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 8. Pourquoi choisir WeiD Talents */}
      <section className="py-12 md:py-16 bg-section-light-bg">
        <div className="container mx-auto px-6 md:px-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <span className="text-primary text-sm font-semibold tracking-wider uppercase">Nos engagements</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-section-light-fg mt-4">
              Pourquoi choisir <span className="text-primary">WeiD Talents</span> ?
            </h2>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {pourquoiChoisir.map((item, index) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.15 }}
                className="bg-white rounded-3xl overflow-hidden hover:shadow-lg transition-shadow border border-gray-200"
              >
                <div className="relative aspect-[16/9] overflow-hidden">
                  <img src={item.image} alt={item.title} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                  <div className="absolute bottom-4 left-4">
                    <div className="w-12 h-12 rounded-xl bg-white/90 flex items-center justify-center">
                      <item.icon className="w-6 h-6 text-primary" />
                    </div>
                  </div>
                </div>
                <div className="p-6">
                  <h3 className="text-xl font-serif font-bold text-section-light-fg mb-4">{item.title}</h3>
                  <p className="text-section-light-muted">{item.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 9. Comment candidater */}
      <section className="py-12 md:py-16">
        <div className="container mx-auto px-6 md:px-10">
          <div className="grid lg:grid-cols-2 gap-12 items-center max-w-6xl mx-auto">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <span className="text-primary text-sm font-semibold tracking-wider uppercase">Rejoindre le programme</span>
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4 mb-6">
                Comment <span className="text-primary">candidater</span> ?
              </h2>
              <p className="text-foreground/70 mb-8">
                DestinÃ©e aux artistes et sportifs de bon Ã  haut niveau, cette formation s'adresse Ã  ceux qui souhaitent 
                poursuivre un parcours acadÃ©mique exigeant tout en menant pleinement leur projet passion.
              </p>

              <div className="space-y-6">
                <div className="glass-card rounded-2xl p-6">
                  <h3 className="text-lg font-serif font-semibold text-foreground mb-4 flex items-center gap-2">
                    <span className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center text-sm">1</span>
                    Phase 1 : PrÃ©sÃ©lection
                  </h3>
                  <ul className="space-y-3">
                    <li className="flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                      <span className="text-foreground/70">5 derniers bulletins scolaires</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                      <span className="text-foreground/70">RÃ©ponses au formulaire sur votre double projet</span>
                    </li>
                  </ul>
                </div>

                <div className="glass-card rounded-2xl p-6">
                  <h3 className="text-lg font-serif font-semibold text-foreground mb-4 flex items-center gap-2">
                    <span className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center text-sm">2</span>
                    Phase 2 : Admission
                  </h3>
                  <ul className="space-y-3">
                    <li className="flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                      <span className="text-foreground/70">Test Ã©crit de compÃ©tences (2h)</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                      <span className="text-foreground/70">Entretien individuel (1h) avec 2 membres de l'Ã©quipe pÃ©dagogique</span>
                    </li>
                  </ul>
                </div>

                <Button size="lg" className="rounded-full w-full" asChild>
                  <Link to="/candidature?program=school-talents">
                    Je candidate maintenant
                  </Link>
                </Button>
              </div>
            </motion.div>

          </div>
        </div>
      </section>

      {/* 10. Nous mettons en lumiÃ¨re les artistes */}
      <ArtistEventsSection />

      {/* 11. FAQ */}
      <section className="py-12 md:py-16 bg-section-light-bg">
        <div className="container mx-auto px-6 md:px-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <span className="text-primary text-sm font-semibold tracking-wider uppercase">F.A.Q.</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-section-light-fg mt-4">
              Foire aux <span className="text-primary">questions</span>
            </h2>
          </motion.div>

          <div className="max-w-3xl mx-auto space-y-4">
            {faqs.map((faq, index) => (
              <motion.div
                key={faq.question}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="bg-white rounded-2xl overflow-hidden border border-gray-200"
              >
                <button
                  onClick={() => setOpenFaq(openFaq === index ? null : index)}
                  className="w-full p-6 flex items-center justify-between text-left"
                >
                  <span className="font-semibold text-section-light-fg pr-4">{faq.question}</span>
                  <ChevronDown className={`w-5 h-5 text-primary flex-shrink-0 transition-transform ${openFaq === index ? 'rotate-180' : ''}`} />
                </button>
                {openFaq === index && (
                  <div className="px-6 pb-6">
                    <p className="text-section-light-muted">{faq.answer}</p>
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 12. CTA School Talents - Candidater */}
      <SchoolTalentsCTA />
      <Footer />
    </main>
  );
};

// Component for artist events section with horizontal scroll
const ArtistEventsSection = () => {
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = React.useState(false);
  const [canScrollRight, setCanScrollRight] = React.useState(true);
  const [isPaused, setIsPaused] = React.useState(false);

  const { data: artistEvents = [], isLoading } = useQuery({
    queryKey: ['artist-events'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('evenements')
        .select('id, titre, type_evenement, date_evenement, resume, photo, slug')
        .in('type_evenement', ['Concert', 'RÃ©pÃ©tition'])
        .eq('status', 'published')
        .order('date_evenement', { ascending: false });

      if (error) throw error;
      return data || [];
    },
  });

  const checkScroll = () => {
    if (scrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
      setCanScrollLeft(scrollLeft > 0);
      setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);
    }
  };

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const scrollAmount = 350;
      scrollRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  // Auto-scroll effect
  React.useEffect(() => {
    if (isPaused || artistEvents.length <= 1) return;

    const interval = setInterval(() => {
      if (scrollRef.current) {
        const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
        const isAtEnd = scrollLeft >= scrollWidth - clientWidth - 10;
        
        if (isAtEnd) {
          // Reset to beginning
          scrollRef.current.scrollTo({ left: 0, behavior: 'smooth' });
        } else {
          // Scroll right
          scrollRef.current.scrollBy({ left: 350, behavior: 'smooth' });
        }
      }
    }, 4000);

    return () => clearInterval(interval);
  }, [isPaused, artistEvents.length]);

  React.useEffect(() => {
    checkScroll();
    const ref = scrollRef.current;
    if (ref) {
      ref.addEventListener('scroll', checkScroll);
      return () => ref.removeEventListener('scroll', checkScroll);
    }
  }, [artistEvents]);

  if (isLoading || artistEvents.length === 0) return null;

  return (
    <section className="py-12 md:py-16 bg-section-light-bg border-t border-border/50">
      <div className="container mx-auto px-6 md:px-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-8"
        >
          <div>
            <span className="text-primary text-sm font-semibold tracking-wider uppercase">ÃvÃ©nements artistiques</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-section-light-fg mt-4">
              Nous mettons en lumiÃ¨re les <span className="text-primary">artistes</span>
            </h2>
            <p className="text-section-light-muted mt-3 max-w-xl">
              Le Campus WeiD accueille rÃ©guliÃ¨rement des artistes de renom pour des concerts et rÃ©pÃ©titions exceptionnels.
            </p>
          </div>
          
          {/* Navigation arrows */}
          <div className="flex gap-2">
            <button
              onClick={() => scroll('left')}
              disabled={!canScrollLeft}
              className={`w-10 h-10 rounded-full border flex items-center justify-center transition-all ${
                canScrollLeft 
                  ? 'border-primary text-primary hover:bg-primary hover:text-white' 
                  : 'border-gray-300 text-gray-300 cursor-not-allowed'
              }`}
            >
              <ArrowRight className="w-5 h-5 rotate-180" />
            </button>
            <button
              onClick={() => scroll('right')}
              disabled={!canScrollRight}
              className={`w-10 h-10 rounded-full border flex items-center justify-center transition-all ${
                canScrollRight 
                  ? 'border-primary text-primary hover:bg-primary hover:text-white' 
                  : 'border-gray-300 text-gray-300 cursor-not-allowed'
              }`}
            >
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        </motion.div>

        {/* Horizontal scroll container */}
        <div 
          ref={scrollRef}
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
          onTouchStart={() => setIsPaused(true)}
          onTouchEnd={() => setIsPaused(false)}
          className="flex gap-6 overflow-x-auto scrollbar-hide pb-4 -mx-6 px-6 md:-mx-10 md:px-10 snap-x snap-mandatory"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
        >
          {artistEvents.map((event, index) => (
            <motion.div
              key={event.id}
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="flex-shrink-0 w-[300px] md:w-[340px] bg-white rounded-2xl overflow-hidden hover:shadow-xl transition-all duration-300 border border-gray-200 group snap-start"
            >
              <div className="relative aspect-[16/10] overflow-hidden">
                {event.photo ? (
                  <img 
                    src={event.photo} 
                    alt={event.titre} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
                    <Music className="w-12 h-12 text-primary/40" />
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                <div className="absolute top-3 left-3">
                  <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                    event.type_evenement === 'Concert' 
                      ? 'bg-primary text-primary-foreground' 
                      : 'bg-amber-500 text-white'
                  }`}>
                    {event.type_evenement}
                  </span>
                </div>
                <div className="absolute bottom-3 left-3 right-3">
                  <div className="flex items-center gap-2 text-white/90 text-sm">
                    <Calendar className="w-4 h-4" />
                    <span>{format(new Date(event.date_evenement), 'd MMMM yyyy', { locale: fr })}</span>
                  </div>
                </div>
              </div>
              <div className="p-5">
                <h3 className="text-base font-serif font-bold text-section-light-fg mb-2 line-clamp-2">
                  {event.titre}
                </h3>
                {event.resume && (
                  <p className="text-section-light-muted text-sm line-clamp-2">
                    {event.resume}
                  </p>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default SchoolTalents;
