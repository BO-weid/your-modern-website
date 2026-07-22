import { useDocumentHead } from '@/hooks/useDocumentHead';
import BrochureCTA from '@/components/BrochureCTA';
import { motion } from 'framer-motion';
import { useState } from 'react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { CTASection } from '@/components/CTASection';
import { CampusSection } from '@/components/CampusSection';
import ComparaisonFilieres from '@/components/ComparaisonFilieres';
import ParcoursOrganigramme from '@/components/ParcoursOrganigramme';
import RepartitionHoraire from '@/components/RepartitionHoraire';
import { JPOBanner } from '@/components/JPOBanner';
import { PrepaSciSubNav } from '@/components/FormationSubNav';
import { ProgrammeOfficielCTA } from '@/components/ProgrammeOfficielCTA';
import { RankingTable } from '@/components/RankingTable';
import { SeriousYearSection } from '@/components/SeriousYearSection';
import { WhyChooseWeidSection } from '@/components/WhyChooseWeidSection';
import { LabAnnouncementSection } from '@/components/LabAnnouncementSection';
import { TransparencyPartnershipSection } from '@/components/TransparencyPartnershipSection';
import { Button } from '@/components/ui/button';
import { FlaskConical, Users, Calendar, BookOpen, Target, CheckCircle, ArrowRight, Shield, GraduationCap, Clock, Euro, Atom, Brain, Cpu, Globe, Zap, Star, Building2, TrendingUp, ChevronLeft, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import weidStudentsGroup from '@/assets/weid-students-group.jpg';
import prepaScientifiqueHeroAsset from '@/assets/prepa-scientifique-hero.png.asset.json';
import campusWorking3 from '@/assets/campus-working-3.jpg';
import campusClassroom from '@/assets/campus-classroom.jpg';
import coursTableauWeid from '@/assets/travail/cours-tableau-weid.jpg';
import jpoConference from '@/assets/jpo-conference.jpg';
import { useProfessors } from '@/hooks/useProfessors';
import { Skeleton } from '@/components/ui/skeleton';

// Photos TP
import tpElectricite1 from '@/assets/tp-electricite-1.jpg';
import tpElectricite2 from '@/assets/tp-electricite-2.jpg';
import tpElectricite3 from '@/assets/tp-electricite-3.jpg';
import tpElectricite4 from '@/assets/tp-electricite-4.png';
import tpElectricite5 from '@/assets/tp-electricite-5.jpg';
import tpElectricite6 from '@/assets/tp-electricite-6.jpg';
import tpElectricite7 from '@/assets/tp-electricite-7.jpg';
import tpElectricite8 from '@/assets/tp-electricite-8.jpg';
import tpElectricite9 from '@/assets/tp-electricite-9.jpg';

// Logos écoles
import logoPolytechnique from '@/assets/ecoles/logo-polytechnique.png';
import logoENS from '@/assets/ecoles/logo-ens.png';
import logoCentraleSupelec from '@/assets/ecoles/logo-centralesupelec.png';
import logoMinesPonts from '@/assets/ecoles/logo-mines-ponts.png';
import logoCCINP from '@/assets/ecoles/logo-ccinp.png';
import logoE3aPolytech from '@/assets/ecoles/logo-e3a-polytech.png';
import { useMemo } from 'react';
import SchemaJsonLd from '@/components/SchemaJsonLd';
import { generateCourseSchema, prepaMPSICourse, generateBreadcrumbSchema, generateFAQSchema } from '@/lib/schemas';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { ProfessorSpotlight } from '@/components/ProfessorSpotlight';
const stats = [{
  value: '24',
  label: 'étudiants maximum par classe',
  icon: Users
}, {
  value: '3h',
  label: "d'anglais/français (vs 2h ailleurs)",
  icon: Globe
}, {
  value: '100%',
  label: 'transparents sur nos résultats',
  icon: Shield
}, {
  value: <>24<span className="text-lg align-super">H</span>/7<span className="text-lg align-super">J</span></>,
  label: 'accès aux locaux',
  icon: Clock
}];
const ecolesCibles = [{
  name: 'Polytechnique',
  subtitle: 'X',
  logo: logoPolytechnique
}, {
  name: 'ENS',
  subtitle: 'Ulm, Lyon, Saclay, Rennes',
  logo: logoENS
}, {
  name: 'Centrale-Supélec',
  subtitle: 'Concours Centrale',
  logo: logoCentraleSupelec
}, {
  name: 'Mines-Ponts',
  subtitle: '28 écoles',
  logo: logoMinesPonts
}, {
  name: 'CCINP',
  subtitle: '70 écoles',
  logo: logoCCINP
}, {
  name: 'E3A-Polytech',
  subtitle: '69 écoles',
  logo: logoE3aPolytech
}];

// Grille emploi du temps visuelle
const emploiDuTempsGrid = {
  jours: ['LUNDI', 'MARDI', 'MERCREDI', 'JEUDI', 'VENDREDI'],
  horaires: ['8:00', '12:15', '14:00', '18:00'],
  cours: [
  // Lundi
  [{
    nom: 'DEVOIR SUR TABLE',
    rowSpan: 2
  }, {
    nom: 'Français-Philosophie',
    rowSpan: 1
  }, {
    nom: 'Anglais',
    rowSpan: 1
  }],
  // Mardi
  [{
    nom: 'Mathématiques',
    rowSpan: 1
  }, {
    nom: 'Mathématiques',
    rowSpan: 1
  }, {
    nom: 'Informatique',
    rowSpan: 1
  }, {
    nom: 'Khôlles',
    rowSpan: 1
  }],
  // Mercredi
  [{
    nom: 'Mathématiques',
    rowSpan: 1
  }, {
    nom: 'Mathématiques',
    rowSpan: 1
  }, {
    nom: 'Physique',
    rowSpan: 1
  }, {
    nom: 'Khôlles',
    rowSpan: 1
  }],
  // Jeudi
  [{
    nom: 'Chimie TP',
    rowSpan: 1
  }, {
    nom: 'Physique TP',
    rowSpan: 1
  }, {
    nom: 'Informatique',
    rowSpan: 1
  }, {
    nom: 'Physique',
    rowSpan: 1
  }, {
    nom: 'Chimie',
    rowSpan: 1
  }, {
    nom: 'Rdv pédagogiques',
    rowSpan: 1,
    small: true
  }],
  // Vendredi
  [{
    nom: 'Mathématiques',
    rowSpan: 1
  }, {
    nom: 'Mathématiques',
    rowSpan: 1
  }, {
    nom: 'Sciences Industrielles',
    rowSpan: 1
  }, {
    nom: 'Anglais',
    rowSpan: 1
  }]]
};

const tpPhotos = [
  { src: tpElectricite1, alt: 'TP électricité - montage' },
  { src: tpElectricite2, alt: 'TP électricité - oscilloscope' },
  { src: tpElectricite3, alt: 'TP électricité - binôme' },
  { src: tpElectricite4, alt: 'TP électricité - groupe' },
  { src: tpElectricite5, alt: 'TP électricité - câblage' },
  { src: tpElectricite6, alt: 'TP électricité - mesures' },
  { src: tpElectricite7, alt: 'TP électricité - salle' },
  { src: tpElectricite8, alt: 'TP électricité - générateur' },
  { src: tpElectricite9, alt: 'TP électricité - collaboration' },
];

const TPPhotoCarousel = () => {
  useDocumentHead({
    title: 'Prépa Scientifique Paris — MPSI & PCSI | WeiD Education, prépa privée',
    description: 'Prépa scientifique à Paris en classes de 24 étudiants maximum : MPSI et PCSI vers MP, PC et PSI (dès 2028). Formation d\'excellence et accompagnement personnalisé pour intégrer Polytechnique, Centrale, Mines.',
    canonicalUrl: 'https://weid.education/formations/prepa-scientifique',
  });

  const [current, setCurrent] = useState(0);
  const visibleCount = 3;
  const maxIndex = Math.max(0, tpPhotos.length - visibleCount);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: 0.3 }}
      className="mt-12 max-w-5xl mx-auto"
    >
      <h3 className="text-xl font-semibold text-foreground text-center mb-6">En images</h3>
      <div className="relative">
        <button
          onClick={() => setCurrent(c => Math.max(0, c - 1))}
          disabled={current === 0}
          className="absolute -left-4 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-background/90 backdrop-blur-sm shadow-lg flex items-center justify-center disabled:opacity-30 hover:bg-background transition-colors hidden md:flex"
        >
          <ChevronLeft className="h-5 w-5 text-foreground" />
        </button>
        <button
          onClick={() => setCurrent(c => Math.min(maxIndex, c + 1))}
          disabled={current >= maxIndex}
          className="absolute -right-4 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-background/90 backdrop-blur-sm shadow-lg flex items-center justify-center disabled:opacity-30 hover:bg-background transition-colors hidden md:flex"
        >
          <ChevronRight className="h-5 w-5 text-foreground" />
        </button>
        <div className="overflow-hidden rounded-xl">
          <motion.div
            className="flex gap-4"
            animate={{ x: `-${current * (100 / visibleCount + 1.5)}%` }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          >
            {tpPhotos.map((photo, i) => (
              <div key={i} className="flex-shrink-0 w-full md:w-[calc(33.333%-0.67rem)] aspect-[3/2] rounded-xl overflow-hidden">
                <img
                  src={photo.src}
                  alt={photo.alt}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                />
              </div>
            ))}
          </motion.div>
        </div>
        <div className="flex justify-center gap-2 mt-4 md:hidden">
          {tpPhotos.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrent(i)}
              className={`w-2 h-2 rounded-full transition-colors ${i === current ? 'bg-primary' : 'bg-muted-foreground/30'}`}
            />
          ))}
        </div>
      </div>
    </motion.div>
  );
};

