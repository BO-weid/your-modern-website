import { motion } from "framer-motion";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { GraduationCap, Briefcase, BookOpen, Users, Palette } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import davidCollePhoto from "@/assets/david-colle-new.png";
import simonChaussendePhoto from "@/assets/simon-chaussende.png";
import francoisLibertPhoto from "@/assets/francois-libert.png";

const team = [
  {
    name: "Simon Chaussende",
    title: "Co-fondateur & Directeur",
    bio: "Diplômé HEC-X, ancien président du BDE d'HEC. Il apporte sa vision stratégique et son réseau exceptionnel au service des étudiants.",
    image: simonChaussendePhoto,
  },
  {
    name: "David Colle",
    title: "Co-fondateur & Directeur pédagogique",
    bio: "Professeur d'économie reconnu, auteur de nombreux ouvrages. Il définit l'excellence pédagogique de WeiD Talents.",
    image: davidCollePhoto,
  },
  {
    name: "François Libert",
    title: "Directeur des Talents Sportifs",
    bio: "Expert du sport de haut niveau, il accompagne les athlètes dans leur double projet sport-études.",
    image: francoisLibertPhoto,
  },
];

const domains = [
  {
    name: "Management & Entreprise",
    icon: Briefcase,
    color: "primary",
    description: "Des intervenants professionnels issus des plus grandes entreprises et institutions.",
    experts: [
      "Dirigeants d'entreprise",
      "Entrepreneurs",
      "Consultants en stratégie",
      "Experts en finance",
    ]
  },
  {
    name: "Humanités & Culture",
    icon: BookOpen,
    color: "accent",
    description: "Des professeurs passionnés pour développer l'esprit critique et la culture générale.",
    experts: [
      "Professeurs de philosophie",
      "Historiens",
      "Spécialistes de géopolitique",
      "Experts en communication",
    ]
  },
  {
    name: "Accompagnement des Talents",
    icon: Palette,
    color: "primary",
    description: "Des coaches et mentors spécialisés dans l'accompagnement des artistes et sportifs.",
    experts: [
      "Coaches sportifs de haut niveau",
      "Managers artistiques",
      "Psychologues du sport",
      "Préparateurs mentaux",
    ]
  },
  {
    name: "Réseau & Partenaires",
    icon: Users,
    color: "accent",
    description: "Un écosystème unique de partenaires prestigieux.",
    experts: [
      "HEC Paris",
      "INSEP",
      "Grandes entreprises partenaires",
      "Fédérations sportives",
    ]
  },
];

const SchoolTalentsProfesseurs = () => {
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
            <Link to="/formations/school-talents" className="text-primary hover:underline">
              WeiD School Talents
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
            Notre équipe
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-xl text-muted-foreground max-w-3xl mx-auto"
          >
            Une équipe pluridisciplinaire au service des talents d'exception.
          </motion.p>
        </div>
      </section>

      {/* Direction */}
      <section className="py-20 bg-card/50">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-4">La direction</h2>
            <p className="text-muted-foreground text-lg">Les fondateurs et directeurs de WeiD Talents</p>
          </motion.div>
          
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {team.map((member, index) => (
              <motion.div
                key={member.name}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="bg-background rounded-2xl overflow-hidden border border-border/50 hover:border-primary/30 transition-all duration-300 hover:shadow-lg group"
              >
                <div className="aspect-square bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center overflow-hidden">
                  {member.image ? (
                    <img 
                      src={member.image} 
                      alt={member.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <span className="text-6xl font-serif font-bold text-primary/50">
                      {member.name.split(' ').map(n => n[0]).join('')}
                    </span>
                  )}
                </div>
                <div className="p-6">
                  <h3 className="text-xl font-semibold text-foreground mb-1">{member.name}</h3>
                  <p className="text-sm text-primary mb-3">{member.title}</p>
                  <p className="text-sm text-muted-foreground">{member.bio}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Domaines d'expertise */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-4">Nos domaines d'expertise</h2>
            <p className="text-muted-foreground text-lg">Des intervenants de haut niveau dans chaque discipline</p>
          </motion.div>
          
          <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            {domains.map((domain, index) => (
              <motion.div
                key={domain.name}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="bg-card rounded-2xl p-8 border border-border/50 hover:border-primary/30 transition-all duration-300"
              >
                <div className={`w-14 h-14 rounded-xl bg-${domain.color}/10 flex items-center justify-center mb-6`}>
                  <domain.icon className={`w-7 h-7 text-${domain.color}`} />
                </div>
                <h3 className="text-xl font-semibold text-foreground mb-3">{domain.name}</h3>
                <p className="text-muted-foreground mb-6">{domain.description}</p>
                <ul className="space-y-2">
                  {domain.experts.map((expert, i) => (
                    <li key={i} className="flex items-center gap-2 text-sm text-muted-foreground">
                      <span className="w-1.5 h-1.5 rounded-full bg-primary" />
                      {expert}
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Partenaires */}
      <section className="py-20 bg-gradient-to-br from-primary/5 to-accent/5">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-6">
                Un écosystème unique
              </h2>
              <p className="text-muted-foreground text-lg mb-8">
                WeiD Talents bénéficie de partenariats privilégiés avec les plus grandes institutions : 
                <strong className="text-foreground"> HEC Paris</strong>, 
                <strong className="text-foreground"> l'INSEP</strong>, et de nombreuses entreprises partenaires 
                qui interviennent directement auprès de nos étudiants.
              </p>
              <div className="flex flex-wrap justify-center gap-4">
                {["HEC Paris", "INSEP", "Grandes Entreprises", "Fédérations"].map((partner) => (
                  <span 
                    key={partner}
                    className="px-6 py-3 bg-background rounded-xl border border-border/50 text-foreground font-medium"
                  >
                    {partner}
                  </span>
                ))}
              </div>
            </motion.div>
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
              Rejoignez WeiD Talents
            </h2>
            <p className="text-muted-foreground text-lg mb-8 max-w-2xl mx-auto">
              Développez votre talent tout en construisant votre avenir professionnel.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="xl" asChild>
                <a href="https://tally.so/r/mZ8xvv" target="_blank" rel="noopener noreferrer">
                  Candidater maintenant
                </a>
              </Button>
              <Button variant="outline" size="xl" asChild>
                <Link to="/formations/school-talents">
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

export default SchoolTalentsProfesseurs;
