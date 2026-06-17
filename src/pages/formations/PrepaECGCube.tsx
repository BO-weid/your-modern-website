import { motion } from 'framer-motion';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { CTASection } from '@/components/CTASection';
import { PrepaECGSubNav } from '@/components/FormationSubNav';
import { PageHero } from '@/components/PageHero';
import { Button } from '@/components/ui/button';
import { StudentResultCard } from '@/components/StudentResultCard';
import { useKhubeResults } from '@/hooks/useStudentResults';
import { 
  GraduationCap, Users, Trophy, Target, CheckCircle, ArrowRight, 
  Star, BookOpen, MessageCircle, Clock, TrendingUp, Award, Zap, Loader2
} from 'lucide-react';
import { Link } from 'react-router-dom';
import campusWorking3 from '@/assets/campus-working-3.jpg';
import campusWorking4 from '@/assets/campus-working-4.jpg';
import mathematiquesTableauVert from '@/assets/mathematiques-tableau-vert.jpg';
import { khubeProgressions, khubeMathsAppro, KHUBE_MAX_EFFECTIF, KHUBE_PROGRESSION_NOTE } from '@/data/khubeStats';
import { orderByName, KHUBE_ORDER } from '@/lib/studentOrder';

// Trajectoires d'admissibilité 2026 (docx « Khûbe commando », initiales)
const trajectoires2026 = [
  { initiale: 'A.', ecole: 'admissible ESCP', gains: '+12 maths I · +6 maths II · +2 géopolitique HEC' },
  { initiale: 'R.', ecole: 'admissible HEC', gains: '+11 maths I · +5 maths II · +4 géopolitique HEC' },
  { initiale: 'S.', ecole: 'admissible HEC', gains: '+11 maths II · +9,5 maths I · +7 L&P · +4 ESH' },
  { initiale: 'M.', ecole: 'admissible HEC', gains: '+10 maths I · +7 L&P · +7 espagnol · +6 synthèse' },
  { initiale: 'L.', ecole: 'admissible ESSEC', gains: '+9 maths I · +6 et +5 en philo' },
  { initiale: 'E-M.', ecole: 'admissible ESSEC', gains: '+6 maths II ESSEC · +5 L&P · +3 anglais' },
];

const avantages = [
  {
    icon: Users,
    title: 'Effectif ultra-réduit',
    description: "Maximum 20 étudiants pour garantir un suivi personnalisé et une attention individuelle de chaque professeur.",
  },
  {
    icon: Target,
    title: 'Programme ciblé',
    description: "Un programme entièrement repensé pour combler les lacunes identifiées et renforcer les points forts de chaque étudiant.",
  },
  {
    icon: MessageCircle,
    title: 'Coaching individuel',
    description: "Entretiens réguliers avec le directeur pédagogique pour ajuster la stratégie et maintenir la motivation.",
  },
  {
    icon: TrendingUp,
    title: 'Une progression réelle',
    description: "Des méthodes éprouvées : nos khûbes 2026 ont gagné en moyenne +7 points en maths approfondies à l'épreuve parisienne (ESSEC/HEC).",
  },
];

