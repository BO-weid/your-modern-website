import { useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useProfessors } from '@/hooks/useProfessors';
import { Skeleton } from '@/components/ui/skeleton';
import {
  ProfessorBioModal,
  ProfessorSilhouette,
  professorEstablishments,
  professorCurrentEstablishments,
  professorCVShort,
} from '@/components/ProfessorBioModal';

// Ré-exports historiques : ces constantes vivaient ici avant l'extraction de la modale
export {
  ProfessorSilhouette,
  professorEstablishments,
  professorCurrentEstablishments,
  professorCVShort,
} from '@/components/ProfessorBioModal';

// Photo avec repli automatique sur la silhouette si l'image est absente ou cassée
const ProfessorPhoto = ({ photoUrl, name }: { photoUrl: string | null; name: string }) => {
  const [broken, setBroken] = useState(false);
  if (!photoUrl || broken) {
    return (
      <div className="w-full h-full flex items-end justify-center overflow-hidden">
        <ProfessorSilhouette className="w-28 h-28 -mb-1" />
      </div>
    );
  }
  return (
    <img
      src={photoUrl}
      alt={name}
      onError={() => setBroken(true)}
      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
    />
  );
};

interface ProfessorCardsProps {
  filiere?: 'prepa-scientifique' | 'prepa-ecg' | 'mpsi' | 'pcsi' | 'mp' | 'school-talents' | 'prepa-mpsi';
  title?: string;
  subtitle?: string;
  maxCards?: number;
  priorityNames?: string[];
}

// Ordre d'affichage des disciplines pour les équipes de classe
const subjectRank = (subject: string | null) => {
  const s = (subject || '').toLowerCase();
  if (s.startsWith('math')) return 0;
  if (s.includes('td/tp')) return 2;
  if (s.startsWith('physique')) return 1;
  if (s.startsWith('chimie')) return 3;
  if (s.startsWith('lettres') || s.includes('philo')) return 4;
  if (s.includes('ingénieur')) return 5;
  if (s.startsWith('informatique')) return 6;
  if (s.startsWith('anglais') || s.includes('lv1')) return 7;
  return 8;
};

const ProfessorCards = ({
  filiere = 'prepa-scientifique',
  title = 'professeurs',
  subtitle = 'Des professeurs d\'excellence issus des meilleures classes préparatoires parisiennes.',
  maxCards = 4,
  priorityNames = ['Philippe Gallic', 'Catherine Velay'],
}: ProfessorCardsProps) => {
  const { data: professors, isLoading } = useProfessors(filiere);
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const featuredProfessors = (() => {
    if (!professors) return [];
    const bySubject = [...professors].sort(
      (a, b) => subjectRank(a.subject) - subjectRank(b.subject) || (a.sort_order ?? 0) - (b.sort_order ?? 0)
    );
    const priority = bySubject.filter(p => priorityNames.includes(p.name));
    const others = bySubject.filter(p => !priorityNames.includes(p.name));
    return [...priority, ...others].slice(0, maxCards);
  })();

  return (
    <section className="py-20">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-14"
        >
          <span className="text-primary text-sm font-semibold tracking-wider uppercase">Équipe pédagogique</span>
          <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4 mb-4">
            Nos <span className="text-primary">{title}</span>
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">{subtitle}</p>
        </motion.div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-5xl mx-auto">
            {Array.from({ length: maxCards }).map((_, i) => (
              <Skeleton key={i} className="h-64 rounded-2xl" />
            ))}
          </div>
        ) : featuredProfessors.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 max-w-5xl mx-auto">
            {featuredProfessors.map((professor, index) => (
              <motion.div
                key={professor.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="bg-card border border-border rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow group"
              >
                {/* Photo */}
                <div className="relative h-40 bg-navy-deep flex items-center justify-center">
                  {(professorEstablishments[professor.name] || professorCurrentEstablishments[professor.name]) && (
                    <div className="absolute top-3 right-3 bg-primary text-primary-foreground text-[10px] font-semibold px-2.5 py-1 rounded-full shadow-md z-10">
                      {professorEstablishments[professor.name] || professorCurrentEstablishments[professor.name]}
                    </div>
                  )}
                  <ProfessorPhoto photoUrl={professor.photo_url} name={professor.name} />
                </div>

                {/* Info */}
                <div className="p-5">
                  <h4 className="font-serif font-bold text-foreground text-base">{professor.name}</h4>
                  <p className="text-sm text-primary font-medium mt-0.5">{professor.subject}</p>
                  {professorEstablishments[professor.name] && (
                    <p className="text-xs text-muted-foreground mt-2">
                      Ancien professeur à {professorEstablishments[professor.name]}
                    </p>
                  )}
                  {professorCVShort[professor.name] && (
                    <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                      {professorCVShort[professor.name]}
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={() => setOpenIndex(index)}
                    className="inline-flex items-center gap-1 text-xs text-primary hover:text-primary/80 font-medium mt-3 transition-colors"
                  >
                    Découvrir son parcours
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        ) : null}

        <div className="text-center mt-10">
          <Link
            to="/formations/prepa-scientifique/professeurs"
            className="inline-flex items-center gap-2 text-primary hover:text-primary/80 font-medium transition-colors"
          >
            Découvrir tous nos professeurs
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      <ProfessorBioModal
        professors={featuredProfessors}
        openIndex={openIndex}
        onOpenIndexChange={setOpenIndex}
      />
    </section>
  );
};

export default ProfessorCards;
