import { motion } from "framer-motion";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { PageHero } from "@/components/PageHero";
import { PrepaSciSubNav } from "@/components/FormationSubNav";
import { GraduationCap, Atom, Calculator, Code, BookOpen, Languages, Cog, FlaskConical } from "lucide-react";
import { JPOBanner } from "@/components/JPOBanner";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useProfessors } from "@/hooks/useProfessors";
import { useDocumentHead } from "@/hooks/useDocumentHead";
import { Skeleton } from "@/components/ui/skeleton";
import heroImage from "@/assets/reunion-professeurs.png";
import danielSaadounPhoto from "@/assets/professors/daniel-saadoun.jpg";
import axelDelmottePhoto from "@/assets/professors/axel-delmotte.png";
import samySissaidPhoto from "@/assets/professors/samy-sissaid.png";
import pierreRizkallahPhoto from "@/assets/professors/pierre-rizkallah.png";
import catherineVelayPhoto from "@/assets/professors/catherine-velay.png";
import danSarfatiPhoto from "@/assets/professors/dan-sarfati.png";
import pauletteLaigrozPhoto from "@/assets/professors/paulette-laigroz.webp";
import taniaSanchezPhoto from "@/assets/professors/tania-sanchez.jpg";
import cedricCordobaPhoto from "@/assets/professors/cedric-cordoba.jpg";

// Subject configuration for grouping and display
const subjectConfig: Record<string, { icon: typeof Calculator; color: string; order: number }> = {
  'Mathématiques': { icon: Calculator, color: 'primary', order: 1 },
  'Physique-Chimie': { icon: Atom, color: 'accent', order: 2 },
  'Physique — TD/TP': { icon: Atom, color: 'accent', order: 3 },
  'Chimie': { icon: FlaskConical, color: 'accent', order: 4 },
  'Sciences Industrielles de l’Ingénieur': { icon: Cog, color: 'primary', order: 5 },
  'Informatique': { icon: Code, color: 'primary', order: 6 },
  'Lettres et Philosophie': { icon: BookOpen, color: 'primary', order: 7 },
  'Anglais': { icon: Languages, color: 'accent', order: 8 },
};

// Local photo overrides for professors
const professorPhotoOverrides: Record<string, string> = {
  'Daniel Saadoun': danielSaadounPhoto,
  'Axel Delmotte': axelDelmottePhoto,
  'Samy Sissaid': samySissaidPhoto,
  'Pierre Rizkallah': pierreRizkallahPhoto,
  'Catherine Velay': catherineVelayPhoto,
  'Dan Sarfati': danSarfatiPhoto,
  'Paulette Laigroz': pauletteLaigrozPhoto,
  'Tania Sanchez': taniaSanchezPhoto,
  'Cédric Cordoba': cedricCordobaPhoto,
};

