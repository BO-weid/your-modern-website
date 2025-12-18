import { motion } from "framer-motion";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CTASection } from "@/components/CTASection";
import { BookOpen, Users, Target, Lightbulb, Heart, GraduationCap } from "lucide-react";
import campusStudy from "@/assets/campus-study-girl.jpg";
import talentsPedagogy1 from "@/assets/talents-pedagogy-1.jpg";
import talentsPedagogy2 from "@/assets/talents-pedagogy-2.jpg";

const VisionPedagogique = () => {
  const pillars = [
    {
      icon: Users,
      title: "Effectifs réduits",
      description: "Des classes à taille humaine (15-20 élèves maximum) pour un accompagnement personnalisé et une attention particulière à chaque étudiant."
    },
    {
      icon: Target,
      title: "Excellence académique",
      description: "Un corps professoral d'exception, composé d'agrégés et de normaliens passionnés par la transmission du savoir."
    },
    {
      icon: Heart,
      title: "Bienveillance exigeante",
      description: "Un environnement où l'exigence s'accompagne toujours de bienveillance, favorisant l'épanouissement et la confiance en soi."
    },
    {
      icon: Lightbulb,
      title: "Pédagogie innovante",
      description: "Des méthodes pédagogiques modernes et éprouvées, alliant cours magistraux, travaux dirigés et coaching personnalisé."
    },
    {
      icon: BookOpen,
      title: "Suivi individualisé",
      description: "Des entretiens réguliers avec chaque étudiant, des colles hebdomadaires et un accompagnement constant vers la réussite."
    },
    {
      icon: GraduationCap,
      title: "Préparation aux concours",
      description: "Une préparation intensive et méthodique aux concours des Grandes Écoles, avec un taux de réussite exceptionnel."
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      {/* Hero Section */}
      <section className="relative min-h-[60vh] flex items-center justify-center overflow-hidden pt-20">
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${campusStudy})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background/80 via-background/50 to-background" />
        
        <div className="relative z-10 container mx-auto px-6 text-center">
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-4xl md:text-6xl font-serif font-bold text-foreground mb-6"
          >
            Notre Vision <span className="text-primary">Pédagogique</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-xl text-muted-foreground max-w-3xl mx-auto"
          >
            Former les leaders de demain avec exigence et bienveillance
          </motion.p>
        </div>
      </section>

      {/* Philosophy Section */}
      <section className="py-20 bg-card/30">
        <div className="container mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-6">
                Une philosophie centrée sur l'<span className="text-primary">étudiant</span>
              </h2>
              <p className="text-muted-foreground mb-4 leading-relaxed">
                Chez WeiD, nous croyons que chaque étudiant possède un potentiel unique qui ne demande qu'à s'exprimer. Notre rôle est de créer les conditions optimales pour que ce potentiel se révèle et se développe.
              </p>
              <p className="text-muted-foreground mb-4 leading-relaxed">
                Notre approche pédagogique repose sur un équilibre subtil entre exigence académique et accompagnement humain. Nous refusons la prépa "usine" au profit d'un environnement où chaque étudiant est connu, reconnu et soutenu.
              </p>
              <p className="text-muted-foreground leading-relaxed">
                Les classes à effectifs réduits permettent à nos professeurs de s'adapter au rythme et aux besoins de chacun, tout en maintenant un niveau d'excellence qui prépare efficacement aux concours les plus sélectifs.
              </p>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="relative"
            >
              <img
                src={talentsPedagogy1}
                alt="Pédagogie WeiD"
                className="rounded-2xl shadow-2xl w-full"
              />
              <div className="absolute -bottom-6 -left-6 bg-primary text-primary-foreground p-6 rounded-xl shadow-xl">
                <p className="text-3xl font-bold">15-20</p>
                <p className="text-sm">élèves par classe</p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Pillars Section */}
      <section className="py-20">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-4">
              Les piliers de notre <span className="text-primary">pédagogie</span>
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Six principes fondamentaux qui guident notre action au quotidien
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {pillars.map((pillar, index) => (
              <motion.div
                key={pillar.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="bg-card rounded-xl p-6 border border-border/50 hover:border-primary/30 transition-all group"
              >
                <div className="w-14 h-14 bg-primary/10 rounded-xl flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                  <pillar.icon className="w-7 h-7 text-primary" />
                </div>
                <h3 className="text-xl font-semibold text-foreground mb-3">{pillar.title}</h3>
                <p className="text-muted-foreground">{pillar.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Method Section */}
      <section className="py-20 bg-card/30">
        <div className="container mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="order-2 lg:order-1"
            >
              <img
                src={talentsPedagogy2}
                alt="Méthode WeiD"
                className="rounded-2xl shadow-2xl w-full"
              />
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="order-1 lg:order-2"
            >
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-6">
                La méthode <span className="text-primary">WeiD</span>
              </h2>
              <div className="space-y-4">
                <div className="flex gap-4">
                  <div className="w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center flex-shrink-0 font-bold">1</div>
                  <div>
                    <h4 className="font-semibold text-foreground mb-1">Diagnostic initial</h4>
                    <p className="text-muted-foreground text-sm">Évaluation complète du niveau et des objectifs de chaque étudiant pour personnaliser le parcours.</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center flex-shrink-0 font-bold">2</div>
                  <div>
                    <h4 className="font-semibold text-foreground mb-1">Cours et khôlles</h4>
                    <p className="text-muted-foreground text-sm">Enseignement intensif combinant cours magistraux, travaux dirigés et interrogations orales régulières.</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center flex-shrink-0 font-bold">3</div>
                  <div>
                    <h4 className="font-semibold text-foreground mb-1">Suivi personnalisé</h4>
                    <p className="text-muted-foreground text-sm">Entretiens individuels réguliers pour ajuster la stratégie et maintenir la motivation.</p>
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center flex-shrink-0 font-bold">4</div>
                  <div>
                    <h4 className="font-semibold text-foreground mb-1">Préparation aux concours</h4>
                    <p className="text-muted-foreground text-sm">Concours blancs, simulations d'oraux et coaching mental pour être prêt le jour J.</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <CTASection />
      <Footer />
    </div>
  );
};

export default VisionPedagogique;