const PrepaMPSI = () => {
  const courseSchema = useMemo(() => generateCourseSchema(prepaMPSICourse), []);
  const breadcrumbSchema = useMemo(() => generateBreadcrumbSchema([
    { name: 'Accueil', url: 'https://weid.education' },
    { name: 'Formations', url: 'https://weid.education/#formations' },
    { name: 'Prépa Scientifique', url: 'https://weid.education/formations/prepa-scientifique' }
  ]), []);

  const {
    data: professors,
    isLoading: isLoadingProfessors
  } = useProfessors('prepa-mpsi');

  // Figures de proue du corps professoral scientifique, triées par discipline
  const featuredProfessors = (() => {
    if (!professors) return [];
    const rank = (subject: string | null) => {
      const s = (subject || '').toLowerCase();
      if (s.startsWith('math')) return 0;
      if (s.includes('td/tp')) return 2;
      if (s.startsWith('physique')) return 1;
      if (s.startsWith('chimie')) return 3;
      if (s.startsWith('lettres') || s.includes('philo')) return 4;
      if (s.includes('ingénieur')) return 5;
      if (s.startsWith('informatique')) return 6;
      if (s.startsWith('anglais') || s.includes('lv1')) return 7;
      return 8;
    };
    const bySubject = [...professors].sort(
      (a, b) => rank(a.subject) - rank(b.subject) || (a.sort_order ?? 0) - (b.sort_order ?? 0)
    );
    const priorityNames = ['Philippe Gallic', 'Paulette Laigroz', 'Pierre Rizkallah', 'Daniel Saadoun'];
    const priority = bySubject.filter(p => priorityNames.includes(p.name));
    const others = bySubject.filter(p => !priorityNames.includes(p.name));
    return [...priority, ...others].slice(0, 8);
  })();

  const mpsiFaqItems = useMemo(() => [
    {
      question: "Qu'est-ce que la Prépa MPSI/PCSI de WeiD Education ?",
      answer: "La Prépa MPSI/PCSI de WeiD Education est une classe préparatoire scientifique située à Paris 16ème, préparant aux concours d'entrée des grandes écoles d'ingénieurs (Polytechnique, CentraleSupélec, Mines, ENS...) dans des classes de 24 étudiants maximum."
    },
    {
      question: "Quelle est la taille des classes en Prépa Scientifique à WeiD ?",
      answer: "Les classes de Prépa Scientifique à WeiD accueillent un maximum de 24 étudiants, soit environ 50% de moins que la moyenne nationale. Cette taille réduite permet un suivi individualisé et une interaction constante avec les professeurs."
    },
    {
      question: "Quelles filières sont proposées en Prépa Scientifique WeiD ?",
      answer: "WeiD propose les filières MPSI (Mathématiques, Physique et Sciences de l'Ingénieur) et PCSI (Physique, Chimie et Sciences de l'Ingénieur) en première année, puis MP/MP* et PC/PC* en deuxième année. La filière PSI/PSI* ouvrira à la rentrée 2028 : accessible depuis la MPSI comme depuis la PCSI, elle concernera les étudiants qui entrent en première année en septembre 2027."
    },
    {
      question: "Où se situe la Prépa Scientifique WeiD Education ?",
      answer: "WeiD Education est située dans le 16ème arrondissement de Paris, dans un quartier calme et résidentiel propice aux études. L'établissement est facilement accessible en transports en commun (métro, bus, RER)."
    },
    {
      question: "Quels sont les tarifs de la Prépa Scientifique WeiD ?",
      answer: "WeiD Education propose des tarifs adaptés avec des possibilités de paiement échelonné et un système d'exonération des frais de scolarité. Pour connaître les tarifs détaillés, contactez directement l'équipe WeiD."
    },
    {
      question: "Quels profils sont admis en Prépa Scientifique à WeiD ?",
      answer: "La Prépa Scientifique WeiD accueille principalement des lycéens en Terminale avec les spécialités mathématiques et physique-chimie, mais aussi des étudiants en réorientation post-bac souhaitant intégrer une classe préparatoire scientifique d'excellence."
    }
  ], []);
  const mpsiFaqSchema = useMemo(() => generateFAQSchema(mpsiFaqItems), [mpsiFaqItems]);

  return <main className="min-h-screen bg-background">
      <SchemaJsonLd schema={courseSchema} />
      <SchemaJsonLd schema={breadcrumbSchema} />
      <SchemaJsonLd schema={mpsiFaqSchema} />
      <Navbar />
      <JPOBanner />
      <PrepaSciSubNav />
      
      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center overflow-hidden">
        <div className="absolute inset-0">
          <img src={prepaScientifiqueHeroAsset.url} alt="Étudiants de WeiD Prépa Scientifique en TP d'électronique" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-background/80 via-background/50 to-transparent" />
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
            
            <h1 className="text-4xl md:text-6xl font-serif font-bold text-foreground mb-4">
              WeiD Prépa <span className="text-primary">Scientifique</span>
            </h1>
            <p className="text-lg md:text-xl text-primary font-semibold mb-4">
              Filières MPSI et PCSI → MP, PC et PSI (dès 2028)
            </p>
            
            <p className="text-lg text-foreground/70 leading-relaxed mb-8">
              Après avoir fait de sa classe préparatoire commerciale l'une des meilleures de France dès la première année d'existence, 
              WeiD a rassemblé les professeurs les plus expérimentés pour ses classes prépa scientifiques.
              Trois filières de 2e année : MP, PC et PSI (ouverture à la rentrée 2028) — toutes mènent aux mêmes grandes écoles.
            </p>
            
            <div className="flex flex-wrap gap-4">
              <Button size="lg" className="rounded-full" asChild>
                <Link to="/candidature?program=prepa-scientifique">Candidater maintenant</Link>
              </Button>
              <Button size="lg" variant="outline" className="rounded-full border-primary text-primary hover:bg-primary hover:text-primary-foreground" asChild>
                <Link to="/brochure?program=prepa-scientifique">Télécharger la brochure</Link>
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* CTA Brochure - haut */}
      <BrochureCTA variant="banner" text="Découvrez en détail nos programmes, notre équipe pédagogique et nos débouchés" />

      {/* Stats */}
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

          {/* CTA Programme Officiel - bouton seulement */}
          <div className="mt-12">
            <ProgrammeOfficielCTA variant="button" />
          </div>
        </div>
      </section>

      {/* Candidatures 5/2 */}
      <section id="candidatures-52" className="py-12 scroll-mt-40 bg-navy-deep">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="flex flex-col lg:flex-row items-center gap-8 lg:gap-12"
          >
            <div className="flex-1 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 bg-primary/15 text-primary px-4 py-1.5 rounded-full mb-4">
                <GraduationCap className="w-4 h-4" />
                <span className="text-xs font-semibold tracking-wider uppercase">Candidatures 5/2 ouvertes</span>
              </div>
              <h2 className="text-2xl md:text-3xl font-serif font-bold text-white mb-3">
                Vous êtes 5/2 ? Rejoignez notre classe <span className="text-primary">MP dédiée</span>
              </h2>
              <p className="text-white/80 leading-relaxed max-w-2xl">
                WeiD accueille les candidatures en 5/2 dans une classe MP à effectif très réduit,
                avec un seul objectif : intégrer les <strong className="text-primary">toutes meilleures écoles</strong> —
                Polytechnique, ENS, Centrale-Supélec, Mines-Ponts.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 flex-shrink-0">
              <Button size="lg" className="rounded-full" asChild>
                <Link to="/candidature?program=mp-52">
                  Candidater en 5/2
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" className="rounded-full border-primary text-primary hover:bg-primary hover:text-primary-foreground" asChild>
                <Link to="/formations/prepa-scientifique/mp-52">Découvrir la classe 5/2 MP</Link>
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Section Fondements */}
      <section className="py-16 md:py-20">
        <div className="container mx-auto px-6">
          <motion.div initial={{
          opacity: 0,
          y: 30
        }} whileInView={{
          opacity: 1,
          y: 0
        }} viewport={{
          once: true
        }} className="max-w-4xl mx-auto">
            <div className="relative">
              <div className="absolute -left-4 top-0 bottom-0 w-1 bg-gradient-to-b from-primary via-primary/50 to-transparent rounded-full" />
              <div className="pl-8 space-y-6">
                <p className="text-lg md:text-xl text-foreground/80 leading-relaxed">
                  Nos fondements sont ceux qui ont fait la <strong className="text-primary">réussite rapide de WeiD Prépa</strong> lors des dernières années pour la filière commerciale : une sélection avec discernement, un accompagnement réellement individualisé, des professeurs totalement impliqués dans un état d'esprit d'excellence et d'émulation.
                </p>
                <p className="text-lg md:text-xl text-foreground/80 leading-relaxed">
                  WeiD recrute les étudiants ayant l'ambition de rejoindre les <strong className="text-primary">meilleures écoles d'Ingénieurs</strong>. Au-delà du niveau, WeiD sélectionne en fonction du niveau révélé au lycée mais aussi et surtout de la <strong className="text-foreground">détermination</strong>, la <strong className="text-foreground">volonté de se dépasser</strong> et la <strong className="text-foreground">curiosité intellectuelle</strong>.
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Corps Professoral */}
      <section className="py-20 md:py-28 bg-white">
        <div className="container mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-16 items-start">
            <motion.div initial={{
            opacity: 0,
            x: -30
          }} whileInView={{
            opacity: 1,
            x: 0
          }} viewport={{
            once: true
          }} className="bg-navy-deep rounded-3xl p-8 md:p-10">
              <span className="text-primary text-sm font-semibold tracking-wider uppercase">Excellence pédagogique</span>
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-white mt-4 mb-6">
                Le corps <span className="text-primary">professoral</span>
              </h2>
              <div className="space-y-4 text-white/80 leading-relaxed">
                <p>
                  Pour sa première année d'existence, le corps professoral en prépa scientifique est constitué <strong className="text-white">sans concessions</strong>. 
                  Il rassemble des professeurs chevronnés ayant enseigné à <strong className="text-primary">Henri IV</strong> (Mathématiques), 
                  à <strong className="text-primary">Louis Le Grand</strong> (Physique), à <strong className="text-primary">Ginette</strong> (Chimie), à <strong className="text-primary">Saint-Louis</strong> (Littérature) entourés de plus jeunes diplômés de l'X.
                </p>
                <p>
                  Rassemblés chez WeiD pour leur passion de la discipline qu'ils enseignent, la capacité de la transmettre, 
                  l'enthousiasme qu'ils savent susciter, leur implication auprès des étudiants, ils sont des professeurs ne confondant pas <strong className="text-white">émulation et humiliation</strong>.
                </p>
              </div>
              <p className="mt-6 text-sm text-primary/90 italic">
                Survolez un professeur pour un aperçu de son parcours, cliquez pour lire sa biographie complète.
              </p>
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
              {isLoadingProfessors ? <div className="grid grid-cols-2 gap-4">
                  {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-40 rounded-2xl" />)}
                </div> : featuredProfessors.length > 0 ? <ProfessorSpotlight professors={featuredProfessors} /> : <div className="bg-navy-deep rounded-3xl p-8">
                  <h3 className="text-2xl font-serif font-semibold text-white mb-6">
                    Les mathématiques
                  </h3>
                  <p className="text-white/80 leading-relaxed">
                    Compte tenu de la place importante des mathématiques en classe préparatoire MPSI, l'équipe de WeiD est fière de pouvoir compter sur un <strong className="text-white">« professeur légendaire »</strong> dans sa discipline. 
                    Philippe Gallic a enseigné la quasi totalité de sa carrière en classes préparatoires, d'abord en filière HEC puis en filière scientifique, 
                    au total plus d'une vingtaine d'années au <strong className="text-primary">lycée Henri IV</strong>.
                  </p>
                </div>}
              
              {/* CTA dans la colonne des professeurs */}
              <Button className="w-full rounded-full bg-gradient-to-r from-primary to-amber-500 hover:from-primary/90 hover:to-amber-500/90" asChild>
                <Link to="/formations/prepa-scientifique/professeurs">
                  Découvrir nos professeurs et assister à un cours
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Link>
              </Button>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Section Classement ECG */}
      <section className="py-16 md:py-20 bg-white">
        <div className="container mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div 
              initial={{ opacity: 0, x: -30 }} 
              whileInView={{ opacity: 1, x: 0 }} 
              viewport={{ once: true }}
              className="bg-navy-deep rounded-2xl p-8 md:p-10"
            >
              <span className="text-primary text-sm font-semibold tracking-wider uppercase">Une méthode qui a fait ses preuves</span>
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-white mt-4 mb-6">
                Une prépa scientifique <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-amber-400">d'excellence</span>
              </h2>
              <p className="text-slate-300 leading-relaxed mb-6">
                En seulement quelques années, WeiD Prépa s'est imposée comme <strong className="text-white">une des meilleures prépas ECG de France</strong> en valeur ajoutée selon le classement du Figaro Étudiant. Selon <strong className="text-white">Major Prépa</strong>, un média spécialisé, nous sommes également la prépa avec <strong className="text-white">le plus de progression</strong> entre les résultats en terminale et les résultats au concours. Cette réussite exceptionnelle repose sur notre pédagogie unique, notre accompagnement individualisé et l'excellence de notre corps professoral.
              </p>
              <p className="text-slate-300 leading-relaxed mb-8">
                <strong className="text-white">Ces mêmes principes fondateurs</strong> sont désormais appliqués à notre prépa scientifique (MPSI et PCSI), avec la même ambition d'excellence.
              </p>
              <Button className="rounded-full bg-gradient-to-r from-primary to-amber-500 hover:from-primary/90 hover:to-amber-500/90" asChild>
                <Link to="/formations/prepa-ecg">
                  Découvrir la prépa ECG
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Link>
              </Button>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, x: 30 }} 
              whileInView={{ opacity: 1, x: 0 }} 
              viewport={{ once: true }} 
              className="relative"
            >
              <RankingTable compact showTitle={false} />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Le sérieux d'une première année */}
      <SeriousYearSection variant="mpsi" />

      {/* Pourquoi choisir WeiD */}
      <WhyChooseWeidSection variant="mpsi" />

      {/* Écoles Cibles */}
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
        }} className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-primary text-sm font-semibold tracking-wider uppercase">Vos ambitions</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-section-light-fg mt-4 mb-6">
              Les <span className="text-primary">écoles cibles</span>
            </h2>
            <p className="text-section-light-muted">
              Les filières MPSI et PCSI — vers MP, PC et PSI (dès 2028) — ouvrent les portes des mêmes grandes écoles d'ingénieurs françaises,
              de Polytechnique aux ENS en passant par Centrale-Supélec et les Mines.
            </p>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {ecolesCibles.map((ecole, index) => <motion.div key={ecole.name} initial={{
            opacity: 0,
            y: 30
          }} whileInView={{
            opacity: 1,
            y: 0
          }} viewport={{
            once: true
          }} transition={{
            delay: index * 0.1
          }} className="bg-white rounded-2xl p-6 border border-border hover:border-primary/30 transition-all group flex flex-col items-center text-center">
                <div className="h-20 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
                  <img src={ecole.logo} alt={`Logo ${ecole.name}`} className="max-h-20 max-w-[140px] object-contain" />
                </div>
                <h3 className="text-xl font-serif font-bold text-section-light-fg mb-1">{ecole.name}</h3>
                <p className="text-primary text-sm font-medium">{ecole.subtitle}</p>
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
        }} className="text-center mt-10">
            <Button size="lg" className="rounded-full" asChild>
              <Link to="/formations/prepa-scientifique/objectifs">
                <Target className="w-5 h-5 mr-2" />
                Découvrir tous les concours
              </Link>
            </Button>
          </motion.div>
        </div>
      </section>

      {/* CTA Brochure - milieu */}
      <BrochureCTA variant="inline" text="Brochure détaillée disponible en téléchargement" />

      {/* Bandeau Citation */}
      <section className="py-24 md:py-32 relative overflow-hidden">
        {/* Background Image */}
        <div className="absolute inset-0">
          <img src={jpoConference} alt="Conférence WeiD" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-navy-deep/50" />
        </div>
        
        {/* Animated glow effect */}
        <motion.div initial={{
        opacity: 0,
        scale: 0.8
      }} whileInView={{
        opacity: 1,
        scale: 1
      }} viewport={{
        once: true
      }} transition={{
        duration: 1,
        ease: "easeOut"
      }} className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] bg-primary/20 rounded-full blur-3xl" />
        
        <div className="container mx-auto px-6 relative z-10">
          <motion.div initial={{
          opacity: 0,
          y: 30
        }} whileInView={{
          opacity: 1,
          y: 0
        }} viewport={{
          once: true
        }} transition={{
          duration: 0.6
        }} className="text-center">
            <motion.p initial={{
            opacity: 0,
            y: 20,
            scale: 0.95
          }} whileInView={{
            opacity: 1,
            y: 0,
            scale: 1
          }} viewport={{
            once: true
          }} transition={{
            duration: 0.8,
            delay: 0.2
          }} className="text-2xl md:text-4xl lg:text-5xl font-serif font-bold text-white leading-tight max-w-4xl mx-auto drop-shadow-lg">
              Former des ingénieurs : une affaire trop sérieuse pour ne pas être confiée aux <span className="text-primary">meilleurs</span>
            </motion.p>
          </motion.div>
        </div>
      </section>

      {/* Emploi du temps */}
      <section className="py-20 md:py-28 relative overflow-hidden">
        {/* Background image */}
        <div className="absolute inset-0">
          <img src={weidStudentsGroup} alt="Étudiants WeiD" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-slate-900/70" />
        </div>
        
        <div className="container mx-auto px-6 relative z-10">
          <motion.div initial={{
          opacity: 0,
          y: 30
        }} whileInView={{
          opacity: 1,
          y: 0
        }} viewport={{
          once: true
        }} className="text-center max-w-3xl mx-auto mb-12">
            <span className="text-primary text-sm font-semibold tracking-wider uppercase">Organisation</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-white mt-4 mb-6">
              L'emploi du temps <span className="text-primary">type</span>
            </h2>
            <p className="text-white/80">
              Un rythme soutenu mais équilibré, avec des DS le lundi matin, des khôlles régulières 
              et des RDV pédagogiques individuels pour un suivi personnalisé.
            </p>
          </motion.div>

          {/* Grille visuelle */}
          <div className="max-w-6xl mx-auto overflow-x-auto">
            <div className="min-w-[800px]">
              {/* Headers des jours */}
              <div className="grid grid-cols-[60px_repeat(5,1fr)] gap-2 mb-4">
                <div></div>
                {emploiDuTempsGrid.jours.map(jour => <motion.div key={jour} initial={{
                opacity: 0,
                y: -10
              }} whileInView={{
                opacity: 1,
                y: 0
              }} viewport={{
                once: true
              }} className="bg-primary text-primary-foreground font-bold text-center py-3 px-4 rounded-full text-sm">
                    {jour}
                  </motion.div>)}
              </div>

              {/* Grille des cours */}
              <div className="grid grid-cols-[60px_repeat(5,1fr)] gap-2">
                {/* Colonne horaires + cours */}
                {/* 8:00 - Matin 1 */}
                <div className="text-white/70 text-sm font-medium py-2">8:00</div>
                <motion.div initial={{
                opacity: 0,
                scale: 0.95
              }} whileInView={{
                opacity: 1,
                scale: 1
              }} viewport={{
                once: true
              }} className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-xl p-4 row-span-2 flex items-center justify-center text-center border border-amber-200/50 shadow-sm">
                  <span className="font-semibold text-primary text-sm">DEVOIR SUR TABLE</span>
                </motion.div>
                <motion.div initial={{
                opacity: 0,
                scale: 0.95
              }} whileInView={{
                opacity: 1,
                scale: 1
              }} viewport={{
                once: true
              }} transition={{
                delay: 0.05
              }} className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-3 flex items-center justify-center text-center border border-blue-200/50 shadow-sm">
                  <span className="font-medium text-primary text-sm">Mathématiques</span>
                </motion.div>
                <motion.div initial={{
                opacity: 0,
                scale: 0.95
              }} whileInView={{
                opacity: 1,
                scale: 1
              }} viewport={{
                once: true
              }} transition={{
                delay: 0.1
              }} className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-3 flex items-center justify-center text-center border border-blue-200/50 shadow-sm">
                  <span className="font-medium text-primary text-sm">Mathématiques</span>
                </motion.div>
                <motion.div initial={{
                opacity: 0,
                scale: 0.95
              }} whileInView={{
                opacity: 1,
                scale: 1
              }} viewport={{
                once: true
              }} transition={{
                delay: 0.15
              }} className="bg-gradient-to-br from-slate-50 to-gray-50 rounded-xl p-2 flex items-center justify-center text-center border border-slate-200/50 shadow-sm">
                  <span className="font-medium text-primary text-xs">Chimie TP</span>
                </motion.div>
                <motion.div initial={{
                opacity: 0,
                scale: 0.95
              }} whileInView={{
                opacity: 1,
                scale: 1
              }} viewport={{
                once: true
              }} transition={{
                delay: 0.2
              }} className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-3 flex items-center justify-center text-center border border-blue-200/50 shadow-sm">
                  <span className="font-medium text-primary text-sm">Mathématiques</span>
                </motion.div>

                {/* Matin 2 */}
                <div></div>
                {/* Lundi span continue */}
                <motion.div initial={{
                opacity: 0,
                scale: 0.95
              }} whileInView={{
                opacity: 1,
                scale: 1
              }} viewport={{
                once: true
              }} transition={{
                delay: 0.25
              }} className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-3 flex items-center justify-center text-center border border-blue-200/50 shadow-sm">
                  <span className="font-medium text-primary text-sm">Mathématiques</span>
                </motion.div>
                <motion.div initial={{
                opacity: 0,
                scale: 0.95
              }} whileInView={{
                opacity: 1,
                scale: 1
              }} viewport={{
                once: true
              }} transition={{
                delay: 0.3
              }} className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-3 flex items-center justify-center text-center border border-blue-200/50 shadow-sm">
                  <span className="font-medium text-primary text-sm">Mathématiques</span>
                </motion.div>
                <motion.div initial={{
                opacity: 0,
                scale: 0.95
              }} whileInView={{
                opacity: 1,
                scale: 1
              }} viewport={{
                once: true
              }} transition={{
                delay: 0.35
              }} className="bg-gradient-to-br from-slate-50 to-gray-50 rounded-xl p-2 flex items-center justify-center text-center border border-slate-200/50 shadow-sm">
                  <span className="font-medium text-primary text-xs">Physique TP</span>
                </motion.div>
                <motion.div initial={{
                opacity: 0,
                scale: 0.95
              }} whileInView={{
                opacity: 1,
                scale: 1
              }} viewport={{
                once: true
              }} transition={{
                delay: 0.4
              }} className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-3 flex items-center justify-center text-center border border-blue-200/50 shadow-sm">
                  <span className="font-medium text-primary text-sm">Mathématiques</span>
                </motion.div>

                {/* 12:15 */}
                <div className="text-white/70 text-sm font-medium py-2">12:15</div>
                <div className="col-span-5"></div>

                {/* 14:00 - Après-midi 1 */}
                <div className="text-white/70 text-sm font-medium py-2">14:00</div>
                <motion.div initial={{
                opacity: 0,
                scale: 0.95
              }} whileInView={{
                opacity: 1,
                scale: 1
              }} viewport={{
                once: true
              }} transition={{
                delay: 0.45
              }} className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-xl p-3 flex items-center justify-center text-center border border-amber-200/50 shadow-sm">
                  <span className="font-medium text-primary text-xs">Français-Philosophie</span>
                </motion.div>
                <motion.div initial={{
                opacity: 0,
                scale: 0.95
              }} whileInView={{
                opacity: 1,
                scale: 1
              }} viewport={{
                once: true
              }} transition={{
                delay: 0.5
              }} className="bg-gradient-to-br from-slate-50 to-gray-100 rounded-xl p-3 flex items-center justify-center text-center border border-slate-200/50 shadow-sm">
                  <span className="font-medium text-primary text-sm">Informatique</span>
                </motion.div>
                <motion.div initial={{
                opacity: 0,
                scale: 0.95
              }} whileInView={{
                opacity: 1,
                scale: 1
              }} viewport={{
                once: true
              }} transition={{
                delay: 0.55
              }} className="bg-gradient-to-br from-slate-50 to-gray-50 rounded-xl p-3 flex items-center justify-center text-center border border-slate-200/50 shadow-sm">
                  <span className="font-medium text-primary text-sm">Physique</span>
                </motion.div>
                <motion.div initial={{
                opacity: 0,
                scale: 0.95
              }} whileInView={{
                opacity: 1,
                scale: 1
              }} viewport={{
                once: true
              }} transition={{
                delay: 0.6
              }} className="bg-gradient-to-br from-slate-50 to-gray-100 rounded-xl p-2 flex items-center justify-center text-center border border-slate-200/50 shadow-sm">
                  <span className="font-medium text-primary text-xs">Informatique</span>
                </motion.div>
                <motion.div initial={{
                opacity: 0,
                scale: 0.95
              }} whileInView={{
                opacity: 1,
                scale: 1
              }} viewport={{
                once: true
              }} transition={{
                delay: 0.65
              }} className="bg-gradient-to-br from-slate-50 to-gray-100 rounded-xl p-3 flex items-center justify-center text-center border border-slate-200/50 shadow-sm">
                  <span className="font-medium text-primary text-xs">Sciences Industrielles</span>
                </motion.div>

                {/* Après-midi 2 */}
                <div></div>
                <motion.div initial={{
                opacity: 0,
                scale: 0.95
              }} whileInView={{
                opacity: 1,
                scale: 1
              }} viewport={{
                once: true
              }} transition={{
                delay: 0.7
              }} className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-xl p-3 flex items-center justify-center text-center border border-amber-200/50 shadow-sm">
                  <span className="font-medium text-primary text-sm">Anglais</span>
                </motion.div>
                <motion.div initial={{
                opacity: 0,
                scale: 0.95
              }} whileInView={{
                opacity: 1,
                scale: 1
              }} viewport={{
                once: true
              }} transition={{
                delay: 0.75
              }} className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-xl p-3 flex items-center justify-center text-center border border-amber-200/50 shadow-sm">
                  <span className="font-medium text-primary text-sm">Khôlles</span>
                </motion.div>
                <motion.div initial={{
                opacity: 0,
                scale: 0.95
              }} whileInView={{
                opacity: 1,
                scale: 1
              }} viewport={{
                once: true
              }} transition={{
                delay: 0.8
              }} className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-xl p-3 flex items-center justify-center text-center border border-amber-200/50 shadow-sm">
                  <span className="font-medium text-primary text-sm">Khôlles</span>
                </motion.div>
                <motion.div initial={{
                opacity: 0,
                scale: 0.95
              }} whileInView={{
                opacity: 1,
                scale: 1
              }} viewport={{
                once: true
              }} transition={{
                delay: 0.85
              }} className="bg-gradient-to-br from-slate-50 to-gray-50 rounded-xl p-2 flex items-center justify-center text-center border border-slate-200/50 shadow-sm">
                  <span className="font-medium text-primary text-xs">Physique</span>
                </motion.div>
                <motion.div initial={{
                opacity: 0,
                scale: 0.95
              }} whileInView={{
                opacity: 1,
                scale: 1
              }} viewport={{
                once: true
              }} transition={{
                delay: 0.9
              }} className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-xl p-3 flex items-center justify-center text-center border border-amber-200/50 shadow-sm">
                  <span className="font-medium text-primary text-sm">Anglais</span>
                </motion.div>

                {/* 18:00 */}
                <div className="text-white/70 text-sm font-medium py-2">18:00</div>
                <div></div>
                <div></div>
                <div></div>
                <motion.div initial={{
                opacity: 0,
                scale: 0.95
              }} whileInView={{
                opacity: 1,
                scale: 1
              }} viewport={{
                once: true
              }} transition={{
                delay: 0.95
              }} className="bg-gradient-to-br from-slate-50 to-gray-50 rounded-xl p-2 flex flex-col items-center justify-center text-center border border-slate-200/50 shadow-sm">
                  <span className="font-medium text-primary text-[10px]">Chimie</span>
                </motion.div>
                <div></div>

                {/* RDV pédagogiques */}
                <div></div>
                <div></div>
                <div></div>
                <div></div>
                <motion.div initial={{
                opacity: 0,
                scale: 0.95
              }} whileInView={{
                opacity: 1,
                scale: 1
              }} viewport={{
                once: true
              }} transition={{
                delay: 1
              }} className="bg-gold/20 backdrop-blur-sm rounded-xl p-2 flex items-center justify-center text-center border border-gold/30">
                  <span className="font-medium text-primary text-[10px]">Rdv pédagogiques individuels</span>
                </motion.div>
                <div></div>
              </div>
            </div>
          </div>

          {/* Spécificités */}
          <motion.div initial={{
          opacity: 0,
          y: 20
        }} whileInView={{
          opacity: 1,
          y: 0
        }} viewport={{
          once: true
        }} className="mt-12 max-w-4xl mx-auto">
            <h3 className="text-xl md:text-2xl font-serif font-bold text-primary mb-6 italic">
              LES SPÉCIFICITÉS DE NOTRE EMPLOI DU TEMPS :
            </h3>
            <ul className="space-y-4 text-white/90">
              <li className="flex items-start gap-3">
                <span className="text-primary mt-1">•</span>
                <span>
                  <strong>Étude surveillée (non-obligatoire)</strong> de 19h30 à 21h30 pour permettre un cadre de travail le plus efficace possible.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-primary mt-1">•</span>
                <span>
                  <strong>Des cours en effectifs réduits</strong> pour faciliter l'apprentissage et le lien avec le professeur (maximum 24 étudiants par classe).
                </span>
              </li>
            </ul>
          </motion.div>

          {/* Note */}
          <motion.p initial={{
          opacity: 0,
          y: 20
        }} whileInView={{
          opacity: 1,
          y: 0
        }} viewport={{
          once: true
        }} className="text-center text-white/50 text-sm mt-8 max-w-4xl mx-auto">
            *L'emploi du temps des khôlles peut varier d'une semaine à l'autre (certaines sont entre 12:15 et 14:00). 
            Par ailleurs, la répartition des cours peut être amenée à évoluer à la marge. 
            Cette configuration est surtout là pour donner une idée plus précise du volume horaire type.
          </motion.p>
        </div>
      </section>

      {/* Témoignage étudiant vidéo */}
      <section className="py-20 md:py-28 bg-section-light-bg">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-3xl mx-auto mb-12"
          >
            <span className="text-primary text-sm font-semibold tracking-wider uppercase">Témoignage</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-section-light-fg mt-4 mb-4">
              La parole à nos <span className="text-primary">étudiants</span>
            </h2>
            <p className="text-section-light-muted">
              Découvrez le témoignage de nos étudiants sur leur expérience au sein de WeiD Prépa Scientifique.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="flex justify-center"
          >
            <div className="w-full max-w-3xl">
              <div className="relative w-full aspect-video rounded-2xl overflow-hidden shadow-2xl">
                <iframe
                  src="https://www.youtube.com/embed/uMinKzV0fqQ?rel=0&modestbranding=1"
                  className="absolute inset-0 w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                  allowFullScreen
                  title="Témoignage étudiant WeiD Prépa MPSI"
                />
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Travaux Pratiques */}
      <section className="py-20 md:py-28 bg-muted/30">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-14"
          >
            <span className="text-primary text-sm font-semibold tracking-wider uppercase">Apprentissage concret</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4 mb-4">
              Nos <span className="text-primary">travaux pratiques</span>
            </h2>
            <p className="text-foreground/70 max-w-3xl mx-auto leading-relaxed">
              Nos étudiants réalisent des travaux pratiques qui permettent de compléter le cours théorique 
              en physique-chimie, afin de bien préparer les épreuves orales dans les meilleures écoles d'ingénieurs.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            {/* Vidéo 1 - Explication du montage par un élève */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="space-y-4"
            >
              <div className="relative w-full aspect-video rounded-xl overflow-hidden shadow-xl">
                <iframe
                  src="https://www.youtube.com/embed/roAk5_SjQqc?rel=0&modestbranding=1"
                  className="absolute inset-0 w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                  allowFullScreen
                  title="Immersion en TP expliquée par le professeur"
                />
              </div>
              <h3 className="text-lg font-semibold text-foreground">Immersion expliquée par le professeur</h3>
              <p className="text-foreground/60 text-sm">
                Le professeur présente le déroulement des séances de travaux pratiques et leur importance pour la préparation aux concours.
              </p>
            </motion.div>

            {/* Vidéo 2 - Immersion expliquée par le professeur */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="space-y-4"
            >
              <div className="relative w-full aspect-video rounded-xl overflow-hidden shadow-xl">
                <iframe
                  src="https://www.youtube.com/embed/0LkHccejLBs?rel=0&modestbranding=1"
                  className="absolute inset-0 w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                  allowFullScreen
                  title="Explication du montage par un élève"
                />
              </div>
              <h3 className="text-lg font-semibold text-foreground">Explication du montage par un élève</h3>
              <p className="text-foreground/60 text-sm">
                Un étudiant présente et explique le montage réalisé en travaux pratiques de physique-chimie.
              </p>
            </motion.div>
          </div>

          {/* Photo Carousel */}
          <TPPhotoCarousel />
        </div>
      </section>

      {/* Laboratoire — nouveau à la rentrée 2026 */}
      <LabAnnouncementSection compact />
      <TransparencyPartnershipSection />

      {/* Nos filières - Organigramme */}
      <ParcoursOrganigramme />

      {/* Répartition horaire */}
      <RepartitionHoraire />

      {/* Section filières détaillées */}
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
              <span className="text-primary text-sm font-semibold tracking-wider uppercase">Nos filières</span>
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4 mb-6">
                Trois parcours vers les <span className="text-primary">mêmes écoles</span>
              </h2>
              <div className="space-y-4 text-muted-foreground leading-relaxed">
                <p>
                  WeiD propose deux filières en 1re année : <strong className="text-foreground">MPSI</strong> et <strong className="text-foreground">PCSI</strong>. La MPSI mène à la filière <strong className="text-primary">MP</strong> en 2e année (avec option SI ou option Informatique). La PCSI mène à la filière <strong className="text-primary">PC</strong> (option Chimie).
                </p>
                <p>
                  La filière <strong className="text-primary">PSI</strong> ouvrira chez WeiD à la <strong className="text-foreground">rentrée 2028</strong> : accessible depuis la MPSI comme depuis la PCSI (option SI), elle concernera les étudiants qui entrent en 1re année en septembre 2027.
                </p>
                <p>
                  Tous ces parcours permettent d'intégrer les <strong className="text-primary">mêmes grandes écoles</strong> : Polytechnique, ENS, Centrale-Supélec, Mines-Ponts, etc. Le choix dépend de vos goûts et de votre profil scientifique.
                </p>
              </div>
              
              <div className="mt-8 space-y-3">
                <div className="flex items-center gap-4 p-4 rounded-xl bg-primary/5 border border-primary/20">
                  <div className="w-12 h-12 rounded-full bg-navy-deep flex items-center justify-center text-white font-bold text-sm">MPSI</div>
                  <div>
                    <h4 className="font-semibold text-foreground">MPSI → MP / PSI</h4>
                    <p className="text-sm text-muted-foreground">Option SI ou option Informatique au sein de la filière MP/MP* · Option SI vers PSI/PSI* dès la rentrée 2028</p>
                  </div>
                </div>
                <div className="flex items-center gap-4 p-4 rounded-xl bg-primary/5 border border-primary/20">
                  <div className="w-12 h-12 rounded-full bg-navy-deep flex items-center justify-center text-white font-bold text-sm">PCSI</div>
                  <div>
                    <h4 className="font-semibold text-foreground">PCSI → PC / PSI</h4>
                    <p className="text-sm text-muted-foreground">Option Chimie vers PC/PC* · Option SI vers PSI/PSI* dès la rentrée 2028</p>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap gap-4">
                <Link to="/formations/prepa-scientifique/mpsi" className="text-sm text-primary hover:text-primary/80 font-medium inline-flex items-center gap-1">
                  En savoir plus sur la MPSI <ArrowRight className="w-3 h-3" />
                </Link>
                <Link to="/formations/prepa-scientifique/pcsi" className="text-sm text-primary hover:text-primary/80 font-medium inline-flex items-center gap-1">
                  En savoir plus sur la PCSI <ArrowRight className="w-3 h-3" />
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
          }}>
              <img src={coursTableauWeid} alt="Étudiants WeiD travaillant devant un tableau" className="rounded-3xl shadow-xl" />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Khôlles & Suivi */}
      <section className="py-20 md:py-28 bg-section-light-bg">
        <div className="container mx-auto px-6">
          <div className="grid md:grid-cols-2 gap-12">
            <motion.div initial={{
            opacity: 0,
            y: 30
          }} whileInView={{
            opacity: 1,
            y: 0
          }} viewport={{
            once: true
          }} className="bg-white rounded-3xl p-8 border border-border">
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
                {['Khôlles garanties pour tous', 'Préparation intensive aux oraux', 'Feedback personnalisé immédiat'].map((item, i) => <li key={i} className="flex items-center gap-3 text-section-light-muted">
                    <CheckCircle className="w-5 h-5 text-primary flex-shrink-0" />
                    {item}
                  </li>)}
              </ul>
            </motion.div>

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
          }} className="bg-white rounded-3xl p-8 border border-border">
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
                {['RDV pédagogiques individuels hebdomadaires', 'Reprises individualisées des copies', 'Coaching orientation et concours'].map((item, i) => <li key={i} className="flex items-center gap-3 text-section-light-muted">
                    <CheckCircle className="w-5 h-5 text-primary flex-shrink-0" />
                    {item}
                  </li>)}
              </ul>
            </motion.div>
          </div>
        </div>
      </section>

      {/* CTA Brochure - bas de page */}
      <BrochureCTA variant="card" />

      <ComparaisonFilieres />
      <CampusSection />

      {/* FAQ GSEO - Questions fréquentes Prépa MPSI */}
      <section className="py-20 md:py-28 bg-section-light-bg">
        <div className="container mx-auto px-6 max-w-4xl">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <span className="text-primary text-sm font-semibold tracking-wider uppercase">Questions fréquentes</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-section-light-fg mt-4 mb-6">
              FAQ Prépa <span className="text-primary">MPSI</span>
            </h2>
          </motion.div>
          <Accordion type="single" collapsible className="space-y-4">
            {mpsiFaqItems.map((item, index) => (
              <AccordionItem
                key={index}
                value={`mpsi-faq-${index}`}
                className="bg-navy-deep border border-navy-deep/20 rounded-lg px-6"
              >
                <AccordionTrigger className="text-left font-serif text-lg hover:no-underline text-white">
                  {item.question}
                </AccordionTrigger>
                <AccordionContent className="text-white/70 leading-relaxed">
                  {item.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>
      <CTASection />
      <Footer />
    </main>;
};
export default PrepaMPSI;
