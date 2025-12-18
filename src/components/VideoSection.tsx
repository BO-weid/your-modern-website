import { motion, useInView, AnimatePresence } from 'framer-motion';
import { useRef, useState, useEffect } from 'react';
import { Volume2 } from 'lucide-react';

export const VideoSection = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-50px' });
  const [showNudge, setShowNudge] = useState(true);
  const [hasInteracted, setHasInteracted] = useState(false);

  const youtubeVideoId = "Gn5JJXBZSIc";

  // Hide nudge after 8 seconds or on interaction
  useEffect(() => {
    if (hasInteracted) return;
    const timer = setTimeout(() => setShowNudge(false), 8000);
    return () => clearTimeout(timer);
  }, [hasInteracted]);

  const handleVideoClick = () => {
    setHasInteracted(true);
    setShowNudge(false);
  };

  return (
    <section ref={ref} className="relative bg-background">
      <motion.div
        initial={{ opacity: 0 }}
        animate={isInView ? { opacity: 1 } : {}}
        transition={{ duration: 1 }}
        className="w-full"
      >
        {/* Video Container with Cinematic Aspect Ratio */}
        <div className="relative w-full aspect-[21/9] overflow-hidden" onClick={handleVideoClick}>
          {/* YouTube Embed */}
          <iframe
            src={`https://www.youtube.com/embed/${youtubeVideoId}?autoplay=1&mute=1&loop=1&playlist=${youtubeVideoId}&controls=0&showinfo=0&rel=0&modestbranding=1&playsinline=1`}
            className="absolute inset-0 w-full h-full scale-110"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            title="WeiD Présentation"
          />
          
          {/* Subtle Gradient Overlays */}
          <div className="absolute inset-0 bg-gradient-to-t from-background/20 via-transparent to-background/10 pointer-events-none" />

          {/* Sound Nudge */}
          <AnimatePresence>
            {showNudge && isInView && (
              <motion.div
                initial={{ opacity: 0, y: 20, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.9 }}
                transition={{ duration: 0.5, delay: 1 }}
                className="absolute bottom-6 right-6 pointer-events-none z-10"
              >
                <motion.div
                  animate={{ 
                    scale: [1, 1.05, 1],
                    boxShadow: [
                      '0 0 0 0 rgba(232, 160, 66, 0.4)',
                      '0 0 0 10px rgba(232, 160, 66, 0)',
                      '0 0 0 0 rgba(232, 160, 66, 0)'
                    ]
                  }}
                  transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                  className="flex items-center gap-2 bg-background/90 backdrop-blur-sm px-4 py-2.5 rounded-full border border-primary/30"
                >
                  <motion.div
                    animate={{ rotate: [0, -10, 10, -10, 0] }}
                    transition={{ duration: 0.5, repeat: Infinity, repeatDelay: 2 }}
                  >
                    <Volume2 className="w-5 h-5 text-primary" />
                  </motion.div>
                  <span className="text-sm font-medium text-foreground">
                    Cliquez pour activer le son
                  </span>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </section>
  );
};