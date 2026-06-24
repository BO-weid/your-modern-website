import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CTASection } from "@/components/CTASection";
import { TestimonialCard } from "@/components/TestimonialCard";
import { Button } from "@/components/ui/button";
import { usePublicTestimonials } from "@/hooks/useTestimonials";
import { useTalentsTestimonials } from "@/hooks/useTalentsTestimonials";
import { GraduationCap, Users, Star, ChevronDown, Loader2 } from "lucide-react";
import { getTestimonialPhoto } from "@/lib/testimonialPhotos";
import { Carousel, CarouselContent, CarouselItem, CarouselPrevious, CarouselNext } from "@/components/ui/carousel";
import { useDocumentHead } from "@/hooks/useDocumentHead";
import campusStudents1 from "@/assets/campus-students-1.jpg";
import campusWorking1 from "@/assets/campus-working-1.jpg";
import temoignagesHeroAsset from "@/assets/temoignages-hero.jpg.asset.json";

const videoTestimonials = [
  {
    id: 'paloma',
    youtubeId: 'WoyWC9HX4Yg',
    title: 'Témoignage de Paloma - Étudiante WeiD',
    name: 'Paloma',
    subtitle: 'Étudiante en prépa ECG',
  },
  {
    id: 'jaime',
    youtubeId: 'V1s82RpT_PQ',
    youtubeParams: '?start=991',
    title: 'Témoignage de Jaimé - Intégré ESSEC après sa khûbe',
    name: 'Jaimé',
    subtitle: 'Intégré ESSEC après sa khûbe',
  },
  {
    id: 'mpsi',
    youtubeId: 'uMinKzV0fqQ',
    title: 'Témoignage étudiant - WeiD Prépa MPSI',
    name: 'Étudiant MPSI',
    subtitle: 'Prépa Scientifique MPSI',
  },
];

type ProgramFilter = 'prepa' | 'talents';

