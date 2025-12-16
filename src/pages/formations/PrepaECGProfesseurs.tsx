import { motion } from "framer-motion";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { GraduationCap, BookOpen, Globe, Calculator, Languages, Trophy } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

const colleges = [
  {
    name: "Mathématiques",
    icon: Calculator,
    color: "primary",
    professors: [
      {
        name: "Jacques Malet",
        title: "Professeur de Mathématiques",
        bio: "Ancien concepteur de sujets de l'ENA et d'HEC. Professeur légendaire reconnu pour son expertise et sa pédagogie.",
      },
      {
        name: "Alban Moreau",
        title: "Professeur de Mathématiques",
        bio: "Professeur expérimenté ayant accompagné de nombreuses cohortes vers HEC, ESSEC et ESCP.",
      },
      {
        name: "Philippe Gallic",
        title: "Professeur de Mathématiques",
        bio: "Également professeur en MPSI, il apporte une vision transversale des mathématiques.",
      },
    ]
  },
  {
    name: "Lettres et Philosophie",
    icon: BookOpen,
    color: "accent",
    professors: [
      {
        name: "Daniel Saadoun",
        title: "Professeur de Philosophie",
        bio: "Ancien concepteur de sujets de l'ENA. Professeur légendaire qui marque les esprits et passionne ses étudiants.",
      },
      {
        name: "Blaise Bachofen",
        title: "Professeur de Philosophie",
        bio: "Reconnu pour son excellence pédagogique et sa capacité à accompagner les étudiants vers les meilleures écoles.",
      },
      {
        name: "Anne-France Grenon",
        title: "Professeure de Lettres",
        bio: "Spécialiste des Lettres, elle transmet sa passion pour la littérature avec exigence et bienveillance.",
      },
      {
        name: "Juliette de Dieuleveult",
        title: "Professeure de Lettres et Philosophie",
        bio: "Jeune talent pédagogique, elle apporte fraîcheur et dynamisme à l'enseignement des humanités.",
      },
    ]
  },
  {
    name: "Économie, Sociologie, Histoire",
    icon: GraduationCap,
    color: "primary",
    professors: [
      {
        name: "David Colle",
        title: "Fondateur & Professeur d'ESH",
        bio: "Co-fondateur de WeiD, il a formé des générations d'étudiants aux concours des Grandes Écoles. Auteur de nombreux ouvrages de référence.",
      },
      {
        name: "Michèle Marouani",
        title: "Professeure d'ESH",
        bio: "Experte en économie et sociologie, elle accompagne les étudiants avec rigueur et passion.",
      },
      {
        name: "Dylan Alezra",
        title: "Professeur d'ESH",
        bio: "Jeune normalien, il incarne la nouvelle génération de professeurs alliant excellence académique et proximité avec les étudiants.",
      },
    ]
  },
  {
    name: "Géopolitique",
    icon: Globe,
    color: "accent",
    professors: [
      {
        name: "François Ratte",
        title: "Professeur de Géopolitique",
        bio: "Historien reconnu, il a accompagné de nombreux étudiants vers les campus des plus grandes écoles de commerce.",
      },
      {
        name: "Bénédicte Ourbak",
        title: "Professeure de Géopolitique",
        bio: "Agrégée et diplômée d'HEC et de droit, elle apporte une expertise pluridisciplinaire unique.",
      },
    ]
  },
  {
    name: "Langues",
    icon: Languages,
    color: "primary",
    professors: [
      {
        name: "Charlotte Audiard",
        title: "Professeure d'Anglais",
        bio: "Spécialiste de la langue de Shakespeare, elle a développé une approche novatrice du suivi personnalisé.",
      },
      {
        name: "Jean-François Cailleux",
        title: "Professeur d'Allemand",
        bio: "Expert reconnu de la langue allemande, il accompagne les étudiants avec exigence et passion.",
      },
      {
        name: "Jaime Avila Martinez",
        title: "Professeur d'Espagnol",
        bio: "Spécialiste de la langue de Cervantès, il transmet sa passion avec enthousiasme.",
      },
      {
        name: "Claudina Corel",
        title: "Professeure d'Espagnol",
        bio: "Elle complète l'équipe d'espagnol avec son expertise et sa pédagogie reconnue.",
      },
      {
        name: "Anne-Gaëlle Delhaye",
        title: "Professeure d'Italien",
        bio: "Spécialiste de la langue de Dante, elle offre un enseignement de qualité aux italianisants.",
      },
      {
        name: "Kang Wang",
        title: "Professeur de Chinois",
        bio: "Expert de la langue de Lao-Tseu, il permet aux étudiants de se distinguer avec une langue rare.",
      },
    ]
  },
];

