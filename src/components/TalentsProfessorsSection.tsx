import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import { useProfessors } from "@/hooks/useProfessors";
import { Button } from "@/components/ui/button";
import { ChevronRight, ChevronLeft, GraduationCap } from "lucide-react";
import { useState, useEffect } from "react";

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
import benedicteOurbakPhoto from "@/assets/professors/benedicte-ourbak.jpg";
import alethMandulaPhoto from "@/assets/professors/aleth-mandula.jpg";
import danielSaadounPhoto from "@/assets/professors/daniel-saadoun-new.jpg";
import davidColleTalentsPhoto from "@/assets/professors/david-colle-talents.jpg";

// Photos équipe de direction
import simonChaussendePhoto from "@/assets/simon-chaussende.png";
import davidCollePhoto from "@/assets/david-colle-direction.jpg";
import francoisLibertPhoto from "@/assets/francois-libert-new.jpg";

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
  'benedicte-ourbak-talents': benedicteOurbakPhoto,
  'aleth-mandula': alethMandulaPhoto,
  'daniel-saadoun': danielSaadounPhoto,
  'david-colle-talents': davidColleTalentsPhoto,
};

// Équipe de direction - François au centre
const directionTeam = [
  {
    name: "Simon Chaussende",
    firstName: "Simon",
    lastName: "CHAUSSENDE",
    role: "Directeur Général de WeiD",
    roleSubtitle: "Responsable des partenariats",
    bio: "Diplômé d'HEC et du master Innovation de Polytechnique, Simon Chaussende a participé à la Coupe de France en Open Skif et atteint un haut niveau en planche à voile dans plusieurs compétitions nationales. Aujourd'hui, il participe à de nombreux marathons, trails et triathlons en Europe. Il cultive un intérêt très marqué pour le théâtre, qu'il fréquente régulièrement, ainsi que pour l'innovation, qui demeure au cœur de son parcours académique.",
    photo: simonChaussendePhoto,
    photoPosition: "object-top",
  },
  {
    name: "François Libert",
    firstName: "François",
    lastName: "LIBERT",
    role: "Directeur de WeiD School Talents",
    roleSubtitle: "Responsable du Bachelor",
    bio: "Diplômé d'HEC et de Polytechnique, François Libert a pratiqué le football et le tennis à haut niveau avant de choisir de se consacrer à ses études en classe préparatoire. Passionné de sport, il continue de pratiquer du sport en compétition en football et en athlétisme. Il nourrit un vif intérêt pour l'Histoire de France, domaine dans lequel il lit de nombreux essais, ainsi que pour les questions d'éducation, en particulier les innovations pédagogiques et leur intégration concrète dans les apprentissages.",
    photo: francoisLibertPhoto,
    isCentered: true,
    photoPosition: "object-[30%_15%]",
    photoScale: "scale-110",
  },
  {
    name: "David Colle",
    firstName: "David",
    lastName: "COLLE",
    role: "Président de WeiD",
    roleSubtitle: "Responsable pédagogique",
    bio: "Diplômé de l'Université Paris Dauphine, David Colle enseigne l'économie en classes préparatoires HEC et INSP depuis plus de 20 ans. Encore junior, il a atteint le niveau national en football mais sa préférence allait au ski alpin, qu'il pratique encore assidûment, et surtout à ses études. Passionné qu'il est de musique et de littérature, il intervient également en tant que conférencier sur des sujets qui dépassent le cadre de l'économie.",
    photo: davidCollePhoto,
    photoPosition: "object-[50%_25%]",
  },
];

interface TalentsProfessorsSectionProps {
  linkTo?: string;
}

