import { motion } from "framer-motion";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { GraduationCap, Atom, Calculator, Code, Beaker } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

const colleges = [
  {
    name: "Mathématiques",
    icon: Calculator,
    color: "primary",
    professors: [
      {
        name: "Philippe Gallic",
        title: "Professeur de Mathématiques",
        bio: "Professeur expérimenté, il enseigne également en prépa ECG. Son expertise transversale enrichit sa pédagogie.",
      },
      {
        name: "Ambroise Soubrier",
        title: "Professeur de Mathématiques",
        bio: "Créateur d'une chaîne YouTube de référence en mathématiques, il allie pédagogie moderne et rigueur académique.",
      },
    ]
  },
  {
    name: "Physique",
    icon: Atom,
    color: "accent",
    professors: [
      {
        name: "Équipe Physique",
        title: "Collège de Physique",
        bio: "Des professeurs sélectionnés pour leur excellence pédagogique et leur capacité à transmettre leur passion pour la physique.",
      },
    ]
  },
  {
    name: "Sciences de l'Ingénieur",
    icon: Code,
    color: "primary",
    professors: [
      {
        name: "Gabriel Koutchinsky",
        title: "Professeur d'Informatique & Python",
        bio: "Diplômé d'HEC et data scientist, il apporte une vision pratique et professionnelle de l'informatique.",
      },
    ]
  },
  {
    name: "Chimie",
    icon: Beaker,
    color: "accent",
    professors: [
      {
        name: "Équipe Chimie",
        title: "Collège de Chimie",
        bio: "Une équipe dédiée à l'excellence en chimie, préparant les étudiants aux concours les plus exigeants.",
      },
    ]
  },
];

const PrepaMPSIProfesseurs = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      {/* Hero Section */}
      <section className="relative min-h-[50vh] flex items-center justify-center bg-gradient-to-br from-accent/10 via-background to-primary/10">
        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-5" />
        <div className="container mx-auto px-4 py-32 text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center justify-center gap-2 mb-4"
          >
            <Link to="/formations/prepa-mpsi" className="text-primary hover:underline">
              WeiD Prépa MPSI/MP2I
            </Link>
            <span className="text-muted-foreground">/</span>
            <span className="text-muted-foreground">Équipe pédagogique</span>
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-4xl md:text-6xl font-serif font-bold text-foreground mb-6"
          >
            L'équipe pédagogique
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-xl text-muted-foreground max-w-3xl mx-auto"
          >
            Des professeurs passionnés et expérimentés pour vous accompagner vers les meilleures écoles d'ingénieurs.
          </motion.p>
        </div>
      </section>

      {/* Approche pédagogique */}
      <section className="py-20 bg-card/50">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-8">Notre approche</h2>
              
              <div className="prose prose-lg max-w-none text-muted-foreground space-y-6">
                <p>
                  La prépa scientifique WeiD bénéficie de la même philosophie que la prépa ECG : 
                  <strong className="text-foreground"> des effectifs réduits</strong>, 
                  <strong className="text-foreground"> un suivi personnalisé</strong> et 
                  <strong className="text-foreground"> des professeurs d'exception</strong>.
                </p>
                
                <p>
                  Nos professeurs sont sélectionnés pour leur capacité à transmettre leur passion, leur rigueur pédagogique et leur engagement envers chaque étudiant.
                </p>
                
                <div className="bg-background rounded-2xl p-8 border border-border/50 mt-8">
                  <h3 className="text-xl font-semibold text-foreground mb-4">Les atouts de notre équipe</h3>
                  <ul className="space-y-4 text-muted-foreground">
                    <li className="flex gap-3">
                      <span className="text-primary font-bold">•</span>
                      <span>Des professeurs issus des meilleures formations françaises</span>
                    </li>
                    <li className="flex gap-3">
                      <span className="text-primary font-bold">•</span>
                      <span>Une approche moderne intégrant les nouvelles technologies pédagogiques</span>
                    </li>
                    <li className="flex gap-3">
                      <span className="text-primary font-bold">•</span>
                      <span>Un suivi individualisé grâce aux petits effectifs</span>
                    </li>
                    <li className="flex gap-3">
                      <span className="text-primary font-bold">•</span>
                      <span>Une disponibilité permanente pour accompagner les étudiants</span>
                    </li>
                  </ul>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Les Collèges */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-4">Nos professeurs</h2>
            <p className="text-muted-foreground text-lg">L'excellence au service de votre réussite</p>
          </motion.div>
          
          <div className="space-y-16 max-w-5xl mx-auto">
            {colleges.map((college, collegeIndex) => (
              <motion.div
                key={college.name}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: collegeIndex * 0.1 }}
              >
                <div className="flex items-center gap-4 mb-8">
                  <div className={`w-14 h-14 rounded-xl bg-${college.color}/10 flex items-center justify-center`}>
                    <college.icon className={`w-7 h-7 text-${college.color}`} />
                  </div>
                  <h3 className="text-2xl md:text-3xl font-serif font-bold text-foreground">{college.name}</h3>
                </div>
                
                <div className="grid md:grid-cols-2 gap-6">
                  {college.professors.map((professor, index) => (
                    <motion.div
                      key={professor.name}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: index * 0.05 }}
                      className="bg-card rounded-2xl p-6 border border-border/50 hover:border-primary/30 transition-all duration-300 hover:shadow-lg group"
                    >
                      <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
                        <span className="text-2xl font-serif font-bold text-primary">
                          {professor.name.split(' ').map(n => n[0]).join('')}
                        </span>
                      </div>
                      <h4 className="text-lg font-semibold text-foreground mb-1">{professor.name}</h4>
                      <p className="text-sm text-primary mb-3">{professor.title}</p>
                      <p className="text-sm text-muted-foreground">{professor.bio}</p>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-card/50">
        <div className="container mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-6">
              Rejoignez la prépa scientifique WeiD
            </h2>
            <p className="text-muted-foreground text-lg mb-8 max-w-2xl mx-auto">
              Bénéficiez d'un accompagnement d'excellence pour intégrer les meilleures écoles d'ingénieurs.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="xl" asChild>
                <a href="https://tally.so/r/mZ8xvv" target="_blank" rel="noopener noreferrer">
                  Candidater maintenant
                </a>
              </Button>
              <Button variant="outline" size="xl" asChild>
                <Link to="/formations/prepa-mpsi">
                  Découvrir la formation
                </Link>
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default PrepaMPSIProfesseurs;
