import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Clock, Shield, TreePine, UtensilsCrossed, BookOpen, MapPin, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

interface CampusSectionProps {
  variant?: "full" | "compact";
}

export const CampusSection = ({ variant = "full" }: CampusSectionProps) => {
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
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-4">
            Un campus <span className="text-primary">d'exception</span>
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Le cadre idéal pour travailler dans les meilleures conditions
          </p>
        </motion.div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-10">
          {highlights.map((item, index) => (
            <motion.div
              key={item.text}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.05 }}
              className="flex items-center gap-3 bg-card/80 backdrop-blur-sm rounded-xl p-4 border border-border/50"
            >
              <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                <item.icon className="w-5 h-5 text-primary" />
              </div>
              <span className="text-foreground font-medium text-sm">{item.text}</span>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center"
        >
          <Button asChild size="lg">
            <Link to="/campus">
              Découvrir notre campus
              <ArrowRight className="w-5 h-5 ml-2" />
            </Link>
          </Button>
        </motion.div>
      </div>
    </section>
  );
};
