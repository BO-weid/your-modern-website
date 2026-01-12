import { motion, AnimatePresence } from 'framer-motion';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { CTASection } from '@/components/CTASection';
import { JPOBanner } from '@/components/JPOBanner';
import { TalentsProfessorsSection } from '@/components/TalentsProfessorsSection';
import { SchoolTalentsSubNav } from '@/components/FormationSubNav';
import { Button } from '@/components/ui/button';
import { 
  Users, Star, Calendar, CheckCircle, ArrowRight, 
  Video, Award, GraduationCap, Briefcase, MessageCircle, 
  Clock, MapPin, ChevronDown, Monitor, Target, Sparkles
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
import davidColle from '@/assets/david-colle.png';

// Photos témoignages étudiants
import imadCourse from '@/assets/talents-action/imad-course.jpg';
import melvinVolley from '@/assets/talents-action/melvin-volley.jpg';
import martinKayak from '@/assets/talents-action/martin-kayak.jpg';
import margauxEquitation from '@/assets/talents-action/margaux-equitation.jpg';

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

// Import photo séminaire
import seminaireContrejour from '@/assets/seminaires/seminaire-contrejour.jpg';

// Import photos formule hybride
import coursVisio from '@/assets/talents-action/cours-visio.jpg';
import seminaireGroupeForce from '@/assets/talents-action/seminaire-groupe-force.jpg';

const infosClés = [
  { 
    label: "FORMATION", 
    value: "Reconnue par l'État", 
    detail: "Titre RNCP de niveau 6",
    icons: [Award]
  },
  { 
    label: "DURÉE", 
    value: "4 ans", 
    detail: "Bachelor en Management",
    icons: [Calendar]
  },
  { 
    label: "EFFECTIF", 
    value: "20 élèves", 
    detail: "Maximum par cours",
    icons: [Users]
  },
  { 
    label: "FORMAT", 
    value: "Distanciel + Présentiel", 
    detail: "Flexibilité et esprit de promotion",
    icons: [Video, Users]
  },
  { 
    label: "INNOVATION", 
    value: "Bachelor", 
    detail: "Réservé aux artistes et sportifs de haut niveau",
    icons: [Star]
  },
  { 
    label: "RENTRÉE", 
    value: "Septembre 2026", 
    detail: "Candidatures ouvertes",
    icons: [GraduationCap]
  },
];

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

const testimonials = [
  { 
    quote: "Grâce à WeiD School Talents, j'ai pu accéder à un enseignement de grande qualité tout en poursuivant ma passion pour l'athlétisme !", 
    author: 'Imad', 
    role: 'Athlète de 800m, cross',
    year: 'Étudiant en 1ère année',
    image: imadCourse,
    sport: 'Athlétisme'
  },
  { 
    quote: "Avec WeiD School Talents, j'ai trouvé l'équilibre parfait entre ma vie de sportive de haut niveau et mes ambitions académiques.", 
    author: 'Margaux', 
    role: 'Cavalière de niveau international',
    year: 'Étudiante en 2ème année',
    image: margauxEquitation,
    sport: 'Équitation'
  },
  { 
    quote: "Ce que WeiD m'apporte dépasse mes attentes. Moi qui cherchais avant tout à poursuivre de bonnes études, j'ai trouvé bien plus qu'une simple école.", 
    author: 'Melvin', 
    role: 'Volleyeur professionnel',
    year: 'Étudiant en 2ème année',
    image: melvinVolley,
    sport: 'Volleyball'
  },
  { 
    quote: "WeiD School Talents me permet d'aborder avec sérénité mon double projet sportif et académique !", 
    author: 'Martin', 
    role: "Athlète de l'équipe de France de canoë-kayak",
    year: 'Étudiant en 2ème année',
    image: martinKayak,
    sport: 'Canoë-kayak'
  },
];

const pourquoiChoisir = [
  {
    title: "Pour la qualité de l'enseignement",
    desc: "Une école ne se choisit pas pour son apparence, mais pour la solidité de ce qu'elle transmet. Nos cours sont assurés par des professeurs agrégés issus des meilleures classes préparatoires, épaulés par des professionnels de renom.",
    icon: GraduationCap,
    image: hecIntervenant,
  },
  {
    title: "Pour une flexibilité exigeante & assumée",
    desc: "Nous savons ce que signifie évoluer à haut niveau, dans le sport comme dans l'art. Chaque absence doit être rattrapée avec les cours enregistrés et nous veillons à ce que l'ensemble des notions soient maîtrisées.",
    icon: Clock,
    image: coursInsepEcran,
  },
  {
    title: "Pour un accompagnement concret & constant",
    desc: "Chaque étudiant bénéficie d'un suivi personnalisé, assuré directement par le directeur du programme. Ce temps permet de retravailler les méthodes, de fixer des objectifs précis et d'apporter une écoute attentive.",
    icon: MessageCircle,
    image: coachingIndividuel1,
  },
];

const apresBachelor = [
  { 
    title: "Poursuite à l'international", 
    desc: "Que ce soit pour compléter leur formation dans une Université/École étrangère ou développer leur projet passion, les étudiants ayant suivi le programme WeiD Talents seront en pleine mesure d'exprimer leur potentiel de par l'ouverture d'esprit et la capacité d'adaptation qu'ils auront développées au cours de leurs quatre années de formation.",
    footer: "Entrée dans la vie active"
  },
  { 
    title: 'Poursuite en Master', 
    desc: "Les étudiants ayant suivi le programme WeiD Talents possèdent les compétences et la maturité nécessaires pour intégrer des Masters dans des Grandes Écoles ou Universités. Pour les accompagner, nous proposons en dernière année de Bachelor une préparation ciblée aux examens d'entrée (GMAT, TOEFL) ainsi qu'aux entretiens d'admission.",
    footer: "Entrée dans la vie active"
  },
  { 
    title: 'Entrée dans la vie active', 
    desc: "Le Bachelor WeiD prépare également les étudiants à entrer directement dans le monde professionnel. Que ce soit pour développer leur projet passion ou rejoindre un autre secteur, ils disposent de toutes les compétences pratiques et transversales pour réussir et explorer librement leurs opportunités.",
    footer: null
  },
];

// Secteurs avec icônes pour le cercle visuel
const secteursCircle = [
  { 
    title: 'Entrepreneuriat', 
    icon: Target,
    postes: ['Création de sa propre entreprise', 'Consultant indépendant', "Manager personnel d'un sportif ou artiste"],
    angle: 270 // gauche
  },
  { 
    title: 'Marketing & Communication', 
    icon: MessageCircle,
    postes: ['Responsable marketing', 'Community manager', 'Chargé(e) de communication événementielle'],
    angle: 330 // haut droite
  },
  { 
    title: 'Vente & Développement Commercial', 
    icon: Briefcase,
    postes: ['Business developer / Commercial junior', 'Chargé(e) de partenariats ou sponsoring'],
    angle: 30 // droite haut
  },
  { 
    title: 'Finance & Gestion', 
    icon: GraduationCap,
    postes: ['Contrôleur de gestion junior', 'Assistant en finance d\'entreprise', 'Chargé(e) de budget ou reporting'],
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
    question: "Quel diplôme les étudiants obtiennent-ils précisément ?",
    answer: "Ce parcours Bachelor prépare à la certification RNCP niveau 6, Chargé de Gestion et Management. Cette certification est enregistrée au RNCP et délivrée par l'organisme FORMATIVES. WeiD est également certifié QUALIOPI."
  },
  {
    question: "La formation est-elle sur Parcoursup ?",
    answer: "WeiD Talents n'est PAS sur Parcoursup. Pour nous, les maîtres-mots du recrutement sont sélectivité et discernement. La sélection s'opère au terme d'un examen du dossier, de tests et d'un entretien d'une heure."
  },
  {
    question: "Je suis entrepreneur ou j'ai un fort engagement associatif, puis-je candidater ?",
    answer: "OUI. Le programme WeiD Talents est réservé à ceux qui pratiquent une discipline artistique ou sportive de haut niveau ou qui, ayant déjà une activité entrepreneuriale ou un fort engagement associatif, veulent parfaire leurs compétences."
  },
  {
    question: "Que se passe-t-il si je dois cesser mon activité de haut niveau ?",
    answer: "Nous mettons tout en œuvre pour adapter le projet de l'étudiant selon ses aspirations. L'étudiant a encore toute sa place dans le parcours s'il est amené à cesser, brutalement ou non, la pratique de sa discipline."
  },
  {
    question: "Est-ce possible de prendre une année de césure ?",
    answer: "OUI. Il est tout à fait possible de prendre une année de césure. Nous apportons notre expérience et notre réseau à ceux qui voudraient la mettre à profit pour effectuer des stages, en France ou à l'étranger."
  },
];

const heroImages = [heroKayak, heroEquestre, heroPiano, heroBoxe, heroVolley, heroCheval];

const SchoolTalents = () => {
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [currentHeroIndex, setCurrentHeroIndex] = useState(0);
  const [currentTestimonialIndex, setCurrentTestimonialIndex] = useState(0);
  const [activeSecteur, setActiveSecteur] = useState<number | null>(null);

  // Auto-rotate hero images
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentHeroIndex((prev) => (prev + 1) % heroImages.length);
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  // Auto-rotate testimonials
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTestimonialIndex((prev) => (prev + 1) % testimonials.length);
    }, 5000);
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
              L'excellence académique au service de la réussite artistique & sportive
            </p>
            
            <p className="text-lg text-foreground/70 leading-relaxed mb-8 max-w-3xl">
              Le Bachelor qui combine distanciel et présentiel, pensé pour les artistes et sportifs de haut niveau 
              qui souhaitent bénéficier d'un enseignement d'excellence tout en poursuivant pleinement leur projet passion.
            </p>
            
            <div className="flex flex-wrap gap-4">
              <Button size="lg" className="rounded-full" asChild>
                <Link to="/candidature?program=school-talents">
                  Candidater
                </Link>
              </Button>
              <Button size="lg" variant="outline" className="rounded-full border-primary text-primary hover:bg-primary hover:text-primary-foreground" asChild>
                <Link to="/brochure?program=school-talents">
                  Télécharger la brochure
                </Link>
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 1. Notre Vision - Ne rien sacrifier */}
      <section className="py-12 md:py-16 bg-section-light-bg">
        <div className="container mx-auto px-6 md:px-10">
          <div className="grid lg:grid-cols-2 gap-12 items-center max-w-6xl mx-auto">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <span className="text-primary text-sm font-semibold tracking-wider uppercase">Notre vision</span>
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-section-light-fg mt-4 mb-6">
                Ne rien <span className="text-primary">sacrifier</span>
              </h2>
              <div className="space-y-4 text-section-light-muted leading-relaxed">
                <p>
                  D'un côté, l'entraînement, les répétitions, la scène, la passion qui demande tout. 
                  De l'autre, des études supérieures ambitieuses qui offrent beaucoup. 
                  <strong className="text-section-light-fg"> Progresser et s'accomplir dans l'un est trop souvent renoncer à l'autre.</strong> Nous agissons pour que ce ne soit plus le cas.
                </p>
                <p>
                  Nous croyons au contraire qu'exceller dans l'un peut être le meilleur moyen d'exceller dans l'autre. 
                  Car si l'art et le sport font souvent les plus beaux moments d'une vie, ils réservent aussi, parfois, leur lot de déceptions.
                </p>
                <p>
                  Artistes et sportifs partagent des <strong className="text-primary">qualités communes essentielles</strong> dans le monde de demain : 
                  discipline de travail, goût de l'effort, soin apporté aux détails, quête du dépassement.
                </p>
              </div>
              
              {/* Image grid under text */}
              <div className="grid grid-cols-2 gap-4 mt-8">
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.2 }}
                  className="relative aspect-[4/3] rounded-2xl overflow-hidden"
                >
                  <img src={margauxCheval} alt="Margaux - équitation" className="w-full h-full object-cover" />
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
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="space-y-6"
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
                    <p className="text-primary text-sm">Président et co-fondateur de WeiD</p>
                    <p className="text-white/60 text-xs">Professeur d'économie</p>
                  </div>
                </div>
                <blockquote className="text-white/90 italic leading-relaxed">
                  "Un Bachelor en Management unissant <span className="text-primary font-medium not-italic">l'exigence</span> de la classe préparatoire, 
                  <span className="text-primary font-medium not-italic">la professionnalisation</span> des Grandes Écoles et des innovations permettant de faire 
                  de chaque talent le <span className="text-primary font-medium not-italic">capital d'une vie</span>."
                </blockquote>
              </div>
              
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. Infos clés du programme */}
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
              Informations <span className="text-primary">clés</span>
            </h2>
          </motion.div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {infosClés.map((info, index) => (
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
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground">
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

      {/* 4. Nos étudiants - Témoignages dynamiques */}
      <section className="py-16 md:py-24 bg-section-light-bg overflow-hidden">
        <div className="container mx-auto px-6 md:px-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <span className="text-primary text-sm font-semibold tracking-wider uppercase">Ils témoignent</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-section-light-fg mt-4">
              Nos <span className="text-primary">étudiants</span>
            </h2>
          </motion.div>

          {/* Carrousel principal - Image pleine largeur avec citation intégrée */}
          <div className="max-w-5xl mx-auto mb-12">
            <motion.div 
              className="relative aspect-[16/10] md:aspect-[16/9] rounded-3xl overflow-hidden shadow-2xl"
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
            >
              {testimonials.map((t, index) => (
                <motion.img
                  key={t.author}
                  src={t.image}
                  alt={t.author}
                  className={`absolute inset-0 w-full h-full object-cover ${
                    t.author === 'Imad' ? 'object-top' : 'object-center'
                  }`}
                  initial={{ opacity: 0, scale: 1.1 }}
                  animate={{ 
                    opacity: index === currentTestimonialIndex ? 1 : 0,
                    scale: index === currentTestimonialIndex ? 1 : 1.1
                  }}
                  transition={{ duration: 0.8, ease: "easeInOut" }}
                />
              ))}
              
              {/* Overlay gradient pour lisibilité du texte */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
              
              {/* Badge sport en haut */}
              <motion.div 
                className="absolute top-6 left-6 bg-primary text-white px-4 py-2 rounded-full font-semibold text-sm shadow-lg"
                key={currentTestimonialIndex}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 }}
              >
                {testimonials[currentTestimonialIndex].sport}
              </motion.div>
              
              {/* Contenu en bas de l'image : nom, rôle et citation */}
              <motion.div 
                className="absolute bottom-0 left-0 right-0 p-6 md:p-10"
                key={`content-${currentTestimonialIndex}`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <div className="max-w-3xl">
                  <p className="text-white/90 text-lg md:text-xl lg:text-2xl italic leading-relaxed mb-4">
                    "{testimonials[currentTestimonialIndex].quote}"
                  </p>
                  <div className="flex items-center gap-4">
                    <div>
                      <p className="text-white text-xl md:text-2xl font-serif font-bold">
                        {testimonials[currentTestimonialIndex].author}
                      </p>
                      <p className="text-white/70 text-sm md:text-base">
                        {testimonials[currentTestimonialIndex].role} • {testimonials[currentTestimonialIndex].year}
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
                      aria-label={`Voir témoignage ${index + 1}`}
                    />
                  ))}
                </div>
              </motion.div>
            </motion.div>
          </div>

          {/* Miniatures cliquables */}
          <div className="grid grid-cols-4 gap-4 max-w-3xl mx-auto">
            {testimonials.map((t, index) => (
              <button
                key={t.author}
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
                    t.author === 'Imad' ? 'object-top' : 'object-center'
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

      {/* 5. Trois piliers fondamentaux */}
      <section className="py-12 md:py-16">
        <div className="container mx-auto px-6 md:px-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-3xl mx-auto mb-16"
          >
            <span className="text-primary text-sm font-semibold tracking-wider uppercase">Programme académique</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4 mb-6">
              Trois piliers <span className="text-primary">fondamentaux</span>
            </h2>
            <p className="text-foreground/70">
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

      {/* 6. Notre équipe pédagogique */}
      <section className="py-16 md:py-24 bg-section-light-bg">
        <div className="container mx-auto px-6 md:px-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <span className="text-primary text-sm font-semibold tracking-wider uppercase">Excellence académique</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-section-light-fg mt-4 mb-4">
              Notre équipe <span className="text-primary">pédagogique</span>
            </h2>
            <p className="text-section-light-muted max-w-3xl mx-auto">
              Des professeurs d'exception : (1) agrégés et enseignants dans les meilleures classes préparatoires pour les professeurs du pilier Humanités, (2) professionnels en entreprise et experts en leur domaine pour les professeurs du pilier Business
            </p>
          </motion.div>

          <TalentsProfessorsSection />
        </div>
      </section>

      {/* 7. Après le Bachelor - Design visuel dynamique */}
      <section className="py-20 md:py-28 bg-navy-deep overflow-hidden">
        <div className="container mx-auto px-6 md:px-10">
          {/* Header élégant */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <span className="text-primary text-sm font-semibold tracking-wider uppercase mb-4 block">Débouchés</span>
            <h2 className="text-4xl md:text-6xl font-serif text-white">
              Après le <span className="text-primary font-bold">Bachelor</span>
            </h2>
          </motion.div>

          {/* 3 parcours - Cards élégantes */}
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
                {/* Card background avec gradient */}
                <div className="relative bg-gradient-to-br from-white/10 to-white/5 backdrop-blur-sm rounded-2xl p-8 border border-white/10 hover:border-primary/50 transition-all duration-500 h-full flex flex-col">
                  {/* Numéro flottant */}
                  <div className="absolute -top-5 left-1/2 -translate-x-1/2">
                    <div className="w-10 h-10 rounded-full bg-navy-deep border-2 border-primary flex items-center justify-center shadow-lg">
                      <span className="text-primary font-bold">{index + 1}</span>
                    </div>
                  </div>
                  
                  {/* Contenu */}
                  <div className="pt-4 text-center flex-1 flex flex-col">
                    <p className="text-primary font-semibold text-xs uppercase tracking-widest mb-2">
                      {index === 0 ? "Poursuite à" : index === 1 ? "Poursuite en" : "Entrée dans la"}
                    </p>
                    <h3 className="text-white font-serif font-bold text-2xl mb-6">
                      {index === 0 ? "l'International" : index === 1 ? "Master" : "Vie Active"}
                    </h3>
                    <p className="text-white/70 text-sm leading-relaxed flex-1">
                      {item.desc}
                    </p>
                  </div>

                  {/* Effet de glow au hover */}
                  <div className="absolute inset-0 rounded-2xl bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />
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
            <p className="text-white/50 text-sm">Survolez ou cliquez pour découvrir les métiers</p>
          </motion.div>

          {/* Cercle SVG avec labels visibles */}
          <div className="relative max-w-6xl mx-auto min-h-[500px] md:min-h-[600px]">
            {/* Le cercle central en SVG */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <svg 
                viewBox="0 0 400 400" 
                className="w-56 h-56 md:w-80 md:h-80"
              >
                {/* Cercle de fond */}
                <circle 
                  cx="200" 
                  cy="200" 
                  r="150" 
                  fill="none" 
                  stroke="rgba(255,255,255,0.12)" 
                  strokeWidth="2"
                />
                {/* Cercle décoratif intérieur */}
                <circle 
                  cx="200" 
                  cy="200" 
                  r="100" 
                  fill="none" 
                  stroke="rgba(255,255,255,0.06)" 
                  strokeWidth="1"
                  strokeDasharray="8 8"
                />
                {/* Cercle intérieur très petit */}
                <circle 
                  cx="200" 
                  cy="200" 
                  r="50" 
                  fill="none" 
                  stroke="rgba(255,255,255,0.04)" 
                  strokeWidth="1"
                />
              </svg>
            </div>

            {/* Icônes et labels positionnés autour du cercle */}
            {secteursCircle.map((secteur, index) => {
              // Positions pour 5 éléments avec labels
              const positionsData = [
                { top: '2%', left: '50%', align: 'center' },      // haut centre
                { top: '25%', left: '92%', align: 'left' },       // droite haut
                { top: '72%', left: '82%', align: 'left' },       // droite bas
                { top: '72%', left: '18%', align: 'right' },      // gauche bas
                { top: '25%', left: '8%', align: 'right' },       // gauche haut
              ];
              const posData = positionsData[index] || positionsData[0];
              const isActive = activeSecteur === index;
              const isHovered = activeSecteur === index;

              return (
                <motion.div
                  key={secteur.title}
                  initial={{ opacity: 0, scale: 0 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.2 + index * 0.1, type: "spring", stiffness: 200 }}
                  className="absolute cursor-pointer group"
                  style={{ 
                    top: posData.top, 
                    left: posData.left,
                    transform: posData.align === 'center' ? 'translateX(-50%)' : 'none'
                  }}
                  onMouseEnter={() => setActiveSecteur(index)}
                  onMouseLeave={() => setActiveSecteur(null)}
                  onClick={() => setActiveSecteur(isActive ? null : index)}
                >
                  <motion.div
                    animate={{ 
                      scale: isActive ? 1.1 : 1,
                    }}
                    transition={{ duration: 0.3 }}
                    className={`flex items-center gap-3 ${
                      posData.align === 'right' ? 'flex-row-reverse' : 'flex-row'
                    } ${posData.align === 'center' ? 'flex-col' : ''}`}
                  >
                    {/* Icône */}
                    <div className={`w-14 h-14 md:w-16 md:h-16 rounded-full flex items-center justify-center shadow-xl transition-all duration-300 flex-shrink-0 ${
                      isActive 
                        ? 'bg-primary ring-4 ring-primary/40 shadow-primary/30 shadow-2xl' 
                        : 'bg-primary/90 group-hover:bg-primary'
                    }`}>
                      <secteur.icon className="w-6 h-6 md:w-7 md:h-7 text-white" />
                    </div>

                    {/* Label toujours visible */}
                    <div className={`transition-all duration-300 ${
                      posData.align === 'center' ? 'text-center mt-2' : ''
                    } ${posData.align === 'right' ? 'text-right' : 'text-left'}`}>
                      <p className={`text-xs md:text-sm font-bold uppercase tracking-wide transition-colors duration-300 max-w-[140px] md:max-w-[180px] ${
                        isActive ? 'text-primary' : 'text-white'
                      }`}>
                        {secteur.title}
                      </p>
                    </div>
                  </motion.div>

                  {/* Panel des métiers au survol/clic */}
                  <AnimatePresence>
                    {isActive && (
                      <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        transition={{ duration: 0.25 }}
                        className={`absolute z-50 mt-3 ${
                          posData.align === 'center' 
                            ? 'left-1/2 -translate-x-1/2' 
                            : posData.align === 'right' 
                              ? 'right-0' 
                              : 'left-0'
                        }`}
                        style={{ 
                          minWidth: '280px',
                          maxWidth: '320px'
                        }}
                      >
                        <div className="bg-navy-deep/95 backdrop-blur-xl rounded-xl p-5 border border-primary/40 shadow-2xl shadow-primary/20">
                          <div className="flex items-center gap-3 mb-4">
                            <div className="w-10 h-10 rounded-lg bg-primary/20 flex items-center justify-center">
                              <secteur.icon className="w-5 h-5 text-primary" />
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
                                <span className="text-white/90 text-sm leading-tight">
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

            {/* Texte central du cercle */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="text-center">
                <Sparkles className="w-8 h-8 text-primary/40 mx-auto mb-2" />
                <p className="text-white/40 text-xs uppercase tracking-widest font-semibold">
                  Bachelor<br />WeiD
                </p>
              </div>
            </div>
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
                Destinée aux artistes et sportifs de bon à haut niveau, cette formation s'adresse à ceux qui souhaitent 
                poursuivre un parcours académique exigeant tout en menant pleinement leur projet passion.
              </p>

              <div className="space-y-6">
                <div className="glass-card rounded-2xl p-6">
                  <h3 className="text-lg font-serif font-semibold text-foreground mb-4 flex items-center gap-2">
                    <span className="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center text-sm">1</span>
                    Phase 1 : Présélection
                  </h3>
                  <ul className="space-y-3">
                    <li className="flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                      <span className="text-foreground/70">5 derniers bulletins scolaires</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                      <span className="text-foreground/70">Réponses au formulaire sur votre double projet</span>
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
                      <span className="text-foreground/70">Test écrit de compétences (2h)</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                      <span className="text-foreground/70">Entretien individuel (1h) avec 2 membres de l'équipe pédagogique</span>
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

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="relative"
            >
              <div className="relative aspect-[3/4] rounded-3xl overflow-hidden">
                <img src={seminaireContrejour} alt="Étudiants WeiD" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-primary/80 via-transparent to-transparent" />
                <div className="absolute bottom-6 left-6 right-6">
                  <p className="text-white text-xl font-serif font-bold mb-2">Rejoignez l'aventure WeiD</p>
                  <p className="text-white/80 text-sm">Une communauté d'artistes et sportifs ambitieux</p>
                </div>
              </div>
              
              {/* Floating stats */}
              <div className="absolute -left-4 top-1/4 glass-card rounded-xl p-4 shadow-lg">
                <div className="text-2xl font-bold text-primary">98%</div>
                <div className="text-xs text-foreground/60">Taux de satisfaction</div>
              </div>
              <div className="absolute -right-4 bottom-1/3 glass-card rounded-xl p-4 shadow-lg">
                <div className="text-2xl font-bold text-primary">100%</div>
                <div className="text-xs text-foreground/60">Insertion professionnelle</div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 10. FAQ */}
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

      {/* 11. CTASection - Construisons ensemble votre avenir */}
      <CTASection />
      <Footer />
    </main>
  );
};

export default SchoolTalents;
