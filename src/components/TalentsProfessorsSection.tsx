import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { useProfessors } from "@/hooks/useProfessors";
import { Button } from "@/components/ui/button";
import { ChevronRight, GraduationCap } from "lucide-react";
import { useEffect, useState } from "react";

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

interface TalentsProfessorsSectionProps {
  linkTo?: string;
}

export const TalentsProfessorsSection = ({ 
  linkTo = '/formations/school-talents/equipe'
}: TalentsProfessorsSectionProps) => {
  const { data: professors, isLoading } = useProfessors('school-talents');
  const [activeIndex, setActiveIndex] = useState(0);

  // Auto-rotate featured professor
  useEffect(() => {
    if (!professors || professors.length === 0) return;
    
    const interval = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % professors.length);
    }, 4000);

    return () => clearInterval(interval);
  }, [professors]);

  if (isLoading) {
    return (
      <div className="animate-pulse">
        <div className="h-96 bg-white/50 rounded-3xl" />
      </div>
    );
  }

  if (!professors || professors.length === 0) {
    return null;
  }

  const activeProfessor = professors[activeIndex];

  return (
    <div className="space-y-12">
      {/* Section principale avec professeur en vedette */}
      <div className="grid lg:grid-cols-2 gap-8 items-center">
        {/* Photo du professeur en vedette */}
        <motion.div 
          className="relative aspect-[4/5] max-w-md mx-auto lg:mx-0 rounded-3xl overflow-hidden"
          initial={{ opacity: 0, x: -30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
        >
          {/* Fond bleu WeiD */}
          <div className="absolute inset-0 bg-gradient-to-b from-navy-deep via-navy-deep/95 to-navy-deep" />
          
          {/* Motif décoratif */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary/20 rounded-full blur-3xl" />
          <div className="absolute bottom-20 left-0 w-24 h-24 bg-primary/10 rounded-full blur-2xl" />
          
          {/* Photo du professeur */}
          {professors.map((prof, index) => (
            <motion.div
              key={prof.id}
              className="absolute inset-0 flex items-end justify-center"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ 
                opacity: index === activeIndex ? 1 : 0,
                scale: index === activeIndex ? 1 : 0.95
              }}
              transition={{ duration: 0.6, ease: "easeOut" }}
            >
              {professorPhotos[prof.slug] ? (
                <img 
                  src={professorPhotos[prof.slug]} 
                  alt={prof.name}
                  className="w-full h-full object-contain object-bottom"
                  style={{ filter: 'drop-shadow(0 10px 30px rgba(0, 0, 0, 0.3))' }}
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <GraduationCap className="w-24 h-24 text-white/30" />
                </div>
              )}
            </motion.div>
          ))}
          
          {/* Badge avec matière */}
          <motion.div 
            className="absolute top-6 left-6 bg-primary text-white px-4 py-2 rounded-full font-semibold text-sm shadow-lg"
            key={activeIndex}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            {activeProfessor.subject}
          </motion.div>
        </motion.div>

        {/* Infos du professeur */}
        <motion.div
          initial={{ opacity: 0, x: 30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          className="text-center lg:text-left"
        >
          <motion.div
            key={`info-${activeIndex}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <h3 className="text-3xl md:text-4xl font-serif font-bold text-section-light-fg mb-4">
              {activeProfessor.name}
            </h3>
            <p className="text-primary font-semibold text-lg mb-4">
              {activeProfessor.title || activeProfessor.subject}
            </p>
            <p className="text-section-light-muted text-lg leading-relaxed mb-6">
              {activeProfessor.bio}
            </p>
            {activeProfessor.qualifications && (
              <p className="text-section-light-muted/70 text-sm italic">
                {activeProfessor.qualifications}
              </p>
            )}
          </motion.div>

          {/* Indicateurs de navigation */}
          <div className="flex gap-3 mt-8 justify-center lg:justify-start">
            {professors.map((_, index) => (
              <button
                key={index}
                onClick={() => setActiveIndex(index)}
                className={`h-2 rounded-full transition-all duration-500 ${
                  index === activeIndex 
                    ? 'bg-primary w-10' 
                    : 'bg-gray-300 hover:bg-gray-400 w-4'
                }`}
                aria-label={`Voir professeur ${index + 1}`}
              />
            ))}
          </div>
        </motion.div>
      </div>

      {/* Bandeau de miniatures */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="overflow-hidden"
      >
        <div className="flex gap-4 justify-center flex-wrap">
          {professors.map((prof, index) => (
            <button
              key={prof.id}
              onClick={() => setActiveIndex(index)}
              className={`relative w-20 h-20 md:w-24 md:h-24 rounded-2xl overflow-hidden transition-all duration-300 ${
                index === activeIndex 
                  ? 'ring-4 ring-primary ring-offset-2 scale-110 z-10' 
                  : 'opacity-60 hover:opacity-100 hover:scale-105'
              }`}
            >
              {/* Fond bleu WeiD pour les miniatures */}
              <div className="absolute inset-0 bg-gradient-to-b from-navy-deep to-navy-deep/90" />
              
              {professorPhotos[prof.slug] ? (
                <img 
                  src={professorPhotos[prof.slug]} 
                  alt={prof.name}
                  className="absolute inset-0 w-full h-full object-contain object-bottom"
                />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-white/50 text-lg font-bold">
                    {prof.name.split(' ').map(n => n[0]).join('')}
                  </span>
                </div>
              )}
            </button>
          ))}
        </div>
      </motion.div>

      {/* CTA Button */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="text-center"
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
  );
};
