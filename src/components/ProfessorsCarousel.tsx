import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { useProfessors } from "@/hooks/useProfessors";
import { Button } from "@/components/ui/button";
import { ChevronRight } from "lucide-react";
import { useEffect, useState, useRef } from "react";

// Imports statiques pour les photos des professeurs
import audeGoeminnePhoto from "@/assets/professors/aude-goeminne.png";
import timotheeCardonPhoto from "@/assets/professors/timothee-cardon.png";
import ambroiseSoubrierPhoto from "@/assets/professors/ambroise-soubrier.png";
import pierreAdrienBabeauPhoto from "@/assets/professors/pierre-adrien-babeau.png";
import charlesHenriSentisPhoto from "@/assets/professors/charles-henri-sentis.png";
import pierreLouisGourdouxPhoto from "@/assets/professors/pierre-louis-gourdoux.png";
import taniaSanchezPhoto from "@/assets/professors/tania-sanchez.png";
import charlotteAudiardPhoto from "@/assets/professors/charlotte-audiard.png";
import francoisFillettePhoto from "@/assets/professors/francois-fillette.png";
import davidCollePhoto from "@/assets/david-colle-new.png";

const professorPhotos: Record<string, string> = {
  'aude-goeminne': audeGoeminnePhoto,
  'timothee-cardon': timotheeCardonPhoto,
  'ambroise-soubrier': ambroiseSoubrierPhoto,
  'pierre-adrien-babeau': pierreAdrienBabeauPhoto,
  'charles-henri-sentis': charlesHenriSentisPhoto,
  'pierre-louis-gourdoux': pierreLouisGourdouxPhoto,
  'tania-sanchez': taniaSanchezPhoto,
  'charlotte-audiard': charlotteAudiardPhoto,
  'francois-fillette': francoisFillettePhoto,
  'david-colle-talents': davidCollePhoto,
};

interface ProfessorsCarouselProps {
  program?: string;
  linkTo?: string;
}

export const ProfessorsCarousel = ({ 
  program = 'school-talents',
  linkTo = '/formations/school-talents/equipe'
}: ProfessorsCarouselProps) => {
  const { data: professors, isLoading } = useProfessors(program);
  const [scrollPosition, setScrollPosition] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  // Auto-scroll effect
  useEffect(() => {
    if (!professors || professors.length === 0) return;
    
    const cardWidth = 280; // Width of each card + gap
    const totalWidth = professors.length * cardWidth;
    
    const interval = setInterval(() => {
      setScrollPosition((prev) => {
        const next = prev + 1;
        if (next >= totalWidth) {
          return 0;
        }
        return next;
      });
    }, 30);

    return () => clearInterval(interval);
  }, [professors]);

  if (isLoading) {
    return (
      <section className="py-20 bg-section-light-bg overflow-hidden">
        <div className="container mx-auto px-6">
          <div className="animate-pulse flex gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="w-64 h-80 bg-white/50 rounded-2xl flex-shrink-0" />
            ))}
          </div>
        </div>
      </section>
    );
  }

  if (!professors || professors.length === 0) {
    return null;
  }

  // Double the professors array for seamless loop
  const displayProfessors = [...professors, ...professors];

  return (
    <section className="py-20 bg-section-light-bg overflow-hidden">
      <div className="container mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <span className="text-primary text-sm font-semibold tracking-wider uppercase">Excellence académique</span>
          <h2 className="text-3xl md:text-4xl font-serif font-bold text-section-light-fg mt-4 mb-4">
            Notre équipe <span className="text-primary">pédagogique</span>
          </h2>
          <p className="text-section-light-muted max-w-2xl mx-auto">
            Des professeurs d'exception issus des meilleures classes préparatoires et grandes écoles
          </p>
        </motion.div>

        {/* Carousel Container */}
        <div 
          ref={containerRef}
          className="relative overflow-hidden"
        >
          {/* Gradient overlays for smooth fade effect */}
          <div className="absolute left-0 top-0 bottom-0 w-20 bg-gradient-to-r from-section-light-bg to-transparent z-10 pointer-events-none" />
          <div className="absolute right-0 top-0 bottom-0 w-20 bg-gradient-to-l from-section-light-bg to-transparent z-10 pointer-events-none" />
          
          <motion.div
            className="flex gap-6"
            style={{
              transform: `translateX(-${scrollPosition}px)`,
            }}
          >
            {displayProfessors.map((professor, index) => (
              <div
                key={`${professor.id}-${index}`}
                className="w-64 flex-shrink-0"
              >
                <div className="bg-white rounded-2xl overflow-hidden border border-border/20 shadow-sm hover:shadow-lg transition-all duration-300 group h-full flex flex-col">
                  <div className="aspect-[3/4] bg-gradient-to-b from-gray-50 to-gray-100 flex items-end justify-center overflow-hidden">
                    {professorPhotos[professor.slug] ? (
                      <img 
                        src={professorPhotos[professor.slug]} 
                        alt={professor.name}
                        className="w-full h-full object-contain object-bottom group-hover:scale-105 transition-transform duration-500 drop-shadow-lg"
                        style={{ filter: 'drop-shadow(0 4px 8px rgba(0, 0, 0, 0.15))' }}
                      />
                    ) : (
                      <span className="text-4xl font-serif font-bold text-primary/50 mb-auto mt-auto">
                        {professor.name.split(' ').map(n => n[0]).join('')}
                      </span>
                    )}
                  </div>
                  <div className="p-4 flex flex-col flex-1">
                    <h3 className="text-base font-semibold text-section-light-fg mb-1">{professor.name}</h3>
                    <p className="text-sm text-primary font-medium mb-2">{professor.subject}</p>
                    <p className="text-xs text-section-light-muted leading-relaxed line-clamp-3 flex-1">
                      {professor.bio}
                    </p>
                    <Link 
                      to={linkTo} 
                      className="text-xs text-primary font-medium hover:underline mt-2 inline-flex items-center gap-1"
                    >
                      Voir plus
                      <ChevronRight className="w-3 h-3" />
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </motion.div>
        </div>

        {/* CTA Button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mt-12"
        >
          <Button 
            variant="outline" 
            size="lg" 
            className="border-primary text-primary hover:bg-primary hover:text-primary-foreground rounded-full"
            asChild
          >
            <Link to={linkTo}>
              Découvrir toute l'équipe
              <ChevronRight className="w-4 h-4 ml-2" />
            </Link>
          </Button>
        </motion.div>
      </div>
    </section>
  );
};
