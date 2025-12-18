import { motion } from "framer-motion";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CTASection } from "@/components/CTASection";
import { MapPin, Train, Coffee, Library, Wifi, Sun } from "lucide-react";
import heroChateau from "@/assets/hero-chateau.jpg";
import campusClassroom from "@/assets/campus-classroom.jpg";
import campusConference from "@/assets/campus-conference.jpg";
import galleryAmphitheater from "@/assets/gallery-amphitheater.jpg";
import galleryStudy from "@/assets/gallery-study.jpg";

const Campus = () => {
  const facilities = [
    {
      icon: Library,
      title: "Bibliothèque",
      description: "Espace de travail calme avec accès à des milliers d'ouvrages et ressources numériques."
    },
    {
      icon: Coffee,
      title: "Cafétéria",
      description: "Lieu de détente et d'échanges entre étudiants, avec restauration sur place."
    },
    {
      icon: Wifi,
      title: "Connectivité",
      description: "WiFi haut débit dans tout le campus et équipements informatiques modernes."
    },
    {
      icon: Sun,
      title: "Espaces verts",
      description: "Parc et jardins pour se ressourcer entre deux séances de travail intensif."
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
            Un cadre d'exception au cœur de Paris pour étudier dans les meilleures conditions
          </motion.p>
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
                Le campus WeiD est idéalement situé au cœur de Paris, dans un quartier historique alliant charme et dynamisme. Facilement accessible en transports en commun, notre établissement offre un cadre propice à la concentration et à l'excellence académique.
              </p>
              <div className="bg-card rounded-xl p-6 border border-border/50">
                <h4 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                  <Train className="w-5 h-5 text-primary" />
                  Accès transports
                </h4>
                <ul className="space-y-2 text-muted-foreground">
                  <li>• Métro ligne 1, 4, 7 - Châtelet</li>
                  <li>• RER A, B, D - Châtelet-Les Halles</li>
                  <li>• Bus 21, 38, 47, 85</li>
                  <li>• Station Vélib' à 50m</li>
                </ul>
              </div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="relative aspect-video rounded-2xl overflow-hidden shadow-2xl"
            >
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d2624.9916256937604!2d2.3488!3d48.8566!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x47e66e1f06e2b70f%3A0x40b82c3688c9460!2sParis%2C%20France!5e0!3m2!1sfr!2sfr!4v1640000000000!5m2!1sfr!2sfr"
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

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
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
