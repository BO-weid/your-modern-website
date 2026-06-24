import { motion } from "framer-motion";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CTASection } from "@/components/CTASection";
import { useDocumentHead } from "@/hooks/useDocumentHead";
import { MapPin, Train, Clock, Shield, TreePine, UtensilsCrossed, BookOpen, Building } from "lucide-react";

// Campus photos
import campusMainHall from "@/assets/campus-main-hall.jpg";
import campusCourtyard from "@/assets/campus-courtyard.jpg";
import campusWorking1 from "@/assets/campus-working-1.jpg";
import campusCourInterieure from "@/assets/campus-cour-interieure.jpg";
import campusAuSoir from "@/assets/campus-au-soir.jpg";

// New gallery photos
import concertPaulPiano from "@/assets/gallery/concert-paul-piano.jpg";
import etudiantsNeigeFenetre from "@/assets/gallery/etudiants-neige-fenetre.jpg";
import conferenceAgora from "@/assets/gallery/conference-agora.jpg";
import agoraPianoVide from "@/assets/gallery/agora-piano-vide.jpg";
import terrasseNeige from "@/assets/gallery/terrasse-neige.jpg";
import inaugurationRubanCoupe from "@/assets/gallery/inauguration-ruban-coupe.jpg";

// Hero image
const heroImage = campusAuSoir;

// Gallery images for "Nos espaces" section
const galleryImages = [
  { src: campusMainHall, alt: "Grande salle avec verrière" },
  { src: campusCourtyard, alt: "Cour intérieure" },
  { src: agoraPianoVide, alt: "L'Agora avec le piano" },
  { src: conferenceAgora, alt: "Conférence dans l'Agora" },
  { src: concertPaulPiano, alt: "Concert de piano" },
  { src: etudiantsNeigeFenetre, alt: "Étudiants vus depuis la cour sous la neige" },
  { src: terrasseNeige, alt: "Terrasse sous la neige" },
  { src: inaugurationRubanCoupe, alt: "Inauguration - Coupure du ruban" },
  { src: campusCourInterieure, alt: "Cour intérieure en hiver" },
];

const Campus = () => {
  useDocumentHead({
    title: 'Notre campus à Paris 16e — WeiD Education',
    description: "Découvrez le campus WeiD à Paris 16e : salles de travail, Agora, cour intérieure et espaces de vie. Un cadre d'excellence et de bienveillance, idéalement desservi.",
    canonicalUrl: 'https://weid.education/campus',
  });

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

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      {/* Hero Section - Static Image */}
      <section className="relative min-h-[80vh] flex items-center justify-center overflow-hidden pt-20 bg-background">
        {/* Background Image */}
        <div className="absolute inset-0">
          <img
            src={heroImage}
            alt="Campus WeiD au soir"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-background/50 via-background/30 to-background" />
        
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
            Un cadre atypique au cœur du 16ème arrondissement de Paris
          </motion.p>
        </div>
      </section>

      {/* Key advantages - Beige */}
      <section className="py-16 bg-section-light-bg">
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
              <h3 className="text-2xl font-bold text-section-light-fg mb-2">24h/24</h3>
              <p className="text-section-light-muted">Accès libre jour et nuit</p>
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
              <h3 className="text-2xl font-bold text-section-light-fg mb-2">Tous les jours</h3>
              <p className="text-section-light-muted">Week-ends et jours fériés inclus</p>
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
              <h3 className="text-2xl font-bold text-section-light-fg mb-2">Accès sécurisé</h3>
              <p className="text-section-light-muted">Badge personnel</p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Photo Gallery Grid - Navy Blue with background photo */}
      <section className="py-20 bg-background relative overflow-hidden">
        <div className="absolute inset-0">
          <img 
            src={campusWorking1} 
            alt="" 
            className="w-full h-full object-cover opacity-5"
          />
        </div>
        
        <div className="container mx-auto px-6 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-4">
              Nos <span className="text-primary">espaces</span>
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Découvrez les espaces modernes et chaleureux de notre campus
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-4 auto-rows-[250px]">
            {galleryImages.map((image, index) => (
              <motion.div
                key={image.alt}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.05 }}
                className={`relative rounded-2xl overflow-hidden group cursor-pointer ${
                  index === 0 ? "md:col-span-2 md:row-span-2" : ""
                }`}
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

      {/* Location Section - Beige with background photo */}
      <section className="py-20 bg-section-light-bg relative overflow-hidden">
        <div className="absolute inset-0">
          <img 
            src={campusCourInterieure} 
            alt="" 
            className="w-full h-full object-cover opacity-5"
          />
        </div>
        
        <div className="container mx-auto px-6 relative z-10">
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
                <h2 className="text-3xl md:text-4xl font-serif font-bold text-section-light-fg">
                  Localisation
                </h2>
              </div>
              <p className="text-section-light-muted mb-6 leading-relaxed">
                Le campus WeiD est idéalement situé au <strong className="text-section-light-fg">67, avenue Raymond Poincaré</strong> dans le 16ème arrondissement de Paris. À quelques pas du Trocadéro et de la Tour Eiffel, notre établissement offre un cadre exceptionnel propice à la concentration et à l'excellence académique.
              </p>
              <div className="bg-white rounded-xl p-6 border border-gray-200 mb-6">
                <h4 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <Train className="w-5 h-5 text-primary" />
                  Accès transports
                </h4>
                <ul className="space-y-2 text-gray-600">
                  <li>• <strong>Métro ligne 2</strong> - Victor Hugo (3 min à pied)</li>
                  <li>• <strong>Métro ligne 6</strong> - Trocadéro (6 min à pied)</li>
                  <li>• <strong>Métro ligne 9</strong> - Rue de la Pompe (8 min à pied)</li>
                  <li>• <strong>RER A / Métro ligne 1</strong> - Charles de Gaulle Étoile (11 min à pied)</li>
                  <li>• <strong>RER C</strong> - Avenue Foch (12 min à pied)</li>
                  <li>• <strong>Bus</strong> 22, 30, 32, 63, 82</li>
                </ul>
              </div>
              <div className="bg-primary/5 border border-primary/20 rounded-xl p-4">
                <p className="text-sm text-section-light-muted">
                  <strong className="text-section-light-fg">Adresse complète :</strong><br />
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

      {/* Facilities Section - Navy Blue */}
      <section className="py-20 bg-background">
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
