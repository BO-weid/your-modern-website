import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';

export const VideoSection = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-50px' });

  const youtubeVideoId = "Gn5JJXBZSIc";

  return (
    <section ref={ref} className="relative bg-background py-16">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={isInView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.8 }}
        className="container mx-auto px-4"
      >
        {/* Header */}
        <div className="text-center mb-10">
          <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-4">
            Découvrez le groupe WeiD en vidéo
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Plongez au cœur de notre établissement et découvrez notre vision pédagogique, 
            nos campus et l'accompagnement unique que nous offrons à nos étudiants.&nbsp;
          </p>
        </div>

        {/* Video */}
        <div className="flex justify-center">
          <div className="w-full max-w-3xl">
            <div className="relative w-full aspect-video rounded-xl overflow-hidden shadow-2xl">
              <iframe
                src={`https://www.youtube.com/embed/${youtubeVideoId}?rel=0&modestbranding=1`}
                className="absolute inset-0 w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                allowFullScreen
                title="WeiD Présentation"
              />
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
};