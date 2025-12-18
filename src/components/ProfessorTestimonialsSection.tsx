import { motion, useInView } from 'framer-motion';
import { useRef, useState } from 'react';
import { Quote, ChevronRight } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useProfessorTestimonials } from '@/hooks/useProfessors';
import { ProfessorModal } from './ProfessorModal';

interface ProfessorTestimonialsSectionProps {
  title?: string;
  subtitle?: string;
  featured?: boolean;
  maxItems?: number;
}

export const ProfessorTestimonialsSection = ({
  title = "Les élèves parlent de nos professeurs",
  subtitle = "Témoignages",
  featured,
  maxItems,
}: ProfessorTestimonialsSectionProps) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-100px' });
  const { data: testimonials, isLoading } = useProfessorTestimonials(featured);
  const [selectedProfessorId, setSelectedProfessorId] = useState<string | null>(null);

  const displayedTestimonials = maxItems 
    ? testimonials?.slice(0, maxItems) 
    : testimonials;

  if (isLoading) {
    return (
      <section className="py-20 bg-background">
        <div className="container mx-auto px-6">
          <div className="flex justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
          </div>
        </div>
      </section>
    );
  }

  if (!displayedTestimonials || displayedTestimonials.length === 0) {
    return (
      <section className="py-20 bg-background" ref={ref}>
        <div className="container mx-auto px-6">
          <div className="text-center">
            <span className="section-subheading">{subtitle}</span>
            <h2 className="section-heading mt-4">{title}</h2>
            <p className="mt-4 text-muted-foreground">
              Aucun témoignage n’est disponible pour le moment.
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="temoignages-professeurs" className="py-20 bg-gradient-to-b from-background to-card/30" ref={ref}>
      <div className="container mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <span className="section-subheading">{subtitle}</span>
          <h2 className="section-heading mt-4">{title}</h2>
        </motion.div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayedTestimonials.map((testimonial, index) => (
            <motion.div
              key={testimonial.id}
              initial={{ opacity: 0, y: 30 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              className="glass-card rounded-2xl p-6 hover-lift cursor-pointer group"
              onClick={() => setSelectedProfessorId(testimonial.professor_id)}
            >
              {/* Quote Icon */}
              <Quote className="w-8 h-8 text-primary/40 mb-4" />
              
              {/* Quote Text */}
              <p className="text-foreground/80 italic mb-6 line-clamp-4">
                "{testimonial.quote}"
              </p>
              
              {/* Student Info */}
              <div className="flex items-center gap-3 mb-4 pb-4 border-b border-border/30">
                {testimonial.student_photo_url ? (
                  <Avatar className="w-12 h-12 border-2 border-primary/20">
                    <AvatarImage src={testimonial.student_photo_url} />
                    <AvatarFallback>
                      {testimonial.student_name.split(' ').map(n => n[0]).join('')}
                    </AvatarFallback>
                  </Avatar>
                ) : (
                  <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                    <span className="text-sm font-medium text-primary">
                      {testimonial.student_name.split(' ').map(n => n[0]).join('')}
                    </span>
                  </div>
                )}
                <div>
                  <p className="font-semibold">{testimonial.student_name}</p>
                  {testimonial.school_integrated && (
                    <p className="text-sm text-primary">{testimonial.school_integrated}</p>
                  )}
                  {testimonial.student_role && (
                    <p className="text-xs text-foreground/50">{testimonial.student_role}</p>
                  )}
                </div>
              </div>
              
              {/* Professor Info */}
              {testimonial.professor && (
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Avatar className="w-10 h-10 border border-border/50">
                      <AvatarImage src={testimonial.professor.photo_url || ''} />
                      <AvatarFallback className="text-xs bg-muted">
                        {testimonial.professor.name.split(' ').map(n => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="text-sm font-medium text-foreground/70">
                        À propos de {testimonial.professor.name}
                      </p>
                      {testimonial.professor.subject && (
                        <p className="text-xs text-foreground/50">{testimonial.professor.subject}</p>
                      )}
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-primary/50 group-hover:text-primary transition-colors" />
                </div>
              )}
            </motion.div>
          ))}
        </div>
      </div>

      <ProfessorModal
        professorId={selectedProfessorId}
        open={!!selectedProfessorId}
        onOpenChange={(open) => !open && setSelectedProfessorId(null)}
      />
    </section>
  );
};
