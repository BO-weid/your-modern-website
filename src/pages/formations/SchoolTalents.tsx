import { motion } from 'framer-motion';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { CTASection } from '@/components/CTASection';
import { CampusSection } from '@/components/CampusSection';
import { JPOBanner } from '@/components/JPOBanner';
import { ProfessorsCarousel } from '@/components/ProfessorsCarousel';
import { TalentsGallerySection } from '@/components/TalentsGallerySection';
import { TalentsReussitesSection } from '@/components/TalentsReussitesSection';
import { TalentsSportsArtsSection } from '@/components/TalentsSportsArtsSection';
import { SchoolTalentsSubNav } from '@/components/FormationSubNav';
import { Button } from '@/components/ui/button';
import { 
  Music, Users, Star, Calendar, BookOpen, Palette, CheckCircle, ArrowRight, 
  Video, Award, GraduationCap, Briefcase, Globe, MessageCircle, 
  Target, Clock, MapPin, ChevronDown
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
import talentsStudent1 from '@/assets/talents-student-1.jpg';
import talentsStudent2 from '@/assets/talents-student-2.jpg';
import talentsStudent3 from '@/assets/talents-student-3.jpg';
import davidColle from '@/assets/david-colle.png';
import martinCornu from '@/assets/martin-cornu.png';

// Import photos séminaires (uniquement celles utilisées)
import seminaireGroupeForet from '@/assets/seminaires/seminaire-groupe-foret.jpg';
import seminaireTeamGroupe from '@/assets/seminaires/seminaire-team-groupe.jpg';
import seminaireLeader from '@/assets/seminaires/seminaire-leader.jpg';
import seminaireContrejour from '@/assets/seminaires/seminaire-contrejour.jpg';
import seminaireHecEntree from '@/assets/seminaires/seminaire-hec-entree.jpg';
import seminaireLouvreVisite from '@/assets/seminaires/seminaire-louvre-visite.jpg';
import seminaireMilitaireEscalade from '@/assets/seminaires/seminaire-militaire-escalade.jpg';

// Import photos travail (uniquement celles utilisées)
import coursInsepEcran from '@/assets/travail/cours-insep-ecran.jpg';
import coursInsepEntraide from '@/assets/travail/cours-insep-entraide.jpg';
import coursInsepPresentation from '@/assets/travail/cours-insep-presentation.jpg';
import coachingIndividuel1 from '@/assets/travail/coaching-individuel-1.jpg';
import coachingIndividuel2 from '@/assets/travail/coaching-individuel-2.jpg';
import coursTableauWeid from '@/assets/travail/cours-tableau-weid.jpg';
import groupeInsepWeid from '@/assets/travail/groupe-insep-weid.jpg';
import groupeInsepTravail from '@/assets/travail/groupe-insep-travail.jpg';
import coursEncadrement from '@/assets/travail/cours-encadrement.jpg';
import travailBinome from '@/assets/travail/travail-binome.jpg';
import coursInsepClasse from '@/assets/travail/cours-insep-classe.jpg';
import etudianteSourire from '@/assets/travail/etudiante-sourire.jpg';
import hecIntervenant from '@/assets/travail/hec-intervenant.jpg';
import hecEtudiants from '@/assets/travail/hec-etudiants.jpg';
import hecPresentation from '@/assets/travail/hec-presentation.jpg';
import etudiantSourireDebout from '@/assets/travail/etudiant-sourire-debout.jpg';
import groupeTravailDocuments from '@/assets/travail/groupe-travail-documents.jpg';


const stats = [
  { value: 'RNCP 6', label: "Formation reconnue par l'État", icon: Award },
  { value: '4 ans', label: 'Durée du Bachelor', icon: Calendar },
  { value: '20', label: 'Élèves maximum par cours', icon: Users },
  { value: '1er', label: 'Bachelor distanciel + présentiel', icon: Star },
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

const cursus = [
  { annee: '1ère année', titre: 'Bâtir', objectif: 'Assimiler des fondations intangibles tant académiques que « business »', experience: 'Expérience professionnelle ou associative de 2 mois' },
  { annee: '2ème année', titre: "S'élever", objectif: "S'appuyer sur les fondamentaux pour se confronter au monde professionnel", experience: 'Expérience professionnelle ou associative de 2 mois' },
  { annee: '3ème année', titre: 'Agir', objectif: 'Acquérir des compétences professionnelles avancées', experience: 'Expérience professionnelle de 2 mois' },
  { annee: '4ème année', titre: 'Consolider', objectif: "Construire ou affiner son projet et préparer l'avenir", experience: "Préparation aux entretiens pour l'entrée en Master" },
];

const testimonials = [
  { 
    quote: "Grâce à WeiD School Talents, j'ai pu accéder à un enseignement de grande qualité tout en poursuivant ma passion pour l'athlétisme !", 
    author: 'Imad', 
    role: 'Athlète de 800m, cross',
    year: 'Étudiant en 1ère année',
    image: talentsStudent1
  },
  { 
    quote: "Avec WeiD School Talents, j'ai trouvé l'équilibre parfait entre ma vie de sportive de haut niveau et mes ambitions académiques.", 
    author: 'Margaux', 
    role: 'Cavalière de niveau international',
    year: 'Étudiante en 1ère année',
    image: talentsStudent3
  },
  { 
    quote: "Ce que WeiD m'apporte dépasse mes attentes. Moi qui cherchais avant tout à poursuivre de bonnes études, j'ai trouvé bien plus qu'une simple école.", 
    author: 'Melvin', 
    role: 'Volleyeur professionnel',
    year: 'Étudiant en 2ème année',
    image: talentsStudent2
  },
  { 
    quote: "WeiD School Talents me permet d'aborder avec sérénité mon double projet sportif et académique !", 
    author: 'Martin', 
    role: "Athlète de l'équipe de France de canoë-kayak",
    year: 'Étudiant en 1ère année',
    image: martinCornu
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
  { title: 'Poursuite en Master', desc: "Grandes Écoles ou Universités avec préparation GMAT, TOEFL et entretiens d'admission" },
  { title: "Poursuite à l'international", desc: 'Université/École étrangère pour développer son projet passion' },
  { title: 'Entrée dans la vie active', desc: 'Compétences pratiques et transversales pour réussir' },
];

const secteurs = [
  { title: 'Entrepreneuriat', postes: ['Création de sa propre entreprise', 'Consultant indépendant', "Manager personnel d'un sportif ou artiste"] },
  { title: 'Marketing & Communication', postes: ['Responsable marketing', 'Community manager', 'Chargé(e) de communication événementielle'] },
  { title: 'Vente & Développement Commercial', postes: ['Business developer', 'Chargé(e) de partenariats ou sponsoring'] },
  { title: 'Management & Administration', postes: ['Chef de projet junior', 'Responsable administratif', 'Assistant de direction'] },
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

// Images pour la section Excellence en Action (sans doublons)
const pedagogieImages = [
  { src: coursInsepClasse, alt: "Cours en classe à l'INSEP", caption: "Cours intensifs en petits groupes" },
  { src: groupeInsepTravail, alt: "Travail de groupe", caption: "Entraide et collaboration" },
  { src: travailBinome, alt: "Travail en binôme", caption: "Pédagogie participative" },
  { src: coursEncadrement, alt: "Encadrement personnalisé", caption: "Suivi attentif" },
];

const heroImages = [heroKayak, heroEquestre, heroPiano, heroBoxe, heroVolley, heroCheval];

const SchoolTalents = () => {
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [currentHeroIndex, setCurrentHeroIndex] = useState(0);

  // Auto-rotate hero images
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentHeroIndex((prev) => (prev + 1) % heroImages.length);
    }, 3000); // Change every 3 seconds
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
        
        <div className="container mx-auto px-6 relative z-10">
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
              Le 1er Bachelor qui combine distanciel et présentiel, pensé pour les artistes et sportifs de haut niveau 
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

      {/* Talents Gallery - Photos en action */}
      <TalentsGallerySection />

      {/* Stats - Beige */}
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

      {/* Notre Vision - Quote from Founder with Images */}
      <section className="py-20 md:py-28">
        <div className="container mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-12 items-center max-w-6xl mx-auto">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <span className="text-primary text-sm font-semibold tracking-wider uppercase">Notre vision</span>
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4 mb-6">
                Ne rien <span className="text-primary">sacrifier</span>
              </h2>
              <div className="space-y-4 text-foreground/70 leading-relaxed">
                <p>
                  D'un côté, l'entraînement, les répétitions, la scène, la passion qui demande tout. 
                  De l'autre, des études supérieures ambitieuses qui offrent beaucoup. 
                  <strong className="text-foreground"> Progresser et s'accomplir dans l'un est trop souvent renoncer à l'autre.</strong> Nous agissons pour que ce ne soit plus le cas.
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
                  <img src={etudianteSourire} alt="Étudiante souriante" className="w-full h-full object-cover" />
                </motion.div>
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.3 }}
                  className="relative aspect-[4/3] rounded-2xl overflow-hidden"
                >
                  <img src={etudiantSourireDebout} alt="Étudiant souriant" className="w-full h-full object-cover" />
                </motion.div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="space-y-6"
            >
              <div className="glass-card rounded-3xl p-8">
                <div className="flex items-start gap-4 mb-6">
                  <img 
                    src={davidColle} 
                    alt="David Colle" 
                    className="w-20 h-20 rounded-full object-cover"
                  />
                  <div>
                    <p className="font-semibold text-foreground">David Colle</p>
                    <p className="text-primary text-sm">Président et co-fondateur de WeiD</p>
                    <p className="text-foreground/60 text-xs">Professeur d'économie</p>
                  </div>
                </div>
                <blockquote className="text-foreground/80 italic leading-relaxed">
                  "Un Bachelor en Management unissant l'exigence de la classe préparatoire, 
                  la professionnalisation des Grandes Écoles et des innovations permettant de faire 
                  de chaque talent le capital d'une vie."
                </blockquote>
              </div>
              
              {/* Large image */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2 }}
                className="relative aspect-[16/10] rounded-3xl overflow-hidden"
              >
                <img src={groupeInsepWeid} alt="Étudiants WeiD à l'INSEP" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4">
                  <p className="text-white text-sm font-medium">Cours à l'INSEP, centre d'excellence sportive</p>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Pourquoi choisir WeiD Talents - Beige with Images */}
      <section className="py-20 md:py-28 bg-section-light-bg">
        <div className="container mx-auto px-6">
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

      {/* Excellence en Action - Photo Grid Section */}
      <section className="py-20 md:py-28">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-3xl mx-auto mb-12"
          >
            <span className="text-primary text-sm font-semibold tracking-wider uppercase">Excellence en action</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4 mb-6">
              Une pédagogie <span className="text-primary">immersive</span>
            </h2>
            <p className="text-foreground/70 leading-relaxed">
              Nos étudiants bénéficient d'un accompagnement constant, de cours en petits groupes et d'une pédagogie participative 
              qui favorise l'entraide et la progression collective.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
            {pedagogieImages.map((img, index) => (
              <motion.div
                key={img.alt}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="group relative aspect-[4/3] rounded-2xl overflow-hidden"
              >
                <img src={img.src} alt={img.alt} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="absolute bottom-0 left-0 right-0 p-4 translate-y-full group-hover:translate-y-0 transition-transform">
                  <p className="text-white text-sm font-medium">{img.caption}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Pédagogie Hybride with Visual */}
      <section className="py-20 md:py-28 bg-section-light-bg">
        <div className="container mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-12 items-center max-w-6xl mx-auto">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <span className="text-primary text-sm font-semibold tracking-wider uppercase">Pédagogie innovante</span>
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-section-light-fg mt-4 mb-6">
                Une formule <span className="text-primary">hybride</span>
              </h2>
              <p className="text-section-light-muted leading-relaxed mb-8">
                WeiD Talents combine cours à distance, visioconférences accessibles en replay et cinq séminaires en présentiel 
                de trois jours dans des lieux d'exception.
              </p>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white rounded-2xl p-5 border border-gray-200">
                  <Video className="w-8 h-8 text-primary mb-3" />
                  <h3 className="font-semibold text-section-light-fg mb-1">Cours en visioconférence</h3>
                  <p className="text-sm text-section-light-muted">4 matinées par semaine, intenses et participatifs</p>
                </div>
                <div className="bg-white rounded-2xl p-5 border border-gray-200">
                  <Calendar className="w-8 h-8 text-primary mb-3" />
                  <h3 className="font-semibold text-section-light-fg mb-1">5 séminaires intensifs</h3>
                  <p className="text-sm text-section-light-muted">De 3 jours chacun dans des lieux d'exception</p>
                </div>
                <div className="bg-white rounded-2xl p-5 border border-gray-200">
                  <Clock className="w-8 h-8 text-primary mb-3" />
                  <h3 className="font-semibold text-section-light-fg mb-1">Replay disponibles</h3>
                  <p className="text-sm text-section-light-muted">Rattrapez facilement un cours manqué</p>
                </div>
                <div className="bg-white rounded-2xl p-5 border border-gray-200">
                  <MapPin className="w-8 h-8 text-primary mb-3" />
                  <h3 className="font-semibold text-section-light-fg mb-1">Lieux d'exception</h3>
                  <p className="text-sm text-section-light-muted">HEC, INSEP, base militaire...</p>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="space-y-4"
            >
              <div className="relative aspect-[16/10] rounded-3xl overflow-hidden">
                <img src={coachingIndividuel2} alt="Coaching individuel" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
                <div className="absolute bottom-4 left-4">
                  <span className="px-3 py-1 bg-white/90 rounded-full text-xs font-medium text-primary">Accompagnement personnalisé</span>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="relative aspect-[4/3] rounded-2xl overflow-hidden">
                  <img src={coursInsepEntraide} alt="Entraide entre étudiants" className="w-full h-full object-cover" />
                </div>
                <div className="relative aspect-[4/3] rounded-2xl overflow-hidden">
                  <img src={hecEtudiants} alt="Étudiants à HEC" className="w-full h-full object-cover" />
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* L'Expérience Séminaires */}
      <section className="py-20 md:py-28">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-3xl mx-auto mb-12"
          >
            <span className="text-primary text-sm font-semibold tracking-wider uppercase">Moments forts</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4 mb-6">
              L'expérience <span className="text-primary">séminaires</span>
            </h2>
            <p className="text-foreground/70 leading-relaxed">
              Chaque séminaire explore une thématique spécifique (collectif, carrière, quête de sens, performance...) 
              à travers ateliers, conférences et rencontres. Les lieux sont choisis pour enrichir l'expérience.
            </p>
          </motion.div>

          {/* Simplified grid - 5 unique images */}
          <div className="grid md:grid-cols-3 gap-4">
            {/* Left column - 2 stacked */}
            <div className="space-y-4">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="relative aspect-[4/3] rounded-2xl overflow-hidden group"
              >
                <img src={seminaireHecEntree} alt="Séminaire HEC" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                <div className="absolute bottom-4 left-4">
                  <span className="px-3 py-1 bg-primary rounded-full text-xs font-medium text-white">HEC Paris</span>
                </div>
              </motion.div>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.1 }}
                className="relative aspect-[4/3] rounded-2xl overflow-hidden group"
              >
                <img src={seminaireMilitaireEscalade} alt="Séminaire base militaire" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                <div className="absolute bottom-4 left-4">
                  <span className="px-3 py-1 bg-primary rounded-full text-xs font-medium text-white">Base militaire</span>
                </div>
              </motion.div>
            </div>
            
            {/* Center column - 1 tall */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.15 }}
              className="relative aspect-[3/4] md:aspect-auto md:h-full rounded-2xl overflow-hidden group"
            >
              <img src={seminaireLouvreVisite} alt="Visite culturelle Louvre" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
              <div className="absolute bottom-4 left-4 right-4">
                <span className="px-3 py-1 bg-primary rounded-full text-xs font-medium text-white mb-2 inline-block">Musée du Louvre</span>
                <p className="text-white text-sm">Séminaires culturels pour développer une vision humaniste</p>
              </div>
            </motion.div>
            
            {/* Right column - 2 stacked */}
            <div className="space-y-4">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2 }}
                className="relative aspect-[4/3] rounded-2xl overflow-hidden group"
              >
                <img src={seminaireTeamGroupe} alt="Cohésion d'équipe" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                <div className="absolute bottom-4 left-4">
                  <span className="px-3 py-1 bg-primary rounded-full text-xs font-medium text-white">Team building</span>
                </div>
              </motion.div>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.25 }}
                className="relative aspect-[4/3] rounded-2xl overflow-hidden group"
              >
                <img src={seminaireGroupeForet} alt="Cohésion en forêt" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                <div className="absolute bottom-4 left-4">
                  <span className="px-3 py-1 bg-primary rounded-full text-xs font-medium text-white">Outdoor</span>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* Vidéos Immersion */}
      <section className="py-20 md:py-28 bg-secondary/30">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-3xl mx-auto mb-12"
          >
            <span className="section-subheading">Immersion</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4 mb-4">
              Vivez l'expérience <span className="text-gradient">WeiD Talents</span>
            </h2>
            <p className="text-foreground/70">
              Découvrez le quotidien de nos étudiants et l'atmosphère unique de nos séminaires.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            {/* Vidéo Martin Cornu */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <div className="relative aspect-video rounded-2xl overflow-hidden shadow-lg mb-4">
                <iframe
                  src="https://www.youtube.com/embed/jzIECV8nmlE?start=46"
                  title="Dans la peau de Martin Cornu"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="absolute inset-0 w-full h-full"
                />
              </div>
              <h3 className="font-semibold text-foreground text-lg">Dans la peau de Martin Cornu</h3>
              <p className="text-primary text-sm">Athlète équipe de France de canoë-kayak</p>
            </motion.div>

            {/* Vidéo Séminaire Leadership */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
            >
              <div className="relative aspect-video rounded-2xl overflow-hidden shadow-lg mb-4">
                <iframe
                  src="https://www.youtube.com/embed/ILh7qzxAbwA"
                  title="Séminaire Leadership"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="absolute inset-0 w-full h-full"
                />
              </div>
              <h3 className="font-semibold text-foreground text-lg">Séminaire Leadership</h3>
              <p className="text-primary text-sm">Développer ses compétences de leader</p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Équipe pédagogique Carousel */}
      <ProfessorsCarousel program="school-talents" linkTo="/formations/school-talents/equipe" />

      {/* Les trois piliers - Beige with Images */}
      <section className="py-20 md:py-28 bg-section-light-bg">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="max-w-4xl mx-auto text-center mb-16"
          >
            <span className="text-primary text-sm font-semibold tracking-wider uppercase">Programme</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-section-light-fg mt-4 mb-6">
              Trois <span className="text-primary">piliers</span> fondamentaux
            </h2>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {piliers.map((pilier, index) => (
              <motion.div
                key={pilier.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.15 }}
                className="bg-white rounded-3xl overflow-hidden border border-gray-200"
              >
                <div className="relative aspect-[16/9] overflow-hidden">
                  <img src={pilier.image} alt={pilier.title} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-primary/20" />
                </div>
                <div className="p-8">
                  <h3 className="text-2xl font-serif font-bold text-primary mb-4">
                    {pilier.title}
                  </h3>
                  <p className="text-section-light-muted mb-6">{pilier.desc}</p>
                  <ul className="space-y-2">
                    {pilier.courses.map((course) => (
                      <li key={course} className="flex items-start gap-2 text-section-light-muted text-sm">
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

      {/* Cursus with Visual */}
      <section className="py-20 md:py-28">
        <div className="container mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-12 items-center max-w-6xl mx-auto">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <span className="text-primary text-sm font-semibold tracking-wider uppercase">Parcours sur 4 ans</span>
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4 mb-8">
                4 années pour <span className="text-primary">exceller</span>
              </h2>

              <div className="space-y-4">
                {cursus.map((annee, index) => (
                  <motion.div
                    key={annee.annee}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                    className="glass-card rounded-2xl p-6 border-l-4 border-primary"
                  >
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                        <span className="text-primary font-bold">{index + 1}</span>
                      </div>
                      <div>
                        <div className="text-sm text-primary font-semibold">{annee.annee}</div>
                        <h3 className="text-xl font-serif font-bold text-foreground mb-2">{annee.titre}</h3>
                        <p className="text-foreground/70 text-sm mb-2">{annee.objectif}</p>
                        <p className="text-foreground/50 text-xs">{annee.experience}</p>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="space-y-4"
            >
              <div className="relative aspect-[4/3] rounded-3xl overflow-hidden">
                <img src={hecIntervenant} alt="Intervenant HEC" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4">
                  <p className="text-white text-sm font-medium">Intervenants de haut niveau issus des Grandes Écoles</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="relative aspect-square rounded-2xl overflow-hidden">
                  <img src={groupeTravailDocuments} alt="Travail en groupe" className="w-full h-full object-cover" />
                </div>
                <div className="relative aspect-square rounded-2xl overflow-hidden">
                  <img src={seminaireLeader} alt="Leadership" className="w-full h-full object-cover" />
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Témoignages - Beige */}
      <section className="py-20 md:py-28 bg-section-light-bg">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <span className="text-primary text-sm font-semibold tracking-wider uppercase">Ils témoignent</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-section-light-fg mt-4">
              Nos <span className="text-primary">étudiants</span>
            </h2>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {testimonials.map((t, index) => (
              <motion.div
                key={t.author}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="bg-white rounded-3xl overflow-hidden border border-gray-200"
              >
                <div className="relative aspect-[4/5] overflow-hidden">
                  <img 
                    src={t.image} 
                    alt={t.author} 
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4">
                    <p className="font-semibold text-white">{t.author}</p>
                    <p className="text-primary-foreground/80 text-sm">{t.role}</p>
                  </div>
                </div>
                <div className="p-6">
                  <p className="text-section-light-muted text-sm italic">"{t.quote}"</p>
                  <p className="text-section-light-muted/60 text-xs mt-3">{t.year}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Nos Réussites - Médaillés */}
      <TalentsReussitesSection />

      {/* Après le Bachelor */}
      <section className="py-20 md:py-28">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-3xl mx-auto mb-16"
          >
            <span className="text-primary text-sm font-semibold tracking-wider uppercase">Débouchés</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4 mb-6">
              Après le <span className="text-primary">Bachelor</span>
            </h2>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8 mb-16">
            {apresBachelor.map((item, index) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="glass-card rounded-2xl p-6 text-center"
              >
                <h3 className="text-lg font-semibold text-foreground mb-2">{item.title}</h3>
                <p className="text-foreground/60 text-sm">{item.desc}</p>
              </motion.div>
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-8"
          >
            <h3 className="text-2xl font-serif font-semibold text-foreground">
              Secteurs & fonctions possibles
            </h3>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {secteurs.map((secteur, index) => (
              <motion.div
                key={secteur.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="glass-card rounded-2xl p-6"
              >
                <h4 className="font-semibold text-primary mb-4 text-sm">{secteur.title}</h4>
                <ul className="space-y-2">
                  {secteur.postes.map((poste) => (
                    <li key={poste} className="text-foreground/60 text-sm flex items-start gap-2">
                      <Briefcase className="w-3 h-3 text-primary/50 flex-shrink-0 mt-1" />
                      {poste}
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ - Beige */}
      <section className="py-20 md:py-28 bg-section-light-bg">
        <div className="container mx-auto px-6">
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

      {/* Admission Process with Visual */}
      <section className="py-20 md:py-28">
        <div className="container mx-auto px-6">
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

      {/* Campus Info - Beige */}
      <section className="py-16 bg-section-light-bg">
        <div className="container mx-auto px-6 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <p className="text-lg font-serif text-section-light-fg mb-2">Campus WeiD</p>
            <p className="text-section-light-muted flex items-center justify-center gap-2">
              <MapPin className="w-4 h-4" />
              67 Avenue Raymond Poincaré - 75016 Paris
            </p>
          </motion.div>
        </div>
      </section>

      {/* Sports & Arts Gallery */}
      <TalentsSportsArtsSection />

      <CampusSection />
      <CTASection />
      <Footer />
    </main>
  );
};

export default SchoolTalents;
