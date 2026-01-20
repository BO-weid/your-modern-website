import { motion, useInView } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { Quote, ChevronLeft, ChevronRight, ArrowRight, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { useFeaturedTestimonials } from '@/hooks/useTestimonials';
import { getTestimonialPhoto } from '@/lib/testimonialPhotos';
import { Loader2 } from 'lucide-react';

export const TestimonialsSection = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-100px' });
  const [currentIndex, setCurrentIndex] = useState(0);
  const [forceVisible, setForceVisible] = useState(false);
  
  const { data: testimonials, isLoading, error } = useFeaturedTestimonials(true);

  // Sécurité: si l'observer ne déclenche pas (rare), on n'affiche jamais une section vide.
  useEffect(() => {
    const t = window.setTimeout(() => setForceVisible(true), 1200);
    return () => window.clearTimeout(t);
  }, []);

  const shouldAnimate = isInView || forceVisible;

  const nextTestimonial = () => {
    if (!testimonials?.length) return;
    setCurrentIndex((prev) => (prev + 1) % testimonials.length);
  };

  const prevTestimonial = () => {
    if (!testimonials?.length) return;
    setCurrentIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length);
  };

  if (isLoading) {
    return (
      <section id="testimonials" className="py-24 md:py-32 bg-secondary/30">
        <div className="container mx-auto px-6 flex justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section id="testimonials" className="py-24 md:py-32 bg-secondary/30" ref={ref}>
        <div className="container mx-auto px-6">
          <div className="text-center">
            <span className="section-subheading">Témoignages</span>
            <h2 className="section-heading mt-4">
              Parents et élèves parlent de <span className="text-gradient">WeiD</span>
            </h2>
            <p className="mt-6 text-foreground/70">
              Les témoignages sont temporairement indisponibles. Veuillez réessayer plus tard.
            </p>
          </div>
        </div>
      </section>
    );
  }

  if (!testimonials?.length) {
    return (
      <section id="testimonials" className="py-24 md:py-32 bg-secondary/30" ref={ref}>
        <div className="container mx-auto px-6">
          <div className="text-center">
            <span className="section-subheading">Témoignages</span>
            <h2 className="section-heading mt-4">
              Parents et élèves parlent de <span className="text-gradient">WeiD</span>
            </h2>
            <p className="mt-6 text-foreground/70">
              Les témoignages seront bientôt affichés ici.
            </p>
          </div>
        </div>
      </section>
    );
  }

  const currentTestimonial = testimonials[currentIndex];
  const authorName = `${currentTestimonial.author_first_name} ${currentTestimonial.author_last_name}`;
  const photoUrl = currentTestimonial.photo_url?.startsWith('http') 
    ? currentTestimonial.photo_url 
    : getTestimonialPhoto(currentTestimonial.author_first_name, currentTestimonial.author_last_name);

  return (
    <section id="testimonials" className="py-24 md:py-32 bg-secondary/30" ref={ref}>
      <div className="container mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={shouldAnimate ? { opacity: 1, y: 0 } : { opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center mb-16"
        >
          <span className="section-subheading">Témoignages</span>
          <h2 className="section-heading mt-4">
            Parents et élèves parlent de <span className="text-gradient">WeiD</span>
          </h2>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={shouldAnimate ? { opacity: 1, y: 0 } : { opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="max-w-4xl mx-auto"
        >
          <div className="glass-card rounded-3xl p-8 md:p-12 relative overflow-hidden">
            {/* Quote Icon */}
            <div className="absolute top-8 left-8 opacity-10">
              <Quote className="w-24 h-24 text-primary" />
            </div>

            {/* Testimonial Content */}
            <div className="relative z-10">
              <motion.p
                key={currentIndex}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.5 }}
                className="text-lg md:text-xl text-foreground/80 leading-relaxed mb-8 italic font-light"
              >
                "{currentTestimonial.quote}"
              </motion.p>

              <motion.div
                key={`author-${currentIndex}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="flex items-center justify-between flex-wrap gap-4"
              >
                <div className="flex items-center gap-6">
                  {photoUrl ? (
                    <img
                      src={photoUrl}
                      alt={authorName}
                      className="w-28 h-28 rounded-full object-cover border-4 border-primary/30 shadow-xl"
                    />
                  ) : (
                    <div className="w-28 h-28 rounded-full bg-primary/10 flex items-center justify-center border-4 border-primary/30">
                      <User className="w-14 h-14 text-primary" />
                    </div>
                  )}
                  <div>
                    <p className="text-xl font-serif font-semibold text-foreground">
                      {authorName}
                    </p>
                    <p className="text-foreground/60">
                      {currentTestimonial.role}
                    </p>
                  </div>
                </div>
                {currentTestimonial.school_integrated && (
                  <div className="px-4 py-2 rounded-full bg-primary/10 border border-primary/20">
                    <span className="text-primary font-semibold">
                      {currentTestimonial.school_integrated}
                    </span>
                  </div>
                )}
              </motion.div>
            </div>

            {/* Navigation */}
            <div className="flex items-center justify-center gap-4 mt-8 pt-8 border-t border-border/50">
              <Button
                variant="ghost"
                size="icon"
                onClick={prevTestimonial}
                className="rounded-full"
              >
                <ChevronLeft className="w-5 h-5" />
              </Button>
              
              <div className="flex gap-2">
                {testimonials.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentIndex(index)}
                    className={`w-2 h-2 rounded-full transition-all ${
                      index === currentIndex 
                        ? 'w-8 bg-primary' 
                        : 'bg-foreground/20 hover:bg-foreground/40'
                    }`}
                  />
                ))}
              </div>

              <Button
                variant="ghost"
                size="icon"
                onClick={nextTestimonial}
                className="rounded-full"
              >
                <ChevronRight className="w-5 h-5" />
              </Button>
            </div>
          </div>

          {/* Link to full testimonials page */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={shouldAnimate ? { opacity: 1 } : { opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="text-center mt-8"
          >
            <Button variant="outline" size="lg" asChild>
              <Link to="/temoignages" className="group">
                Voir tous les témoignages
                <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
              </Link>
            </Button>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
};