const temoignagesKhube = [
  {
    quote: "J'ai choisi de khûber à WeiD en prépa ECG et je n'aurais pas pu être plus satisfaite de la formation que j'y ai reçue ! Simon Chaussende et David Colle, les deux fondateurs de WeiD sont véritablement passionnés par leur travail, et cela se ressent. Nous avons été accompagnés de A à Z, de la préparation des écrits aux oraux, le tout avec un suivi psychologique essentiel en prépa mais trop souvent négligé ailleurs. Grâce à WeiD j'ai intégré le top 3 !",
    author: "Carla Filippi",
    ecole: "Intégrée ESCP",
    annee: "Khûbe 2025",
  },
  {
    quote: "Aucun regret, j'étais ravie d'être là cette année et si c'était à refaire je recommencerais. WeiD m'a permis d'intégrer l'Essec. Chez WeiD, j'ai beaucoup apprécié les effectifs réduits dans les classes, l'ambiance de très saine compétition et tournée vers l'entraide ainsi que le dévouement des professeurs.",
    author: "Jeanne Février",
    ecole: "Intégrée ESSEC",
    annee: "Khûbe 2024",
  },
  {
    quote: "WeiD c'est : un super enseignement grâce à d'excellents professeurs, un effectif réduit qui permet aux élèves de mieux apprendre et comprendre. C'est une super prépa et je suis content d'avoir été élève à Weid. Les petits effectifs, les locaux ouverts 24/24h et l'engagement des professeurs ont été les éléments les plus marquants.",
    author: "Benjamin Mephon",
    ecole: "Intégré ESSEC",
    annee: "Khûbe 2024",
  },
  {
    quote: "Mon plus grand progrès cette année fut en maths grâce à Monsieur Matterra. Toujours souriant et blagueur dès 8h du matin, il n'hésitera pas à prendre son temps sur un point du cours qui bloque, pour être sûr que nous suivons tous en même temps : personne n'est laissé derrière. Je dois en partie mon admissibilité à l'ESSEC à lui.",
    author: "Jaime Carneiro",
    ecole: "Intégré ESSEC",
    annee: "Khûbe 2025",
  },
  {
    quote: "Monsieur Matterra rend accessible à tous les mathématiques, matière essentielle en prépa. Son approche ludique et instructive permet à tous les élèves de comprendre et aborder les maths, et m'a permis de prendre confiance en moi face aux sujets.",
    author: "Lazare Hochet-Raab",
    ecole: "Intégré ESSEC",
    annee: "Khûbe 2025",
  },
  {
    quote: "WeiD a changé beaucoup de choses dans mon parcours dans le monde de la prépa. Au-delà des originalités proposées, la prépa se démarque par sa rigueur et sa bienveillance sincère. Un grand merci à tous les professeurs et l'équipe pédagogique pour cette superbe année qui a tout changé dans ma conception de la classe préparatoire.",
    author: "Roman Blanchard",
    ecole: "Intégré EDHEC",
    annee: "Khûbe 2025",
  },
  {
    quote: "Parmi les rencontres marquantes de mon année de khûbe chez WeiD, celle avec Monsieur Saadoun a été déterminante. C'est un enseignant passionné, profondément investi dans la réussite de ses étudiants, qui ne se contente pas de 'faire cours', mais qui accompagne, motive et pousse chacun à se dépasser.",
    author: "Farah Benamer",
    ecole: "Étudiante",
    annee: "Khûbe 2025",
  },
];

const pedagogie = [
  {
    title: 'Diagnostic approfondi',
    desc: "Analyse détaillée des copies de concours pour identifier précisément les axes d'amélioration.",
    icon: Target,
  },
  {
    title: 'Plan de progression personnalisé',
    desc: "Chaque étudiant bénéficie d'un programme sur mesure adapté à ses objectifs et ses besoins.",
    icon: BookOpen,
  },
  {
    title: 'Préparation intensive aux oraux',
    desc: "Simulations régulières avec des jurys composés de professionnels et d'anciens admis.",
    icon: MessageCircle,
  },
  {
    title: 'Suivi psychologique',
    desc: "Accompagnement pour gérer la pression et transformer l'échec en moteur de réussite.",
    icon: Star,
  },
];

