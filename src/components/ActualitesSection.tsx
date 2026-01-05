import { motion, useInView } from 'framer-motion';
import { useRef, useState } from 'react';
import { Play, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

const videos = [
  {
    id: '8JFPkk1wKVQ',
    title: 'Séminaire d\'intégration 2025',
    description: 'Découvrez les moments forts du séminaire d\'intégration de la promotion 2025.',
    category: 'Vie étudiante'
  },
  {
    id: 'VGNt1x-vUPw',
    title: 'Concours d\'éloquence',
    description: 'Revivez les meilleurs moments du concours d\'éloquence WeiD.',
    category: 'Événements'
  },
  {
    id: 'jzIECV8nmlE',
    title: 'Dans la peau de Martin Cornu',
    description: 'Suivez le quotidien de Martin, étudiant sportif de haut niveau à WeiD Talents.',
    category: 'WeiD Talents',
    startTime: 46
  },
  {
    id: 'lL9fjbXavpA',
    title: 'Séminaire INSEP - Retour d\'Imad',
    description: 'Imad partage son expérience du séminaire à l\'INSEP.',
    category: 'Séminaires'
  },
  {
    id: 'ILh7qzxAbwA',
    title: 'Séminaire Leadership',
    description: 'Développer son leadership : immersion dans notre séminaire dédié.',
    category: 'Séminaires'
  }
];

export const ActualitesSection = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-50px' });
  const [currentIndex, setCurrentIndex] = useState(0);
  const [playingVideo, setPlayingVideo] = useState<string | null>(null);

  const visibleCount = 3;
  const maxIndex = Math.max(0, videos.length - visibleCount);

  const handlePrev = () => {
    setCurrentIndex((prev) => Math.max(0, prev - 1));
  };

  const handleNext = () => {
    setCurrentIndex((prev) => Math.min(maxIndex, prev + 1));
  };

  const getYouTubeThumbnail = (videoId: string) => {
    return `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`;
  };

  const getVideoUrl = (video: typeof videos[0]) => {
    const baseUrl = `https://www.youtube.com/embed/${video.id}?rel=0&modestbranding=1&autoplay=1`;
    return video.startTime ? `${baseUrl}&start=${video.startTime}` : baseUrl;
  };

  return (
    <section ref={ref} className="py-20 bg-muted/30">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-4">
            Actualités WeiD
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Découvrez la vie à WeiD à travers nos dernières vidéos
          </p>
        </motion.div>

        <div className="relative">
          {/* Navigation buttons */}
          <Button
            variant="outline"
            size="icon"
            className="absolute -left-4 top-1/2 -translate-y-1/2 z-10 bg-background/90 backdrop-blur-sm shadow-lg hidden md:flex"
            onClick={handlePrev}
            disabled={currentIndex === 0}
          >
            <ChevronLeft className="h-5 w-5" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="absolute -right-4 top-1/2 -translate-y-1/2 z-10 bg-background/90 backdrop-blur-sm shadow-lg hidden md:flex"
            onClick={handleNext}
            disabled={currentIndex >= maxIndex}
          >
            <ChevronRight className="h-5 w-5" />
          </Button>

          {/* Carousel container */}
          <div className="overflow-hidden">
            <motion.div
              className="flex gap-6"
              animate={{ x: `-${currentIndex * (100 / visibleCount + 2)}%` }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            >
              {videos.map((video, index) => (
                <motion.div
                  key={video.id}
                  initial={{ opacity: 0, y: 30 }}
                  animate={isInView ? { opacity: 1, y: 0 } : {}}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="flex-shrink-0 w-full md:w-[calc(33.333%-1rem)]"
                >
                  <div className="bg-background rounded-xl overflow-hidden shadow-lg hover:shadow-xl transition-all duration-300 group">
                    {/* Video thumbnail / player */}
                    <div className="relative aspect-video">
                      {playingVideo === video.id ? (
                        <iframe
                          src={getVideoUrl(video)}
                          className="absolute inset-0 w-full h-full"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                          allowFullScreen
                          title={video.title}
                        />
                      ) : (
                        <>
                          <img
                            src={getYouTubeThumbnail(video.id)}
                            alt={video.title}
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-0 bg-black/30 group-hover:bg-black/40 transition-colors" />
                          <button
                            onClick={() => setPlayingVideo(video.id)}
                            className="absolute inset-0 flex items-center justify-center"
                          >
                            <div className="w-16 h-16 rounded-full bg-primary/90 flex items-center justify-center transform group-hover:scale-110 transition-transform shadow-lg">
                              <Play className="h-7 w-7 text-primary-foreground ml-1" fill="currentColor" />
                            </div>
                          </button>
                          <span className="absolute top-3 left-3 bg-primary/90 text-primary-foreground text-xs font-medium px-3 py-1 rounded-full">
                            {video.category}
                          </span>
                        </>
                      )}
                    </div>
                    
                    {/* Video info */}
                    <div className="p-5">
                      <h3 className="font-semibold text-foreground text-lg mb-2 line-clamp-1">
                        {video.title}
                      </h3>
                      <p className="text-muted-foreground text-sm line-clamp-2">
                        {video.description}
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </div>

          {/* Mobile navigation dots */}
          <div className="flex justify-center gap-2 mt-6 md:hidden">
            {videos.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentIndex(index)}
                className={`w-2 h-2 rounded-full transition-colors ${
                  index === currentIndex ? 'bg-primary' : 'bg-muted-foreground/30'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
