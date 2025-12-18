import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';

// Images for gallery rows
import campusRunning from '@/assets/campus-running.jpg';
import campusConference from '@/assets/campus-conference.jpg';
import campusSport1 from '@/assets/campus-sport-1.png';
import campusFootball from '@/assets/campus-football.png';
import campusClassroom from '@/assets/campus-classroom.jpg';
import galleryStudy from '@/assets/gallery-study.jpg';
import galleryClassroomWeid from '@/assets/gallery-classroom-weid.jpg';
import galleryAmphitheater from '@/assets/gallery-amphitheater.jpg';
import galleryGroupChateau from '@/assets/gallery-group-chateau.jpg';

// Row 1 images (scrolls left)
const row1Images = [
  { src: campusRunning, alt: 'Course matinale' },
  { src: galleryStudy, alt: 'Étude individuelle' },
  { src: campusConference, alt: 'Conférence WeiD' },
  { src: galleryAmphitheater, alt: 'Amphithéâtre' },
  { src: campusSport1, alt: 'Sport collectif' },
];

// Row 2 images (scrolls right)
const row2Images = [
  { src: galleryClassroomWeid, alt: 'Salle de classe WeiD' },
  { src: campusFootball, alt: 'Football' },
  { src: galleryGroupChateau, alt: 'Photo de groupe au château' },
  { src: campusClassroom, alt: 'Salle de classe' },
];

const MarqueeRow = ({ 
  images, 
  direction = 'left',
  speed = 30
}: { 
  images: { src: string; alt: string }[];
  direction?: 'left' | 'right';
  speed?: number;
}) => {
  // Double the images for seamless loop
  const duplicatedImages = [...images, ...images];
  
  return (
    <div className="relative overflow-hidden py-2">
      <div 
        className={`flex gap-4 ${direction === 'left' ? 'animate-marquee-left' : 'animate-marquee-right'}`}
        style={{ 
          animationDuration: `${speed}s`,
        }}
      >
        {duplicatedImages.map((image, index) => (
          <div
            key={index}
            className="relative flex-shrink-0 h-48 md:h-64 rounded-xl overflow-hidden group"
            style={{ width: index % 3 === 0 ? '320px' : index % 3 === 1 ? '400px' : '280px' }}
          >
            <img
              src={image.src}
              alt={image.alt}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          </div>
        ))}
      </div>
    </div>
  );
};

export const PhotoGallerySection = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-100px' });

  return (
    <section ref={ref} className="py-24 md:py-32 bg-secondary/30 relative overflow-hidden">
      <div className="container mx-auto px-6 mb-12">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
          className="text-center"
        >
          <span className="section-subheading">Galerie</span>
          <h2 className="section-heading mt-4">
            La vie à <span className="text-gradient">WeiD</span>
          </h2>
          <p className="text-foreground/60 max-w-2xl mx-auto mt-4">
            Découvrez notre campus, nos événements et la vie quotidienne de nos étudiants
          </p>
        </motion.div>
      </div>

      {/* Scrolling Gallery */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={isInView ? { opacity: 1 } : {}}
        transition={{ duration: 0.8, delay: 0.3 }}
        className="space-y-4"
      >
        {/* Row 1 - Scrolls Left */}
        <MarqueeRow images={row1Images} direction="left" speed={35} />
        
        {/* Row 2 - Scrolls Right */}
        <MarqueeRow images={row2Images} direction="right" speed={40} />
      </motion.div>
    </section>
  );
};