const PrepaECGProfesseurs = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      {/* Hero Section */}
      <section className="relative min-h-[50vh] flex items-center justify-center bg-gradient-to-br from-primary/10 via-background to-accent/10">
        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-5" />
        <div className="container mx-auto px-4 py-32 text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center justify-center gap-2 mb-4"
          >
            <Link to="/formations/prepa-ecg" className="text-primary hover:underline">
              WeiD Prépa ECG
            </Link>
            <span className="text-muted-foreground">/</span>
            <span className="text-muted-foreground">Corps professoral</span>
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-4xl md:text-6xl font-serif font-bold text-foreground mb-6"
          >
            Le corps professoral
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-xl text-muted-foreground max-w-3xl mx-auto"
          >
            Découvrez les professeurs WeiD, issus des meilleures prépas et Grandes Écoles de France.
          </motion.p>
        </div>
      </section>

      {/* État d'esprit */}
      <section className="py-20 bg-card/50">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-8">Un état d'esprit</h2>
              
              <div className="prose prose-lg max-w-none text-muted-foreground space-y-6">
                <p>
                  <strong className="text-foreground">WeiD se structure, pédagogiquement, en collèges.</strong> Les professeurs de chaque discipline échangent, déterminent en équipe ce qui est le plus efficace pour leur discipline, ce qu'il est bon de conserver, ce qu'il est bon de faire évoluer.
                </p>
                
                <p>
                  Les professeurs, sélectionnés pour leur <strong className="text-foreground">savoir-faire</strong>, leur <strong className="text-foreground">implication</strong> auprès des étudiants et la <strong className="text-foreground">reconnaissance</strong> dont ils bénéficient auprès d'anciens intégrés, déterminent, conjointement avec David Colle, les orientations pédagogiques.
                </p>
                
                <div className="bg-background rounded-2xl p-8 border border-border/50 mt-8">
                  <h3 className="text-xl font-semibold text-foreground mb-4">Les spécificités WeiD sont le fruit des échanges avec les professeurs</h3>
                  <ul className="space-y-4 text-muted-foreground">
                    <li className="flex gap-3">
                      <span className="text-primary font-bold">•</span>
                      <span>La possibilité en <strong className="text-foreground">mathématiques première année</strong> de bénéficier d'un enseignement unique maths appro et appli (12h possibles)</span>
                    </li>
                    <li className="flex gap-3">
                      <span className="text-primary font-bold">•</span>
                      <span>Une approche novatrice du suivi personnalisé en <strong className="text-foreground">Anglais</strong> et en particulier de l'oral</span>
                    </li>
                    <li className="flex gap-3">
                      <span className="text-primary font-bold">•</span>
                      <span>Une flexibilité en <strong className="text-foreground">lettres et philosophie</strong> : 6, 7 ou 8 heures par semaine selon les thèmes abordés</span>
                    </li>
                    <li className="flex gap-3">
                      <span className="text-primary font-bold">•</span>
                      <span>Une nouvelle approche du cours <strong className="text-foreground">d'économie, sociologie, histoire</strong> en trois temps</span>
                    </li>
                    <li className="flex gap-3">
                      <span className="text-primary font-bold">•</span>
                      <span>La possibilité de choisir une <strong className="text-foreground">Majeure</strong> (environnement, tech, droit, finance, luxe…)</span>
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
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-4">Les Collèges</h2>
            <p className="text-muted-foreground text-lg">Des professeurs sélectionnés pour leur savoir-faire et leur implication</p>
          </motion.div>
          
          <div className="space-y-16">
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
                
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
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

      {/* Langues rares */}
      <section className="py-16 bg-gradient-to-br from-primary/5 to-accent/5">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <h3 className="text-2xl font-serif font-bold text-foreground mb-4">Langues rares également disponibles</h3>
            <p className="text-muted-foreground mb-6">
              Au-delà de l'espagnol, allemand et italien, nous proposons également des "langues rares" : 
              <strong className="text-foreground"> russe, chinois, hébreu, arabe, portugais</strong>.
            </p>
            <p className="text-sm text-muted-foreground">
              Pour toute information supplémentaire, contactez-nous via{" "}
              <a href="mailto:contact@weid.one" className="text-primary hover:underline">contact@weid.one</a>
            </p>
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
              Rejoignez l'excellence WeiD
            </h2>
            <p className="text-muted-foreground text-lg mb-8 max-w-2xl mx-auto">
              Bénéficiez de l'accompagnement des meilleurs professeurs pour atteindre vos objectifs.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="xl" asChild>
                <a href="https://tally.so/r/mZ8xvv" target="_blank" rel="noopener noreferrer">
                  Candidater maintenant
                </a>
              </Button>
              <Button variant="outline" size="xl" asChild>
                <Link to="/formations/prepa-ecg/resultats">
                  <Trophy className="w-5 h-5 mr-2" />
                  Voir nos résultats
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

export default PrepaECGProfesseurs;
