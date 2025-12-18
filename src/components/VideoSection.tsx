import { motion, useInView, AnimatePresence } from 'framer-motion';
import { useRef, useState, useEffect } from 'react';
import { Volume2 } from 'lucide-react';

export const VideoSection = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-50px' });
  const [showNudge, setShowNudge] = useState(true);
  const [showControls, setShowControls] = useState(false);

  const youtubeVideoId = "Gn5JJXBZSIc";

  // Hide nudge after 10 seconds
  useEffect(() => {
    if (showControls) return;
    const timer = setTimeout(() => setShowNudge(false), 10000);
    return () => clearTimeout(timer);
  }, [showControls]);

  const handleActivateSound = () => {
    setShowControls(true);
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
        <div className="relative w-full aspect-[21/9] overflow-hidden">
          {/* YouTube Embed */}
          <iframe
            src={`https://www.youtube.com/embed/${youtubeVideoId}?autoplay=1&mute=${showControls ? 0 : 1}&loop=1&playlist=${youtubeVideoId}&controls=${showControls ? 1 : 0}&showinfo=0&rel=0&modestbranding=1&playsinline=1`}
            className="absolute inset-0 w-full h-full scale-110"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            title="WeiD Présentation"
          />
          
          {/* Subtle Gradient Overlays */}
          <div className="absolute inset-0 bg-gradient-to-t from-background/20 via-transparent to-background/10 pointer-events-none" />

          {/* Sound Nudge - Large centered overlay */}
          <AnimatePresence>
            {showNudge && isInView && !showControls && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5, delay: 0.5 }}
                className="absolute inset-0 flex items-center justify-center z-10 cursor-pointer"
                onClick={handleActivateSound}
              >
                {/* Semi-transparent overlay */}
                <div className="absolute inset-0 bg-background/30 backdrop-blur-[2px]" />
                
                {/* Central CTA */}
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.8, opacity: 0 }}
                  transition={{ duration: 0.5, delay: 0.8 }}
                  className="relative flex flex-col items-center gap-4"
                >
                  {/* Pulsing ring effect */}
                  <motion.div
                    animate={{ 
                      scale: [1, 1.3, 1],
                      opacity: [0.5, 0, 0.5]
                    }}
                    transition={{ duration: 2, repeat: Infinity, ease: 'easeOut' }}
                    className="absolute inset-0 rounded-full bg-primary/30"
                    style={{ width: 120, height: 120, top: -10, left: '50%', marginLeft: -60 }}
                  />
                  
                  {/* Main button */}
                  <motion.div
                    animate={{ 
                      scale: [1, 1.05, 1],
                    }}
                    transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
                    className="relative flex items-center justify-center w-24 h-24 rounded-full bg-primary shadow-lg shadow-primary/40"
                  >
                    <motion.div
                      animate={{ rotate: [0, -15, 15, -15, 0] }}
                      transition={{ duration: 0.6, repeat: Infinity, repeatDelay: 1.5 }}
                    >
                      <Volume2 className="w-10 h-10 text-primary-foreground" />
                    </motion.div>
                  </motion.div>
                  
                  {/* Text */}
                  <motion.div
                    initial={{ y: 10, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 1.2 }}
                    className="text-center"
                  >
                    <p className="text-lg font-semibold text-foreground mb-1">
                      Cliquez pour activer le son
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Découvrez notre présentation vidéo
                    </p>
                  </motion.div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </section>
  );
};