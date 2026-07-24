import { useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Professor } from '@/hooks/useProfessors';

// Silhouette affichée quand un professeur n'a pas de photo (ou que l'image ne charge pas)
export const ProfessorSilhouette = ({ className = 'w-full h-full' }: { className?: string }) => (
  <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
    <circle cx="50" cy="38" r="17" className="fill-white/15" />
    <path d="M50 60c-17 0-29 9.5-31 24.5V100h62V84.5C79 69.5 67 60 50 60z" className="fill-white/15" />
  </svg>
);

// Anciens établissements : badge + ligne « Ancien professeur à … »
export const professorEstablishments: Record<string, string> = {
  'Pierre Rizkallah': 'Ginette',
  'Philippe Gallic': 'Henri IV',
  'Catherine Velay': 'Louis Le Grand',
  'Daniel Saadoun': 'Saint-Louis',
  'Axel Delmotte': 'WeiD',
  'Samy Sissaid': 'Polytechnique',
};

// Établissements actuels : badge uniquement (le poste est en cours)
export const professorCurrentEstablishments: Record<string, string> = {
  'Stéphane Gonnord': 'Lycée du Parc',
  'Thomas Pochart': 'Polytechnique',
  'Sophie Donné': 'Stanislas',
  'Hervé Affriat': 'Stanislas',
  'Nicolas Schaeffer': 'ENS Rennes',
  'Maud Saveyroux': 'Lycée Jacques Prévert',
};

export const professorCVShort: Record<string, string> = {
  'Philippe Gallic': 'Plus de 20 ans d\'enseignement en CPGE au lycée Henri IV.',
  'Catherine Velay': 'Professeur agrégée de physique, ancienne enseignante à Louis Le Grand.',
  'Pierre Rizkallah': 'Professeur de chimie, ancien enseignant au lycée Sainte-Geneviève (Ginette).',
  'Daniel Saadoun': 'Professeur agrégé de lettres, ancien enseignant au lycée Saint-Louis.',
  'Axel Delmotte': 'Professeur de mathématiques, co-fondateur de WeiD.',
  'Samy Sissaid': 'Diplômé de l\'École Polytechnique, professeur de sciences de l\'ingénieur.',
  'Nicolas Schaeffer': 'Docteur et agrégé de mathématiques (ENS Rennes), auteur d\'un manuel de référence pour la MPSI.',
  'Emmanuel Treilleux': 'Professeur de mathématiques en classe préparatoire scientifique.',
  'Anatole Bauduin': 'Professeur agrégé de physique.',
  'Hervé Affriat': 'Encadre les TP de physique et le TIPE, également au lycée Stanislas.',
  'Thomas Pochart': 'Polytechnicien (X2019), doctorant en physique. Enseigne également à Henri IV.',
  'Stéphane Gonnord': 'Professeur au lycée du Parc, auteur de manuels de référence.',
  'Sophie Donné': 'Professeure d\'anglais en prépa MP au lycée Stanislas.',
  'Wenqi Shu-Quartier-dit-Maire': 'Professeure agrégée en sciences industrielles de l\'ingénieur.',
  'Maud Saveyroux': 'Agrégée de chimie (ENS Cachan), professeure en CPGE, membre de jurys de concours (e3a, ESM Saint-Cyr).',
};

// Bio affichable : bio complète en base, sinon mini-CV local, sinon rien
export const professorBio = (professor: Professor) =>
  professor.bio || professorCVShort[professor.name] || '';

export const establishmentBadge = (name: string) =>
  professorEstablishments[name] || professorCurrentEstablishments[name];

export const ProfessorAvatar = ({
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

interface ProfessorBioModalProps {
  professors: Professor[];
  openIndex: number | null;
  onOpenIndexChange: (index: number | null) => void;
}

/**
 * Modale de biographie avec navigation de professeur en professeur (carousel),
 * pilotée par l'index du professeur ouvert. Partagée entre les grilles de
 * cartes (ProfessorCards) et les cartes mises en avant (ProfessorSpotlight).
 */
export const ProfessorBioModal = ({
  professors,
  openIndex,
  onOpenIndexChange,
}: ProfessorBioModalProps) => {
  const current = openIndex !== null ? professors[openIndex] : null;
  const goPrev = () =>
    onOpenIndexChange(openIndex === null ? null : (openIndex - 1 + professors.length) % professors.length);
  const goNext = () =>
    onOpenIndexChange(openIndex === null ? null : (openIndex + 1) % professors.length);

  return (
    <Dialog open={openIndex !== null} onOpenChange={open => !open && onOpenIndexChange(null)}>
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
                  onClick={() => onOpenIndexChange(null)}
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
  );
};
