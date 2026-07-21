import { useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Professor } from '@/hooks/useProfessors';
import {
  ProfessorSilhouette,
  professorEstablishments,
  professorCurrentEstablishments,
  professorCVShort,
} from '@/components/ProfessorCards';

// Bio affichable : bio complète en base, sinon mini-CV local, sinon rien
const professorBio = (professor: Professor) =>
  professor.bio || professorCVShort[professor.name] || '';

const establishmentBadge = (name: string) =>
  professorEstablishments[name] || professorCurrentEstablishments[name];

const ProfessorAvatar = ({
  professor,
  className,
}: {
  professor: Professor;
  className: string;
}) => {
  const [broken, setBroken] = useState(false);
  if (!professor.photo_url || broken) {
    return (
      <div className={`${className} bg-white/10 flex items-end justify-center overflow-hidden`}>
        <ProfessorSilhouette className="w-3/4 h-3/4" />
      </div>
    );
  }
  return (
    <img
      src={professor.photo_url}
      alt={professor.name}
      onError={() => setBroken(true)}
      className={`${className} object-cover`}
    />
  );
};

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

  const current = openIndex !== null ? professors[openIndex] : null;
  const goPrev = () =>
    setOpenIndex(i => (i === null ? null : (i - 1 + professors.length) % professors.length));
  const goNext = () => setOpenIndex(i => (i === null ? null : (i + 1) % professors.length));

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
      <Dialog open={openIndex !== null} onOpenChange={open => !open && setOpenIndex(null)}>
        <DialogContent
          className="max-w-2xl bg-navy-deep border-white/10 text-white p-0 overflow-hidden"
          onKeyDown={e => {
            if (e.key === 'ArrowLeft') goPrev();
            if (e.key === 'ArrowRight') goNext();
          }}
        >
          {current && (
            <div className="relative">
              <button
                type="button"
                onClick={goPrev}
                aria-label="Professeur précédent"
                className="absolute left-2 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white/10 hover:bg-primary hover:text-primary-foreground flex items-center justify-center transition-colors"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Professeur suivant"
                className="absolute right-2 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-white/10 hover:bg-primary hover:text-primary-foreground flex items-center justify-center transition-colors"
              >
                <ChevronRight className="w-5 h-5" />
              </button>

              <motion.div
                key={current.id}
                initial={{ opacity: 0, x: 16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.2 }}
                className="px-14 py-10"
              >
                  <div className="flex flex-col items-center text-center mb-6">
                    <div className="relative">
                      <div className="w-28 h-28 rounded-full overflow-hidden ring-4 ring-primary/40">
                        <ProfessorAvatar professor={current} className="w-full h-full" />
                      </div>
                      {establishmentBadge(current.name) && (
                        <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground text-[10px] font-semibold px-2.5 py-0.5 rounded-full shadow-md whitespace-nowrap">
                          {establishmentBadge(current.name)}
                        </div>
                      )}
                    </div>
                    <DialogTitle className="font-serif text-2xl text-white mt-5">
                      {current.name}
                    </DialogTitle>
                    <DialogDescription className="text-primary font-medium text-sm mt-1">
                      {current.subject}
                      {current.title ? ` · ${current.title}` : ''}
                    </DialogDescription>
                  </div>

                  {professorBio(current) ? (
                    <div
                      className="text-white/80 leading-relaxed text-sm max-h-[40vh] overflow-y-auto [&_strong]:text-primary"
                      dangerouslySetInnerHTML={{ __html: professorBio(current) }}
                    />
                  ) : (
                    <p className="text-white/60 text-sm text-center italic">
                      Biographie à venir.
                    </p>
                  )}

                  <div className="flex items-center justify-between mt-8">
                    <span className="text-xs text-white/50">
                      {openIndex! + 1} / {professors.length}
                    </span>
                    <Link
                      to="/formations/prepa-scientifique/professeurs"
                      className="inline-flex items-center gap-1.5 text-sm text-primary hover:text-primary/80 font-medium transition-colors"
                      onClick={() => setOpenIndex(null)}
                    >
                      Découvrir tous nos professeurs
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </motion.div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
};
