import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { useState, useEffect } from "react";
import { Clock, Shield, TreePine, UtensilsCrossed, BookOpen, MapPin, ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

// Campus photos for carousel
import campusMainHall from "@/assets/campus-main-hall.jpg";
import campusCourtyard from "@/assets/campus-courtyard.jpg";
import campusCourInterieure from "@/assets/campus-cour-interieure.jpg";
import campusExteriorSunset from "@/assets/campus-exterior-sunset.jpg";
import campusAuSoir from "@/assets/campus-au-soir.jpg";
import campusConcert from "@/assets/campus-concert.jpg";

const campusImages = [
  { src: campusMainHall, alt: "Grande salle avec verrière" },
  { src: campusCourtyard, alt: "Cour intérieure" },
  { src: campusCourInterieure, alt: "Cour intérieure en hiver" },
  { src: campusExteriorSunset, alt: "Vue extérieure au coucher du soleil" },
  { src: campusAuSoir, alt: "Campus au soir" },
  { src: campusConcert, alt: "Concert au campus" },
];

interface CampusSectionProps {
  variant?: "full" | "compact";
}

export const CampusSection = ({ variant = "full" }: CampusSectionProps) => {
  const [currentSlide, setCurrentSlide] = useState(0);

  // Auto-advance carousel
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % campusImages.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  const goToPrev = () => {
    setCurrentSlide((prev) => (prev - 1 + campusImages.length) % campusImages.length);
  };

  const goToNext = () => {
    setCurrentSlide((prev) => (prev + 1) % campusImages.length);
  };

  const highlights = [
    { icon: Clock, text: "Accès 24h/24, 7j/7" },
    { icon: Shield, text: "Accès sécurisé par badge" },
    { icon: TreePine, text: "Espace extérieur privatif" },
    { icon: UtensilsCrossed, text: "Espace de restauration" },
    { icon: BookOpen, text: "Salle d'étude & bibliothèque" },
    { icon: MapPin, text: "Paris 16ème - Avenue Raymond Poincaré" },
  ];

  if (variant === "compact") {
    return (
      <section className="py-12 bg-card/30">
        <div className="container mx-auto px-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-primary/10 rounded-xl flex items-center justify-center flex-shrink-0">
                <MapPin className="w-7 h-7 text-primary" />
              </div>
              <div>
                <h3 className="font-semibold text-foreground">Campus WeiD</h3>
                <p className="text-sm text-muted-foreground">Accès 24h/24, 7j/7 • Paris 16ème</p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <span className="px-3 py-1 bg-primary/10 text-primary text-xs font-medium rounded-full">Badge sécurisé</span>
              <span className="px-3 py-1 bg-primary/10 text-primary text-xs font-medium rounded-full">Restauration</span>
              <span className="px-3 py-1 bg-primary/10 text-primary text-xs font-medium rounded-full">Bibliothèque</span>
            </div>
            <Button variant="outline" size="sm" asChild>
              <Link to="/campus">
                Découvrir le campus
                <ArrowRight className="w-4 h-4 ml-2" />
              </Link>
            </Button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-20 bg-gradient-to-br from-primary/5 to-secondary/5">
      <div className="container mx-auto px-6">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Carousel */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="relative aspect-[4/3] rounded-2xl overflow-hidden shadow-2xl"
          >
            {campusImages.map((image, index) => (
              <div
                key={image.alt}
                className={`absolute inset-0 transition-opacity duration-700 ${
                  index === currentSlide ? "opacity-100" : "opacity-0"
                }`}
              >
                <img
                  src={image.src}
                  alt={image.alt}
                  className="w-full h-full object-cover"
                />
              </div>
            ))}
            
            {/* Navigation */}
            <button
              onClick={goToPrev}
              className="absolute left-3 top-1/2 -translate-y-1/2 z-10 w-10 h-10 bg-background/30 hover:bg-background/50 backdrop-blur-sm rounded-full flex items-center justify-center transition-all"
              aria-label="Image précédente"
            >
              <ChevronLeft className="w-5 h-5 text-foreground" />
            </button>
            <button
              onClick={goToNext}
              className="absolute right-3 top-1/2 -translate-y-1/2 z-10 w-10 h-10 bg-background/30 hover:bg-background/50 backdrop-blur-sm rounded-full flex items-center justify-center transition-all"
              aria-label="Image suivante"
            >
              <ChevronRight className="w-5 h-5 text-foreground" />
            </button>

            {/* Dots */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
              {campusImages.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentSlide(index)}
                  className={`w-2 h-2 rounded-full transition-all ${
                    index === currentSlide
                      ? "bg-primary w-5"
                      : "bg-foreground/40 hover:bg-foreground/60"
                  }`}
                  aria-label={`Aller à l'image ${index + 1}`}
                />
              ))}
            </div>

            {/* Caption */}
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-background/80 to-transparent p-4">
              <p className="text-foreground text-sm font-medium">
                {campusImages[currentSlide].alt}
              </p>
            </div>
          </motion.div>

          {/* Content */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-4">
              Un campus <span className="text-primary">d'exception</span>
            </h2>
            <p className="text-muted-foreground mb-8">
              Le cadre idéal pour travailler dans les meilleures conditions, au cœur du 16ème arrondissement de Paris.
            </p>

            <div className="grid sm:grid-cols-2 gap-3 mb-8">
              {highlights.map((item, index) => (
                <motion.div
                  key={item.text}
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.05 }}
                  className="flex items-center gap-3 bg-card/80 backdrop-blur-sm rounded-xl p-3 border border-border/50"
                >
                  <div className="w-9 h-9 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                    <item.icon className="w-4 h-4 text-primary" />
                  </div>
                  <span className="text-foreground font-medium text-sm">{item.text}</span>
                </motion.div>
              ))}
            </div>

            <Button asChild size="lg">
              <Link to="/campus">
                Découvrir notre campus
                <ArrowRight className="w-5 h-5 ml-2" />
              </Link>
            </Button>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
