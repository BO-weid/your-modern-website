import { motion, useInView } from 'framer-motion';
import { useRef, useState } from 'react';
import { Quote, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

const testimonials = [
  {
    quote: "J'avoue avoir été sceptique lorsque ma fille m'a annoncé vouloir « cuber » dans cette toute nouvelle institution. La différence ici ? Une bienveillance des professeurs, avec des encouragements, des conseils, évitant le rabaissement systématique souvent pratiqué dans d'autres établissements.",
    author: 'Christophe Simond',
    role: 'Père de Romane',
    school: 'ESSEC 2024',
  },
  {
    quote: "Je retiens de mon passage à WeiD l'excellente ambiance au sein des classes ainsi que l'attention particulière que l'équipe éducative porte envers les étudiants. Le cadre de travail est optimal pour des préparationnaires.",
    author: 'Adrien Hajeri',
    role: 'Étudiant Maths Appro / ESH',
    school: 'HEC 2024',
  },
  {
    quote: "WeiD démontre que pousser à l'excellence et au dépassement de soi tout en étant humain et bienveillant est possible. Chez WeiD, le professeur est un pédagogue, mais aussi un conseiller, un sage au service de ses élèves.",
    author: 'Marie Dupont',
    role: 'Mère d\'étudiant',
    school: 'ESCP 2024',
  },
];

export const TestimonialsSection = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-100px' });
  const [currentIndex, setCurrentIndex] = useState(0);

  const nextTestimonial = () => {
    setCurrentIndex((prev) => (prev + 1) % testimonials.length);
  };

  const prevTestimonial = () => {
    setCurrentIndex((prev) => (prev - 1 + testimonials.length) % testimonials.length);
  };

  return (
    <section id="testimonials" className="py-24 md:py-32 bg-secondary/30" ref={ref}>
      <div className="container mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
          className="text-center mb-16"
        >
          <span className="section-subheading">Témoignages</span>
          <h2 className="section-heading mt-4">
            Ce qu'ils disent de <span className="text-gradient">WeiD</span>
          </h2>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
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
                "{testimonials[currentIndex].quote}"
              </motion.p>

              <motion.div
                key={`author-${currentIndex}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="flex items-center justify-between flex-wrap gap-4"
              >
                <div>
                  <p className="text-xl font-serif font-semibold text-foreground">
                    {testimonials[currentIndex].author}
                  </p>
                  <p className="text-foreground/60">
                    {testimonials[currentIndex].role}
                  </p>
                </div>
                <div className="px-4 py-2 rounded-full bg-primary/10 border border-primary/20">
                  <span className="text-primary font-semibold">
                    {testimonials[currentIndex].school}
                  </span>
                </div>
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
        </motion.div>
      </div>
    </section>
  );
};
