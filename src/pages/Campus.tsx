import { motion } from "framer-motion";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CTASection } from "@/components/CTASection";
import { MapPin, Train, Clock, Shield, TreePine, UtensilsCrossed, BookOpen, Building } from "lucide-react";
import heroChateau from "@/assets/hero-chateau.jpg";
import campusClassroom from "@/assets/campus-classroom.jpg";
import campusConference from "@/assets/campus-conference.jpg";
import galleryAmphitheater from "@/assets/gallery-amphitheater.jpg";
import galleryStudy from "@/assets/gallery-study.jpg";

const Campus = () => {
  const facilities = [
    {
      icon: Clock,
      title: "Accès 24h/24, 7j/7",
      description: "Le campus est accessible librement pour les étudiants, tous les jours de la semaine, à toute heure."
    },
    {
      icon: Shield,
      title: "Accès sécurisé",
      description: "Entrée par badge personnel pour garantir la sécurité de tous les étudiants."
    },
    {
      icon: TreePine,
      title: "Espace extérieur privatif",
      description: "Un espace extérieur privatif pour se détendre entre deux sessions de travail."
    },
    {
      icon: UtensilsCrossed,
      title: "Espace de restauration",
      description: "Un espace dédié à la restauration pour vos pauses déjeuner et collations."
    },
    {
      icon: BookOpen,
      title: "Salle d'étude",
      description: "Des espaces de travail calmes et équipés pour étudier dans les meilleures conditions."
    },
    {
      icon: Building,
      title: "Bibliothèque",
      description: "Accès à une bibliothèque avec des ouvrages et ressources pour vos études."
    }
  ];

  const galleryImages = [
    { src: campusClassroom, alt: "Salle de classe WeiD" },
    { src: campusConference, alt: "Salle de conférence" },
    { src: galleryAmphitheater, alt: "Amphithéâtre" },
    { src: galleryStudy, alt: "Espace d'étude" },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      {/* Hero Section */}
      <section className="relative min-h-[70vh] flex items-center justify-center overflow-hidden pt-20">
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${heroChateau})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background/80 via-background/50 to-background" />
        
        <div className="relative z-10 container mx-auto px-6 text-center">
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-4xl md:text-6xl font-serif font-bold text-foreground mb-6"
          >
            Le Campus <span className="text-primary">WeiD</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-xl text-muted-foreground max-w-3xl mx-auto"
          >
            Un cadre d'exception au cœur du 16ème arrondissement de Paris
          </motion.p>
        </div>
      </section>

      {/* Key advantages */}
      <section className="py-16 bg-primary/5">
        <div className="container mx-auto px-6">
          <div className="grid md:grid-cols-3 gap-8 text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="flex flex-col items-center"
            >
              <div className="w-20 h-20 bg-primary/10 rounded-2xl flex items-center justify-center mb-4">
                <Clock className="w-10 h-10 text-primary" />
              </div>
              <h3 className="text-2xl font-bold text-foreground mb-2">24h/24</h3>
              <p className="text-muted-foreground">Accès libre jour et nuit</p>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="flex flex-col items-center"
            >
              <div className="w-20 h-20 bg-primary/10 rounded-2xl flex items-center justify-center mb-4">
                <span className="text-3xl font-bold text-primary">7j/7</span>
              </div>
              <h3 className="text-2xl font-bold text-foreground mb-2">Tous les jours</h3>
              <p className="text-muted-foreground">Week-ends et jours fériés inclus</p>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="flex flex-col items-center"
            >
              <div className="w-20 h-20 bg-primary/10 rounded-2xl flex items-center justify-center mb-4">
                <Shield className="w-10 h-10 text-primary" />
              </div>
              <h3 className="text-2xl font-bold text-foreground mb-2">Accès sécurisé</h3>
              <p className="text-muted-foreground">Badge personnel</p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Location Section */}
      <section className="py-20 bg-card/30">
        <div className="container mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center">
                  <MapPin className="w-6 h-6 text-primary" />
                </div>
                <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground">
                  Localisation
                </h2>
              </div>
              <p className="text-muted-foreground mb-6 leading-relaxed">
                Le campus WeiD est idéalement situé au <strong className="text-foreground">67, avenue Raymond Poincaré</strong> dans le prestigieux 16ème arrondissement de Paris. À quelques pas du Trocadéro et de la Tour Eiffel, notre établissement offre un cadre exceptionnel propice à la concentration et à l'excellence académique.
              </p>
              <div className="bg-card rounded-xl p-6 border border-border/50 mb-6">
                <h4 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                  <Train className="w-5 h-5 text-primary" />
                  Accès transports
                </h4>
                <ul className="space-y-2 text-muted-foreground">
                  <li>• <strong>Métro ligne 2</strong> - Victor Hugo (5 min à pied)</li>
                  <li>• <strong>Métro ligne 6</strong> - Trocadéro (10 min à pied)</li>
                  <li>• <strong>Métro ligne 9</strong> - Rue de la Pompe (8 min à pied)</li>
                  <li>• <strong>RER C</strong> - Avenue Foch (12 min à pied)</li>
                  <li>• <strong>Bus</strong> 22, 30, 32, 63, 82</li>
                  <li>• <strong>Station Vélib'</strong> à proximité immédiate</li>
                </ul>
              </div>
              <div className="bg-primary/5 border border-primary/20 rounded-xl p-4">
                <p className="text-sm text-muted-foreground">
                  <strong className="text-foreground">Adresse complète :</strong><br />
                  WeiD Education<br />
                  67, avenue Raymond Poincaré<br />
                  75116 Paris, France
                </p>
              </div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="relative aspect-video rounded-2xl overflow-hidden shadow-2xl"
            >
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2624.4731!2d2.2856!3d48.8695!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x47e66f9a8c9f0001%3A0x0!2s67%20Avenue%20Raymond%20Poincar%C3%A9%2C%2075116%20Paris!5e0!3m2!1sfr!2sfr!4v1640000000000!5m2!1sfr!2sfr"
                className="absolute inset-0 w-full h-full"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </motion.div>
          </div>
        </div>
      </section>

      {/* Gallery Section */}
      <section className="py-20">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-4">
              Nos <span className="text-primary">installations</span>
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Découvrez les espaces modernes et chaleureux de notre campus
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-6">
            {galleryImages.map((image, index) => (
              <motion.div
                key={image.alt}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="relative aspect-video rounded-2xl overflow-hidden group cursor-pointer"
              >
                <img
                  src={image.src}
                  alt={image.alt}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-6">
                  <p className="text-foreground font-medium">{image.alt}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Facilities Section */}
      <section className="py-20 bg-card/30">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-4">
              Services et <span className="text-primary">équipements</span>
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Tout ce dont vous avez besoin pour réussir vos études
            </p>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {facilities.map((facility, index) => (
              <motion.div
                key={facility.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="bg-card rounded-xl p-6 border border-border/50 text-center hover:border-primary/30 transition-all"
              >
                <div className="w-14 h-14 bg-primary/10 rounded-xl flex items-center justify-center mx-auto mb-4">
                  <facility.icon className="w-7 h-7 text-primary" />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2">{facility.title}</h3>
                <p className="text-muted-foreground text-sm">{facility.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <CTASection />
      <Footer />
    </div>
  );
};

export default Campus;
