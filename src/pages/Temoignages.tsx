import { motion } from "framer-motion";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CTASection } from "@/components/CTASection";
import { TestimonialCard } from "@/components/TestimonialCard";
import { ProfessorTestimonialsSection } from "@/components/ProfessorTestimonialsSection";
import { Button } from "@/components/ui/button";
import { getStudentTestimonials, getParentTestimonials } from "@/data/testimonials";
import { GraduationCap, Users } from "lucide-react";
import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const Temoignages = () => {
  const studentTestimonials = getStudentTestimonials();
  const parentTestimonials = getParentTestimonials();
  const location = useLocation();

  useEffect(() => {
    if (location.hash === "#temoignages-professeurs") {
      // wait one frame for the section to render
      requestAnimationFrame(() => {
        document
          .getElementById("temoignages-professeurs")
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }
  }, [location.hash]);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      {/* Hero Section */}
      <section className="relative pt-32 pb-20 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/5 to-transparent" />
        <div className="container mx-auto px-4 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center max-w-4xl mx-auto"
          >
            <span className="inline-block px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
              Témoignages
            </span>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground mb-6">
              Un nom qui a déjà un sens
            </h1>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Une classe préparatoire se définit notamment par ses professeurs : 
              rien de plus édifiant que les témoignages de leurs anciens étudiants
            </p>

            <div className="mt-8 flex justify-center">
              <Button
                size="lg"
                onClick={() =>
                  document
                    .getElementById("temoignages-professeurs")
                    ?.scrollIntoView({ behavior: "smooth", block: "start" })
                }
              >
                Voir les témoignages sur nos professeurs
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Student Testimonials */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="flex items-center gap-4 mb-12"
          >
            <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center">
              <GraduationCap className="w-7 h-7 text-primary" />
            </div>
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-foreground">
                Témoignages d'étudiants
              </h2>
              <p className="text-muted-foreground">
                Ils ont intégré les meilleures écoles
              </p>
            </div>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {studentTestimonials.map((testimonial, index) => (
              <TestimonialCard
                key={testimonial.id}
                testimonial={testimonial}
                index={index}
                variant="default"
              />
            ))}
          </div>
        </div>
      </section>

      {/* Parent Testimonials */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="flex items-center gap-4 mb-12"
          >
            <div className="w-14 h-14 rounded-xl bg-secondary/50 flex items-center justify-center">
              <Users className="w-7 h-7 text-primary" />
            </div>
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-foreground">
                Témoignages de parents
              </h2>
              <p className="text-muted-foreground">
                Leur confiance, notre engagement
              </p>
            </div>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-8">
            {parentTestimonials.map((testimonial, index) => (
              <TestimonialCard
                key={testimonial.id}
                testimonial={testimonial}
                index={index}
                variant="featured"
              />
            ))}
          </div>
        </div>
      </section>

      {/* Professor Testimonials (from database) */}
      <ProfessorTestimonialsSection
        title="Témoignages d'élèves sur nos professeurs"
        subtitle="Professeurs"
      />

      <CTASection />
      <Footer />
    </div>
  );
};

export default Temoignages;
