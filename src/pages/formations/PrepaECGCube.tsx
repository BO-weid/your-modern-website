import { motion } from 'framer-motion';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { CTASection } from '@/components/CTASection';
import { PrepaECGSubNav } from '@/components/FormationSubNav';
import { Button } from '@/components/ui/button';
import { 
  GraduationCap, Users, Trophy, Target, CheckCircle, ArrowRight, 
  Star, BookOpen, MessageCircle, Clock, TrendingUp, Award, Zap
} from 'lucide-react';
import { Link } from 'react-router-dom';
import campusWorking2 from '@/assets/campus-working-2.jpg';
import campusBlackboard2 from '@/assets/campus-blackboard-2.jpg';

const resultats = [
  { ecole: 'HEC Paris', admis: 3, icon: '🏆' },
  { ecole: 'ESSEC', admis: 4, icon: '🥇' },
  { ecole: 'ESCP', admis: 5, icon: '🥈' },
  { ecole: 'EM Lyon', admis: 3, icon: '🏅' },
  { ecole: 'EDHEC', admis: 2, icon: '🎖️' },
];

const avantages = [
  {
    icon: Users,
    title: 'Effectif ultra-réduit',
    description: "Maximum 15 étudiants pour garantir un suivi personnalisé et une attention individuelle de chaque professeur.",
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
    title: 'Progression garantie',
    description: "Méthodes éprouvées qui ont permis à nos cubes de gagner en moyenne 2 à 3 rangs dans les classements.",
  },
];