const PrepaECGCube = () => {
  const { data: khubeResults, isLoading } = useKhubeResults(true);
  const orderedKhubes = orderByName(khubeResults ?? [], KHUBE_ORDER);

  return (
    <main className="min-h-screen bg-background">
      <Navbar />
      <PrepaECGSubNav />
      
      {/* Hero Section */}
      <PageHero
        images={[mathematiquesTableauVert]}
        breadcrumb={{ label: 'Retour à la Prépa ECG', href: '/formations/prepa-ecg' }}
        badge="Année de khûbe"
        badgeIcon={<Zap className="w-8 h-8 text-background" />}
        title="La classe de"
        titleHighlight="Khûbe"
        subtitle="Transformer une déception en tremplin vers les meilleures écoles."
        description="Notre pédagogie spécifique pour les étudiants qui souhaitent retenter leur chance avec un accompagnement sur-mesure et des résultats prouvés."
        primaryAction={{ label: 'Candidater en khûbe', href: '/candidature' }}
        secondaryAction={{ label: 'Être rappelé', href: 'https://calendly.com/simon-chaussende/rdv', external: true }}
        minHeight="min-h-[55vh]"
        overlayOpacity={45}
        centered
      />

      {/* Stats rapides */}
      <section className="py-16 bg-secondary/30">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-3 gap-8 max-w-3xl mx-auto">
            {[
              { value: String(KHUBE_MAX_EFFECTIF), label: 'étudiants maximum', icon: Users },
              { value: '100%', label: 'suivi personnalisé', icon: Target },
              { value: '+7', label: 'points en maths (appro, 2026)', icon: Award },
            ].map((stat, index) => (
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
                <div className="text-3xl md:text-4xl font-serif font-bold text-gradient mb-2">
                  {stat.value}
                </div>
                <div className="text-foreground/60 text-sm">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Section Progression */}
      <section className="py-20 md:py-28 bg-secondary">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-4xl mx-auto mb-12"
          >
            <span className="section-subheading">Résultats prouvés</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4">
              Progression des étudiants <span className="text-gradient">entre la 2ème année et la khûbe</span>
            </h2>
          </motion.div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 md:gap-6">
            {khubeProgressions.map((stat, index) => (
              <motion.div
                key={stat.key}
                initial={{ opacity: 0, y: 30, scale: 0.9 }}
                whileInView={{ opacity: 1, y: 0, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="glass-card p-6 md:p-8 rounded-2xl text-center hover-lift"
              >
                <div className="text-3xl md:text-4xl lg:text-5xl font-serif font-bold text-primary mb-2">
                  {stat.value}
                </div>
                <div className="text-xs md:text-sm text-foreground/60 mb-1">
                  points · {stat.period}
                </div>
                <div className="text-sm md:text-base font-semibold text-foreground">
                  {stat.label}
                </div>
              </motion.div>
            ))}
          </div>

          <p className="text-center text-xs text-foreground/50 max-w-2xl mx-auto mt-8">
            {KHUBE_PROGRESSION_NOTE}
          </p>
        </div>
      </section>

      {/* Trajectoires d'admissibilité 2026 */}
      <section className="py-20 md:py-28 bg-background">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-3xl mx-auto mb-12"
          >
            <span className="section-subheading">Khûbe commando</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4 mb-4">
              Quelques <span className="text-gradient">trajectoires d'admissibilité 2026</span>
            </h2>
            <p className="text-foreground/70 leading-relaxed">
              Des parcours réels, mesurés en points gagnés entre la 2e année et la khûbe.
            </p>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {trajectoires2026.map((t, index) => (
              <motion.div
                key={t.initiale + t.ecole}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.08 }}
                className="glass-card p-6 rounded-2xl flex items-start gap-4"
              >
                <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <span className="text-lg font-serif font-bold text-primary">{t.initiale}</span>
                </div>
                <div>
                  <p className="font-semibold text-primary mb-1">{t.ecole}</p>
                  <p className="text-sm text-foreground/70 leading-snug">{t.gains}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-20 md:py-28">
        <div className="container mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <span className="section-subheading">Notre philosophie</span>
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4 mb-6">
                La khûbe : une <span className="text-gradient">opportunité</span>, pas un échec
              </h2>
              <div className="space-y-4 text-foreground/70 leading-relaxed">
                <p>
                  Chez WeiD, nous considérons l'année de khûbe comme une <strong className="text-foreground">chance unique</strong> 
                  de progresser et d'atteindre des écoles initialement hors de portée. Notre expérience montre que 
                  les étudiants qui choisissent de khûber avec la bonne méthode obtiennent des résultats exceptionnels.
                </p>
                <p>
                  Notre approche repose sur un principe simple : <strong className="text-primary">ne pas refaire la même année</strong>. 
                  Nous analysons en profondeur les copies de concours, identifions les lacunes méthodologiques 
                  et construisons un programme entièrement personnalisé.
                </p>
                <p>
                  L'effectif volontairement réduit de notre classe khûbe permet un accompagnement 
                  que <strong className="text-foreground">peu de prépas peuvent offrir</strong> : chaque professeur connaît 
                  les forces et faiblesses de chaque étudiant.
                </p>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="relative"
            >
              <div className="relative h-80 rounded-3xl overflow-hidden mb-6">
                <img src={campusWorking3} alt="Étudiants en travail intensif" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-background/60 to-transparent" />
                <p className="absolute bottom-4 left-4 text-foreground/90 font-medium">
                  Étudiants de deuxième et troisième année lors du concours blanc de rentrée
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* La nouvelle classe de khûbe 2026-27 */}
      <section className="py-20 md:py-28 bg-secondary/30">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-3xl mx-auto mb-12"
          >
            <span className="section-subheading">2026-27</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4 mb-4">
              La nouvelle <span className="text-gradient">classe de khûbe</span>
            </h2>
            <p className="text-foreground/70 leading-relaxed">
              Une khûbe « commando » : {KHUBE_MAX_EFFECTIF} étudiants maximum, un programme qui
              traite chaque matière pour ce qu'elle est — consolidation là où il faut, classe
              « étoile » là où on vise le sommet.
            </p>
          </motion.div>

          {/* Diptyque nouveau carré / machine de guerre */}
          <div className="grid md:grid-cols-2 gap-6 max-w-4xl mx-auto mb-10">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="glass-card p-8 rounded-3xl"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center">
                  <BookOpen className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-lg font-serif font-bold text-foreground">Comme un nouveau carré</h3>
              </div>
              <p className="text-foreground/70 leading-relaxed text-sm">
                Dans les matières à consolider, on reprend les bases avec l'humilité d'un
                nouveau départ : remise à niveau ciblée, méthode, et entraînement régulier.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="glass-card p-8 rounded-3xl"
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-11 h-11 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Zap className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-lg font-serif font-bold text-foreground">Comme une machine de guerre</h3>
              </div>
              <p className="text-foreground/70 leading-relaxed text-sm">
                Dans les matières fortes, cours en classe « étoile » : largement bâtis sur de
                vrais sujets de concours, avec corrections individualisées — pour viser le haut du panier.
              </p>
            </motion.div>
          </div>

          <div className="grid grid-cols-3 gap-4 max-w-3xl mx-auto">
            {[
              { value: String(KHUBE_MAX_EFFECTIF), label: 'étudiants maximum' },
              { value: '3', label: 'concours blancs en carré/khûbe' },
              { value: '100%', label: 'suivi individualisé' },
            ].map((s) => (
              <div key={s.label} className="text-center p-5 rounded-2xl bg-white border border-border">
                <div className="text-3xl md:text-4xl font-display font-extrabold text-primary tabular-nums leading-none mb-2">
                  {s.value}
                </div>
                <p className="text-xs text-foreground/60 leading-snug">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pédagogie spécifique */}
      <section className="py-20 md:py-28 bg-secondary/30">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-3xl mx-auto mb-16"
          >
            <span className="section-subheading">Méthode WeiD</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4 mb-6">
              Une pédagogie <span className="text-gradient">spécifique</span>
            </h2>
            <p className="text-foreground/70">
              Notre programme khûbe est construit autour de quatre piliers fondamentaux 
              pour maximiser vos chances de réussite.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {pedagogie.map((item, index) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="glass-card p-6 rounded-2xl hover-lift"
              >
                <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                  <item.icon className="w-7 h-7 text-primary" />
                </div>
                <h3 className="text-lg font-serif font-semibold text-foreground mb-3">
                  {item.title}
                </h3>
                <p className="text-foreground/60 text-sm leading-relaxed">
                  {item.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Avantages */}
      <section className="py-20 md:py-28">
        <div className="container mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <span className="section-subheading">Pourquoi WeiD ?</span>
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4 mb-6">
                Les avantages de notre <span className="text-gradient">classe khûbe</span>
              </h2>
              
              <div className="space-y-6">
                {avantages.map((avantage, index) => (
                  <motion.div
                    key={avantage.title}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                    className="flex gap-4"
                  >
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <avantage.icon className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-foreground mb-1">{avantage.title}</h3>
                      <p className="text-foreground/60 text-sm">{avantage.description}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <div className="relative h-72 rounded-3xl overflow-hidden mb-6">
                <img src={campusWorking4} alt="Cours intensif" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-background/60 to-transparent" />
              </div>
              <div className="glass-card rounded-3xl p-8">
                <h3 className="text-xl font-serif font-semibold text-foreground mb-4">
                  Candidature khûbe
                </h3>
                <p className="text-foreground/70 mb-6">
                  Les candidatures pour la classe khûbe sont ouvertes dès la publication des résultats. 
                  Un entretien approfondi permet d'évaluer votre motivation et de construire ensemble votre stratégie.
                </p>
                <Button className="rounded-full w-full" asChild>
                  <a href="https://calendly.com/simon-chaussende/rdv" target="_blank" rel="noopener noreferrer">
                    Prendre rendez-vous
                  </a>
                </Button>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Nos Khûbes - Résultats dynamiques */}
      <section className="py-20 md:py-28 bg-secondary/30">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-3xl mx-auto mb-16"
          >
            <span className="section-subheading">Nos khûbes</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4 mb-6">
              Ils ont <span className="text-gradient">progressé</span> avec WeiD
            </h2>
            <p className="text-foreground/70">
              Des progressions remarquables qui démontrent l'efficacité de notre méthode.
            </p>
          </motion.div>

          {isLoading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="w-8 h-8 text-primary animate-spin" />
            </div>
          ) : (
            <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto mb-12">
              {orderedKhubes.slice(0, 6).map((student, index, list) => (
                <div
                  key={student.id}
                  className={list.length === 4 && index === 3 ? 'md:col-start-2' : ''}
                >
                  <StudentResultCard student={student} index={index} variant="khube" />
                </div>
              ))}
            </div>
          )}

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center"
          >
            <Button size="lg" className="rounded-full" asChild>
              <Link to="/formations/prepa-ecg/resultats">
                <Trophy className="w-5 h-5 mr-2" />
                Voir tous les résultats
              </Link>
            </Button>
          </motion.div>
        </div>
      </section>

      {/* Témoignage vidéo */}
      <section className="py-20 md:py-28 bg-secondary/30">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-3xl mx-auto mb-12"
          >
            <span className="section-subheading">Témoignage vidéo</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4 mb-4">
              Jaimé, intégré à l'<span className="text-gradient">ESSEC</span> après sa khûbe
            </h2>
            <p className="text-foreground/70">
              Découvrez le parcours de Jaimé, qui a choisi de khûber chez WeiD pour atteindre son objectif.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="max-w-4xl mx-auto"
          >
            <div className="relative aspect-video rounded-3xl overflow-hidden shadow-2xl">
              <iframe
                src="https://www.youtube.com/embed/V1s82RpT_PQ?start=991"
                title="Témoignage de Jaimé - Khûbe WeiD"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="absolute inset-0 w-full h-full"
              />
            </div>
          </motion.div>
        </div>
      </section>

      {/* Témoignages */}
      <section className="py-20 md:py-28">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-3xl mx-auto mb-16"
          >
            <span className="section-subheading">Témoignages</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4 mb-6">
              Ils ont <span className="text-gradient">khûbé</span> chez WeiD
            </h2>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {temoignagesKhube.slice(0, 6).map((temoignage, index) => (
              <motion.div
                key={temoignage.author}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.15 }}
                className="glass-card rounded-3xl p-8"
              >
                <div className="flex items-center gap-2 mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-primary text-primary" />
                  ))}
                </div>
                <blockquote className="text-foreground/80 italic mb-6 leading-relaxed">
                  "{temoignage.quote}"
                </blockquote>
                <div>
                  <p className="font-semibold text-foreground">{temoignage.author}</p>
                  <p className="text-primary text-sm">{temoignage.ecole}</p>
                  <p className="text-foreground/50 text-xs">{temoignage.annee}</p>
                </div>
              </motion.div>
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mt-12"
          >
            <Button variant="outline" className="rounded-full" asChild>
              <Link to="/temoignages">
                Voir tous les témoignages
              </Link>
            </Button>
          </motion.div>
        </div>
      </section>

      {/* CTA Final */}
      <section className="py-20 md:py-28 bg-gradient-to-br from-primary/10 via-background to-gold/5">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-3xl mx-auto"
          >
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-6">
              Prêt à transformer votre <span className="text-gradient">parcours</span> ?
            </h2>
            <p className="text-foreground/70 leading-relaxed mb-8">
              Prenez rendez-vous avec notre équipe pédagogique pour discuter de votre projet 
              et découvrir comment notre classe khûbe peut vous aider à atteindre vos objectifs.
            </p>
            <div className="flex flex-wrap gap-4 justify-center">
              <Button size="lg" className="rounded-full" asChild>
                <Link to="/candidature">Candidater maintenant</Link>
              </Button>
              <Button size="lg" variant="outline" className="rounded-full" asChild>
                <a href="https://calendly.com/simon-chaussende/rdv" target="_blank" rel="noopener noreferrer">
                  Être rappelé
                </a>
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      <Footer />
    </main>
  );
};

export default PrepaECGCube;