export const TalentsProfessorsSection = ({ 
  linkTo = '/formations/school-talents/equipe'
}: TalentsProfessorsSectionProps) => {
  const { data: professors, isLoading } = useProfessors('school-talents');
  const [activeProfIndex, setActiveProfIndex] = useState(0);
  const [activeDirectionIndex, setActiveDirectionIndex] = useState<number | null>(null);

  // Filtrer les professeurs (exclure l'équipe de direction)
  const teachingProfessors = professors?.filter(p => 
    !['david-colle-talents'].includes(p.slug)
  ) || [];

  // Auto-rotate professors
  useEffect(() => {
    if (teachingProfessors.length === 0) return;
    
    const interval = setInterval(() => {
      setActiveProfIndex((prev) => (prev + 1) % teachingProfessors.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [teachingProfessors.length]);

  if (isLoading) {
    return (
      <div className="animate-pulse">
        <div className="h-96 bg-white/50 rounded-3xl" />
      </div>
    );
  }

  const nextProf = () => {
    setActiveProfIndex((prev) => (prev + 1) % teachingProfessors.length);
  };

  const prevProf = () => {
    setActiveProfIndex((prev) => (prev - 1 + teachingProfessors.length) % teachingProfessors.length);
  };

  return (
    <div className="space-y-16">
      {/* Section 1: L'équipe de direction */}
      <div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-10"
        >
          <h3 className="text-2xl md:text-3xl font-serif font-bold text-section-light-fg">
            L'équipe de <span className="text-primary">direction</span>
          </h3>
        </motion.div>

        <div className="bg-navy-deep rounded-3xl p-6 md:p-10">
          <div className="grid md:grid-cols-3 gap-6 md:gap-8">
            {directionTeam.map((member, index) => (
              <motion.div
                key={member.name}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className={`text-center cursor-pointer group ${member.isCentered ? 'md:order-2' : index === 0 ? 'md:order-1' : 'md:order-3'}`}
                onClick={() => setActiveDirectionIndex(activeDirectionIndex === index ? null : index)}
              >
              {/* Photo en premier - dimensions uniformes */}
                <div className="relative mx-auto mb-4 w-40 h-40 md:w-48 md:h-48 rounded-2xl overflow-hidden bg-white/10 transition-transform duration-300 group-hover:scale-105">
                  <img 
                    src={member.photo} 
                    alt={member.name}
                    className={`w-full h-full object-cover ${member.photoPosition || 'object-top'} ${member.photoScale || ''}`}
                  />
                </div>

                {/* Nom sobre */}
                <div className="mb-3">
                  <h4 className="text-lg md:text-xl text-white">
                    <span className="font-medium">{member.firstName}</span>{' '}
                    <span className="font-bold tracking-wide">{member.lastName}</span>
                  </h4>
                </div>

                {/* Rôle - badge épuré bleu marine */}
                <div className="bg-white/10 border border-white/20 rounded-xl px-4 py-3 mb-4 block w-fit mx-auto backdrop-blur-sm">
                  <p className="text-white font-semibold text-sm leading-tight">
                    {member.role}
                  </p>
                  <p className="text-white/70 text-xs mt-0.5">
                    {member.roleSubtitle}
                  </p>
                </div>

                {/* Bio - affichée au clic ou au hover sur desktop */}
                <AnimatePresence>
                  {activeDirectionIndex === index && (
                    <motion.p
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="text-white/70 text-xs leading-relaxed text-justify overflow-hidden"
                    >
                      {member.bio}
                    </motion.p>
                  )}
                </AnimatePresence>

                {/* Indicateur pour voir plus - plus visible */}
                <div className={`inline-flex items-center gap-2 mt-3 px-4 py-2 rounded-full text-xs font-medium transition-all ${
                  activeDirectionIndex === index 
                    ? 'bg-white/20 text-white' 
                    : 'bg-white/10 text-white/70 group-hover:bg-primary group-hover:text-white'
                }`}>
                  {activeDirectionIndex === index ? 'Cliquez pour réduire' : 'En savoir plus'}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Section 2: Nos professeurs - Bandeau déroulant */}
      {teachingProfessors.length > 0 && (
        <div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-10"
          >
            <h3 className="text-2xl md:text-3xl font-serif font-bold text-section-light-fg">
              Nos <span className="text-primary">professeurs</span>
            </h3>
          </motion.div>

          {/* Carousel principal - Photo à gauche, infos à droite */}
          <div className="relative bg-navy-deep rounded-3xl shadow-lg p-6 md:p-10">
            <div className="flex items-center gap-4">
              {/* Bouton précédent */}
              <button
                onClick={prevProf}
                className="flex-shrink-0 w-10 h-10 md:w-12 md:h-12 rounded-full bg-white/10 border border-white/20 backdrop-blur-sm flex items-center justify-center text-white hover:bg-primary hover:border-primary transition-colors z-10"
                aria-label="Professeur précédent"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              {/* Contenu principal */}
              <div className="flex-1 flex flex-col md:flex-row items-center gap-6 md:gap-10">
                {/* Photo avec fond bleu - à gauche */}
                <div className="relative w-40 h-52 md:w-48 md:h-64 flex-shrink-0 rounded-2xl overflow-hidden" style={{ backgroundColor: '#0d2138' }}>
                  <div className="absolute top-0 right-0 w-16 h-16 bg-primary/20 rounded-full blur-2xl" />
                  <div className="absolute bottom-8 left-0 w-12 h-12 bg-primary/10 rounded-full blur-xl" />
                  
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeProfIndex}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ duration: 0.4 }}
                      className="absolute inset-0"
                    >
                      {professorPhotos[teachingProfessors[activeProfIndex]?.slug] ? (
                        <img 
                          src={professorPhotos[teachingProfessors[activeProfIndex]?.slug]} 
                          alt={teachingProfessors[activeProfIndex]?.name}
                          className="w-full h-full object-contain object-bottom"
                          style={{ filter: 'drop-shadow(0 10px 25px rgba(0, 0, 0, 0.3))' }}
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <span className="text-white text-4xl md:text-5xl font-serif font-bold tracking-wide">
                            {teachingProfessors[activeProfIndex]?.name?.split(' ').map(n => n[0]?.toUpperCase()).slice(0, 2).join('') || ''}
                          </span>
                        </div>
                      )}
                    </motion.div>
                  </AnimatePresence>

                  {/* Badge matière */}
                  <div className="absolute top-3 left-3 bg-primary text-white px-3 py-1 rounded-full text-xs font-semibold shadow-lg">
                    {teachingProfessors[activeProfIndex]?.subject}
                  </div>
                </div>

                {/* Infos du professeur - à droite */}
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeProfIndex}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.4 }}
                    className="flex-1 text-center md:text-left"
                  >
                    <h4 className="text-xl md:text-2xl font-serif font-bold text-white mb-1">
                      {teachingProfessors[activeProfIndex]?.name}
                    </h4>
                    <p className="text-primary font-semibold text-sm mb-3">
                      {teachingProfessors[activeProfIndex]?.title || teachingProfessors[activeProfIndex]?.subject}
                    </p>
                    {teachingProfessors[activeProfIndex]?.bio && (
                      <p className="text-white/70 text-sm leading-relaxed mb-3 line-clamp-4">
                        {teachingProfessors[activeProfIndex]?.bio}
                      </p>
                    )}
                    {teachingProfessors[activeProfIndex]?.qualifications && (
                      <p className="text-white/50 text-xs italic">
                        {teachingProfessors[activeProfIndex]?.qualifications}
                      </p>
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Bouton suivant */}
              <button
                onClick={nextProf}
                className="flex-shrink-0 w-10 h-10 md:w-12 md:h-12 rounded-full bg-white/10 border border-white/20 backdrop-blur-sm flex items-center justify-center text-white hover:bg-primary hover:border-primary transition-colors z-10"
                aria-label="Professeur suivant"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            {/* Indicateurs de navigation */}
            <div className="flex gap-2 justify-center mt-8">
              {teachingProfessors.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setActiveProfIndex(index)}
                  className={`h-2 rounded-full transition-all duration-500 ${
                    index === activeProfIndex 
                      ? 'bg-primary w-8' 
                      : 'bg-white/30 hover:bg-white/50 w-2'
                  }`}
                  aria-label={`Voir professeur ${index + 1}`}
                />
              ))}
            </div>

            {/* Miniatures en bandeau */}
            <div className="flex gap-3 justify-center mt-6 flex-wrap">
              {teachingProfessors.map((prof, index) => (
                <button
                  key={prof.id}
                  onClick={() => setActiveProfIndex(index)}
                  className={`relative w-14 h-14 md:w-16 md:h-16 rounded-xl overflow-hidden transition-all duration-300 ${
                    index === activeProfIndex 
                      ? 'ring-3 ring-primary ring-offset-2 scale-110' 
                      : 'opacity-50 hover:opacity-100 hover:scale-105'
                  }`}
                  style={{ backgroundColor: '#0d2138' }}
                >
                  {professorPhotos[prof.slug] ? (
                    <img 
                      src={professorPhotos[prof.slug]} 
                      alt={prof.name}
                      className="absolute inset-0 w-full h-full object-contain object-bottom"
                    />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-white text-sm font-bold tracking-wide">
                        {prof.name.split(' ').map(n => n[0]?.toUpperCase()).slice(0, 2).join('')}
                      </span>
                    </div>
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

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