const temoignages = [
  {
    quote: "Après une première tentative décevante, WeiD m'a permis de comprendre mes erreurs et d'intégrer HEC. Le suivi personnalisé a fait toute la différence.",
    author: "Thomas M.",
    ecole: "Intégré HEC Paris",
    annee: "Cube 2024",
  },
  {
    quote: "La méthode WeiD pour les cubes est unique : on ne refait pas la même année, on construit une vraie stratégie de progression.",
    author: "Marine L.",
    ecole: "Intégrée ESSEC",
    annee: "Cube 2024",
  },
  {
    quote: "Les professeurs connaissent parfaitement les attentes des jurys. Leur expertise m'a permis de passer de l'EM Lyon à l'ESCP.",
    author: "Alexandre D.",
    ecole: "Intégré ESCP",
    annee: "Cube 2024",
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
  return (
    <main className="min-h-screen bg-background">
      <Navbar />
      <PrepaECGSubNav />
      
      {/* Hero Section */}
      <section className="relative pt-12 pb-20 md:pt-16 md:pb-28 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-background to-gold/5" />
        <div className="absolute top-20 right-0 w-96 h-96 bg-primary/20 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-72 h-72 bg-gold/20 rounded-full blur-3xl" />
        
        <div className="container mx-auto px-6 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-4xl"
          >
            <Link to="/formations/prepa-ecg" className="inline-flex items-center gap-2 text-primary hover:text-primary/80 transition-colors mb-6">
              <ArrowRight className="w-4 h-4 rotate-180" />
              Retour à la Prépa ECG
            </Link>
            
            <div className="flex items-center gap-4 mb-6">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-gold-light flex items-center justify-center">
                <Zap className="w-8 h-8 text-background" />
              </div>
              <span className="px-4 py-2 rounded-full text-sm font-semibold bg-gradient-to-r from-primary to-gold-light text-background">
                Année de cube
              </span>
            </div>
            
            <h1 className="text-4xl md:text-6xl font-serif font-bold text-foreground mb-6">
              La classe <span className="text-gradient">Cube</span>
            </h1>
            
            <p className="text-xl md:text-2xl text-foreground/70 leading-relaxed mb-4">
              Transformer une déception en tremplin vers les meilleures écoles.
            </p>
            <p className="text-lg text-foreground/60 leading-relaxed mb-8">
              Notre pédagogie spécifique pour les étudiants qui souhaitent retenter leur chance 
              avec un accompagnement sur-mesure et des résultats prouvés.
            </p>
            
            <div className="flex flex-wrap gap-4">
              <Button size="lg" className="rounded-full">
                Candidater en cube
              </Button>
              <Button size="lg" variant="outline" className="rounded-full">
                Être rappelé
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats rapides */}
      <section className="py-16 bg-secondary/30">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { value: '15', label: 'étudiants maximum', icon: Users },
              { value: '90%', label: 'de progression au Top 5', icon: TrendingUp },
              { value: '100%', label: 'suivi personnalisé', icon: Target },
              { value: '3+', label: "rangs gagnés en moyenne", icon: Award },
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

      {/* Notre philosophie */}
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
                Le cube : une <span className="text-gradient">opportunité</span>, pas un échec
              </h2>
              <div className="space-y-4 text-foreground/70 leading-relaxed">
                <p>
                  Chez WeiD, nous considérons l'année de cube comme une <strong className="text-foreground">chance unique</strong> 
                  de progresser et d'atteindre des écoles initialement hors de portée. Notre expérience montre que 
                  les étudiants qui choisissent de cuber avec la bonne méthode obtiennent des résultats exceptionnels.
                </p>
                <p>
                  Notre approche repose sur un principe simple : <strong className="text-primary">ne pas refaire la même année</strong>. 
                  Nous analysons en profondeur les copies de concours, identifions les lacunes méthodologiques 
                  et construisons un programme entièrement personnalisé.
                </p>
                <p>
                  L'effectif volontairement réduit de notre classe cube permet un accompagnement 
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
                <img src={campusWorking2} alt="Étudiants en travail intensif" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-background/60 to-transparent" />
                <p className="absolute bottom-4 left-4 text-foreground/90 font-medium">
                  Un accompagnement sur-mesure pour chaque étudiant
                </p>
              </div>
            </motion.div>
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
              Notre programme cube est construit autour de quatre piliers fondamentaux 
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
                Les avantages de notre <span className="text-gradient">classe cube</span>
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
                <img src={campusBlackboard2} alt="Cours intensif" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-background/60 to-transparent" />
              </div>
              <div className="glass-card rounded-3xl p-8">
                <h3 className="text-xl font-serif font-semibold text-foreground mb-4">
                  Candidature cube
                </h3>
                <p className="text-foreground/70 mb-6">
                  Les candidatures pour la classe cube sont ouvertes dès la publication des résultats. 
                  Un entretien approfondi permet d'évaluer votre motivation et de construire ensemble votre stratégie.
                </p>
                <Button className="rounded-full w-full">
                  Prendre rendez-vous
                </Button>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Résultats */}
      <section className="py-20 md:py-28 bg-secondary/30">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-3xl mx-auto mb-16"
          >
            <span className="section-subheading">Résultats 2024</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4 mb-6">
              Nos cubes <span className="text-gradient">intègrent</span>
            </h2>
            <p className="text-foreground/70">
              Les résultats de notre dernière promotion de cubes démontrent l'efficacité de notre méthode.
            </p>
          </motion.div>

          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 max-w-4xl mx-auto mb-12">
            {resultats.map((resultat, index) => (
              <motion.div
                key={resultat.ecole}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="glass-card rounded-2xl p-6 text-center hover-lift"
              >
                <span className="text-3xl mb-2 block">{resultat.icon}</span>
                <div className="text-3xl font-serif font-bold text-gradient mb-1">
                  {resultat.admis}
                </div>
                <p className="text-foreground/70 text-sm font-medium">{resultat.ecole}</p>
              </motion.div>
            ))}
          </div>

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
              Ils ont <span className="text-gradient">cubé</span> chez WeiD
            </h2>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {temoignages.map((temoignage, index) => (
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
              et découvrir comment notre classe cube peut vous aider à atteindre vos objectifs.
            </p>
            <div className="flex flex-wrap gap-4 justify-center">
              <Button size="lg" className="rounded-full">
                Candidater maintenant
              </Button>
              <Button size="lg" variant="outline" className="rounded-full">
                Télécharger la brochure cube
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