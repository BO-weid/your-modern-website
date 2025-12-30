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
import { Button } from '@/components/ui/button';
import { 
  Music, Users, Star, Calendar, BookOpen, Palette, CheckCircle, ArrowRight, 
  Video, Award, GraduationCap, Briefcase, Globe, MessageCircle, 
  Target, Clock, MapPin, ChevronDown
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useState } from 'react';
import talentsHero from '@/assets/talents-hero.jpg';
import talentsStudent1 from '@/assets/talents-student-1.jpg';
import talentsStudent2 from '@/assets/talents-student-2.jpg';
import talentsStudent3 from '@/assets/talents-student-3.jpg';
import davidColle from '@/assets/david-colle.png';
import martinCornu from '@/assets/martin-cornu.png';
import talentsInesMedaille from '@/assets/talents-action/talents-ines-medaille.png';
import talentsMartinKayak from '@/assets/talents-action/talents-martin-kayak.png';

const stats = [
  { value: 'RNCP 6', label: 'Formation reconnue par l\'État', icon: Award },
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
      'Gestion de projet & Stratégie d\'entreprise',
    ],
  },
  {
    title: 'Humanités',
    desc: 'Des cours uniquement assurés par des professeurs de classe préparatoire pour acquérir une éducation interdisciplinaire rigoureuse.',
    courses: [
      'Mathématiques',
      'Fondamentaux de l\'économie contemporaine',
      'Enjeux environnementaux',
      'Global issues & geopolitics (in English)',
      'Philosophie & littérature',
    ],
  },
  {
    title: 'Valorisation des Talents',
    desc: 'Des compétences personnelles à valoriser dans toute carrière artistique ou sportive.',
    courses: [
      'Prise de parole en public & éloquence',
      'Création de contenu',
      'Concevoir un produit avec l\'IA',
      'Académie - Gestion de son budget personnel',
    ],
  },
];

const cursus = [
  { annee: '1ère année', titre: 'Bâtir', objectif: 'Assimiler des fondations intangibles tant académiques que « business »', experience: 'Expérience professionnelle ou associative de 2 mois' },
  { annee: '2ème année', titre: "S'élever", objectif: "S'appuyer sur les fondamentaux pour se confronter au monde professionnel", experience: 'Expérience professionnelle ou associative de 2 mois' },
  { annee: '3ème année', titre: 'Agir', objectif: 'Acquérir des compétences professionnelles avancées', experience: 'Expérience professionnelle de 2 mois' },
  { annee: '4ème année', titre: 'Consolider', objectif: "Construire ou affiner son projet et préparer l'avenir", experience: 'Préparation aux entretiens pour l\'entrée en Master' },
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
    icon: GraduationCap
  },
  {
    title: "Pour une flexibilité exigeante & assumée",
    desc: "Nous savons ce que signifie évoluer à haut niveau, dans le sport comme dans l'art. Chaque absence doit être rattrapée avec les cours enregistrés et nous veillons à ce que l'ensemble des notions soient maîtrisées.",
    icon: Clock
  },
  {
    title: "Pour un accompagnement concret & constant",
    desc: "Chaque étudiant bénéficie d'un suivi personnalisé, assuré directement par le directeur du programme. Ce temps permet de retravailler les méthodes, de fixer des objectifs précis et d'apporter une écoute attentive.",
    icon: MessageCircle
  },
];

