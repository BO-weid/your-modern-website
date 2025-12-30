import { motion } from "framer-motion";
import { Quote, User } from "lucide-react";
import type { Testimonial } from "@/hooks/useTestimonials";
import { getTestimonialPhoto } from "@/lib/testimonialPhotos";

interface TestimonialCardProps {
  testimonial: Testimonial;
  index?: number;
  variant?: "default" | "compact" | "featured";
}

export const TestimonialCard = ({ testimonial, index = 0, variant = "default" }: TestimonialCardProps) => {
  const truncateQuote = (quote: string, maxLength: number) => {
    if (quote.length <= maxLength) return quote;
    return quote.substring(0, maxLength).trim() + "...";
  };

  const authorName = `${testimonial.author_first_name} ${testimonial.author_last_name}`;
  // Utiliser la photo de la DB si disponible, sinon essayer le mapping local
  const photoUrl = testimonial.photo_url?.startsWith('http') 
    ? testimonial.photo_url 
    : getTestimonialPhoto(testimonial.author_first_name, testimonial.author_last_name);

  if (variant === "compact") {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ delay: index * 0.1 }}
        className="bg-card/50 backdrop-blur-sm rounded-xl p-6 border border-border/50"
      >
        <Quote className="w-6 h-6 text-primary/60 mb-3" />
        <p className="text-muted-foreground text-sm italic mb-4 line-clamp-4">
          "{truncateQuote(testimonial.quote, 200)}"
        </p>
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
            <p className="font-semibold text-foreground">{authorName}</p>
            <p className="text-xs text-muted-foreground">
              {testimonial.school_integrated && `${testimonial.school_integrated} • `}{testimonial.role}
            </p>
          </div>
        </div>
      </motion.div>
    );
  }

  if (variant === "featured") {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        transition={{ delay: index * 0.1 }}
        className="bg-gradient-to-br from-primary/5 to-secondary/10 rounded-2xl p-8 border border-primary/20 relative overflow-hidden"
      >
        <Quote className="absolute top-6 right-6 w-16 h-16 text-primary/10" />
        <div className="relative z-10">
          <p className="text-foreground text-lg leading-relaxed mb-6 italic">
            "{testimonial.quote}"
          </p>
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
              <p className="font-bold text-foreground">{authorName}</p>
              <p className="text-sm text-primary font-medium">{testimonial.school_integrated}</p>
              <p className="text-sm text-muted-foreground">{testimonial.role}</p>
            </div>
          </div>
        </div>
      </motion.div>
    );
  }

  // Default variant
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.1 }}
      className="bg-card rounded-xl p-6 shadow-lg border border-border/50 hover:shadow-xl transition-shadow"
    >
      <Quote className="w-8 h-8 text-primary/40 mb-4" />
      <p className="text-muted-foreground leading-relaxed mb-6 italic">
        "{testimonial.quote}"
      </p>
      <div className="flex items-center gap-5 pt-4 border-t border-border/50">
        {photoUrl ? (
          <img
            src={photoUrl}
            alt={authorName}
            className="w-32 h-32 rounded-full object-cover border-4 border-primary/30 shadow-xl"
          />
        ) : (
          <div className="w-32 h-32 rounded-full bg-primary/10 flex items-center justify-center border-4 border-primary/30">
            <User className="w-16 h-16 text-primary" />
          </div>
        )}
        <div>
          <p className="font-semibold text-foreground">{authorName}</p>
          {testimonial.school_integrated && (
            <p className="text-sm text-primary font-medium">{testimonial.school_integrated}</p>
          )}
          <p className="text-sm text-muted-foreground">{testimonial.role}</p>
        </div>
      </div>
    </motion.div>
  );
};
