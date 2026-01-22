import { motion, useInView } from 'framer-motion';
import { useRef, useState } from 'react';
import { Dumbbell, Music } from 'lucide-react';

// Sports photos
import talentsVolleySmash from '@/assets/talents-action/talents-volley-smash.jpg';
import talentsKayakSlalom1 from '@/assets/talents-action/talents-kayak-slalom-1.jpg';
import talentsKayakSlalom2 from '@/assets/talents-action/talents-kayak-slalom-2.jpg';
import talentsCourseDepart from '@/assets/talents-action/talents-course-depart.jpg';
import talentsEquestre1 from '@/assets/talents-action/talents-equestre-1.jpg';
import talentsEquestre2 from '@/assets/talents-action/talents-equestre-2.jpg';
import talentsEquestre4 from '@/assets/talents-action/talents-equestre-4.jpg';
import talentsMartinKayak from '@/assets/talents-action/talents-martin-kayak.png';
import talentsInesBoxe from '@/assets/talents-action/talents-ines-boxe.png';
import talentsElenaSaut from '@/assets/talents-action/talents-elena-saut.png';

// Arts photos
import talentsPianoProfil from '@/assets/talents-action/talents-piano-profil.jpg';
import talentsPianoMains from '@/assets/talents-action/talents-piano-mains.jpg';
import talentsPianoSteinway from '@/assets/talents-action/talents-piano-steinway.jpg';
import talentsPianoConcentration from '@/assets/talents-action/talents-piano-concentration.jpg';
import talentsPianoSalle from '@/assets/talents-action/talents-piano-salle.jpg';

const sportsPhotos = [
  { src: talentsVolleySmash, alt: 'Volleyball', sport: 'Volleyball' },
  { src: talentsKayakSlalom1, alt: 'Canoë-kayak', sport: 'Canoë-kayak' },
  { src: talentsMartinKayak, alt: 'Canoë-kayak', sport: 'Canoë-kayak' },
  { src: talentsInesBoxe, alt: 'Boxe', sport: 'Boxe' },
  { src: talentsElenaSaut, alt: 'Équitation', sport: 'Équitation' },
  { src: talentsEquestre1, alt: 'Équitation', sport: 'Équitation' },
  { src: talentsEquestre2, alt: 'Équitation', sport: 'Équitation' },
  { src: talentsEquestre4, alt: 'Équitation', sport: 'Équitation' },
  { src: talentsCourseDepart, alt: 'Athlétisme', sport: 'Athlétisme' },
  { src: talentsKayakSlalom2, alt: 'Canoë-kayak', sport: 'Canoë-kayak' },
];

const artsPhotos = [
  { src: talentsPianoProfil, alt: 'Piano', art: 'Musique classique' },
  { src: talentsPianoMains, alt: 'Piano', art: 'Musique classique' },
  { src: talentsPianoSteinway, alt: 'Piano', art: 'Musique classique' },
  { src: talentsPianoConcentration, alt: 'Piano', art: 'Musique classique' },
  { src: talentsPianoSalle, alt: 'Piano', art: 'Musique classique' },
];

export const TalentsSportsArtsSection = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-100px' });
  const [activeTab, setActiveTab] = useState<'sports' | 'arts'>('sports');

  const photos = activeTab === 'sports' ? sportsPhotos : artsPhotos;

  return (
    <section ref={ref} className="py-20 md:py-28 bg-section-light-bg">
      <div className="container mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
          className="text-center mb-12"
        >
          <span className="text-primary text-sm font-semibold tracking-wider uppercase">Galerie</span>
          <h2 className="text-3xl md:text-4xl font-serif font-bold text-section-light-fg mt-4">
            Sports & <span className="text-primary">Arts</span>
          </h2>
          <p className="text-section-light-muted max-w-2xl mx-auto mt-4">
            Nos étudiants s'épanouissent dans des disciplines variées, du sport de haut niveau aux arts
          </p>
        </motion.div>

        {/* Tabs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="flex justify-center gap-4 mb-10"
        >
          <button
            onClick={() => setActiveTab('sports')}
            className={`flex items-center gap-2 px-6 py-3 rounded-full font-medium transition-all ${
              activeTab === 'sports'
                ? 'bg-primary text-primary-foreground shadow-lg'
                : 'bg-white text-section-light-muted hover:bg-gray-100 border border-gray-200'
            }`}
          >
            <Dumbbell className="w-5 h-5" />
            Sports
          </button>
          <button
            onClick={() => setActiveTab('arts')}
            className={`flex items-center gap-2 px-6 py-3 rounded-full font-medium transition-all ${
              activeTab === 'arts'
                ? 'bg-primary text-primary-foreground shadow-lg'
                : 'bg-white text-section-light-muted hover:bg-gray-100 border border-gray-200'
            }`}
          >
            <Music className="w-5 h-5" />
            Arts
          </button>
        </motion.div>

        {/* Gallery */}
        <motion.div
          key={activeTab}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4 }}
          className="overflow-x-auto scrollbar-hide pb-4 -mx-6 px-6"
        >
          <div className="flex gap-4" style={{ width: 'max-content' }}>
            {photos.map((photo, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.05 }}
                className="relative flex-shrink-0 w-64 md:w-80 h-72 md:h-96 rounded-2xl overflow-hidden group"
              >
                <img
                  src={photo.src}
                  alt={photo.alt}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                <div className="absolute bottom-4 left-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <span className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/90 text-primary-foreground text-sm font-medium">
                    {activeTab === 'sports' ? <Dumbbell className="w-3 h-3" /> : <Music className="w-3 h-3" />}
                    {activeTab === 'sports' ? photo.sport : photo.art}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={isInView ? { opacity: 1 } : {}}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="text-center text-section-light-muted text-sm mt-6"
        >
          Faites défiler pour voir plus →
        </motion.p>
      </div>
    </section>
  );
};