const Temoignages = () => {
  const [activeProgram, setActiveProgram] = useState<ProgramFilter>('prepa');
  const location = useLocation();
  
  // Fetch testimonials from Supabase
  const { data: allTestimonials, isLoading } = usePublicTestimonials();
  
  // Fetch talents testimonials with local image support
  const { data: talentsTestimonialsData = [], isLoading: talentsLoading } = useTalentsTestimonials();

  useDocumentHead({
    title: 'Témoignages élèves et parents — WeiD Education',
    description: "Témoignages vidéo et écrits d'étudiants, parents et professeurs de WeiD : prépa ECG, MPSI, School Talents. Découvrez leurs parcours et leurs intégrations dans les meilleures écoles.",
    canonicalUrl: 'https://weid.education/temoignages',
  });

  // Filter testimonials by category and program
  const studentTestimonials = allTestimonials?.filter(
    t => t.category === 'student' && t.program === 'prepa-ecg' && !t.professor_id
  ) || [];
  
  const parentTestimonials = allTestimonials?.filter(
    t => t.category === 'parent' && t.program === 'prepa-ecg'
  ) || [];
  
  const professorTestimonials = allTestimonials?.filter(
    t => t.professor_id !== null
  ) || [];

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
          <img src={temoignagesHeroAsset.url} alt="" className="w-full h-full object-cover" />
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

      {/* Loading State */}
      {(isLoading || talentsLoading) && (
        <section className="py-20 flex justify-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </section>
      )}

      {/* Prépa Section */}
      {!isLoading && activeProgram === 'prepa' && (
        <>
          {/* Video Testimonials Section */}
          <section className="py-20 bg-secondary/30">
            <div className="container mx-auto px-4">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="text-center mb-12"
              >
                <span className="section-subheading">Témoignages vidéo</span>
                <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4">
                  Nos étudiants <span className="text-gradient">témoignent</span>
                </h2>
              </motion.div>

              <div className="max-w-4xl mx-auto relative overflow-hidden">
                <Carousel opts={{ align: 'start', loop: true }} className="w-full">
                  <CarouselContent>
                    {videoTestimonials.map((video) => (
                      <CarouselItem key={video.id} className="md:basis-1/2">
                        <div className="p-2">
                          <div className="relative aspect-video rounded-2xl overflow-hidden shadow-lg mb-4">
                            <iframe
                              src={`https://www.youtube.com/embed/${video.youtubeId}${video.youtubeParams || ''}`}
                              title={video.title}
                              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                              allowFullScreen
                              className="absolute inset-0 w-full h-full"
                            />
                          </div>
                          <h3 className="font-semibold text-foreground text-lg">{video.name}</h3>
                          <p className="text-primary text-sm">{video.subtitle}</p>
                        </div>
                      </CarouselItem>
                    ))}
                  </CarouselContent>
                  <CarouselPrevious className="-left-4 md:-left-12" />
                  <CarouselNext className="-right-4 md:-right-12" />
                </Carousel>
                {/* Fade hint on the right to suggest more content */}
                <div className="pointer-events-none absolute top-0 right-0 w-24 md:w-32 h-full bg-gradient-to-l from-secondary/80 via-secondary/40 to-transparent z-10 backdrop-blur-[2px]" style={{ maskImage: 'linear-gradient(to left, black 30%, transparent)' }} />
              </div>
            </div>
          </section>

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
                className="flex flex-col sm:flex-row sm:items-center gap-4 mb-12"
              >
                <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <GraduationCap className="w-7 h-7 text-primary" />
                </div>
                <div>
                  <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-section-light-fg">
                    Témoignages d'étudiants
                  </h2>
                  <p className="text-section-light-muted">
                    Ils ont intégré les meilleures écoles
                  </p>
                </div>
              </motion.div>

              {studentTestimonials.length === 0 ? (
                <p className="text-center text-muted-foreground">Aucun témoignage disponible.</p>
              ) : (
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
              )}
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
                className="flex flex-col sm:flex-row sm:items-center gap-4 mb-12"
              >
                <div className="w-14 h-14 rounded-xl bg-secondary/50 flex items-center justify-center flex-shrink-0">
                  <Users className="w-7 h-7 text-primary" />
                </div>
                <div>
                  <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-foreground">
                    Témoignages de parents
                  </h2>
                  <p className="text-muted-foreground">
                    Leur confiance, notre engagement
                  </p>
                </div>
              </motion.div>

              {parentTestimonials.length === 0 ? (
                <p className="text-center text-muted-foreground">Aucun témoignage disponible.</p>
              ) : (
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
              )}
            </div>
          </section>

          {/* Professor Testimonials */}
          {professorTestimonials.length > 0 && (
            <section id="temoignages-professeurs" className="py-20 bg-gradient-to-b from-background to-card/30">
              <div className="container mx-auto px-4">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  className="text-center mb-12"
                >
                  <span className="section-subheading">Professeurs</span>
                  <h2 className="section-heading mt-4">Témoignages d'élèves sur nos professeurs</h2>
                </motion.div>

                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {professorTestimonials.map((testimonial, index) => {
                    const authorName = `${testimonial.author_first_name} ${testimonial.author_last_name}`;
                    const photoUrl = testimonial.photo_url?.startsWith('http') 
                      ? testimonial.photo_url 
                      : getTestimonialPhoto(testimonial.author_first_name, testimonial.author_last_name);
                    
                    return (
                      <motion.div
                        key={testimonial.id}
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: index * 0.1 }}
                        className="glass-card rounded-2xl p-6 hover-lift"
                      >
                        <div className="w-8 h-8 text-primary/40 mb-4">
                          <svg viewBox="0 0 24 24" fill="currentColor">
                            <path d="M14.017 21v-7.391c0-5.704 3.731-9.57 8.983-10.609l.995 2.151c-2.432.917-3.995 3.638-3.995 5.849h4v10h-9.983zm-14.017 0v-7.391c0-5.704 3.748-9.57 9-10.609l.996 2.151c-2.433.917-3.996 3.638-3.996 5.849h3.983v10h-9.983z" />
                          </svg>
                        </div>
                        
                        <p className="text-foreground/80 italic mb-6 line-clamp-4">
                          "{testimonial.quote}"
                        </p>
                        
                        <div className="flex items-center gap-3 mb-4 pb-4 border-b border-border/30">
                          {photoUrl ? (
                            <img
                              src={photoUrl}
                              alt={authorName}
                              className="w-12 h-12 rounded-full object-cover border-2 border-primary/20"
                            />
                          ) : (
                            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                              <span className="text-sm font-medium text-primary">
                                {testimonial.author_first_name[0]}{testimonial.author_last_name[0]}
                              </span>
                            </div>
                          )}
                          <div>
                            <p className="font-semibold">{authorName}</p>
                            {testimonial.school_integrated && (
                              <p className="text-sm text-primary">{testimonial.school_integrated}</p>
                            )}
                            {testimonial.role && (
                              <p className="text-xs text-foreground/50">{testimonial.role}</p>
                            )}
                          </div>
                        </div>
                        
                        {testimonial.professor && (
                          <div className="flex items-center gap-3">
                            {testimonial.professor.photo_url ? (
                              <img
                                src={testimonial.professor.photo_url}
                                alt={testimonial.professor.name}
                                className="w-10 h-10 rounded-full object-cover border border-border/50"
                              />
                            ) : (
                              <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center text-xs">
                                {testimonial.professor.name.split(' ').map(n => n[0]).join('')}
                              </div>
                            )}
                            <p className="text-sm font-medium text-foreground/70">
                              À propos de {testimonial.professor.name}
                            </p>
                          </div>
                        )}
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            </section>
          )}
        </>
      )}

      {/* WeiD Talents Section - Beige */}
      {!isLoading && !talentsLoading && activeProgram === 'talents' && (
        <section id="talents-section" className="py-20 bg-section-light-bg relative overflow-hidden">
          <div className="absolute inset-0">
            <img 
              src={campusStudents1} 
              alt="" 
              className="w-full h-full object-cover opacity-5"
            />
          </div>
          
          <div className="container mx-auto px-4 relative z-10">
            {/* Vidéo témoignage INSEP */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="max-w-3xl mx-auto mb-16"
            >
              <div className="text-center mb-8">
                <span className="section-subheading">Témoignage vidéo</span>
                <h2 className="text-2xl md:text-3xl font-serif font-bold text-section-light-fg mt-4">
                  Retour sur le séminaire INSEP
                </h2>
              </div>
              <div className="relative aspect-video rounded-2xl overflow-hidden shadow-lg">
                <iframe
                  src="https://www.youtube.com/embed/lL9fjbXavpA"
                  title="Séminaire INSEP - Retour d'Imad"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="absolute inset-0 w-full h-full"
                />
              </div>
              <p className="text-center text-section-light-muted mt-4">
                Imad, athlète de 800m, partage son expérience du séminaire à l'INSEP
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col sm:flex-row sm:items-center gap-4 mb-12"
            >
              <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                <Star className="w-7 h-7 text-primary" />
              </div>
              <div>
                <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-section-light-fg">
                  Témoignages WeiD Talents
                </h2>
                <p className="text-section-light-muted">
                  Artistes et sportifs de haut niveau
                </p>
              </div>
            </motion.div>

            {talentsTestimonialsData.length === 0 ? (
              <p className="text-center text-muted-foreground">Aucun témoignage disponible.</p>
            ) : (
              <div className="grid md:grid-cols-2 gap-8">
                {talentsTestimonialsData.map((testimonial, index) => (
                  <motion.div
                    key={testimonial.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="bg-white rounded-2xl p-8 hover:shadow-lg transition-all duration-300 border border-gray-200"
                  >
                    <div className="flex items-start gap-4 mb-6">
                      {testimonial.image ? (
                        <img 
                          src={testimonial.image} 
                          alt={testimonial.author}
                          className="w-16 h-16 rounded-full object-cover border-2 border-primary/20"
                        />
                      ) : (
                        <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                          <span className="text-lg font-medium text-primary">
                            {testimonial.author[0]}
                          </span>
                        </div>
                      )}
                      <div>
                        <p className="font-semibold text-gray-900 text-lg">{testimonial.author}</p>
                        <p className="text-primary text-sm">{testimonial.role}</p>
                        <p className="text-gray-500 text-xs">{testimonial.year}</p>
                        {testimonial.sport && (
                          <span className="inline-block mt-1 px-2 py-0.5 bg-primary/10 text-primary text-xs rounded-full">
                            {testimonial.sport}
                          </span>
                        )}
                      </div>
                    </div>
                    <blockquote className="text-gray-700 italic text-lg leading-relaxed">
                      "{testimonial.quote}"
                    </blockquote>
                  </motion.div>
                ))}
              </div>
            )}

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="text-center mt-12"
            >
              <Button size="lg" asChild className="rounded-full">
                <a href="/formations/weid-school-talents">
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