const PrepaMPSIProfesseurs = () => {
  const { data: professors, isLoading } = useProfessors('prepa-mpsi');

  useDocumentHead({
    title: "Professeurs de la prépa scientifique | WeiD Education",
    description: "Rencontrez l'équipe pédagogique de la prépa scientifique WeiD (MPSI/PCSI) à Paris 16e : des professeurs passionnés et expérimentés en maths, physique, informatique et lettres.",
    canonicalUrl: "https://weid.education/formations/prepa-scientifique/professeurs",
  });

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
      <JPOBanner />
      <PrepaSciSubNav />
      
      {/* Hero Section */}
      <PageHero
        images={[heroImage]}
        breadcrumb={{ label: 'WeiD Prépa Scientifique', href: '/formations/prepa-mpsi' }}
        title="L'équipe pédagogique scientifique"
        subtitle="Des professeurs passionnés et expérimentés pour vous accompagner vers les meilleures écoles d'ingénieurs."
        centered
        minHeight="min-h-[50vh]"
        overlayOpacity={45}
      />

      {/* Approche pédagogique */}
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="bg-navy-deep rounded-3xl p-8 md:p-10"
            >
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-primary mb-8">Notre approche</h2>
              
              <div className="prose prose-lg max-w-none text-white/80 space-y-6">
                <p>
                  La prépa scientifique WeiD bénéficie de la même philosophie que la prépa ECG : 
                  <strong className="text-white"> des effectifs réduits</strong>, 
                  <strong className="text-white"> un suivi personnalisé</strong> et 
                  <strong className="text-white"> des professeurs d'exception</strong>.
                </p>
                
                <p>
                  Nos professeurs sont sélectionnés pour leur capacité à transmettre leur passion, leur rigueur pédagogique et leur engagement envers chaque étudiant.
                </p>
                
                <div className="bg-white/10 rounded-2xl p-8 mt-8">
                  <h3 className="text-xl font-semibold text-white mb-4">Les atouts de notre équipe</h3>
                  <ul className="space-y-4 text-white/80">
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
      <section className="py-20 bg-white">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-navy-deep mb-4">Nos professeurs</h2>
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
                      <div className="w-14 h-14 rounded-xl bg-navy-deep/10 flex items-center justify-center">
                        <Icon className="w-7 h-7 text-navy-deep" />
                      </div>
                      <h3 className="text-2xl md:text-3xl font-serif font-bold text-navy-deep">{subject}</h3>
                    </div>
                    
                    <div className="grid md:grid-cols-2 gap-6">
                      {profs.map((professor, index) => (
                        <motion.div
                          key={professor.id}
                          initial={{ opacity: 0, y: 20 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          viewport={{ once: true }}
                          transition={{ delay: index * 0.05 }}
                          className="bg-navy-deep rounded-2xl p-6 hover:bg-navy-deep/90 transition-all duration-300 hover:shadow-lg group"
                        >
                          {(professorPhotoOverrides[professor.name] || professor.photo_url) ? (
                            <>
                              <img
                                src={professorPhotoOverrides[professor.name] || professor.photo_url}
                                alt={professor.name}
                                onError={(e) => {
                                  e.currentTarget.style.display = 'none';
                                  (e.currentTarget.nextElementSibling as HTMLElement | null)?.classList.replace('hidden', 'flex');
                                }}
                                className="w-16 h-16 rounded-full object-cover mb-4 group-hover:scale-105 transition-transform"
                              />
                              <div className="w-16 h-16 rounded-full bg-white/10 hidden items-center justify-center mb-4 group-hover:scale-105 transition-transform">
                                <span className="text-2xl font-serif font-bold text-white">
                                  {professor.name.split(' ').map(n => n[0]).join('')}
                                </span>
                              </div>
                            </>
                          ) : (
                            <div className="w-16 h-16 rounded-full bg-white/10 flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
                              <span className="text-2xl font-serif font-bold text-white">
                                {professor.name.split(' ').map(n => n[0]).join('')}
                              </span>
                            </div>
                          )}
                          <h4 className="text-lg font-semibold text-white mb-1">{professor.name}</h4>
                          <p className="text-sm text-primary mb-3">{professor.title}</p>
                          <p className="text-sm text-white/80" dangerouslySetInnerHTML={{ __html: professor.bio || '' }} />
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
                    L'équipe pédagogique de la prépa Scientifique sera bientôt annoncée.
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-navy-deep">
        <div className="container mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-white mb-6">
              Rejoignez la prépa scientifique WeiD
            </h2>
            <p className="text-white/80 text-lg mb-8 max-w-2xl mx-auto">
              Bénéficiez d'un accompagnement d'excellence pour intégrer les meilleures écoles d'ingénieurs.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="xl" className="bg-white text-navy-deep hover:bg-white/90" asChild>
                <Link to="/candidature">
                  Candidater maintenant
                </Link>
              </Button>
              <Button size="xl" className="bg-transparent border-2 border-white text-white hover:bg-white/10" asChild>
                <Link to="/formations/prepa-mpsi">
                  Découvrir la formation
                </Link>
              </Button>
            </div>
            <div className="mt-8 pt-8 border-t border-white/20">
              <p className="text-white/80 text-sm mb-4">Vous êtes professeur et souhaitez rejoindre l'aventure WeiD ?</p>
              <Button size="lg" className="bg-transparent border-2 border-primary text-primary hover:bg-primary hover:text-white" asChild>
                <Link to="/recrutement">
                  Candidater pour rejoindre l'équipe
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