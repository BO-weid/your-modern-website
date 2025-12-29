import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CTASection } from "@/components/CTASection";
import { TestimonialCard } from "@/components/TestimonialCard";
import { ProfessorTestimonialsSection } from "@/components/ProfessorTestimonialsSection";
import { Button } from "@/components/ui/button";
import { getStudentTestimonials, getParentTestimonials } from "@/data/testimonials";
import { GraduationCap, Users, Star, ChevronDown } from "lucide-react";
import talentsStudent1 from "@/assets/talents-student-1.jpg";
import talentsStudent2 from "@/assets/talents-student-2.jpg";
import talentsStudent3 from "@/assets/talents-student-3.jpg";
import campusStudents1 from "@/assets/campus-students-1.jpg";
import campusWorking1 from "@/assets/campus-working-1.jpg";

// WeiD Talents testimonials
const talentsTestimonials = [
  { 
    id: 'talents-1',
    quote: "Grâce à WeiD School Talents, j'ai pu accéder à un enseignement de grande qualité tout en poursuivant ma passion pour l'athlétisme !", 
    author: 'Imad', 
    role: 'Athlète de 800m, cross',
    year: 'Étudiant en 1ère année',
    image: talentsStudent1
  },
  { 
    id: 'talents-2',
    quote: "Avec WeiD School Talents, j'ai trouvé l'équilibre parfait entre ma vie de sportive de haut niveau et mes ambitions académiques.", 
    author: 'Margaux', 
    role: 'Cavalière de niveau international',
    year: 'Étudiante en 1ère année',
    image: talentsStudent2
  },
  { 
    id: 'talents-3',
    quote: "Ce que WeiD m'apporte dépasse mes attentes. Moi qui cherchais avant tout à poursuivre de bonnes études, j'ai trouvé bien plus qu'une simple école.", 
    author: 'Melvin', 
    role: 'Volleyeur professionnel',
    year: 'Étudiant en 2ème année',
    image: talentsStudent3
  },
  { 
    id: 'talents-4',
    quote: "WeiD School Talents me permet d'aborder avec sérénité mon double projet sportif et académique !", 
    author: 'Martin', 
    role: "Athlète de l'équipe de France de canoë-kayak",
    year: 'Étudiant en 1ère année',
    image: talentsStudent1
  },
];

type ProgramFilter = 'prepa' | 'talents';

const Temoignages = () => {
  const [activeProgram, setActiveProgram] = useState<ProgramFilter>('prepa');
  const studentTestimonials = getStudentTestimonials();
  const parentTestimonials = getParentTestimonials();
  const location = useLocation();

  useEffect(() => {
    if (location.hash === "#temoignages-professeurs") {
      requestAnimationFrame(() => {
        document
          .getElementById("temoignages-professeurs")
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    } else if (location.hash === "#talents") {
      setActiveProgram('talents');
      requestAnimationFrame(() => {
        document
          .getElementById("talents-section")
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }
  }, [location.hash]);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      {/* Hero Section - Navy Blue */}
      <section className="relative pt-32 pb-20 overflow-hidden bg-background">
        <div className="absolute inset-0">
          <img src={campusWorking1} alt="" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-b from-background/50 via-background/40 to-background" />
        </div>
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
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto mb-8">
              Une classe préparatoire se définit notamment par ses professeurs : 
              rien de plus édifiant que les témoignages de leurs anciens étudiants
            </p>

            {/* Program Filter */}
            <div className="flex flex-wrap justify-center gap-3 mb-8">
              <Button
                variant={activeProgram === 'prepa' ? 'default' : 'outline'}
                size="lg"
                onClick={() => setActiveProgram('prepa')}
                className="rounded-full"
              >
                <GraduationCap className="w-5 h-5 mr-2" />
                WeiD Prépa
              </Button>
              <Button
                variant={activeProgram === 'talents' ? 'default' : 'outline'}
                size="lg"
                onClick={() => {
                  setActiveProgram('talents');
                  document.getElementById("talents-section")?.scrollIntoView({ behavior: "smooth", block: "start" });
                }}
                className="rounded-full"
              >
                <Star className="w-5 h-5 mr-2" />
                WeiD Talents
              </Button>
            </div>

            {activeProgram === 'prepa' && (
              <Button
                size="lg"
                variant="outline"
                onClick={() =>
                  document
                    .getElementById("temoignages-professeurs")
                    ?.scrollIntoView({ behavior: "smooth", block: "start" })
                }
              >
                <ChevronDown className="w-4 h-4 mr-2" />
                Voir les témoignages sur nos professeurs
              </Button>
            )}
          </motion.div>
        </div>
      </section>

      {/* Prépa Section */}
      {activeProgram === 'prepa' && (
        <>
          {/* Student Testimonials - Beige with background photo */}
          <section className="py-20 bg-section-light-bg relative overflow-hidden">
            <div className="absolute inset-0">
              <img 
                src={campusStudents1} 
                alt="" 
                className="w-full h-full object-cover opacity-5"
              />
            </div>
            
            <div className="container mx-auto px-4 relative z-10">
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
                  <h2 className="text-3xl md:text-4xl font-bold text-section-light-fg">
                    Témoignages d'étudiants
                  </h2>
                  <p className="text-section-light-muted">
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

          {/* Parent Testimonials - Navy Blue with background photo */}
          <section className="py-20 bg-background relative overflow-hidden">
            <div className="absolute inset-0">
              <img 
                src={campusWorking1} 
                alt="" 
                className="w-full h-full object-cover opacity-5"
              />
            </div>
            
            <div className="container mx-auto px-4 relative z-10">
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
        </>
      )}

      {/* WeiD Talents Section - Beige */}
      {activeProgram === 'talents' && (
        <section id="talents-section" className="py-20 bg-section-light-bg relative overflow-hidden">
          <div className="absolute inset-0">
            <img 
              src={campusStudents1} 
              alt="" 
              className="w-full h-full object-cover opacity-5"
            />
          </div>
          
          <div className="container mx-auto px-4 relative z-10">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-4 mb-12"
            >
              <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center">
                <Star className="w-7 h-7 text-primary" />
              </div>
              <div>
                <h2 className="text-3xl md:text-4xl font-bold text-section-light-fg">
                  Témoignages WeiD Talents
                </h2>
                <p className="text-section-light-muted">
                  Artistes et sportifs de haut niveau
                </p>
              </div>
            </motion.div>

            <div className="grid md:grid-cols-2 gap-8">
              {talentsTestimonials.map((testimonial, index) => (
                <motion.div
                  key={testimonial.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-white rounded-2xl p-8 hover:shadow-lg transition-all duration-300 border border-gray-200"
                >
                  <div className="flex items-start gap-4 mb-6">
                    <img 
                      src={testimonial.image} 
                      alt={testimonial.author}
                      className="w-16 h-16 rounded-full object-cover border-2 border-primary/20"
                    />
                    <div>
                      <p className="font-semibold text-gray-900 text-lg">{testimonial.author}</p>
                      <p className="text-primary text-sm">{testimonial.role}</p>
                      <p className="text-gray-500 text-xs">{testimonial.year}</p>
                    </div>
                  </div>
                  <blockquote className="text-gray-700 italic text-lg leading-relaxed">
                    "{testimonial.quote}"
                  </blockquote>
                </motion.div>
              ))}
            </div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="text-center mt-12"
            >
              <Button size="lg" asChild className="rounded-full">
                <a href="/formations/school-talents">
                  Découvrir WeiD Talents
                </a>
              </Button>
            </motion.div>
          </div>
        </section>
      )}

      <CTASection />
      <Footer />
    </div>
  );
};

export default Temoignages;
