import { motion, useInView } from 'framer-motion';
import { useRef, useEffect, useState } from 'react';
import { Play, Pause, Volume2, VolumeX } from 'lucide-react';

export const VideoSection = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-50px' });
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);

  // YouTube video ID - remplacez par votre ID de vidéo
  const youtubeVideoId = "dQw4w9WgXcQ"; // Placeholder - changez cette valeur

  return (
    <section ref={ref} className="relative bg-background">
      <motion.div
        initial={{ opacity: 0 }}
        animate={isInView ? { opacity: 1 } : {}}
        transition={{ duration: 1 }}
        className="w-full"
      >
        {/* Video Container with Cinematic Aspect Ratio */}
        <div className="relative w-full aspect-[21/9] overflow-hidden">
          {/* YouTube Embed */}
          <iframe
            src={`https://www.youtube.com/embed/${youtubeVideoId}?autoplay=1&mute=1&loop=1&playlist=${youtubeVideoId}&controls=0&showinfo=0&rel=0&modestbranding=1&playsinline=1`}
            className="absolute inset-0 w-full h-full scale-110"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            title="WeiD Présentation"
          />
          
          {/* Gradient Overlays */}
          <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-background/50 pointer-events-none" />
          <div className="absolute inset-0 bg-gradient-to-r from-background/30 via-transparent to-background/30 pointer-events-none" />
          
          {/* Content Overlay */}
          <div className="absolute inset-0 flex items-center justify-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.8, delay: 0.5 }}
              className="text-center px-6"
            >
              <h2 className="text-3xl md:text-5xl lg:text-6xl font-serif font-semibold text-foreground mb-4 drop-shadow-lg">
                Découvrez notre <span className="text-gradient">univers</span>
              </h2>
              <p className="text-lg md:text-xl text-foreground/80 max-w-2xl mx-auto drop-shadow-md">
                Une expérience éducative unique au cœur d'un campus d'exception
              </p>
            </motion.div>
          </div>
        </div>
      </motion.div>
    </section>
  );
};
