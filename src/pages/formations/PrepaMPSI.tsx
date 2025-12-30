import { motion } from 'framer-motion';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { CTASection } from '@/components/CTASection';
import { CampusSection } from '@/components/CampusSection';
import { JPOBanner } from '@/components/JPOBanner';
import { Button } from '@/components/ui/button';
import { FlaskConical, Users, Cpu, Calendar, BookOpen, Target, CheckCircle, ArrowRight, Shield, Heart, Lightbulb, GraduationCap } from 'lucide-react';
import { Link } from 'react-router-dom';
import campusBlackboard2 from '@/assets/campus-blackboard-2.jpg';
import campusWorking3 from '@/assets/campus-working-3.jpg';
import weidStudentsGroup from '@/assets/weid-students-group.jpg';
import { useProfessors } from '@/hooks/useProfessors';
import { Skeleton } from '@/components/ui/skeleton';

const stats = [
  { value: '50%', label: "d'étudiants par classe en moins", icon: Users },
  { value: '100%', label: 'transparents sur nos résultats', icon: Shield },
  { value: '24', label: 'étudiants maximum', icon: Calendar },
];

const modules = [
  'Mathématiques',
  'Physique-Chimie',
  'Informatique',
  'Sciences de l\'Ingénieur',
  'Français-Philosophie',
  'Langues vivantes',
];

const valeurs = [
  { icon: Shield, title: 'Concourir pour grandir', subtitle: 'La prépa, bastion de l\'exigence' },
  { icon: Users, title: 'Classes bien faites...', subtitle: '...non bien pleines !' },
  { icon: Heart, title: 'Édifier, Élever, Unir', subtitle: 'Trois maîtres-mots chez WeiD' },
  { icon: Lightbulb, title: 'Un autre état d\'esprit', subtitle: 'L\'éducation n\'est pas un marché' },
];

