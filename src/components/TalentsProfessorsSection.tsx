import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { useProfessors } from "@/hooks/useProfessors";
import { Button } from "@/components/ui/button";
import { ChevronRight, GraduationCap } from "lucide-react";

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

// Photos équipe de direction
import simonChaussendePhoto from "@/assets/simon-chaussende.png";
import davidCollePhoto from "@/assets/david-colle-new.png";
import francoisLibertPhoto from "@/assets/francois-libert.png";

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
};

// Équipe de direction avec les descriptions fournies
const directionTeam = [
  {
    name: "Simon Chaussende",
    firstName: "Simon",
    lastName: "CHAUSSENDE",
    role: "Directeur Général de WeiD et responsable des partenariats",
    bio: "Diplômé d'HEC et du master Innovation de Polytechnique, Simon Chaussende a participé à la Coupe de France en Open Skif et atteint un haut niveau en planche à voile dans plusieurs compétitions nationales. Aujourd'hui, il participe à de nombreux marathons, trails et triathlons en Europe. Il cultive un intérêt très marqué pour le théâtre, qu'il fréquente régulièrement, ainsi que pour l'innovation, qui demeure au cœur de son parcours académique.",
    photo: simonChaussendePhoto,
  },
  {
    name: "David Colle",
    firstName: "David",
    lastName: "COLLE",
    role: "Président de WeiD et responsable pédagogique",
    bio: "Diplômé de l'Université Paris Dauphine, David Colle enseigne l'économie en classes préparatoires HEC et INSP depuis plus de 20 ans. Encore junior, il a atteint le niveau national en football mais sa préférence allait au ski alpin, qu'il pratique encore assidûment, et surtout à ses études. Passionné qu'il est de musique et de littérature, il intervient également en tant que conférencier sur des sujets qui dépassent le cadre de l'économie.",
    photo: davidCollePhoto,
  },
  {
    name: "François Libert",
    firstName: "François",
    lastName: "LIBERT",
    role: "Directeur du programme WeiD Talents",
    bio: "Diplômé d'HEC et de Polytechnique, François Libert a pratiqué le football et le tennis à haut niveau avant de choisir de se consacrer à ses études en classe préparatoire. Passionné de sport, il continue de pratiquer du sport en compétition en football et en athlétisme. Il nourrit un vif intérêt pour l'Histoire de France, domaine dans lequel il lit de nombreux essais, ainsi que pour les questions d'éducation, en particulier les innovations pédagogiques et leur intégration concrète dans les apprentissages.",
    photo: francoisLibertPhoto,
  },
];

interface TalentsProfessorsSectionProps {
  linkTo?: string;
}

export const TalentsProfessorsSection = ({ 
  linkTo = '/formations/school-talents/equipe'
}: TalentsProfessorsSectionProps) => {
  const { data: professors, isLoading } = useProfessors('school-talents');

  if (isLoading) {
    return (
      <div className="animate-pulse">
        <div className="h-96 bg-white/50 rounded-3xl" />
      </div>
    );
  }

  // Filtrer les professeurs (exclure l'équipe de direction qui est gérée séparément)
  const teachingProfessors = professors?.filter(p => 
    !['david-colle-talents'].includes(p.slug)
  ) || [];

  return (
    <div className="space-y-20">
      {/* Section 1: L'équipe de direction */}
      <div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h3 className="text-2xl md:text-3xl font-serif font-bold text-section-light-fg">
            L'équipe de <span className="text-primary">direction</span>
          </h3>
        </motion.div>

        <div className="bg-navy-deep rounded-3xl p-8 md:p-12">
          <div className="grid md:grid-cols-3 gap-8 md:gap-12">
            {directionTeam.map((member, index) => (
              <motion.div
                key={member.name}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="text-center"
              >
                {/* Titre avec prénom en italique et nom en gras */}
                <div className="mb-6">
                  <h4 className="text-xl md:text-2xl text-white">
                    <span className="font-serif italic font-normal">{member.firstName}</span>
                    <br />
                    <span className="font-bold tracking-wide">{member.lastName}</span>
                  </h4>
                  <p className="text-primary font-medium text-sm mt-2 leading-snug">
                    {member.role}
                  </p>
                </div>

                {/* Photo au milieu */}
                <div className="relative w-40 h-40 mx-auto mb-6 rounded-2xl overflow-hidden bg-white/10">
                  <img 
                    src={member.photo} 
                    alt={member.name}
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* Bio en dessous */}
                <p className="text-white/80 text-sm leading-relaxed text-justify">
                  {member.bio}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Section 2: Nos professeurs */}
      {teachingProfessors.length > 0 && (
        <div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h3 className="text-2xl md:text-3xl font-serif font-bold text-section-light-fg">
              Nos <span className="text-primary">professeurs</span>
            </h3>
          </motion.div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 md:gap-8">
            {teachingProfessors.map((prof, index) => (
              <motion.div
                key={prof.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.05 }}
                className="text-center group"
              >
                {/* Nom du professeur */}
                <h4 className="text-lg font-serif font-bold text-section-light-fg mb-3">
                  {prof.name}
                </h4>

                {/* Photo au milieu avec fond bleu WeiD */}
                <div className="relative aspect-[3/4] rounded-2xl overflow-hidden mb-4 bg-gradient-to-b from-navy-deep via-navy-deep/95 to-navy-deep group-hover:shadow-xl transition-shadow">
                  {/* Motif décoratif */}
                  <div className="absolute top-0 right-0 w-16 h-16 bg-primary/20 rounded-full blur-2xl" />
                  
                  {professorPhotos[prof.slug] ? (
                    <img 
                      src={professorPhotos[prof.slug]} 
                      alt={prof.name}
                      className="absolute inset-0 w-full h-full object-contain object-bottom"
                      style={{ filter: 'drop-shadow(0 5px 15px rgba(0, 0, 0, 0.3))' }}
                    />
                  ) : (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <GraduationCap className="w-16 h-16 text-white/30" />
                    </div>
                  )}

                  {/* Badge matière */}
                  <div className="absolute top-3 left-3 bg-primary text-white px-3 py-1 rounded-full text-xs font-semibold">
                    {prof.subject}
                  </div>
                </div>

                {/* Description sous la photo */}
                {prof.bio && (
                  <p className="text-section-light-muted text-sm leading-relaxed line-clamp-3">
                    {prof.bio}
                  </p>
                )}
              </motion.div>
            ))}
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
