import { motion, useInView } from 'framer-motion';
import { useRef, useState } from 'react';
import { X } from 'lucide-react';

import campusStudents1 from '@/assets/campus-students-1.jpg';
import campusStudents2 from '@/assets/campus-students-2.jpg';
import campusRunning from '@/assets/campus-running.jpg';
import campusConference from '@/assets/campus-conference.jpg';
import campusSport1 from '@/assets/campus-sport-1.png';
import campusFootball from '@/assets/campus-football.png';
import campusClassroom from '@/assets/campus-classroom.jpg';
import campusWorking1 from '@/assets/campus-working-1.jpg';
import campusWorking2 from '@/assets/campus-working-2.jpg';
import campusWorking3 from '@/assets/campus-working-3.jpg';
import campusWorking4 from '@/assets/campus-working-4.jpg';
import campusBlackboard1 from '@/assets/campus-blackboard-1.jpg';
import campusBlackboard2 from '@/assets/campus-blackboard-2.jpg';
import campusBlackboard3 from '@/assets/campus-blackboard-3.jpg';
import campusStudyGirl from '@/assets/campus-study-girl.jpg';

const galleryImages = [
  { src: campusWorking1, alt: 'Étudiants en travail collectif', category: 'Académique' },
  { src: campusBlackboard2, alt: 'Étudiants au tableau', category: 'Académique' },
  { src: campusWorking2, alt: 'Concentration des étudiants', category: 'Académique' },
  { src: campusRunning, alt: 'Course matinale étudiants', category: 'Sport' },
  { src: campusBlackboard1, alt: 'Étudiant écrivant au tableau', category: 'Académique' },
  { src: campusWorking3, alt: 'Salle de travail pleine', category: 'Académique' },
  { src: campusStudyGirl, alt: 'Étudiante en révision', category: 'Vie étudiante' },
  { src: campusConference, alt: 'Conférence WeiD', category: 'Événements' },
  { src: campusStudents1, alt: 'Étudiants WeiD', category: 'Vie étudiante' },
  { src: campusBlackboard3, alt: 'Cours de mathématiques', category: 'Académique' },
  { src: campusWorking4, alt: 'Étudiants concentrés', category: 'Académique' },
  { src: campusStudents2, alt: 'Groupe étudiants WeiD', category: 'Vie étudiante' },
  { src: campusSport1, alt: 'Sport collectif', category: 'Sport' },
  { src: campusFootball, alt: 'Match de football', category: 'Sport' },
  { src: campusClassroom, alt: 'Salle de classe WeiD', category: 'Académique' },
];

export const PhotoGallerySection = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-100px' });
  const [selectedImage, setSelectedImage] = useState<typeof galleryImages[0] | null>(null);

  return (
    <section ref={ref} className="py-24 md:py-32 bg-secondary/30 relative overflow-hidden">
      <div className="container mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
          className="text-center mb-16"
        >
          <span className="section-subheading">Galerie</span>
          <h2 className="section-heading mt-4">
            La vie à <span className="text-gradient">WeiD</span>
          </h2>
          <p className="text-foreground/60 max-w-2xl mx-auto mt-4">
            Découvrez notre campus, nos événements et la vie quotidienne de nos étudiants
          </p>
        </motion.div>

        {/* Masonry Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {galleryImages.map((image, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={isInView ? { opacity: 1, scale: 1 } : {}}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              className={`relative overflow-hidden rounded-2xl cursor-pointer group ${
                index === 0 ? 'col-span-2 row-span-2' : ''
              } ${index === 3 ? 'col-span-2' : ''}`}
              onClick={() => setSelectedImage(image)}
            >
              <div className={`relative ${index === 0 ? 'aspect-square' : 'aspect-[4/3]'}`}>
                <img
                  src={image.src}
                  alt={image.alt}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
                {/* Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                
                {/* Category Badge */}
                <div className="absolute bottom-4 left-4 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-4 group-hover:translate-y-0">
                  <span className="px-3 py-1 bg-primary/90 text-primary-foreground text-sm rounded-full font-medium">
                    {image.category}
                  </span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Lightbox */}
      {selectedImage && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-background/95 backdrop-blur-xl flex items-center justify-center p-6"
          onClick={() => setSelectedImage(null)}
        >
          <button
            onClick={() => setSelectedImage(null)}
            className="absolute top-6 right-6 p-2 rounded-full bg-foreground/10 hover:bg-foreground/20 transition-colors"
          >
            <X className="w-6 h-6 text-foreground" />
          </button>
          <motion.img
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.3 }}
            src={selectedImage.src}
            alt={selectedImage.alt}
            className="max-w-full max-h-[85vh] object-contain rounded-xl"
            onClick={(e) => e.stopPropagation()}
          />
        </motion.div>
      )}
    </section>
  );
};
