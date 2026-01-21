import { motion } from 'framer-motion';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { CTASection } from '@/components/CTASection';
import { JPOBanner } from '@/components/JPOBanner';
import { SchoolTalentsSubNav } from '@/components/FormationSubNav';
import { PageHero } from '@/components/PageHero';
import { SEOHead, schoolTalentsSEO, schoolTalentsStructuredData } from '@/components/SEOHead';
import { Button } from '@/components/ui/button';
import { Quote, Play, Star, GraduationCap, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useTalentsTestimonials } from '@/hooks/useTalentsTestimonials';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

// Images pour le hero dynamique
import heroKayak from '@/assets/talents-action/talents-kayak-slalom-1.jpg';
import heroEquestre from '@/assets/talents-action/talents-equestre-1.jpg';
import heroPiano from '@/assets/talents-action/talents-piano-concentration.jpg';
import heroBoxe from '@/assets/talents-action/talents-ines-boxe.png';
import heroVolley from '@/assets/talents-action/talents-volley-smash.jpg';
import heroCheval from '@/assets/talents-action/talents-elena-saut.png';

const heroImages = [heroKayak, heroEquestre, heroPiano, heroBoxe, heroVolley, heroCheval];

const SchoolTalentsTemoignages = () => {
  const [selectedVideo, setSelectedVideo] = useState<string | null>(null);
  const [currentTestimonialIndex, setCurrentTestimonialIndex] = useState(0);

  // Fetch testimonials for talents program with local image support
  const { data: testimonials = [], isLoading: testimonialsLoading } = useTalentsTestimonials();

  // Auto-rotate testimonials
  useEffect(() => {
    if (testimonials.length === 0) return;
    const interval = setInterval(() => {
      setCurrentTestimonialIndex((prev) => (prev + 1) % testimonials.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [testimonials.length]);

  // Fetch videos related to WeiD Talents
  const { data: videos } = useQuery({
    queryKey: ['talents-videos'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('videos')
        .select('*')
        .eq('status', 'active')
        .or('category.eq.WeiD Talents,category.eq.Séminaires')
        .order('sort_order')
        .limit(6);
      
      if (error) throw error;
      return data;
    }
  });

  return (
    <main className="min-h-screen bg-background">
      <SEOHead 
        {...schoolTalentsSEO.temoignages}
        canonical="https://weid.education/formations/weid-school-talents/temoignages"
        structuredData={schoolTalentsStructuredData}
      />
      <Navbar />
      <JPOBanner />
      <SchoolTalentsSubNav />
      
      {/* Hero Section */}
      <PageHero
        images={heroImages}
        breadcrumb={{ label: 'WeiD School Talents', href: '/formations/weid-school-talents' }}
        title="Témoignages"
        subtitle="Ils ont vécu l'expérience WeiD Talents"
        centered
        minHeight="min-h-[50vh]"
        overlayOpacity={45}
      />

      {/* Nos étudiants - Carrousel principal */}
      {testimonials.length > 0 && (
      <section className="py-16 md:py-24 bg-section-light-bg overflow-hidden">
        <div className="container mx-auto px-6 md:px-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <span className="text-primary text-sm font-semibold tracking-wider uppercase">Ils témoignent</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-section-light-fg mt-4">
              Nos <span className="text-primary">étudiants</span>
            </h2>
          </motion.div>

          {/* Carrousel principal - Image pleine largeur avec citation intégrée */}
          <div className="max-w-5xl mx-auto mb-12">
            <motion.div 
              className="relative aspect-[3/4] sm:aspect-[4/3] md:aspect-[16/9] rounded-3xl overflow-hidden shadow-2xl"
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
            >
              {testimonials.map((t, index) => (
                <motion.img
                  key={t.id}
                  src={t.image}
                  alt={t.author}
                  className={`absolute inset-0 w-full h-full object-cover ${
                    t.author === 'Imad' ? 'object-top' : 'object-center'
                  }`}
                  initial={{ opacity: 0, scale: 1.1 }}
                  animate={{ 
                    opacity: index === currentTestimonialIndex ? 1 : 0,
                    scale: index === currentTestimonialIndex ? 1 : 1.1
                  }}
                  transition={{ duration: 0.8, ease: "easeInOut" }}
                />
              ))}
              
              {/* Overlay gradient pour lisibilité du texte */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
              
              {/* Badge sport en haut */}
              {testimonials[currentTestimonialIndex] && (
              <motion.div 
                className="absolute top-6 left-6 bg-primary text-white px-4 py-2 rounded-full font-semibold text-sm shadow-lg"
                key={currentTestimonialIndex}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 }}
              >
                {testimonials[currentTestimonialIndex].sport}
              </motion.div>
              )}
              
              {/* Contenu en bas de l'image : nom, rôle et citation */}
              {testimonials[currentTestimonialIndex] && (
              <motion.div 
                className="absolute bottom-0 left-0 right-0 p-6 md:p-10"
                key={`content-${currentTestimonialIndex}`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <div className="max-w-3xl">
                  <p className="text-white/90 text-base md:text-xl lg:text-2xl italic leading-relaxed mb-4">
                    "{testimonials[currentTestimonialIndex].quote}"
                  </p>
                  <div className="flex items-center gap-4">
                    <div>
                      <p className="text-white text-xl md:text-2xl font-serif font-bold">
                        {testimonials[currentTestimonialIndex].author}
                      </p>
                      <p className="text-white/70 text-sm md:text-base">
                        {testimonials[currentTestimonialIndex].role} • {testimonials[currentTestimonialIndex].year}
                      </p>
                    </div>
                  </div>
                </div>
                
                {/* Indicateurs de progression */}
                <div className="flex gap-2 mt-6">
                  {testimonials.map((_, index) => (
                    <button
                      key={index}
                      onClick={() => setCurrentTestimonialIndex(index)}
                      className={`h-1 rounded-full transition-all duration-500 ${
                        index === currentTestimonialIndex 
                          ? 'bg-white w-10' 
                          : 'bg-white/40 hover:bg-white/60 w-6'
                      }`}
                      aria-label={`Voir témoignage ${index + 1}`}
                    />
                  ))}
                </div>
              </motion.div>
              )}
            </motion.div>
          </div>

          {/* Miniatures cliquables */}
          <div className="grid grid-cols-4 gap-4 max-w-3xl mx-auto">
            {testimonials.map((t, index) => (
              <button
                key={t.id}
                onClick={() => setCurrentTestimonialIndex(index)}
                className={`relative aspect-square rounded-2xl overflow-hidden transition-all duration-300 ${
                  index === currentTestimonialIndex 
                    ? 'ring-4 ring-primary ring-offset-2 scale-105' 
                    : 'opacity-60 hover:opacity-100 hover:scale-102'
                }`}
              >
                <img 
                  src={t.image} 
                  alt={t.author}
                  className={`w-full h-full object-cover ${
                    t.author === 'Imad' ? 'object-top' : 'object-center'
                  }`}
                />
                <div className={`absolute inset-0 transition-opacity duration-300 ${
                  index === currentTestimonialIndex 
                    ? 'bg-transparent' 
                    : 'bg-black/20'
                }`} />
                <div className="absolute bottom-2 left-2 right-2">
                  <p className="text-white text-xs font-semibold truncate drop-shadow-lg">
                    {t.author}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>
      )}

      {/* Video Testimonials Section */}
      {videos && videos.length > 0 && (
        <section className="py-20 md:py-28 bg-muted/30">
          <div className="container mx-auto px-4 md:px-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="text-center mb-16"
            >
              <span className="text-primary font-medium tracking-widest uppercase text-sm mb-4 block">
                En vidéo
              </span>
              <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground">
                Témoignages vidéo
              </h2>
            </motion.div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {videos.map((video, index) => (
                <motion.div
                  key={video.id}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="group cursor-pointer"
                  onClick={() => setSelectedVideo(video.youtube_id)}
                >
                  <div className="relative aspect-video rounded-xl overflow-hidden mb-4">
                    <img
                      src={`https://img.youtube.com/vi/${video.youtube_id}/maxresdefault.jpg`}
                      alt={video.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      onError={(e) => {
                        e.currentTarget.src = `https://img.youtube.com/vi/${video.youtube_id}/hqdefault.jpg`;
                      }}
                    />
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center group-hover:bg-black/50 transition-colors">
                      <div className="w-16 h-16 bg-primary/90 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                        <Play className="w-8 h-8 text-white fill-white ml-1" />
                      </div>
                    </div>
                  </div>
                  <h3 className="text-lg font-semibold text-foreground group-hover:text-primary transition-colors">
                    {video.title}
                  </h3>
                  {video.description && (
                    <p className="text-sm text-foreground/70 mt-1">{video.description}</p>
                  )}
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Written Testimonials Section */}
      <section className="py-20 md:py-28">
        <div className="container mx-auto px-4 md:px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="text-center mb-16"
          >
            <span className="text-primary font-medium tracking-widest uppercase text-sm mb-4 block">
              Leurs témoignages
            </span>
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground">
              Ce qu'ils disent de nous
            </h2>
          </motion.div>

          {testimonialsLoading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
            </div>
          ) : testimonials && testimonials.length > 0 ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {testimonials.map((testimonial, index) => (
                <motion.div
                  key={testimonial.id}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="bg-card border border-border rounded-2xl p-8 hover:shadow-xl transition-all duration-300"
                >
                  <Quote className="w-10 h-10 text-primary/30 mb-4" />
                  <p className="text-foreground/80 mb-6 leading-relaxed italic">
                    "{testimonial.quote}"
                  </p>
                  <div className="flex items-center gap-4">
                    {testimonial.image ? (
                      <img
                        src={testimonial.image}
                        alt={testimonial.author}
                        className="w-14 h-14 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center">
                        <span className="text-xl font-bold text-primary">
                          {testimonial.author.charAt(0)}
                        </span>
                      </div>
                    )}
                    <div>
                      <p className="font-semibold text-foreground">
                        {testimonial.author}
                      </p>
                      {testimonial.role && (
                        <p className="text-sm text-foreground/70">{testimonial.role}</p>
                      )}
                      {testimonial.sport && (
                        <p className="text-sm text-primary">{testimonial.sport}</p>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <GraduationCap className="w-16 h-16 text-muted-foreground/30 mx-auto mb-4" />
              <p className="text-muted-foreground">
                Les témoignages de nos étudiants Talents arrivent bientôt !
              </p>
            </div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 md:py-28 bg-muted/30">
        <div className="container mx-auto px-4 md:px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="max-w-3xl mx-auto text-center"
          >
            <Star className="w-16 h-16 text-primary mx-auto mb-6" />
            <h2 className="text-3xl md:text-4xl font-bold mb-6 text-foreground">
              Rejoignez l'aventure WeiD Talents
            </h2>
            <p className="text-lg text-foreground/70 mb-8">
              Comme eux, conciliez votre passion sportive ou artistique avec une formation d'excellence.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button asChild size="lg" className="gap-2">
                <Link to="/candidature">
                  Candidater maintenant
                  <ArrowRight className="w-5 h-5" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link to="/formations/school-talents">
                  Découvrir la formation
                </Link>
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Video Modal */}
      {selectedVideo && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4"
          onClick={() => setSelectedVideo(null)}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-full max-w-5xl aspect-video"
            onClick={(e) => e.stopPropagation()}
          >
            <iframe
              src={`https://www.youtube.com/embed/${selectedVideo}?autoplay=1`}
              title="YouTube video"
              className="w-full h-full rounded-xl"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </motion.div>
          <button
            onClick={() => setSelectedVideo(null)}
            className="absolute top-6 right-6 text-white hover:text-primary transition-colors"
          >
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </motion.div>
      )}

      <CTASection />
      <Footer />
    </main>
  );
};

export default SchoolTalentsTemoignages;