const apresBachelor = [
  { title: 'Poursuite en Master', desc: 'Grandes Écoles ou Universités avec préparation GMAT, TOEFL et entretiens d\'admission' },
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

const SchoolTalents = () => {
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  return (
    <main className="min-h-screen bg-background">
      <Navbar />
      <JPOBanner />
      {/* Hero Section */}
      <section className="relative pt-32 pb-20 md:pt-40 md:pb-28 overflow-hidden">
        <div className="absolute inset-0">
          <img src={talentsHero} alt="WeiD Talents" className="w-full h-full object-cover opacity-30" />
          <div className="absolute inset-0 bg-gradient-to-b from-background/60 via-background/80 to-background" />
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

      {/* Notre Vision - Quote from Founder */}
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
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="glass-card rounded-3xl p-8"
            >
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
            </motion.div>
          </div>
        </div>
      </section>

      {/* Pourquoi choisir WeiD Talents - Beige */}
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
                className="bg-white rounded-3xl p-8 hover:shadow-lg transition-shadow border border-gray-200"
              >
                <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center mb-6">
                  <item.icon className="w-7 h-7 text-primary" />
                </div>
                <h3 className="text-xl font-serif font-bold text-section-light-fg mb-4">{item.title}</h3>
                <p className="text-section-light-muted">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Pédagogie Hybride */}
      <section className="py-20 md:py-28">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-3xl mx-auto mb-16"
          >
            <span className="text-primary text-sm font-semibold tracking-wider uppercase">Pédagogie innovante</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4 mb-6">
              Une formule <span className="text-primary">hybride</span>
            </h2>
            <p className="text-foreground/70 leading-relaxed">
              WeiD Talents combine cours à distance, visioconférences accessibles en replay et cinq séminaires en présentiel 
              de trois jours dans des lieux d'exception.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="glass-card rounded-2xl p-6 text-center"
            >
              <Video className="w-8 h-8 text-primary mx-auto mb-4" />
              <h3 className="font-semibold text-foreground mb-2">Cours en visioconférence</h3>
              <p className="text-sm text-foreground/60">4 matinées par semaine, intenses et participatifs</p>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="glass-card rounded-2xl p-6 text-center"
            >
              <Calendar className="w-8 h-8 text-primary mx-auto mb-4" />
              <h3 className="font-semibold text-foreground mb-2">5 séminaires intensifs</h3>
              <p className="text-sm text-foreground/60">De 3 jours chacun dans des lieux d'exception</p>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="glass-card rounded-2xl p-6 text-center"
            >
              <Clock className="w-8 h-8 text-primary mx-auto mb-4" />
              <h3 className="font-semibold text-foreground mb-2">Replay disponibles</h3>
              <p className="text-sm text-foreground/60">Rattrapez facilement un cours manqué</p>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 }}
              className="glass-card rounded-2xl p-6 text-center"
            >
              <MapPin className="w-8 h-8 text-primary mx-auto mb-4" />
              <h3 className="font-semibold text-foreground mb-2">Lieux d'exception</h3>
              <p className="text-sm text-foreground/60">HEC, INSEP, base militaire...</p>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="glass-card rounded-3xl p-8 max-w-3xl mx-auto text-center"
          >
            <p className="text-foreground/70 leading-relaxed">
              Chaque séminaire explore une thématique spécifique (collectif, carrière, quête de sens, performance...) 
              à travers ateliers, conférences et rencontres. Les lieux sont choisis pour enrichir l'expérience : 
              <strong className="text-foreground"> HEC</strong> pour les enjeux académiques et stratégiques, 
              <strong className="text-foreground"> l'INSEP</strong> pour la performance et la cohésion, 
              une <strong className="text-foreground">base militaire</strong> pour le leadership et la résilience.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Équipe pédagogique Carousel */}
      <ProfessorsCarousel program="school-talents" linkTo="/formations/school-talents/equipe" />

      {/* Les trois piliers - Beige */}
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
                className="bg-white rounded-3xl p-8 border border-gray-200"
              >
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
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Cursus */}
      <section className="py-20 md:py-28">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <span className="text-primary text-sm font-semibold tracking-wider uppercase">Parcours sur 4 ans</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4">
              4 années pour <span className="text-primary">exceller</span>
            </h2>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {cursus.map((annee, index) => (
              <motion.div
                key={annee.annee}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="glass-card rounded-2xl p-6"
              >
                <div className="text-sm text-primary font-semibold mb-2">{annee.annee}</div>
                <h3 className="text-xl font-serif font-bold text-foreground mb-3">{annee.titre}</h3>
                <p className="text-foreground/70 text-sm mb-4">{annee.objectif}</p>
                <p className="text-foreground/50 text-xs border-t border-border/30 pt-4">{annee.experience}</p>
              </motion.div>
            ))}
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

          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((t, index) => (
              <motion.div
                key={t.author}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.15 }}
                className="bg-white rounded-3xl p-8 border border-gray-200"
              >
                <div className="flex items-center gap-4 mb-6">
                  <img 
                    src={t.image} 
                    alt={t.author} 
                    className="w-16 h-16 rounded-full object-cover"
                  />
                  <div>
                    <p className="font-semibold text-section-light-fg">{t.author}</p>
                    <p className="text-primary text-sm">{t.role}</p>
                    <p className="text-section-light-muted text-xs">{t.year}</p>
                  </div>
                </div>
                <p className="text-section-light-muted italic">"{t.quote}"</p>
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

      {/* Admission Process */}
      <section className="py-20 md:py-28">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-3xl mx-auto mb-16"
          >
            <span className="text-primary text-sm font-semibold tracking-wider uppercase">Rejoindre le programme</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4 mb-6">
              Comment <span className="text-primary">candidater</span> ?
            </h2>
            <p className="text-foreground/70">
              Destinée aux artistes et sportifs de bon à haut niveau, cette formation s'adresse à ceux qui souhaitent 
              poursuivre un parcours académique exigeant tout en menant pleinement leur projet passion.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto mb-12">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="glass-card rounded-3xl p-8"
            >
              <h3 className="text-xl font-serif font-semibold text-foreground mb-6">Phase 1 : Présélection</h3>
              <ul className="space-y-4">
                <li className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                  <span className="text-foreground/70">5 derniers bulletins scolaires</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                  <span className="text-foreground/70">Réponses au formulaire sur votre double projet</span>
                </li>
              </ul>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="glass-card rounded-3xl p-8"
            >
              <h3 className="text-xl font-serif font-semibold text-foreground mb-6">Phase 2 : Admission</h3>
              <ul className="space-y-4">
                <li className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                  <span className="text-foreground/70">Test écrit de compétences (2h)</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                  <span className="text-foreground/70">Entretien individuel (1h) avec 2 membres de l'équipe pédagogique</span>
                </li>
              </ul>
            </motion.div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center"
          >
            <Button size="lg" className="rounded-full" asChild>
              <Link to="/candidature?program=school-talents">
                Je candidate maintenant
              </Link>
            </Button>
          </motion.div>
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