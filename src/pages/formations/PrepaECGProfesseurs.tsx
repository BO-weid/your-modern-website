import { useState } from "react";
import { motion } from "framer-motion";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ProfessorTestimonialsSection } from "@/components/ProfessorTestimonialsSection";
import { ProfessorModal } from "@/components/ProfessorModal";
import { GraduationCap, BookOpen, Globe, Calculator, Languages, Trophy, MessageSquareQuote } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useProfessors } from "@/hooks/useProfessors";
import { Skeleton } from "@/components/ui/skeleton";
import davidColle from "@/assets/david-colle.png";
import heroImage from "@/assets/travail/cours-tableau-weid.jpg";

// Subject configuration for grouping and display
const subjectConfig: Record<string, { icon: typeof Calculator; color: string; order: number }> = {
  'Mathématiques': { icon: Calculator, color: 'primary', order: 1 },
  'Philosophie': { icon: BookOpen, color: 'accent', order: 2 },
  'Lettres et Philosophie': { icon: BookOpen, color: 'accent', order: 3 },
  'ESH': { icon: GraduationCap, color: 'primary', order: 4 },
  'Géopolitique': { icon: Globe, color: 'accent', order: 5 },
  'Anglais': { icon: Languages, color: 'primary', order: 6 },
  'Allemand': { icon: Languages, color: 'primary', order: 7 },
  'Espagnol': { icon: Languages, color: 'primary', order: 8 },
  'Italien': { icon: Languages, color: 'primary', order: 9 },
  'Chinois': { icon: Languages, color: 'primary', order: 10 },
};

// Photos mapping for professors
const professorPhotos: Record<string, string> = {
  'david-colle': davidColle,
};

