import { motion } from "framer-motion";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CTASection } from "@/components/CTASection";
import { Handshake, Building2, GraduationCap, Globe, Award, Users } from "lucide-react";
import weidStudentsGroup from "@/assets/weid-students-group.jpg";

const Partenaires = () => {
  const partnerCategories = [
    {
      icon: GraduationCap,
      title: "Grandes Écoles",
      description: "Partenariats privilégiés avec les meilleures écoles de commerce et d'ingénieurs françaises.",
      partners: ["HEC Paris", "ESSEC", "ESCP", "EM Lyon", "EDHEC", "ENS Paris-Saclay"]
    },
    {
      icon: Building2,
      title: "Entreprises",
      description: "Collaborations avec des entreprises leaders pour des conférences et opportunités de stages.",
      partners: ["LVMH", "L'Oréal", "BNP Paribas", "Société Générale", "McKinsey", "BCG"]
    },
    {
      icon: Globe,
      title: "Institutions internationales",
      description: "Échanges et partenariats avec des universités et institutions de renom à l'international.",
      partners: ["London Business School", "MIT", "Stanford", "Cambridge", "Oxford"]
    }
  ];

  const benefits = [
    {
      icon: Award,
      title: "Visites privilégiées",
      description: "Accès exclusif aux campus des écoles partenaires pour découvrir leur environnement."
    },
    {
      icon: Users,
      title: "Rencontres alumni",
      description: "Échanges réguliers avec d'anciens élèves intégrés dans les meilleures écoles."
    },
    {
      icon: Handshake,
      title: "Stages et alternances",
      description: "Mise en relation avec nos entreprises partenaires pour des opportunités professionnelles."
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      {/* Hero Section */}
      <section className="relative min-h-[60vh] flex items-center justify-center overflow-hidden pt-20">
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${weidStudentsGroup})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background/80 via-background/50 to-background" />
        
        <div className="relative z-10 container mx-auto px-6 text-center">
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-4xl md:text-6xl font-serif font-bold text-foreground mb-6"
          >
            Nos <span className="text-primary">Partenaires</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-xl text-muted-foreground max-w-3xl mx-auto"
          >
            Un réseau d'excellence au service de la réussite de nos étudiants
          </motion.p>
        </div>
      </section>

      {/* Introduction */}
      <section className="py-20 bg-card/30">
        <div className="container mx-auto px-6">
          <div className="max-w-4xl mx-auto text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="flex justify-center mb-8"
            >
              <div className="w-20 h-20 bg-primary/10 rounded-2xl flex items-center justify-center">
                <Handshake className="w-10 h-10 text-primary" />
              </div>
            </motion.div>
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-6"
            >
              Un écosystème au service de <span className="text-primary">l'excellence</span>
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="text-muted-foreground text-lg leading-relaxed"
            >
              WeiD a tissé au fil des années un réseau de partenaires prestigieux qui enrichissent l'expérience de nos étudiants. Ces collaborations permettent d'offrir des opportunités uniques : visites de campus, conférences, rencontres avec des professionnels et anciens élèves des meilleures écoles.
            </motion.p>
          </div>
        </div>
      </section>

      {/* Partner Categories */}
      <section className="py-20">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-4">
              Nos partenaires par <span className="text-primary">catégorie</span>
            </h2>
          </motion.div>

          <div className="grid lg:grid-cols-3 gap-8">
            {partnerCategories.map((category, index) => (
              <motion.div
                key={category.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.15 }}
                className="bg-card rounded-2xl p-8 border border-border/50 hover:border-primary/30 transition-all"
              >
                <div className="w-16 h-16 bg-primary/10 rounded-xl flex items-center justify-center mb-6">
                  <category.icon className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-2xl font-serif font-bold text-foreground mb-3">{category.title}</h3>
                <p className="text-muted-foreground mb-6">{category.description}</p>
                <div className="flex flex-wrap gap-2">
                  {category.partners.map((partner) => (
                    <span
                      key={partner}
                      className="px-3 py-1.5 bg-primary/5 text-primary text-sm font-medium rounded-full border border-primary/20"
                    >
                      {partner}
                    </span>
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-20 bg-card/30">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-4">
              Ce que nos partenariats vous <span className="text-primary">apportent</span>
            </h2>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {benefits.map((benefit, index) => (
              <motion.div
                key={benefit.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="text-center"
              >
                <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <benefit.icon className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold text-foreground mb-3">{benefit.title}</h3>
                <p className="text-muted-foreground">{benefit.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Call to Partnership */}
      <section className="py-20">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="bg-gradient-to-br from-primary/10 to-secondary/10 rounded-3xl p-8 md:p-12 text-center border border-primary/20"
          >
            <h2 className="text-2xl md:text-3xl font-serif font-bold text-foreground mb-4">
              Devenir partenaire de WeiD
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto mb-8">
              Vous êtes une école, une entreprise ou une institution et souhaitez rejoindre notre réseau de partenaires ? Contactez-nous pour explorer les possibilités de collaboration.
            </p>
            <a
              href="/contact"
              className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-8 py-3 rounded-xl font-medium hover:bg-primary/90 transition-colors"
            >
              <Handshake className="w-5 h-5" />
              Nous contacter
            </a>
          </motion.div>
        </div>
      </section>

      <CTASection />
      <Footer />
    </div>
  );
};

export default Partenaires;
