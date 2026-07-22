import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { Professor } from '@/hooks/useProfessors';
import {
  ProfessorBioModal,
  professorBio,
  establishmentBadge,
  ProfessorAvatar,
} from '@/components/ProfessorBioModal';

interface ProfessorSpotlightProps {
  professors: Professor[];
}

/**
 * Grille de cartes professeurs mises en avant : bio en aperçu au survol,
 * clic pour ouvrir la biographie complète dans une modale avec navigation
 * de professeur en professeur.
 */
export const ProfessorSpotlight = ({ professors }: ProfessorSpotlightProps) => {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  if (professors.length === 0) return null;

  return (
    <>
      <div className="grid grid-cols-2 gap-4">
        {professors.map((professor, index) => {
          const bio = professorBio(professor);
          return (
            <motion.button
              key={professor.id}
              type="button"
              onClick={() => setOpenIndex(index)}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.08 }}
              className="bg-navy-deep rounded-2xl p-5 text-center group relative overflow-visible cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-primary transition-shadow hover:shadow-xl hover:shadow-primary/10"
              aria-label={`Voir la biographie de ${professor.name}`}
            >
              {establishmentBadge(professor.name) && (
                <div className="absolute -top-2 -right-2 bg-primary text-primary-foreground text-[10px] font-semibold px-2 py-0.5 rounded-full shadow-md z-20">
                  {establishmentBadge(professor.name)}
                </div>
              )}

              <div className="w-20 h-20 rounded-full overflow-hidden mx-auto mb-3 ring-2 ring-primary/40 group-hover:ring-primary group-hover:scale-105 transition-all">
                <ProfessorAvatar professor={professor} className="w-full h-full" />
              </div>
              <h4 className="font-semibold text-white text-sm">{professor.name}</h4>
              <p className="text-xs text-primary">{professor.subject}</p>

              {/* Aperçu de la bio au survol */}
              <div className="absolute inset-0 z-10 rounded-2xl bg-navy-deep/95 backdrop-blur-sm p-4 flex flex-col justify-center opacity-0 group-hover:opacity-100 focus-visible:opacity-100 transition-opacity duration-200 pointer-events-none">
                <h4 className="font-semibold text-white text-sm mb-1">{professor.name}</h4>
                {bio ? (
                  <div
                    className="text-[11px] text-white/75 leading-snug line-clamp-4 [&_strong]:text-primary"
                    dangerouslySetInnerHTML={{ __html: bio }}
                  />
                ) : (
                  <p className="text-[11px] text-white/75">{professor.subject}</p>
                )}
                <span className="text-[11px] text-primary font-medium mt-2 inline-flex items-center justify-center gap-1">
                  Voir la biographie
                  <ArrowRight className="w-3 h-3" />
                </span>
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Modale biographie avec carousel de profs */}
      <ProfessorBioModal
        professors={professors}
        openIndex={openIndex}
        onOpenIndexChange={setOpenIndex}
      />
    </>
  );
};