const PrepaECGProfesseurs = () => {
  const [selectedProfessorId, setSelectedProfessorId] = useState<string | null>(null);
  const { data: professors, isLoading } = useProfessors('prepa-ecg');

  // Group professors by subject
  const groupedProfessors = professors?.reduce((acc, prof) => {
    const subject = prof.subject || 'Autre';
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
      <section className="relative min-h-[50vh] flex items-center justify-center">
        <div className="absolute inset-0">
          <img
            src={heroImage}
            alt="Cours WeiD"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-background/40" />
        </div>
        <div className="container mx-auto px-4 py-32 text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center justify-center gap-2 mb-4"
          >
            <Link to="/formations/prepa-ecg" className="text-primary hover:underline">
              WeiD Prépa ECG
            </Link>
            <span className="text-muted-foreground">/</span>
            <span className="text-muted-foreground">Corps professoral</span>
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-4xl md:text-6xl font-serif font-bold text-foreground mb-6"
          >
            Le corps professoral
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-xl text-muted-foreground max-w-3xl mx-auto"
          >
            Découvrez les professeurs WeiD, issus des meilleures prépas et Grandes Écoles de France.
          </motion.p>
        </div>
      </section>

      {/* État d'esprit */}
      <section className="py-20 bg-card/50">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-8">Un état d'esprit</h2>
              
              <div className="prose prose-lg max-w-none text-muted-foreground space-y-6">
                <p>
                  <strong className="text-foreground">WeiD se structure, pédagogiquement, en collèges.</strong> Les professeurs de chaque discipline échangent, déterminent en équipe ce qui est le plus efficace pour leur discipline, ce qu'il est bon de conserver, ce qu'il est bon de faire évoluer.
                </p>
                
                <p>
                  Les professeurs, sélectionnés pour leur <strong className="text-foreground">savoir-faire</strong>, leur <strong className="text-foreground">implication</strong> auprès des étudiants et la <strong className="text-foreground">reconnaissance</strong> dont ils bénéficient auprès d'anciens intégrés, déterminent, conjointement avec David Colle, les orientations pédagogiques.
                </p>
                
                <div className="bg-background rounded-2xl p-8 border border-border/50 mt-8">
                  <h3 className="text-xl font-semibold text-foreground mb-4">Les spécificités WeiD sont le fruit des échanges avec les professeurs</h3>
                  <ul className="space-y-4 text-muted-foreground">
                    <li className="flex gap-3">
                      <span className="text-primary font-bold">•</span>
                      <span>La possibilité en <strong className="text-foreground">mathématiques première année</strong> de bénéficier d'un enseignement unique maths appro et appli (12h possibles)</span>
                    </li>
                    <li className="flex gap-3">
                      <span className="text-primary font-bold">•</span>
                      <span>Une approche novatrice du suivi personnalisé en <strong className="text-foreground">Anglais</strong> et en particulier de l'oral</span>
                    </li>
                    <li className="flex gap-3">
                      <span className="text-primary font-bold">•</span>
                      <span>Une flexibilité en <strong className="text-foreground">lettres et philosophie</strong> : 6, 7 ou 8 heures par semaine selon les thèmes abordés</span>
                    </li>
                    <li className="flex gap-3">
                      <span className="text-primary font-bold">•</span>
                      <span>Une nouvelle approche du cours <strong className="text-foreground">d'économie, sociologie, histoire</strong> en trois temps</span>
                    </li>
                    <li className="flex gap-3">
                      <span className="text-primary font-bold">•</span>
                      <span>La possibilité de choisir une <strong className="text-foreground">Majeure</strong> (environnement, tech, droit, finance, luxe…)</span>
                    </li>
                  </ul>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Les Collèges */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-4">Les Collèges</h2>
            <p className="text-muted-foreground text-lg">Des professeurs sélectionnés pour leur savoir-faire et leur implication</p>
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
                      <h3 className="text-2xl md:text-3xl font-serif font-bold text-foreground">{subject}</h3>
                    </div>
                    
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {profs.map((professor, index) => {
                        const photoUrl = professorPhotos[professor.slug] || professor.photo_url;
                        return (
                          <motion.div
                            key={professor.id}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: index * 0.05 }}
                            className="bg-card rounded-2xl p-6 border border-border/50 hover:border-primary/30 transition-all duration-300 hover:shadow-lg group"
                          >
                            {photoUrl ? (
                              <img 
                                src={photoUrl} 
                                alt={professor.name}
                                className="w-16 h-16 rounded-full object-cover mb-4 group-hover:scale-105 transition-transform"
                              />
                            ) : (
                              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
                                <span className="text-2xl font-serif font-bold text-primary">
                                  {professor.name.split(' ').map(n => n[0]).join('')}
                                </span>
                              </div>
                            )}
                            <h4 className="text-lg font-semibold text-foreground mb-1">{professor.name}</h4>
                            <p className="text-sm text-primary mb-3">{professor.title}</p>
                            <p className="text-sm text-muted-foreground line-clamp-4">{professor.bio}</p>
                            
                            <button
                              onClick={() => setSelectedProfessorId(professor.id)}
                              className="mt-4 flex items-center gap-2 text-sm text-primary hover:underline"
                            >
                              <MessageSquareQuote className="w-4 h-4" />
                              Voir les témoignages
                            </button>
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
                    <h3 className="text-2xl md:text-3xl font-serif font-bold text-foreground">Langues</h3>
                  </div>
                  
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {presentLanguages.flatMap(lang => groupedProfessors[lang] || []).map((professor, index) => {
                      const photoUrl = professorPhotos[professor.slug] || professor.photo_url;
                      return (
                        <motion.div
                          key={professor.id}
                          initial={{ opacity: 0, y: 20 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          viewport={{ once: true }}
                          transition={{ delay: index * 0.05 }}
                          className="bg-card rounded-2xl p-6 border border-border/50 hover:border-primary/30 transition-all duration-300 hover:shadow-lg group"
                        >
                          {photoUrl ? (
                            <img 
                              src={photoUrl} 
                              alt={professor.name}
                              className="w-16 h-16 rounded-full object-cover mb-4 group-hover:scale-105 transition-transform"
                            />
                          ) : (
                            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
                              <span className="text-2xl font-serif font-bold text-primary">
                                {professor.name.split(' ').map(n => n[0]).join('')}
                              </span>
                            </div>
                          )}
                          <h4 className="text-lg font-semibold text-foreground mb-1">{professor.name}</h4>
                          <p className="text-sm text-primary mb-3">{professor.title}</p>
                          <p className="text-sm text-muted-foreground line-clamp-4">{professor.bio}</p>
                          
                          <button
                            onClick={() => setSelectedProfessorId(professor.id)}
                            className="mt-4 flex items-center gap-2 text-sm text-primary hover:underline"
                          >
                            <MessageSquareQuote className="w-4 h-4" />
                            Voir les témoignages
                          </button>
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
      <section className="py-16 bg-card/50">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="bg-background rounded-2xl p-8 border border-border/50"
            >
              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 rounded-xl bg-accent/10 flex items-center justify-center">
                  <Globe className="w-6 h-6 text-accent" />
                </div>
                <h3 className="text-xl font-semibold text-foreground">Langues rares</h3>
              </div>
              <p className="text-muted-foreground">
                WeiD offre également la possibilité de suivre des cours de langues rares (arabe, chinois, hébreu, japonais, portugais, russe…). 
                Pour toute demande spécifique, n'hésitez pas à nous contacter à{" "}
                <a href="mailto:contact@weid.fr" className="text-primary hover:underline">contact@weid.fr</a>.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Professor Testimonials */}
      <ProfessorTestimonialsSection />

      {/* CTA */}
      <section className="py-20 bg-card/50">
        <div className="container mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-6">
              Rejoignez l'excellence WeiD
            </h2>
            <p className="text-muted-foreground text-lg mb-8 max-w-2xl mx-auto">
              Bénéficiez d'un enseignement d'exception dispensé par les meilleurs professeurs de France.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="xl" asChild>
                <Link to="/candidature">
                  Candidater maintenant
                </Link>
              </Button>
              <Button variant="outline" size="xl" asChild>
                <Link to="/formations/prepa-ecg/resultats">
                  Voir les résultats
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