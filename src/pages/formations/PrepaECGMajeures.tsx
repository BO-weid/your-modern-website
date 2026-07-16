import { motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import Autoplay from 'embla-carousel-autoplay';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { CTASection } from '@/components/CTASection';
import { PrepaECGSubNav } from '@/components/FormationSubNav';
import { PageHero } from '@/components/PageHero';
import { ProgrammeOfficielCTA } from '@/components/ProgrammeOfficielCTA';
import { Button } from '@/components/ui/button';
import { JPOBanner } from '@/components/JPOBanner';
import { ArrowRight, Cpu, TrendingUp, Leaf, Scale, Diamond, BookOpen, Users, Target, MessageCircle, Lightbulb, Calendar, Clock, ChevronLeft, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from "@/components/ui/carousel";
import { useDocumentHead } from '@/hooks/useDocumentHead';

// Hero images
import heroImage1 from '@/assets/travail/hec-presentation.jpg';
import heroImage2 from '@/assets/travail/hec-intervenant.jpg';
import heroImage3 from '@/assets/majeure-tech-2025.jpg';
import majeureMistral from '@/assets/majeure-ecg-2025.jpg';
import ciceronEloquence from '@/assets/ciceron-eloquence.png';
import ciceronPublic from '@/assets/ciceron-public.png';
import ciceronPodium from '@/assets/ciceron-podium.png';

const ciceronsPhotos = [
  { src: ciceronEloquence, alt: "Étudiante en pleine prestation lors des Cicérons de WeiD" },
  { src: ciceronPublic, alt: "Finale des Cicérons de WeiD devant le public" },
  { src: ciceronPodium, alt: "Podium et participants des Cicérons de WeiD" },
];

const majeures = [
  { 
    icon: Cpu, 
    title: 'Tech', 
    description: 'Startups, innovation, transformation digitale, IA et nouvelles technologies.',
    color: 'from-blue-500 to-cyan-500'
  },
  { 
    icon: TrendingUp, 
    title: 'Finance', 
    description: 'Banque, marchés financiers, M&A, Private Equity, asset management.',
    color: 'from-emerald-500 to-green-500'
  },
  { 
    icon: Leaf, 
    title: 'Environnement', 
    description: 'RSE, développement durable, transition écologique, énergie.',
    color: 'from-green-500 to-lime-500'
  },
  { 
    icon: Scale, 
    title: 'Droit', 
    description: 'Droit des affaires, fiscalité, compliance, M&A juridique.',
    color: 'from-amber-500 to-yellow-500'
  },
  { 
    icon: Diamond, 
    title: 'Luxe', 
    description: 'Mode, cosmétiques, horlogerie, joaillerie, hospitality.',
    color: 'from-pink-500 to-rose-500'
  },
  { 
    icon: BookOpen, 
    title: 'Culture', 
    description: 'Médias, édition, arts, entertainment, industries créatives.',
    color: 'from-purple-500 to-violet-500'
  },
];

const avantages = [
  {
    icon: Target,
    title: 'Préparer les entretiens',
    description: "Étoffer votre discours pour les oraux de personnalité, dont les coefficients sont très élevés aux concours."
  },
  {
    icon: Lightbulb,
    title: 'Découvrir des métiers',
    description: "Comprendre le quotidien et les fonctions concrètes de diverses professions grâce aux témoignages de professionnels."
  },
  {
    icon: Users,
    title: 'Rencontrer des professionnels',
    description: "Échanger avec d'anciens préparationnaires devenus experts dans leur domaine et créer votre réseau."
  },
  {
    icon: MessageCircle,
    title: 'Préciser votre projet',
    description: "Arriver en Grande École avec une idée plus précise de ce que vous pouvez envisager pour votre avenir."
  },
];

const faqs = [
  {
    question: "Est-il possible de changer de majeure en cours d'année ?",
    answer: "Le choix d'une majeure a pour but d'infirmer ou de confirmer des préférences que vous auriez déjà. Nos majeures sont là pour informer et éclairer des pistes d'orientation, non de les fermer ! Il est donc évidemment possible de changer de Majeure au fil des deux années chez WeiD, et c'est même encouragé. Les interventions sont ouvertes au public, vous pouvez donc assister à une présentation même si ce n'est pas votre majeure principale."
  },
  {
    question: "Est-il possible d'en choisir plusieurs ?",
    answer: "Oui, il est possible de choisir plusieurs majeures, en particulier en première année où il est bon de se nourrir un maximum de manière à pouvoir préciser son projet professionnel en deuxième année pour mieux préparer les entretiens de personnalité."
  },
  {
    question: "Combien de temps cela me prend par semaine ?",
    answer: "Les interventions ont lieu entre une fois par semaine et deux fois par mois au moment de la pause déjeuner et durent environ 45 minutes. Les intervenants ont en général dépassé ce timing au vu des nombreuses questions qui leur ont été posées. Rassurez-vous, à raison de deux fois par mois, il reste tout le temps nécessaire pour se consacrer à l'apprentissage des matières écrites."
  },
  {
    question: "Est-ce que ce n'est pas justement le rôle de l'école de commerce ?",
    answer: "Le but est justement d'anticiper l'arrivée en école de commerce. Trop nombreux sont les étudiants qui arrivent en école de commerce sans idée aucune de ce qu'ils veulent faire plus tard et ne mettent pas du tout à profit le temps libre qu'ils ont à disposition pour préparer leur avenir. Avec les majeures, vous prenez une longueur d'avance."
  },
];

const PrepaECGMajeures = () => {
  const [ciceronsApi, setCiceronsApi] = useState<CarouselApi>();
  const [ciceronsIndex, setCiceronsIndex] = useState(0);
  const autoplayRef = useRef(
    Autoplay({ delay: 5000, stopOnInteraction: false, stopOnMouseEnter: true })
  );

  useDocumentHead({
    title: 'Les Majeures WeiD — Prépa ECG | WeiD Education',
    description: "Tech, Finance, Environnement, Droit, Luxe, Culture : les Majeures WeiD font intervenir des professionnels pour préparer les oraux, découvrir des métiers et affiner votre projet.",
    canonicalUrl: 'https://weid.education/formations/prepa-ecg/majeures',
  });

  useEffect(() => {
    if (!ciceronsApi) return;
    setCiceronsIndex(ciceronsApi.selectedScrollSnap());
    const onSelect = () => setCiceronsIndex(ciceronsApi.selectedScrollSnap());
    ciceronsApi.on("select", onSelect);
    return () => {
      ciceronsApi.off("select", onSelect);
    };
  }, [ciceronsApi]);

  return (
    <main className="min-h-screen bg-background">
      <Navbar />
      <PrepaECGSubNav />
      
      {/* Hero Section */}
      <PageHero
        images={[heroImage1, heroImage2, heroImage3]}
        subheading="Innovation pédagogique"
        title="Les Majeures"
        titleHighlight="WeiD"
        subtitle="Être les meilleurs pour le concours... mais également après le concours !"
        primaryAction={{ label: 'Candidater maintenant', href: '/candidature' }}
        secondaryAction={{ label: 'Prendre rendez-vous', href: 'https://calendly.com/simon-chaussende/rdv', external: true }}
        minHeight="min-h-[50vh]"
        overlayOpacity={45}
      />

      {/* Concept Section */}
      <section className="py-20 md:py-28 bg-secondary/30">
        <div className="container mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <span className="section-subheading">Le concept</span>
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4 mb-6">
                Une innovation <span className="text-gradient">pédagogique</span>
              </h2>
              <div className="space-y-4 text-foreground/70 leading-relaxed">
                <p>
                  Une des ambitions de WeiD est d'instaurer une <strong className="text-foreground">véritable continuité</strong> dans le parcours 
                  des étudiants de classe préparatoire et qu'ils trouvent dans cette dernière un « sens » au-delà même de la réussite au concours.
                </p>
                <p>
                  Au-delà de son système de mentorat spécifique, qui prolonge l'accompagnement de nos étudiants 
                  une fois admis en école de commerce, WeiD a mis en place le <strong className="text-primary">système des Majeures</strong>.
                </p>
                <p>
                  Le principe ? Tous les quinze jours, des <strong className="text-foreground">professionnels</strong>, anciens préparationnaires, 
                  viennent présenter leur parcours, leur expérience professionnelle et décrire leur métier dans le cadre 
                  de majeures Tech, Environnement, Finance, Droit, Luxe, Conseil...
                </p>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="glass-card rounded-3xl p-8"
            >
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 rounded-xl bg-primary flex items-center justify-center">
                  <Calendar className="w-6 h-6 text-primary-foreground" />
                </div>
                <div>
                  <h3 className="text-xl font-serif font-semibold text-foreground">Format des interventions</h3>
                  <p className="text-foreground/60 text-sm">Pause déjeuner, ~45 minutes</p>
                </div>
              </div>
              
              <div className="space-y-4">
                <div className="flex items-center gap-3 p-3 rounded-xl bg-secondary/50">
                  <Clock className="w-5 h-5 text-primary" />
                  <span className="text-foreground/70">1 à 2 interventions par mois</span>
                </div>
                <div className="flex items-center gap-3 p-3 rounded-xl bg-secondary/50">
                  <Users className="w-5 h-5 text-primary" />
                  <span className="text-foreground/70">Professionnels et anciens préparationnaires</span>
                </div>
                <div className="flex items-center gap-3 p-3 rounded-xl bg-secondary/50">
                  <MessageCircle className="w-5 h-5 text-primary" />
                  <span className="text-foreground/70">Temps d'échange et questions</span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Les Majeures Grid */}
      <section className="py-20 md:py-28">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-3xl mx-auto mb-16"
          >
            <span className="section-subheading">Les différentes majeures</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4 mb-6">
              Explorez vos <span className="text-gradient">centres d'intérêt</span>
            </h2>
            <p className="text-foreground/70 leading-relaxed">
              Six majeures pour découvrir la diversité des parcours qui s'offrent à vous après la prépa ECG.
            </p>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {majeures.map((majeure, index) => (
              <motion.div
                key={majeure.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="glass-card rounded-3xl p-8 hover-lift group"
              >
                <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${majeure.color} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform`}>
                  <majeure.icon className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-2xl font-serif font-semibold text-foreground mb-3">
                  {majeure.title}
                </h3>
                <p className="text-foreground/60 leading-relaxed">
                  {majeure.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Avantages Section */}
      <section className="py-20 md:py-28 bg-secondary/30">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-3xl mx-auto mb-16"
          >
            <span className="section-subheading">Pourquoi les majeures ?</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4 mb-6">
              Se projeter dans <span className="text-gradient">l'avenir</span>
            </h2>
            <p className="text-foreground/70 leading-relaxed">
              Dans la vie, nous savons vite ce que nous ne voulons pas faire, mais beaucoup moins ce que nous voudrions faire. 
              <strong className="text-foreground"> Nous vous y aidons.</strong>
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-8">
            {avantages.map((avantage, index) => (
              <motion.div
                key={avantage.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="flex gap-6"
              >
                <div className="w-14 h-14 rounded-2xl bg-primary flex items-center justify-center flex-shrink-0">
                  <avantage.icon className="w-7 h-7 text-primary-foreground" />
                </div>
                <div>
                  <h3 className="text-xl font-serif font-semibold text-foreground mb-2">
                    {avantage.title}
                  </h3>
                  <p className="text-foreground/60 leading-relaxed">
                    {avantage.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Section Majeure Tech - Mistral */}
      <section className="py-20 md:py-28">
        <div className="container mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-12 items-center max-w-6xl mx-auto">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="rounded-3xl overflow-hidden"
            >
              <div className="relative">
                <img 
                  src={majeureMistral} 
                  alt="Majeure Tech - Mistral AI" 
                  className="w-full object-cover rounded-2xl aspect-square" 
                />
                <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent rounded-2xl" />
                <div className="absolute bottom-0 left-0 right-0 p-6 flex items-end justify-between flex-wrap gap-4">
                  <p className="text-sm text-foreground/80">
                    <strong className="text-primary">Majeure Tech</strong> — 2025
                  </p>
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className="text-xs text-foreground/60 uppercase tracking-wider">Animée par</span>
                    <span className="px-5 py-2.5 bg-background/50 backdrop-blur-sm rounded-full text-lg md:text-xl font-bold text-foreground border border-primary/20">
                      Mistral AI
                    </span>
                    <span className="px-5 py-2.5 bg-background/50 backdrop-blur-sm rounded-full text-lg md:text-xl font-bold text-foreground border border-primary/20">
                      Joko
                    </span>
                    <span className="px-5 py-2.5 bg-background/50 backdrop-blur-sm rounded-full text-lg md:text-xl font-bold text-foreground border border-primary/20">
                      Dust
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <span className="section-subheading">En images</span>
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4 mb-6">
                La <span className="text-gradient">Majeure Tech</span> en action
              </h2>
              <div className="space-y-4 text-foreground/70 leading-relaxed">
                <p>
                  En décembre 2025, nos étudiants ont eu l'honneur d'accueillir des professionnels issus 
                  de trois des startups françaises les plus innovantes : <strong className="text-foreground">Mistral AI</strong>, 
                  <strong className="text-foreground"> Joko</strong> et <strong className="text-foreground"> Dust</strong>.
                </p>
                <p>
                  Ces interventions ont permis de découvrir les coulisses de l'intelligence artificielle, 
                  les défis de l'entrepreneuriat tech en France, et les opportunités de carrière dans 
                  un secteur en pleine transformation.
                </p>
                <p>
                  Un exemple concret de ce que les <strong className="text-primary">Majeures WeiD</strong> peuvent 
                  vous apporter : des rencontres inspirantes avec des acteurs qui façonnent l'avenir.
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Section Cicérons de WeiD */}
      <section className="py-20 md:py-28 bg-secondary/30">
        <div className="container mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-12 items-center max-w-6xl mx-auto">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="order-last lg:order-first"
            >
              <span className="section-subheading">Les Cicérons de WeiD</span>
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4 mb-6">
                <span className="text-gradient">L'art</span> de convaincre
              </h2>
              <div className="space-y-4 text-foreground/70 leading-relaxed">
                <p>
                  Apprendre à convaincre, à structurer sa pensée, à habiter une prise de parole : autant de compétences décisives le jour des oraux, et bien au-delà. C'est tout l'esprit des « <strong className="text-foreground">Cicérons de WeiD</strong> », notre concours d'éloquence interne.
                </p>
                <p>
                  Pour sa deuxième édition, la finale a réuni nos étudiants de première et deuxième année de classe préparatoire autour d'un exercice exigeant : porter une idée, défendre un propos, capter un auditoire. Le niveau des prestations a confirmé tout le chemin parcouru. Bravo à <strong className="text-foreground">Enora</strong>, <strong className="text-foreground">Yannis</strong> et <strong className="text-foreground">Maroussya</strong>, qui composent le podium de cette édition.
                </p>
                <p>
                  Au-delà du classement, ce rendez-vous incarne une conviction que nous portons à <strong className="text-primary">WeiD</strong> : la parole se cultive, se répète et s'affine. Une préparation idéale à la saison des oraux, qui s'ouvre déjà pour nos préparationnaires.
                </p>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="order-first lg:order-last"
            >
              <div className="relative rounded-3xl overflow-hidden">
                <Carousel
                  setApi={setCiceronsApi}
                  plugins={[autoplayRef.current]}
                  opts={{ loop: true }}
                  onMouseEnter={() => autoplayRef.current?.stop()}
                  onMouseLeave={() => autoplayRef.current?.play()}
                >
                  <CarouselContent>
                    {ciceronsPhotos.map((photo, i) => (
                      <CarouselItem key={i}>
                        <img
                          src={photo.src}
                          alt={photo.alt}
                          className="w-full object-cover rounded-2xl aspect-square"
                        />
                      </CarouselItem>
                    ))}
                  </CarouselContent>
                </Carousel>

                {/* Arrows */}
                <button
                  type="button"
                  aria-label="Photo précédente"
                  onClick={() => ciceronsApi?.scrollPrev()}
                  className="absolute left-4 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-background/60 backdrop-blur-sm border border-primary/20 flex items-center justify-center text-foreground hover:bg-background/80 transition"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  aria-label="Photo suivante"
                  onClick={() => ciceronsApi?.scrollNext()}
                  className="absolute right-4 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-background/60 backdrop-blur-sm border border-primary/20 flex items-center justify-center text-foreground hover:bg-background/80 transition"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>

                {/* Dots */}
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 flex items-center gap-2">
                  {ciceronsPhotos.map((_, i) => (
                    <button
                      key={i}
                      type="button"
                      aria-label={`Aller à la photo ${i + 1}`}
                      onClick={() => ciceronsApi?.scrollTo(i)}
                      className={`h-2 rounded-full transition-all ${
                        i === ciceronsIndex
                          ? 'w-6 bg-primary'
                          : 'w-2 bg-foreground/40 hover:bg-foreground/60'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>


      {/* FAQ Section */}
      <section className="py-20 md:py-28">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-3xl mx-auto mb-16"
          >
            <span className="section-subheading">Questions fréquentes</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4 mb-6">
              F.A.Q.
            </h2>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="max-w-3xl mx-auto"
          >
            <Accordion type="single" collapsible className="space-y-4">
              {faqs.map((faq, index) => (
                <AccordionItem 
                  key={index} 
                  value={`item-${index}`}
                  className="glass-card rounded-2xl px-6 border-none"
                >
                  <AccordionTrigger className="text-left font-serif text-lg hover:no-underline py-6">
                    {faq.question}
                  </AccordionTrigger>
                  <AccordionContent className="text-foreground/70 leading-relaxed pb-6">
                    {faq.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </motion.div>
        </div>
      </section>

      {/* CTA Programme Officiel */}
      <section className="py-16">
        <div className="container mx-auto px-6">
          <ProgrammeOfficielCTA program="ecg" />
        </div>
      </section>

      <CTASection />
      <Footer />
    </main>
  );
};

export default PrepaECGMajeures;
