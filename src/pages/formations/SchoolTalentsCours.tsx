import { motion } from 'framer-motion';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { CTASection } from '@/components/CTASection';
import { JPOBanner } from '@/components/JPOBanner';
import { SchoolTalentsSubNav } from '@/components/FormationSubNav';
import { Button } from '@/components/ui/button';
import { 
  BookOpen, Briefcase, Star, GraduationCap, 
  Video, Users, Calendar, Download, ArrowRight,
  Monitor, MapPin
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

import coursInsepClasse from '@/assets/travail/cours-insep-classe.jpg';
import seminaireTeamGroupe from '@/assets/seminaires/seminaire-team-groupe.jpg';

const heroImages = [heroKayak, heroEquestre, heroPiano, heroBoxe, heroVolley, heroCheval];

const pillars = [
  {
    icon: BookOpen,
    title: "Humanités",
    description: "Des cours assurés par des professeurs de classe préparatoire pour acquérir une éducation interdisciplinaire rigoureuse avec un accent sur les enjeux sociétaux et la pensée critique.",
    courses: ["Géopolitique", "Économie", "Enjeux environnementaux", "Mathématiques appliquées"],
    color: "from-blue-500/20 to-blue-600/10"
  },
  {
    icon: Briefcase,
    title: "Business",
    description: "Le pilier Business reprend les acquis fondamentaux enseignés dans les Grandes Écoles. Ces cours sont assurés par des professionnels en entreprise pour axer le pilier sur les maîtres-mots d'excellence et professionnalisation.",
    courses: ["Finance d'entreprise", "Stratégies et techniques de vente", "Marketing Stratégique", "Introduction pratique à l'IA"],
    color: "from-emerald-500/20 to-emerald-600/10"
  },
  {
    icon: Star,
    title: "Valorisation des Talents",
    description: "Des compétences personnelles concrètes à valoriser dans toute carrière sportive, artistique, entrepreneuriale ou médiatique. Les cours seront dispensés par des spécialistes de leur domaine.",
    courses: ["Prise de parole en public", "Création de contenu", "Éloquence et techniques oratoires"],
    color: "from-amber-500/20 to-amber-600/10"
  }
];

const cursusYears = [
  {
    year: 1,
    title: "Bâtir",
    objective: "Assimiler des fondations intangibles tant académiques que « business »",
    experience: "Professionnelle ou associative/solidaire (1-2 mois)"
  },
  {
    year: 2,
    title: "S'élever",
    objective: "S'appuyer sur les fondamentaux pour se confronter au monde professionnel",
    experience: "Professionnelle ou associative/solidaire (2 mois)"
  },
  {
    year: 3,
    title: "Agir",
    objective: "Acquérir des compétences professionnelles avancées",
    experience: "Professionnelle (2 mois) ou associative/solidaire"
  },
  {
    year: 4,
    title: "Se projeter",
    objective: "Construire ou affiner son projet et préparer l'avenir",
    experience: "Professionnelle (2 mois minimum / prolongeable en stage de fin d'études)"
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

      {/* Intro Section */}
      <section className="py-20 md:py-28 bg-muted/30">
        <div className="container mx-auto px-4 md:px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="max-w-4xl mx-auto text-center"
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-8 text-foreground">
              Les maîtres-mots : épaisseur intellectuelle et professionnalisation
            </h2>
            <div className="space-y-6 text-lg text-foreground/70">
              <p>
                Les cours enseignés au sein du programme WeiD School Talents réunissent 
                <strong className="text-foreground"> le meilleur de la classe préparatoire</strong> et 
                <strong className="text-foreground"> le meilleur de la Grande École</strong>.
              </p>
              <p>
                Le pilier <strong className="text-foreground">Humanités</strong> – tirant son ADN de la classe préparatoire – 
                permet d'acquérir une connaissance approfondie des enjeux contemporains et de s'approprier 
                des méthodes de pensée et de travail dignes des meilleurs étudiants.
              </p>
              <p>
                Le pilier <strong className="text-foreground">Business</strong> est inspiré du cursus des Grandes Écoles de Management 
                mais celui-ci a été repensé pour être davantage centré sur l'acquisition de compétences 
                concrètes et professionnalisantes.
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Les trois piliers */}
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
              Notre programme
            </span>
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground">
              Les trois piliers de la formation
            </h2>
          </motion.div>

          <div className="grid lg:grid-cols-3 gap-8">
            {pillars.map((pillar, index) => (
              <motion.div
                key={pillar.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="group"
              >
                <div className={`h-full bg-gradient-to-br ${pillar.color} border border-border/50 rounded-2xl p-8 hover:shadow-xl transition-all duration-300`}>
                  <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                    <pillar.icon className="w-8 h-8 text-primary" />
                  </div>
                  <h3 className="text-2xl font-bold text-foreground mb-4">{pillar.title}</h3>
                  <p className="text-foreground/70 mb-6 leading-relaxed">{pillar.description}</p>
                  
                  <div>
                    <p className="font-semibold text-foreground mb-3">Exemples de cours :</p>
                    <ul className="space-y-2">
                      {pillar.courses.map((course) => (
                        <li key={course} className="flex items-center gap-2 text-foreground/70">
                          <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                          {course}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Le cursus du Bachelor */}
      <section className="py-20 md:py-28 bg-muted/30">
        <div className="container mx-auto px-4 md:px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <span className="text-primary font-medium tracking-widest uppercase text-sm mb-4 block">
              4 années
            </span>
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground">
              Le cursus du Bachelor
            </h2>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {cursusYears.map((year, index) => (
              <motion.div
                key={year.year}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="bg-card border border-border rounded-2xl p-6 hover:shadow-lg transition-all"
              >
                <div className="flex items-center gap-3 mb-4">
                  <span className="text-4xl font-bold text-primary">{year.year}</span>
                  <div className="text-xs font-bold text-primary bg-primary/10 px-2 py-1 rounded uppercase">
                    Année
                  </div>
                </div>
                <h3 className="text-xl font-bold text-foreground mb-3">{year.title}</h3>
                <p className="text-sm text-foreground/70 mb-4">
                  <strong className="text-foreground">Objectif :</strong> {year.objective}
                </p>
                <p className="text-sm text-foreground/70">
                  <strong className="text-foreground">Expérience :</strong> {year.experience}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* La méthode pédagogique */}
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
              Innovation pédagogique
            </span>
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground">
              La méthode pédagogique
            </h2>
          </motion.div>

          <div className="grid lg:grid-cols-2 gap-12">
            {/* Cours en visioconférence */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="bg-card border border-border rounded-2xl overflow-hidden"
            >
              <img 
                src={coursInsepClasse} 
                alt="Cours en visioconférence" 
                className="w-full h-64 object-cover"
              />
              <div className="p-8">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center">
                    <Monitor className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="text-2xl font-bold text-foreground">Les cours en visioconférence</h3>
                </div>
                <div className="space-y-4 text-foreground/70">
                  <p>
                    Des <strong className="text-foreground">cours en visioconférence</strong> assurés par nos professeurs 
                    4 matinées par semaine. Les cours sont également enregistrés pour permettre de les 
                    rattraper en cas de compétition.
                  </p>
                  <p>
                    Nous mettons l'accent sur les <strong className="text-foreground">interactions entre les professeurs et 
                    les étudiants</strong>. Avec notre volonté de limiter le nombre d'étudiants maximal à vingt, 
                    nos étudiants peuvent poser leurs questions aux professeurs.
                  </p>
                  <p>
                    L'intensité est le maître-mot de nos séances de cours. Les artistes et sportifs de 
                    haut niveau partagent ce goût de la <strong className="text-foreground">progression rapide</strong>.
                  </p>
                </div>
              </div>
            </motion.div>

            {/* Séminaires intensifs */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="bg-card border border-border rounded-2xl overflow-hidden"
            >
              <img 
                src={seminaireTeamGroupe} 
                alt="Séminaires intensifs" 
                className="w-full h-64 object-cover"
              />
              <div className="p-8">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center">
                    <MapPin className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="text-2xl font-bold text-foreground">Les séminaires intensifs</h3>
                </div>
                <div className="space-y-4 text-foreground/70">
                  <p>
                    Des <strong className="text-foreground">séminaires intensifs</strong> – de 3 jours – organisés tous les 
                    deux mois dans un nouvel environnement en France pour vivre l'expérience de l'École 
                    autrement et tisser des liens forts au sein de la promotion.
                  </p>
                  <p>
                    Les séminaires remplissent deux objectifs principaux :
                  </p>
                  <ul className="space-y-2">
                    <li className="flex items-start gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-primary mt-2" />
                      <span><strong className="text-foreground">Vivre l'école autrement</strong> au fil des thématiques 
                      (collectif, carrière, quête de sens, performance...)</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-primary mt-2" />
                      <span><strong className="text-foreground">Tisser des liens forts</strong> au sein de la promotion 
                      par des expériences inédites et intenses</span>
                    </li>
                  </ul>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-muted/30">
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
