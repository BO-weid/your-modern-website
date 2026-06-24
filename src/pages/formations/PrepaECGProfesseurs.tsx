import { useState } from "react";
import { motion } from "framer-motion";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { PageHero } from "@/components/PageHero";
import { PrepaECGSubNav } from "@/components/FormationSubNav";
import { ProfessorTestimonialsSection } from "@/components/ProfessorTestimonialsSection";
import { ProfessorModal } from "@/components/ProfessorModal";
import { CTASection } from "@/components/CTASection";
import { GraduationCap, BookOpen, Globe, Calculator, Languages, Trophy, MessageSquareQuote, Calendar, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useProfessors, useProfessorTestimonials } from "@/hooks/useProfessors";
import { Skeleton } from "@/components/ui/skeleton";
import davidColle from "@/assets/david-colle.png";
import benedicteOurbak from "@/assets/professors/benedicte-ourbak.png";
import jeanBaptisteChaniot from "@/assets/professors/jean-baptiste-chaniot.png";
import francoisRatte from "@/assets/professors/francois-ratte.png";
import charlotteAudiard from "@/assets/professors/charlotte-audiard.png";
import jaimeAvilaMartinez from "@/assets/professors/jaime-avila-martinez.png";
import auroreBoni from "@/assets/professors/aurore-boni.png";
import danielSaadoun from "@/assets/professors/daniel-saadoun.png";
import blaiseBachofen from "@/assets/professors/blaise-bachofen.png";
import julietteDeDieuleveult from "@/assets/professors/juliette-de-dieuleveult.png";
import axelDelomotte from "@/assets/professors/axel-delomotte.png";
import kangWang from "@/assets/professors/kang-wang.png";
import anneGaelle from "@/assets/professors/anne-gaelle.png";
import timotheeGautier from "@/assets/professors/timothee-gautier.png";
import { useDocumentHead } from '@/hooks/useDocumentHead';
import antoineDesjonqueres from "@/assets/professors/antoine-desjonqueres.png";
import reneDeNicolay from "@/assets/professors/rene-de-nicolay.png";
import edwigeSuaudeau from "@/assets/professors/edwige-suaudeau.png";
import gabrielKoutchinsky from "@/assets/professors/gabriel-koutchinsky.png";
import heroImage1 from "@/assets/travail/cours-tableau-weid.jpg";
import heroImage2 from "@/assets/campus-classroom-2.jpg";
import heroImage3 from "@/assets/campus-working-2.jpg";

// Subject configuration for grouping and display
const subjectConfig: Record<string, { icon: typeof Calculator; color: string; order: number }> = {
  'Mathématiques': { icon: Calculator, color: 'primary', order: 1 },
  'Lettres et Philosophie': { icon: BookOpen, color: 'accent', order: 2 },
  'ESH': { icon: GraduationCap, color: 'primary', order: 3 },
  'Géopolitique': { icon: Globe, color: 'accent', order: 4 },
  'Anglais': { icon: Languages, color: 'primary', order: 5 },
  'Allemand': { icon: Languages, color: 'primary', order: 6 },
  'Espagnol': { icon: Languages, color: 'primary', order: 7 },
  'Italien': { icon: Languages, color: 'primary', order: 8 },
  'Chinois': { icon: Languages, color: 'primary', order: 9 },
};

// Subject merging: combine Philosophie into Lettres et Philosophie
const mergeSubject = (subject: string | null): string => {
  if (subject === 'Philosophie') return 'Lettres et Philosophie';
  return subject || 'Autre';
};

// Photos mapping for professors
const professorPhotos: Record<string, string> = {
  'david-colle': davidColle,
  'benedicte-ourbak': benedicteOurbak,
  'jean-baptiste-chaniot': jeanBaptisteChaniot,
  'francois-ratte': francoisRatte,
  'charlotte-audiard': charlotteAudiard,
  'jaime-avila-martinez': jaimeAvilaMartinez,
  'aurore-boni': auroreBoni,
  'daniel-saadoun': danielSaadoun,
  'blaise-bachofen': blaiseBachofen,
  'juliette-de-dieuleveult': julietteDeDieuleveult,
  'axel-delomotte': axelDelomotte,
  'kang-wang': kangWang,
  'anne-gaelle': anneGaelle,
  'timothee-gautier': timotheeGautier,
  'antoine-desjonqueres': antoineDesjonqueres,
  'rene-de-nicolay': reneDeNicolay,
  'edwige-suaudeau': edwigeSuaudeau,
  'gabriel-koutchinsky': gabrielKoutchinsky,
};

