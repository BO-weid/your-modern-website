import { motion } from 'framer-motion';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { CTASection } from '@/components/CTASection';
import { JPOBanner } from '@/components/JPOBanner';
import { SchoolTalentsSubNav } from '@/components/FormationSubNav';
import { Button } from '@/components/ui/button';
import { 
  FileText, Users, ClipboardCheck, GraduationCap, 
  Euro, Award, Heart, ArrowRight, Download, CheckCircle2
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

import campusStudyGirl from '@/assets/campus-study-girl.jpg';

const heroImages = [heroKayak, heroEquestre, heroPiano, heroBoxe, heroVolley, heroCheval];

const processSteps = [
  {
    step: 1,
    title: "Dépôt du dossier en ligne",
    icon: FileText,
    items: [
      "Les cinq derniers bulletins scolaires",
      "Les réponses au formulaire concernant le double projet du candidat"
    ]
  },
  {
    step: 2,
    title: "Test d'admission suivi d'un entretien",
    icon: ClipboardCheck,
    items: [
      "Si le dossier est retenu, le candidat sera invité à passer un test écrit d'une durée de 1h30",
      "Ce test sera suivi d'un entretien individuel d'une heure avec deux membres de l'équipe pédagogique"
    ]
  }
];

const bourseTypes = [
  {
    icon: Heart,
    title: "Critères sociaux",
    description: "Basé sur les revenus parentaux et la situation familiale. Chaque situation étant unique, les étudiants souhaitant faire une demande doivent nous transmettre l'avis d'imposition de leurs parents, accompagné d'éventuelles précisions supplémentaires relatives à leur contexte familial."
  },
  {
    icon: Award,
    title: "Excellence académique et/ou sportive",
    description: "Ce volet est réservé aux candidats démontrant un niveau d'excellence remarquable. Par exemple, être inscrit sur des listes officielles ou avoir participé à des compétitions internationales permet de débloquer ce complément de bourse."
  }
];

const SchoolTalentsAdmission = () => {
  const [currentHeroIndex, setCurrentHeroIndex] = useState(0);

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
              L'admission
            </h1>
            
            <p className="text-xl md:text-2xl text-primary font-medium tracking-wide mb-8">
              Toutes les informations sur la procédure d'admission WeiD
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

      {/* Section: Recrutement hors Parcoursup */}
      <section className="py-20 md:py-28 bg-muted/30">
        <div className="container mx-auto px-4 md:px-6">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-start">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <span className="text-primary font-medium tracking-widest uppercase text-sm mb-4 block">
                À propos
              </span>
              <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-6 text-foreground">
                Recrutement hors Parcoursup
              </h2>
              <div className="space-y-6 text-foreground/70 text-lg">
                <p>
                  Au vu de l'inflation des notations constatées à la suite des différentes réformes 
                  du baccalauréat, des exigences de chaque lycée, nous recrutons <strong className="text-foreground">hors Parcoursup</strong> afin 
                  de mieux connaître et donc choisir nos futurs étudiants.
                </p>
                <p className="font-medium text-foreground">
                  Le processus d'admission se déroule en deux étapes :
                </p>
              </div>

              {/* Process Steps */}
              <div className="mt-8 space-y-6">
                {processSteps.map((step, index) => (
                  <motion.div
                    key={step.step}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: index * 0.1 }}
                    className="bg-card border border-border rounded-xl p-6"
                  >
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center flex-shrink-0">
                        <step.icon className="w-6 h-6 text-primary" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <span className="text-xs font-bold text-primary bg-primary/10 px-2 py-1 rounded">
                            ÉTAPE {step.step}
                          </span>
                        </div>
                        <h3 className="text-xl font-bold text-foreground mb-3">{step.title}</h3>
                        <ul className="space-y-2">
                          {step.items.map((item, i) => (
                            <li key={i} className="flex items-start gap-2 text-foreground/70">
                              <CheckCircle2 className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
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
              transition={{ duration: 0.6, delay: 0.2 }}
              className="relative lg:sticky lg:top-40"
            >
              <div className="absolute -inset-4 bg-gradient-to-br from-primary/20 to-primary/5 rounded-3xl blur-xl" />
              <img 
                src={campusStudyGirl} 
                alt="Étudiante WeiD" 
                className="relative rounded-2xl shadow-2xl w-full object-cover aspect-[4/3]"
              />
              <div className="absolute -bottom-6 -left-6 bg-card border border-border rounded-xl p-6 shadow-lg">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                    <Users className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <p className="font-semibold text-foreground">Sélection personnalisée</p>
                    <p className="text-sm text-muted-foreground">Entretien individuel</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Section: Frais de scolarité */}
      <section className="py-20 md:py-28">
        <div className="container mx-auto px-4 md:px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <span className="text-primary font-medium tracking-widest uppercase text-sm mb-4 block">
              La scolarité
            </span>
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-6 text-foreground">
              Les frais de scolarité
            </h2>
          </motion.div>

          <div className="max-w-4xl mx-auto">
            {/* Prix */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="bg-gradient-to-br from-primary/10 to-primary/5 border border-primary/20 rounded-2xl p-8 md:p-12 text-center mb-12"
            >
              <div className="flex items-center justify-center gap-2 mb-4">
                <Euro className="w-8 h-8 text-primary" />
                <span className="text-5xl md:text-6xl font-bold text-foreground">12 000€</span>
              </div>
              <p className="text-lg text-foreground/70">
                Plafond maximal des frais de scolarité au sein de WeiD School Talents
              </p>
            </motion.div>

            {/* Intro bourses */}
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="text-lg text-foreground/70 text-center mb-12"
            >
              Afin que l'accès à l'éducation d'excellence reste accessible à tous, nous proposons 
              un <strong className="text-foreground">système de bourse</strong> structuré autour de deux volets :
            </motion.p>

            {/* Types de bourses */}
            <div className="grid md:grid-cols-2 gap-8">
              {bourseTypes.map((bourse, index) => (
                <motion.div
                  key={bourse.title}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="bg-card border border-border rounded-2xl p-8 hover:shadow-xl transition-all duration-300"
                >
                  <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mb-6">
                    <bourse.icon className="w-8 h-8 text-primary" />
                  </div>
                  <h3 className="text-2xl font-bold text-foreground mb-4">{bourse.title}</h3>
                  <p className="text-foreground/70 leading-relaxed">{bourse.description}</p>
                </motion.div>
              ))}
            </div>

            {/* Note */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="mt-12 bg-muted/50 border border-border rounded-xl p-6"
            >
              <p className="text-foreground/70 text-center">
                Chaque dossier est examiné avec soin. En revanche, cette étude n'est réalisée 
                qu'<strong className="text-foreground">après confirmation de l'admission</strong> au sein de la promotion.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 md:py-28 bg-muted/30">
        <div className="container mx-auto px-4 md:px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="max-w-3xl mx-auto text-center"
          >
            <GraduationCap className="w-16 h-16 text-primary mx-auto mb-6" />
            <h2 className="text-3xl md:text-4xl font-bold mb-6 text-foreground">
              Prêt à rejoindre WeiD School Talents ?
            </h2>
            <p className="text-lg text-foreground/70 mb-8">
              Déposez votre candidature dès maintenant et commencez votre parcours vers l'excellence.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button asChild size="lg" className="gap-2">
                <a href="https://tally.so/r/wMXOW8" target="_blank" rel="noopener noreferrer">
                  Candidater
                  <ArrowRight className="w-5 h-5" />
                </a>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link to="/boursiers?program=talents">
                  En savoir plus sur les bourses
                </Link>
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      <CTASection />
      <Footer />
    </main>
  );
};

export default SchoolTalentsAdmission;
