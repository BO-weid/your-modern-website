import { motion } from 'framer-motion';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { CTASection } from '@/components/CTASection';
import { JPOBanner } from '@/components/JPOBanner';
import { SchoolTalentsSubNav } from '@/components/FormationSubNav';
import { Button } from '@/components/ui/button';
import { 
  Brain, Lightbulb, Users, MessageSquare, 
  Target, Heart, Sparkles, ArrowRight, Download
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

import campusStudents from '@/assets/campus-students-1.jpg';
import talentsPedagogy from '@/assets/talents-pedagogy-1.jpg';

const heroImages = [heroKayak, heroEquestre, heroPiano, heroBoxe, heroVolley, heroCheval];

const competences = [
  {
    icon: Brain,
    title: "L'esprit critique",
    description: "Savoir analyser des assertions, prendre des décisions dans un contexte de données limitées, maîtriser le raisonnement hypothético-déductif.",
    color: "from-blue-500/20 to-blue-600/10"
  },
  {
    icon: Lightbulb,
    title: "La pensée créative",
    description: "Résoudre des problèmes, maîtriser les techniques de recherche et d'apprentissage, innover et concevoir.",
    color: "from-amber-500/20 to-amber-600/10"
  },
  {
    icon: Users,
    title: "L'interaction maîtrisée",
    description: "Négocier, convaincre et persuader. Travailler collectivement. Adopter une bonne éthique de travail. Maîtriser les enjeux sociétaux.",
    color: "from-emerald-500/20 to-emerald-600/10"
  },
  {
    icon: MessageSquare,
    title: "La communication efficace",
    description: "Manier correctement la langue. Maîtriser la communication non-verbale et l'art de convaincre.",
    color: "from-purple-500/20 to-purple-600/10"
  }
];

const SchoolTalentsPhilosophie = () => {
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
              Notre Philosophie
            </h1>
            
            <p className="text-xl md:text-2xl text-primary font-medium tracking-wide">
              Mettre l'excellence au carré
            </p>
          </motion.div>
        </div>
      </section>

      {/* Section: Concilier passion et ambition */}
      <section className="py-20 md:py-28 bg-muted/30">
        <div className="container mx-auto px-4 md:px-6">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <span className="text-primary font-medium tracking-widest uppercase text-sm mb-4 block">
                Notre mission
              </span>
              <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-6 text-foreground">
                Concilier passion et ambition
              </h2>
              <div className="space-y-6 text-foreground/70 text-lg">
                <p>
                  Ils sont trop nombreux à devoir ou avoir dû choisir entre excellence académique 
                  et pratique sportive ou artistique de haut niveau.
                </p>
                <p>
                  Certains abandonnent une carrière dont ils se demanderont toujours si elle aurait 
                  pu être plus réussie, ou sacrifient des études qui eussent pu être brillantes.
                </p>
                <p className="font-medium text-foreground">
                  La poursuite d'une ambition repose donc dès l'origine sur un échec volontaire. 
                  Consciemment ou non, un « je ne peux pas » se transforme en un « je ne veux pas », 
                  pouvant créer pour la suite de la carrière frustration et ressentiment.
                </p>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="relative"
            >
              <div className="absolute -inset-4 bg-gradient-to-br from-primary/20 to-primary/5 rounded-3xl blur-xl" />
              <img 
                src={campusStudents} 
                alt="Étudiants WeiD" 
                className="relative rounded-2xl shadow-2xl w-full object-cover aspect-[4/3]"
              />
              <div className="absolute -bottom-6 -left-6 bg-card border border-border rounded-xl p-6 shadow-lg">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                    <Heart className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <p className="font-semibold text-foreground">Double projet</p>
                    <p className="text-sm text-muted-foreground">Sans concession</p>
                  </div>
                </div>
              </div>
            </motion.div>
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
                src={talentsPedagogy} 
                alt="Pédagogie WeiD" 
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

      {/* Section: Les 4 compétences fondatrices */}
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
              Notre pédagogie
            </span>
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-6 text-foreground">
              Les 4 compétences fondatrices
            </h2>
            <p className="text-lg text-foreground/70 max-w-3xl mx-auto">
              La maquette pédagogique de WeiD School Talents est conçue pour aider nos étudiants 
              à devenir des adultes à la tête bien faite, et non bien pleine.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-8">
            {competences.map((comp, index) => (
              <motion.div
                key={comp.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="group"
              >
                <div className={`h-full bg-gradient-to-br ${comp.color} border border-border/50 rounded-2xl p-8 hover:shadow-xl transition-all duration-300`}>
                  <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                    <comp.icon className="w-8 h-8 text-primary" />
                  </div>
                  <h3 className="text-2xl font-bold text-foreground mb-4">{comp.title}</h3>
                  <p className="text-foreground/70 text-lg leading-relaxed">{comp.description}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Section: La maîtrise des compétences */}
      <section className="py-20 md:py-28">
        <div className="container mx-auto px-4 md:px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="max-w-4xl mx-auto"
          >
            <div className="text-center mb-12">
              <span className="text-primary font-medium tracking-widest uppercase text-sm mb-4 block">
                Une méthode innovante
              </span>
              <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-6 text-foreground">
                La maîtrise des compétences fondatrices
              </h2>
            </div>

            <div className="prose prose-lg max-w-none text-foreground/70">
              <p>
                L'enseignement s'appuie sur des méthodes de travail innovantes et surtout adaptées 
                aux compétences recherchées dans le monde professionnel.
              </p>
              <p>
                Deux de ces compétences sont axées sur des types de capacités personnelles : 
                <strong className="text-foreground"> la pensée critique</strong> (nuancer son analyse et son propos, 
                manier le raisonnement hypothético-déductif avec concision, prendre des décisions de manière 
                juste et raisonnée) et <strong className="text-foreground">la pensée créative</strong> (rechercher 
                une information manquante et se l'approprier, résoudre des problèmes complexes et savoir innover 
                et penser autrement).
              </p>
              <p>
                Les deux autres compétences sont axées sur des types de capacités interpersonnelles : 
                <strong className="text-foreground"> communiquer efficacement</strong> (utiliser efficacement le langage, 
                maîtriser la communication non verbale) et <strong className="text-foreground">interagir avec les autres</strong> 
                (savoir étayer son propos, travailler en équipe, adopter une éthique de travail convenable et 
                respectueuse et avoir une conscience sociale et environnementale).
              </p>
              <p>
                Cette approche, inspirée de la méthode mise en place par l'école Minerva aux États-Unis, 
                a pour but de repenser la pédagogie des Grandes Écoles afin que celle-ci soit plus complète 
                et plus transversale que la pédagogie traditionnelle.
              </p>
              <p>
                Chaque compétence – et sous-compétence – est mise en application dans les différents cours 
                du cursus afin de les rendre durables et de créer des comportements réflexes. Les cours 
                viennent justement juger la maîtrise de ces compétences.
              </p>
            </div>

            <div className="mt-12 text-center">
              <Button asChild size="lg" className="gap-2">
                <a href="https://tally.so/r/meaMMO" target="_blank" rel="noopener noreferrer">
                  <Download className="w-5 h-5" />
                  Télécharger le programme
                </a>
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

export default SchoolTalentsPhilosophie;