const PrepaECGProfesseurs = () => {
  const [selectedProfessorId, setSelectedProfessorId] = useState<string | null>(null);
  const { data: professors, isLoading } = useProfessors('prepa-ecg');
  const { data: allTestimonials } = useProfessorTestimonials();

  // Create a set of professor IDs that have testimonials
  const professorsWithTestimonials = new Set(
    allTestimonials?.map(t => t.professor_id) || []
  );

  // Check if there are any testimonials to display
  const hasTestimonials = allTestimonials && allTestimonials.length > 0;

  useDocumentHead({
    title: 'Le corps professoral — Prépa ECG | WeiD Education',
    description: "Rencontrez les professeurs de la prépa ECG WeiD, réunis en collèges autour de David Colle : une équipe sélectionnée sans concession pour son savoir-faire et son implication.",
    canonicalUrl: 'https://weid.education/formations/prepa-ecg/professeurs',
  });

  // Group professors by subject (with merging)
  const groupedProfessors = professors?.reduce((acc, prof) => {
    const subject = mergeSubject(prof.subject);
    if (!acc[subject]) {
      acc[subject] = [];
    }
    acc[subject].push(prof);
    return acc;
  }, {} as Record<string, typeof professors>) || {};

  // Sort subjects by configured order
  const sortedSubjects = Object.keys(groupedProfessors).sort((a, b) => {
    const orderA = subjectConfig[a]?.order ?? 100;
    const orderB = subjectConfig[b]?.order ?? 100;
    return orderA - orderB;
  });

  // Group languages together
  const languageSubjects = ['Anglais', 'Allemand', 'Espagnol', 'Italien', 'Chinois'];
  const regularSubjects = sortedSubjects.filter(s => !languageSubjects.includes(s));
  const presentLanguages = sortedSubjects.filter(s => languageSubjects.includes(s));

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      {/* Hero Section */}
      <PageHero
        images={[heroImage1, heroImage2, heroImage3]}
        breadcrumb={{ label: 'WeiD Prépa ECG', href: '/formations/prepa-ecg' }}
        title="Le corps professoral"
        subtitle="Découvrir nos professeurs : une équipe constituée sans concession."
        centered
        minHeight="min-h-[50vh]"
        overlayOpacity={45}
      />

      <PrepaECGSubNav />
      {/* État d'esprit */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-navy-deep mb-8">Un état d'esprit</h2>
              
              <div className="prose prose-lg max-w-none text-navy-deep/80 space-y-6">
                <p>
                  <strong className="text-navy-deep">WeiD se structure, pédagogiquement, en collèges.</strong> Les professeurs de chaque discipline échangent, déterminent en équipe ce qui est le plus efficace pour leur discipline, ce qu'il est bon de conserver, ce qu'il est bon de faire évoluer.
                </p>
                
                <p>
                  Les professeurs, sélectionnés pour leur <strong className="text-navy-deep">savoir-faire</strong>, leur <strong className="text-navy-deep">implication</strong> auprès des étudiants et la <strong className="text-navy-deep">reconnaissance</strong> dont ils bénéficient auprès d'anciens intégrés, déterminent, conjointement avec David Colle, les orientations pédagogiques.
                </p>
                
                <div className="bg-navy-deep rounded-2xl p-8 border border-border/50 mt-8">
                  <h3 className="text-xl font-semibold text-white mb-4">Les spécificités WeiD sont le fruit des échanges avec les professeurs</h3>
                  <ul className="space-y-4 text-white/80">
                    <li className="flex gap-3">
                      <span className="text-primary font-bold">•</span>
                      <span>La possibilité en <strong className="text-white">mathématiques première année</strong> de bénéficier d'un enseignement unique maths appro et appli (12h possibles)</span>
                    </li>
                    <li className="flex gap-3">
                      <span className="text-primary font-bold">•</span>
                      <span>Une approche novatrice du suivi personnalisé en <strong className="text-white">Anglais</strong> et en particulier de l'oral</span>
                    </li>
                    <li className="flex gap-3">
                      <span className="text-primary font-bold">•</span>
                      <span>Une flexibilité en <strong className="text-white">lettres et philosophie</strong> : 6, 7 ou 8 heures par semaine selon les thèmes abordés</span>
                    </li>
                    <li className="flex gap-3">
                      <span className="text-primary font-bold">•</span>
                      <span>Une nouvelle approche du cours <strong className="text-white">d'économie, sociologie, histoire</strong> en trois temps</span>
                    </li>
                    <li className="flex gap-3">
                      <span className="text-primary font-bold">•</span>
                      <span>La possibilité de choisir une <strong className="text-white">Majeure</strong> (environnement, tech, droit, finance, luxe…)</span>
                    </li>
                  </ul>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Les Collèges */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-navy-deep mb-4">Les Collèges</h2>
            <p className="text-navy-deep/70 text-lg">Des professeurs sélectionnés pour leur savoir-faire et leur implication</p>
          </motion.div>
          
          {isLoading ? (
            <div className="space-y-16">
              {[1, 2, 3].map((i) => (
                <div key={i}>
                  <Skeleton className="h-10 w-48 mb-8" />
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[1, 2, 3].map((j) => (
                      <Skeleton key={j} className="h-48 rounded-2xl" />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-16">
              {/* Regular subjects */}
              {regularSubjects.map((subject, collegeIndex) => {
                const config = subjectConfig[subject] || { icon: GraduationCap, color: 'primary' };
                const Icon = config.icon;
                const profs = groupedProfessors[subject] || [];
                
                return (
                  <motion.div
                    key={subject}
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: collegeIndex * 0.1 }}
                  >
                    <div className="flex items-center gap-4 mb-8">
                      <div className={`w-14 h-14 rounded-xl bg-${config.color}/10 flex items-center justify-center`}>
                        <Icon className={`w-7 h-7 text-${config.color}`} />
                      </div>
                      <h3 className="text-2xl md:text-3xl font-serif font-bold text-navy-deep">{subject}</h3>
                    </div>
                    
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {profs.map((professor, index) => {
                        const photoUrl = professorPhotos[professor.slug] || professor.photo_url;
                        const hasTestimonialsForProf = professorsWithTestimonials.has(professor.id);
                        
                          return (
                          <motion.div
                            key={professor.id}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: index * 0.05 }}
                            onClick={() => setSelectedProfessorId(professor.id)}
                            className="bg-navy-deep rounded-2xl p-6 border border-border/50 hover:border-primary/30 transition-all duration-300 hover:shadow-lg group cursor-pointer"
                          >
                            {photoUrl ? (
                              <img 
                                src={photoUrl} 
                                alt={professor.name}
                                className="w-16 h-16 rounded-full object-cover mb-4 group-hover:scale-105 transition-transform"
                                style={professor.slug === 'juliette-de-dieuleveult' ? { objectPosition: 'center 20%' } : undefined}
                              />
                            ) : (
                              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
                                <span className="text-2xl font-serif font-bold text-primary">
                                  {professor.name.split(' ').map(n => n[0]).join('')}
                                </span>
                              </div>
                            )}
                            <h4 className="text-lg font-semibold text-white mb-1">{professor.name}</h4>
                            <p className="text-sm text-primary mb-3">{professor.title}</p>
                            <p className="text-sm text-white/70 line-clamp-4" dangerouslySetInnerHTML={{ __html: professor.bio || '' }} />
                            
                            <div className="mt-4 flex items-center gap-2 text-sm text-white/60 group-hover:text-primary transition-colors">
                              {hasTestimonialsForProf ? (
                                <>
                                  <MessageSquareQuote className="w-4 h-4" />
                                  Voir la bio & témoignages
                                </>
                              ) : (
                                <>
                                  <BookOpen className="w-4 h-4" />
                                  Voir la biographie complète
                                </>
                              )}
                            </div>
                          </motion.div>
                        );
                      })}
                    </div>
                  </motion.div>
                );
              })}
              
              {/* Languages grouped together */}
              {presentLanguages.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                >
                  <div className="flex items-center gap-4 mb-8">
                    <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center">
                      <Languages className="w-7 h-7 text-primary" />
                    </div>
                    <h3 className="text-2xl md:text-3xl font-serif font-bold text-navy-deep">Langues</h3>
                  </div>
                  
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {presentLanguages.flatMap(lang => groupedProfessors[lang] || []).map((professor, index) => {
                      const photoUrl = professorPhotos[professor.slug] || professor.photo_url;
                      const hasTestimonialsForProf = professorsWithTestimonials.has(professor.id);
                      
                      return (
                        <motion.div
                          key={professor.id}
                          initial={{ opacity: 0, y: 20 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          viewport={{ once: true }}
                          transition={{ delay: index * 0.05 }}
                          onClick={() => setSelectedProfessorId(professor.id)}
                          className="bg-navy-deep rounded-2xl p-6 border border-border/50 hover:border-primary/30 transition-all duration-300 hover:shadow-lg group cursor-pointer"
                        >
                          {photoUrl ? (
                            <img 
                              src={photoUrl} 
                              alt={professor.name}
                              className="w-16 h-16 rounded-full object-cover mb-4 group-hover:scale-105 transition-transform"
                              style={professor.slug === 'juliette-de-dieuleveult' ? { objectPosition: 'center 20%' } : undefined}
                            />
                          ) : (
                            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
                              <span className="text-2xl font-serif font-bold text-primary">
                                {professor.name.split(' ').map(n => n[0]).join('')}
                              </span>
                            </div>
                          )}
                          <h4 className="text-lg font-semibold text-white mb-1">{professor.name}</h4>
                          <p className="text-sm text-primary mb-3">{professor.title}</p>
                          <p className="text-sm text-white/70 line-clamp-4" dangerouslySetInnerHTML={{ __html: professor.bio || '' }} />
                          
                          <div className="mt-4 flex items-center gap-2 text-sm text-white/60 group-hover:text-primary transition-colors">
                            {hasTestimonialsForProf ? (
                              <>
                                <MessageSquareQuote className="w-4 h-4" />
                                Voir la bio & témoignages
                              </>
                            ) : (
                              <>
                                <Languages className="w-4 h-4" />
                                Voir la biographie complète
                              </>
                            )}
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Langues rares */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="bg-navy-deep rounded-2xl p-8 border border-border/50"
            >
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center">
                  <Globe className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold text-white">Langues rares</h3>
              </div>
              <p className="text-white/80">
                WeiD offre également la possibilité de suivre des cours de langues rares (arabe, chinois, hébreu, japonais, portugais, russe…). 
                Pour toute demande spécifique, n'hésitez pas à nous contacter à{" "}
                <a href="mailto:contact@weid.fr" className="text-primary hover:underline">contact@weid.fr</a>.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Professor Testimonials - Only show if there are testimonials */}
      {hasTestimonials && <ProfessorTestimonialsSection />}

      {/* Section JPO */}
      <section className="py-20 md:py-28 bg-navy-deep">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-3xl mx-auto"
          >
            <span className="text-primary text-sm font-semibold tracking-wider uppercase">Nous rencontrer</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-white mt-4 mb-6">
              Journées Portes <span className="text-primary">Ouvertes</span>
            </h2>
            <p className="text-white/70 leading-relaxed mb-8">
              Venez rencontrer nos professeurs et découvrir notre pédagogie lors de nos Journées Portes Ouvertes. 
              L'occasion idéale pour poser vos questions et vous projeter dans votre future formation.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" className="rounded-full bg-primary hover:bg-primary/90 text-primary-foreground" asChild>
                <Link to="/portes-ouvertes">
                  <Calendar className="w-5 h-5 mr-2" />
                  S'inscrire à une JPO
                </Link>
              </Button>
              <Button size="lg" variant="outline" className="rounded-full border-white text-white hover:bg-white hover:text-navy-deep" asChild>
                <Link to="/assister-cours?program=prepa-ecg">
                  Assister à un cours
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Link>
              </Button>
            </div>
            <div className="mt-8 pt-8 border-t border-white/20">
              <p className="text-white/60 text-sm mb-4">Vous êtes professeur et souhaitez rejoindre l'aventure WeiD ?</p>
              <Button size="lg" variant="outline" className="rounded-full border-primary text-primary hover:bg-primary hover:text-primary-foreground" asChild>
                <Link to="/recrutement">
                  Candidater pour rejoindre l'équipe
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Link>
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      <Footer />

      {/* Professor Modal */}
      <ProfessorModal
        professorId={selectedProfessorId || ''}
        open={!!selectedProfessorId}
        onOpenChange={(open) => !open && setSelectedProfessorId(null)}
      />
    </div>
  );
};

export default PrepaECGProfesseurs;
