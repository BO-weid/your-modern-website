import { motion } from "framer-motion";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { GraduationCap, Atom, Calculator, Code, Beaker } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useProfessors } from "@/hooks/useProfessors";
import { Skeleton } from "@/components/ui/skeleton";
import heroImage from "@/assets/travail/cours-insep-ecran.jpg";

// Subject configuration for grouping and display
const subjectConfig: Record<string, { icon: typeof Calculator; color: string; order: number }> = {
  'Mathématiques': { icon: Calculator, color: 'primary', order: 1 },
  'Physique': { icon: Atom, color: 'accent', order: 2 },
  'Informatique': { icon: Code, color: 'primary', order: 3 },
  'Chimie': { icon: Beaker, color: 'accent', order: 4 },
};

const PrepaMPSIProfesseurs = () => {
  const { data: professors, isLoading } = useProfessors('prepa-mpsi');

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

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      {/* Hero Section */}
      <section className="relative min-h-[50vh] flex items-center justify-center">
        <div className="absolute inset-0">
          <img
            src={heroImage}
            alt="Cours prépa MPSI"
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
            <Link to="/formations/prepa-mpsi" className="text-primary hover:underline">
              WeiD Prépa MPSI
            </Link>
            <span className="text-muted-foreground">/</span>
            <span className="text-muted-foreground">Équipe pédagogique</span>
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-4xl md:text-6xl font-serif font-bold text-foreground mb-6"
          >
            L'équipe pédagogique
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-xl text-muted-foreground max-w-3xl mx-auto"
          >
            Des professeurs passionnés et expérimentés pour vous accompagner vers les meilleures écoles d'ingénieurs.
          </motion.p>
        </div>
      </section>

      {/* Approche pédagogique */}
      <section className="py-20 bg-card/50">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-8">Notre approche</h2>
              
              <div className="prose prose-lg max-w-none text-muted-foreground space-y-6">
                <p>
                  La prépa scientifique WeiD bénéficie de la même philosophie que la prépa ECG : 
                  <strong className="text-foreground"> des effectifs réduits</strong>, 
                  <strong className="text-foreground"> un suivi personnalisé</strong> et 
                  <strong className="text-foreground"> des professeurs d'exception</strong>.
                </p>
                
                <p>
                  Nos professeurs sont sélectionnés pour leur capacité à transmettre leur passion, leur rigueur pédagogique et leur engagement envers chaque étudiant.
                </p>
                
                <div className="bg-background rounded-2xl p-8 border border-border/50 mt-8">
                  <h3 className="text-xl font-semibold text-foreground mb-4">Les atouts de notre équipe</h3>
                  <ul className="space-y-4 text-muted-foreground">
                    <li className="flex gap-3">
                      <span className="text-primary font-bold">•</span>
                      <span>Des professeurs issus des meilleures formations françaises</span>
                    </li>
                    <li className="flex gap-3">
                      <span className="text-primary font-bold">•</span>
                      <span>Une approche moderne intégrant les nouvelles technologies pédagogiques</span>
                    </li>
                    <li className="flex gap-3">
                      <span className="text-primary font-bold">•</span>
                      <span>Un suivi individualisé grâce aux petits effectifs</span>
                    </li>
                    <li className="flex gap-3">
                      <span className="text-primary font-bold">•</span>
                      <span>Une disponibilité permanente pour accompagner les étudiants</span>
                    </li>
                  </ul>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Les Professeurs */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-4">Nos professeurs</h2>
            <p className="text-muted-foreground text-lg">L'excellence au service de votre réussite</p>
          </motion.div>
          
          {isLoading ? (
            <div className="space-y-16 max-w-5xl mx-auto">
              {[1, 2, 3].map((i) => (
                <div key={i}>
                  <Skeleton className="h-10 w-48 mb-8" />
                  <div className="grid md:grid-cols-2 gap-6">
                    {[1, 2].map((j) => (
                      <Skeleton key={j} className="h-48 rounded-2xl" />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-16 max-w-5xl mx-auto">
              {sortedSubjects.map((subject, collegeIndex) => {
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
                    
                    <div className="grid md:grid-cols-2 gap-6">
                      {profs.map((professor, index) => (
                        <motion.div
                          key={professor.id}
                          initial={{ opacity: 0, y: 20 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          viewport={{ once: true }}
                          transition={{ delay: index * 0.05 }}
                          className="bg-card rounded-2xl p-6 border border-border/50 hover:border-primary/30 transition-all duration-300 hover:shadow-lg group"
                        >
                          {professor.photo_url ? (
                            <img 
                              src={professor.photo_url} 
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
                          <p className="text-sm text-muted-foreground">{professor.bio}</p>
                        </motion.div>
                      ))}
                    </div>
                  </motion.div>
                );
              })}

              {/* Message if no professors yet */}
              {sortedSubjects.length === 0 && !isLoading && (
                <div className="text-center py-12">
                  <p className="text-muted-foreground">
                    L'équipe pédagogique de la prépa MPSI sera bientôt annoncée.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-card/50">
        <div className="container mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-6">
              Rejoignez la prépa scientifique WeiD
            </h2>
            <p className="text-muted-foreground text-lg mb-8 max-w-2xl mx-auto">
              Bénéficiez d'un accompagnement d'excellence pour intégrer les meilleures écoles d'ingénieurs.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="xl" asChild>
                <Link to="/candidature">
                  Candidater maintenant
                </Link>
              </Button>
              <Button variant="outline" size="xl" asChild>
                <Link to="/formations/prepa-mpsi">
                  Découvrir la formation
                </Link>
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default PrepaMPSIProfesseurs;