const PrepaMPSI = () => {
  const { data: professors, isLoading: isLoadingProfessors } = useProfessors('prepa-mpsi');
  
  // Get featured professors to display (max 4)
  const featuredProfessors = professors?.slice(0, 4) || [];
  
  return (
    <main className="min-h-screen bg-background">
      <Navbar />
      <JPOBanner />
      
      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center overflow-hidden">
        {/* Background Image */}
        <div className="absolute inset-0">
          <img 
            src={weidStudentsGroup} 
            alt="Les étudiants de WeiD Prépa Scientifique" 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-background/80 via-background/50 to-transparent" />
        </div>
        
        <div className="container mx-auto px-6 relative z-10 py-32">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-2xl"
          >
            <Link to="/#formations" className="inline-flex items-center gap-2 text-primary hover:text-primary/80 transition-colors mb-6">
              <ArrowRight className="w-4 h-4 rotate-180" />
              Retour aux formations
            </Link>
            
            <div className="flex items-center gap-4 mb-6">
              <div className="w-16 h-16 rounded-2xl bg-primary flex items-center justify-center">
                <FlaskConical className="w-8 h-8 text-primary-foreground" />
              </div>
              <span className="px-4 py-2 rounded-full text-sm font-semibold bg-primary text-primary-foreground">
                Challengé, encadré, préparé
              </span>
            </div>
            
            <h1 className="text-4xl md:text-6xl font-serif font-bold text-foreground mb-6">
              WeiD Prépa <span className="text-primary">Scientifique</span>
            </h1>
            
            <p className="text-xl md:text-2xl text-foreground/70 leading-relaxed mb-8">
              Après avoir fait de sa classe préparatoire commerciale l'une des meilleures de France dès la première année d'existence, 
              WeiD a rassemblé les professeurs les plus expérimentés pour <strong className="text-primary">ouvrir en septembre 2025</strong> sa classe prépa scientifique avec la même ambition.
            </p>
            
            <div className="flex flex-wrap gap-4">
              <Button size="lg" className="rounded-full">
                Candidater maintenant
              </Button>
              <Button size="lg" variant="outline" className="rounded-full border-primary text-primary hover:bg-primary hover:text-primary-foreground">
                Télécharger la brochure
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats - Beige */}
      <section className="py-16 bg-section-light-bg">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="text-center"
              >
                <div className="w-12 h-12 mx-auto mb-4 rounded-xl bg-primary/10 flex items-center justify-center">
                  <stat.icon className="w-6 h-6 text-primary" />
                </div>
                <div className="text-3xl md:text-4xl font-serif font-bold text-primary mb-2">
                  {stat.value}
                </div>
                <div className="text-section-light-muted text-sm">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Corps Professoral */}
      <section className="py-20 md:py-28">
        <div className="container mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-16 items-start">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <span className="text-primary text-sm font-semibold tracking-wider uppercase">Excellence pédagogique</span>
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4 mb-6">
                Le corps <span className="text-primary">professoral</span>
              </h2>
              <div className="space-y-4 text-foreground/70 leading-relaxed">
                <p>
                  Pour sa première année d'existence, le corps professoral en prépa scientifique est constitué <strong className="text-foreground">sans concessions</strong>. 
                  Il rassemble des professeurs chevronnés ayant enseigné à <strong className="text-primary">Henri IV</strong> (Mathématiques), 
                  à <strong className="text-primary">Louis Le Grand</strong> (Physique), de Saint Louis (Littérature) entourés de plus jeunes diplômés de l'X.
                </p>
                <p>
                  Rassemblés chez WeiD pour leur passion de la discipline qu'ils enseignent, la capacité de la transmettre, 
                  l'enthousiasme qu'ils savent susciter, leur implication auprès des étudiants, ils sont des professeurs ne confondant pas <strong className="text-foreground">émulation et humiliation</strong>.
                </p>
              </div>
              
              <Link to="/formations/prepa-mpsi/professeurs">
                <Button variant="outline" className="mt-6 rounded-full border-primary text-primary hover:bg-primary hover:text-primary-foreground">
                  Découvrir toute l'équipe
                  <ArrowRight className="ml-2 w-4 h-4" />
                </Button>
              </Link>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="space-y-6"
            >
              {/* Professors Grid */}
              {isLoadingProfessors ? (
                <div className="grid grid-cols-2 gap-4">
                  {[1, 2, 3, 4].map((i) => (
                    <Skeleton key={i} className="h-40 rounded-2xl" />
                  ))}
                </div>
              ) : featuredProfessors.length > 0 ? (
                <div className="grid grid-cols-2 gap-4">
                  {featuredProfessors.map((professor, index) => (
                    <motion.div
                      key={professor.id}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: index * 0.1 }}
                      className="glass-card rounded-2xl p-4 text-center group hover:border-primary/30 transition-all"
                    >
                      {professor.photo_url ? (
                        <img 
                          src={professor.photo_url} 
                          alt={professor.name}
                          className="w-16 h-16 rounded-full object-cover mx-auto mb-3 group-hover:scale-105 transition-transform"
                        />
                      ) : (
                        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center mx-auto mb-3 group-hover:scale-105 transition-transform">
                          <GraduationCap className="w-8 h-8 text-primary" />
                        </div>
                      )}
                      <h4 className="font-semibold text-foreground text-sm">{professor.name}</h4>
                      <p className="text-xs text-primary">{professor.subject}</p>
                    </motion.div>
                  ))}
                </div>
              ) : (
                <div className="glass-card rounded-3xl p-8">
                  <h3 className="text-2xl font-serif font-semibold text-foreground mb-6">
                    Les mathématiques
                  </h3>
                  <p className="text-foreground/70 leading-relaxed">
                    Compte tenu de la place importante des mathématiques en classe préparatoire MPSI, l'équipe de WeiD est fière de pouvoir compter sur un <strong className="text-foreground">« professeur légendaire »</strong> dans sa discipline. 
                    Philippe Gallic a enseigné la quasi totalité de sa carrière en classes préparatoires, d'abord en filière HEC puis en filière scientifique, 
                    au total plus d'une vingtaine d'années au <strong className="text-primary">lycée Henri IV</strong>.
                  </p>
                </div>
              )}
            </motion.div>
          </div>
        </div>
      </section>

      {/* Filières - Beige */}
      <section className="py-20 md:py-28 bg-section-light-bg">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-3xl mx-auto mb-16"
          >
            <span className="text-primary text-sm font-semibold tracking-wider uppercase">Notre filière</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-section-light-fg mt-4 mb-6">
              La voie <span className="text-primary">MPSI</span>
            </h2>
            <p className="text-section-light-muted">
              Pour la première année d'existence de sa classe prépa scientifique, WeiD se concentre uniquement sur une classe préparatoire <strong className="text-section-light-fg">MPSI</strong> afin d'assurer l'accompagnement de nos étudiants vers le concours avec un nombre restreint d'étudiants.
              WeiD assurera dès la rentrée 2026 une continuité de parcours avec la filière MP.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-1 gap-8 max-w-2xl mx-auto">
            {[
              { 
                title: 'MPSI', 
                subtitle: 'Maths, Physique, Sciences de l\'Ingénieur',
                desc: 'La voie royale vers les écoles d\'ingénieurs généralistes avec un focus sur les mathématiques et la physique.',
              },
            ].map((filiere, index) => (
              <motion.div
                key={filiere.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.15 }}
                className="bg-white rounded-3xl p-8 relative overflow-hidden group border border-gray-200"
              >
                <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 blur-3xl group-hover:bg-primary/20 transition-all" />
                <div className="text-4xl font-serif font-bold text-primary mb-2">
                  {filiere.title}
                </div>
                <p className="text-section-light-muted text-sm mb-4">{filiere.subtitle}</p>
                <p className="text-section-light-muted">{filiere.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <CampusSection />
      <CTASection />
      <Footer />
    </main>
  );
};

export default PrepaMPSI;