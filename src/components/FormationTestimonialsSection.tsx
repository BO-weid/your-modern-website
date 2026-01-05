import { motion } from 'framer-motion';
import { Quote, ChevronLeft, ChevronRight, User, ArrowRight } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { usePublicTestimonials } from '@/hooks/useTestimonials';
import { getTestimonialPhoto } from '@/lib/testimonialPhotos';
import { Loader2 } from 'lucide-react';

interface FormationTestimonialsSectionProps {
  program: 'prepa-ecg' | 'prepa-mpsi' | 'school-talents';
  title?: string;
  subtitle?: string;
}

export const FormationTestimonialsSection = ({ 
  program, 
  title = "Ils ont vécu l'expérience WeiD",
  subtitle = "Témoignages d'étudiants"
}: FormationTestimonialsSectionProps) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  
  const { data: testimonials, isLoading } = usePublicTestimonials({ 
    program,
    category: 'student'
  });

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
      <section className="py-20 md:py-28">
        <div className="container mx-auto px-6 flex justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </section>
    );
  }

  if (!testimonials?.length) {
    return null;
  }

  const currentTestimonial = testimonials[currentIndex];
  const authorName = `${currentTestimonial.author_first_name} ${currentTestimonial.author_last_name}`;
  const photoUrl = currentTestimonial.photo_url?.startsWith('http') 
    ? currentTestimonial.photo_url 
    : getTestimonialPhoto(currentTestimonial.author_first_name, currentTestimonial.author_last_name);

  return (
    <section className="py-20 md:py-28">
      <div className="container mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <span className="section-subheading">{subtitle}</span>
          <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4">
            {title.split('WeiD')[0]}<span className="text-gradient">WeiD</span>{title.split('WeiD')[1] || ''}
          </h2>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2 }}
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
                      className="w-20 h-20 md:w-24 md:h-24 rounded-full object-cover border-4 border-primary/30 shadow-xl"
                    />
                  ) : (
                    <div className="w-20 h-20 md:w-24 md:h-24 rounded-full bg-primary/10 flex items-center justify-center border-4 border-primary/30">
                      <User className="w-10 h-10 text-primary" />
                    </div>
                  )}
                  <div>
                    <p className="text-lg md:text-xl font-serif font-semibold text-foreground">
                      {authorName}
                    </p>
                    {currentTestimonial.role && (
                      <p className="text-foreground/60 text-sm md:text-base">
                        {currentTestimonial.role}
                      </p>
                    )}
                    {currentTestimonial.year && (
                      <p className="text-foreground/50 text-sm">
                        Promotion {currentTestimonial.year}
                      </p>
                    )}
                  </div>
                </div>
                {currentTestimonial.school_integrated && (
                  <div className="px-4 py-2 rounded-full bg-primary/10 border border-primary/20">
                    <span className="text-primary font-semibold text-sm md:text-base">
                      Intégré à {currentTestimonial.school_integrated}
                    </span>
                  </div>
                )}
              </motion.div>
            </div>

            {/* Navigation */}
            {testimonials.length > 1 && (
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
            )}
          </div>

          {/* Link to full testimonials page */}
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.4 }}
            className="text-center mt-8"
          >
            <Button variant="outline" size="lg" className="rounded-full" asChild>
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
