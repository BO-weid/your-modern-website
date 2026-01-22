import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';

// Sports photos
import talentsVolleySmash from '@/assets/talents-action/talents-volley-smash.jpg';
import talentsKayakSlalom1 from '@/assets/talents-action/talents-kayak-slalom-1.jpg';
import talentsKayakSlalom2 from '@/assets/talents-action/talents-kayak-slalom-2.jpg';
import talentsKayakSlalom3 from '@/assets/talents-action/talents-kayak-slalom-3.jpg';
import talentsCourseDepart from '@/assets/talents-action/talents-course-depart.jpg';
import talentsCoursePodium from '@/assets/talents-action/talents-course-podium.jpg';
import talentsEquestre1 from '@/assets/talents-action/talents-equestre-1.jpg';
import talentsEquestre2 from '@/assets/talents-action/talents-equestre-2.jpg';
import talentsEquestre3 from '@/assets/talents-action/talents-equestre-3.jpg';
import talentsEquestre4 from '@/assets/talents-action/talents-equestre-4.jpg';
import talentsMartinKayak from '@/assets/talents-action/talents-martin-kayak.png';
import talentsInesBoxe from '@/assets/talents-action/talents-ines-boxe.png';
import talentsInesMedaille from '@/assets/talents-action/talents-ines-medaille.png';
import talentsElenaSaut from '@/assets/talents-action/talents-elena-saut.png';
import talentsElenaCheval from '@/assets/talents-action/talents-elena-cheval.png';

// Arts photos
import talentsPianoProfil from '@/assets/talents-action/talents-piano-profil.jpg';
import talentsPianoMains from '@/assets/talents-action/talents-piano-mains.jpg';
import talentsPianoSteinway from '@/assets/talents-action/talents-piano-steinway.jpg';
import talentsPianoConcentration from '@/assets/talents-action/talents-piano-concentration.jpg';
import talentsPianoSalle from '@/assets/talents-action/talents-piano-salle.jpg';

// Row 1 images - Sports (scrolls left)
const row1Images = [
  { src: talentsVolleySmash, alt: 'Volleyball smash', width: '350px' },
  { src: talentsKayakSlalom1, alt: 'Kayak slalom', width: '280px' },
  { src: talentsMartinKayak, alt: 'Martin célébration kayak', width: '320px' },
  { src: talentsEquestre1, alt: 'Saut équestre', width: '300px' },
  { src: talentsInesBoxe, alt: 'Inès boxe', width: '280px' },
  { src: talentsCourseDepart, alt: 'Départ course', width: '350px' },
  { src: talentsEquestre2, alt: 'Cavalière', width: '280px' },
  { src: talentsKayakSlalom2, alt: 'Kayak gates', width: '320px' },
];

// Row 2 images - Sports + Arts (scrolls right)
const row2Images = [
  { src: talentsPianoProfil, alt: 'Pianiste profil', width: '350px' },
  { src: talentsElenaSaut, alt: 'Elena saut obstacle', width: '300px' },
  { src: talentsPianoMains, alt: 'Mains sur piano', width: '280px' },
  { src: talentsInesMedaille, alt: 'Inès médaille', width: '260px' },
  { src: talentsKayakSlalom3, alt: 'Kayak slalom', width: '320px' },
  { src: talentsPianoSteinway, alt: 'Steinway', width: '350px' },
  { src: talentsEquestre3, alt: 'Cavalière obstacle', width: '280px' },
  { src: talentsCoursePodium, alt: 'Podium médaille', width: '260px' },
  { src: talentsElenaCheval, alt: 'Elena et son cheval', width: '300px' },
  { src: talentsPianoSalle, alt: 'Salle de concert', width: '380px' },
];

const MarqueeRow = ({ 
  images, 
  direction = 'left',
  speed = 30
}: { 
  images: { src: string; alt: string; width: string }[];
  direction?: 'left' | 'right';
  speed?: number;
}) => {
  const duplicatedImages = [...images, ...images];
  
  return (
    <div className="relative overflow-hidden py-3">
      <div 
        className={`flex gap-4 ${direction === 'left' ? 'animate-marquee-left' : 'animate-marquee-right'}`}
        style={{ 
          animationDuration: `${speed}s`,
        }}
      >
        {duplicatedImages.map((image, index) => (
          <div
            key={index}
            className="relative flex-shrink-0 h-56 md:h-72 rounded-2xl overflow-hidden group"
            style={{ width: image.width }}
          >
            <img
              src={image.src}
              alt={image.alt}
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
            <div className="absolute bottom-0 left-0 right-0 p-4 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
              <span className="text-white text-sm font-medium">{image.alt}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const TalentsGallerySection = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-100px' });

  return (
    <section ref={ref} className="py-16 md:py-24 relative overflow-hidden">
      <div className="container mx-auto px-6 mb-10">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
          className="text-center"
        >
          <span className="text-primary text-sm font-semibold tracking-wider uppercase">En action</span>
          <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4">
            Nos <span className="text-primary">talents</span> en action
          </h2>
          <p className="text-foreground/60 max-w-2xl mx-auto mt-4">
            Découvrez nos étudiants dans leur discipline : sports de haut niveau et pratiques artistiques
          </p>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={isInView ? { opacity: 1 } : {}}
        transition={{ duration: 0.8, delay: 0.3 }}
        className="space-y-3"
      >
        <MarqueeRow images={row1Images} direction="left" speed={40} />
        <MarqueeRow images={row2Images} direction="right" speed={45} />
      </motion.div>
    </section>
  );
};

// Export photos for use in other components
export {
  talentsVolleySmash,
  talentsKayakSlalom1,
  talentsKayakSlalom2,
  talentsKayakSlalom3,
  talentsCourseDepart,
  talentsCoursePodium,
  talentsEquestre1,
  talentsEquestre2,
  talentsEquestre3,
  talentsEquestre4,
  talentsMartinKayak,
  talentsInesBoxe,
  talentsInesMedaille,
  talentsElenaSaut,
  talentsElenaCheval,
  talentsPianoProfil,
  talentsPianoMains,
  talentsPianoSteinway,
  talentsPianoConcentration,
  talentsPianoSalle,
};
