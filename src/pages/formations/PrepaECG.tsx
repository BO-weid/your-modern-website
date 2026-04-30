import { useDocumentHead } from '@/hooks/useDocumentHead';
import { motion } from 'framer-motion';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { CTASection } from '@/components/CTASection';
import { CampusSection } from '@/components/CampusSection';
import { RankingTable } from '@/components/RankingTable';
import { SeriousYearSection } from '@/components/SeriousYearSection';
import { PrepaECGSubNav } from '@/components/FormationSubNav';
import { JPOBanner } from '@/components/JPOBanner';
import { ProgrammeOfficielCTA } from '@/components/ProgrammeOfficielCTA';
import { StudentResultCard } from '@/components/StudentResultCard';
import { WhyChooseWeidSection } from '@/components/WhyChooseWeidSection';
import { Button } from '@/components/ui/button';
import { GraduationCap, Users, Trophy, Calendar, BookOpen, Target, CheckCircle, ArrowRight, Home, CreditCard, Shield, Lightbulb, Heart, Star, Clock, Euro, MapPin, Zap, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';
import { stages } from '@/data/stages';
import { useCarreResults } from '@/hooks/useStudentResults';
import galleryClassroomWeid from '@/assets/gallery-classroom-weid.jpg';
import etudiantesTravailBinome from '@/assets/etudiantes-travail-binome.jpg';
import reunionProfesseursEcg from '@/assets/reunion-professeurs-ecg.jpg';
import weidStudentsGroup from '@/assets/weid-students-group.jpg';
import majeureEcg2025 from '@/assets/majeure-ecg-2025.jpg';
import { useMemo } from 'react';
import SchemaJsonLd from '@/components/SchemaJsonLd';
import { generateCourseSchema, prepaECGCourse, generateBreadcrumbSchema, generateFAQSchema } from '@/lib/schemas';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

const stats = [{
  value: '35%',
  label: "admis au Top 3 en moyenne sur 3 ans",
  icon: Trophy
}, {
  value: '100%',
  label: 'transparents sur nos résultats',
  icon: Target
}, {
  value: '50%',
  label: "d'étudiants par classe en moins",
  icon: Users
}, {
  value: '93%',
  label: "d'admis au Top 8 en moyenne sur 3 ans",
  icon: Calendar
}];


const profils = [{
  title: 'Lycéens',
  desc: 'Élèves en classe de Terminale (option mathématiques obligatoire).'
}, {
  title: 'Réorientation post-bac',
  desc: 'Possibilité d\'intégrer la première année après une année dans une autre filière.'
}, {
  title: 'Admission directe',
  desc: 'Certains étudiants candidatent pour intégrer directement la deuxième année.'
}, {
  title: 'Candidats « khûbes »',
  desc: 'Étudiants souhaitant repasser les concours après une première tentative.'
}];

const PrepaECG = () => {
  const courseSchema = useMemo(() => generateCourseSchema(prepaECGCourse), []);
  const breadcrumbSchema = useMemo(() => generateBreadcrumbSchema([
    { name: 'Accueil', url: 'https://weid.education' },
    { name: 'Formations', url: 'https://weid.education/#formations' },
    { name: 'Prépa ECG', url: 'https://weid.education/formations/prepa-ecg' }
  ]), []);

  useDocumentHead({
    title: 'Prépa ECG Paris — Classe Préparatoire ECG | WeiD Education',
    description: 'Prépa ECG à Paris en classes de 28 étudiants maximum : la prépa économique et commerciale avec les plus petits effectifs de Paris. Programme, accompagnement personnalisé et résultats pour intégrer HEC, ESSEC, ESCP.',
    canonicalUrl: 'https://weid.education/formations/prepa-ecg',
  });

  const {
    data: carreResults = []
  } = useCarreResults(true);
  const featuredResults = carreResults.slice(0, 3);
  
  return (
    <main className="min-h-screen bg-background">
      <SchemaJsonLd schema={courseSchema} />
      <SchemaJsonLd schema={breadcrumbSchema} />
      <SchemaJsonLd schema={ecgFaqSchema} />
      <Navbar />
      <JPOBanner />
      <PrepaECGSubNav />
      
      {/* 1. Hero Section - Prépa d'excellence */}
      <section className="relative min-h-[90vh] flex items-center overflow-hidden">
        {/* Background Image */}
        <div className="absolute inset-0">
          <img src={weidStudentsGroup} alt="Les étudiants de WeiD Prépa ECG" className="w-full h-full object-cover object-top" />
          <div className="absolute inset-0 bg-gradient-to-r from-background/60 via-background/40 to-transparent" />
        </div>
        
        <div className="container mx-auto px-6 relative z-10 py-32">
          <motion.div initial={{
            opacity: 0,
            y: 30
          }} animate={{
            opacity: 1,
            y: 0
          }} transition={{
            duration: 0.8
          }} className="max-w-2xl">
            
            <h1 className="text-4xl md:text-6xl font-serif font-bold text-foreground mb-6">
              WeiD Prépa <span className="text-primary font-bold" style={{ textShadow: '0 2px 4px rgba(0,0,0,0.7)' }}>ECG</span>
            </h1>
            
            <p className="text-xl md:text-2xl text-foreground leading-relaxed mb-8">
              La Classe Préparatoire ECG où étudier n'a plus la même signification. 
              Une des meilleures de France avec <strong className="text-primary drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]" style={{ textShadow: '0 0 10px hsl(28 80% 52% / 0.4), 0 2px 4px rgba(0,0,0,0.5)' }}>65% d'admis au Top 5</strong> en moyenne sur 3 ans.
            </p>
            
            <div className="flex flex-wrap gap-4">
              <Button size="lg" className="rounded-full" asChild>
                <Link to="/candidature?program=prepa-ecg">Candidater maintenant</Link>
              </Button>
              <Button size="lg" variant="outline" className="rounded-full border-foreground/30 hover:bg-foreground/10" asChild>
                <Link to="/brochure?program=prepa-ecg">Télécharger la brochure</Link>
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 bg-section-light-bg">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <motion.div key={stat.label} initial={{
                opacity: 0,
                y: 20
              }} whileInView={{
                opacity: 1,
                y: 0
              }} viewport={{
                once: true
              }} transition={{
                delay: index * 0.1
              }} className="text-center">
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

          {/* CTA Programme Officiel */}
          <div className="mt-12">
            <ProgrammeOfficielCTA variant="button" program="ecg" buttonLink="/brochure?program=programme-officiel-ecg" />
          </div>
        </div>
      </section>

      {/* 2. Pourquoi choisir WeiD / Ce qui nous distingue */}
      <WhyChooseWeidSection />

      {/* 3. Corps Professoral */}
      <section className="py-20 md:py-28 bg-section-light-bg">
        <div className="container mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <motion.div initial={{
              opacity: 0,
              x: -30
            }} whileInView={{
              opacity: 1,
              x: 0
            }} viewport={{
              once: true
            }}>
              {/* Encart bleu marine */}
              <div className="bg-navy-deep rounded-2xl p-8 md:p-10">
                <span className="text-primary text-sm font-semibold tracking-wider uppercase">Excellence pédagogique</span>
                <h2 className="text-3xl md:text-4xl font-serif font-bold text-white mt-4 mb-6">
                  Le corps <span className="text-primary">professoral</span>
                </h2>
                <div className="space-y-4 text-white/80 leading-relaxed">
                  <p>
                    Le corps professoral en prépa ECG est constitué sans concessions. Les professeurs ont en commun la passion de la discipline qu'ils enseignent, la capacité de la transmettre, l'enthousiasme qu'ils savent susciter, leur implication auprès des étudiants et les résultats qui ont fait leur notoriété.
                  </p>
                  <p>
                    Des professeurs ne confondant pas <span className="font-semibold text-white">émulation</span> <span className="text-white/80">et humiliation</span>. WeiD, c'est une volonté partagée de valoriser les « vrais bons » professeurs, les expérimentés comme ceux en devenir, ceux qui savent rendre clair ce qui peut sembler complexe, et révéler ce qu'il peut y avoir de complexe derrière ce qui paraît trop simple.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3 mt-8">
                  <Link to="/formations/prepa-ecg/professeurs" className="text-primary font-medium hover:underline underline-offset-4 inline-flex items-center gap-1">
                    Découvrir nos professeurs
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <span className="text-white/40">•</span>
                  <Link to="/assister-cours?program=prepa-ecg" className="text-primary font-medium hover:underline underline-offset-4 inline-flex items-center gap-1">
                    Assister à un cours
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </motion.div>

            <motion.div initial={{
              opacity: 0,
              x: 30
            }} whileInView={{
              opacity: 1,
              x: 0
            }} viewport={{
              once: true
            }} className="flex items-center justify-center">
              {/* Photo unique */}
              <div className="relative w-full rounded-2xl overflow-hidden">
                <img src={reunionProfesseursEcg} alt="Réunion de professeurs au campus WeiD" className="w-full h-auto object-cover rounded-2xl" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 4. Première année - Le sérieux d'une première année */}
      <SeriousYearSection />

      {/* 5. M&M's - Majeures & Mentors */}
      <section className="py-20 md:py-28 bg-section-light-bg">
        <div className="container mx-auto px-6">
          <motion.div initial={{
            opacity: 0,
            y: 30
          }} whileInView={{
            opacity: 1,
            y: 0
          }} viewport={{
            once: true
          }} className="text-center max-w-3xl mx-auto mb-12">
            <span className="text-primary text-sm font-semibold tracking-wider uppercase">Innovation pédagogique</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-section-light-fg mt-4 mb-6">
              M & M's : Majeures & <span className="text-primary">Mentors</span>
            </h2>
          </motion.div>

          <div className="grid lg:grid-cols-2 gap-8 max-w-6xl mx-auto">
            {/* Image avec légende */}
            <motion.div initial={{
              opacity: 0,
              x: -30
            }} whileInView={{
              opacity: 1,
              x: 0
            }} viewport={{
              once: true
            }} className="rounded-3xl overflow-hidden">
              <div className="relative">
                <img src={majeureEcg2025} alt="Majeure - 2025" className="w-full max-h-[400px] object-cover rounded-2xl" />
                <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent rounded-2xl" />
                <div className="absolute bottom-0 left-0 right-0 p-6 flex items-end justify-between">
                  <p className="text-sm text-foreground/80">
                    <strong className="text-primary">Majeure Tech</strong> — 2025
                  </p>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-foreground/60 uppercase tracking-wider">Animée par</span>
                    <span className="px-5 py-2.5 bg-background/50 backdrop-blur-sm rounded-full text-lg md:text-xl font-bold text-foreground border border-primary/20 whitespace-nowrap">
                      Mistral AI
                    </span>
                    <span className="px-5 py-2.5 bg-background/50 backdrop-blur-sm rounded-full text-lg md:text-xl font-bold text-foreground border border-primary/20">
                      Joko
                    </span>
                    <span className="px-5 py-2.5 bg-background/50 backdrop-blur-sm rounded-full text-lg md:text-xl font-bold text-foreground border border-primary/20">
                      Dust
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Texte */}
            <motion.div initial={{
              opacity: 0,
              x: 30
            }} whileInView={{
              opacity: 1,
              x: 0
            }} viewport={{
              once: true
            }} className="bg-background backdrop-blur-sm rounded-3xl p-8 md:p-10 flex flex-col justify-center border border-border/30">
              <p className="text-foreground/80 leading-relaxed mb-6">
                WeiD a été la première prépa à vous permettre d'entrer chaque mois en relation avec d'anciens préparationnaires, 
                et des professionnels dans le cadre de <strong className="text-foreground">majeures</strong> – Environnement, Droit, Finance, Entrepreneuriat, « Tech »âÂÂ¦ – 
                pour donner du sens à vos années de classe préparatoire, découvrir des métiers, préparer en connaissance de cause vos entretiens de personnalité comme votre avenir.
              </p>
              <p className="text-foreground/80 leading-relaxed">
                Une équipe de <strong className="text-primary">mentors</strong> d'écoles diverses a été constituée sous la direction d'une jeune étudiante ayant intégré HEC, 
                pour accompagner durant toute la préparation, partager leur expérience et aider à progresser dans les matières faibles.
              </p>
              <div className="flex flex-wrap gap-4 mt-8">
                <Button className="rounded-full" asChild>
                  <Link to="/formations/prepa-ecg/majeures">
                    Découvrir les majeures
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Link>
                </Button>
                <Button variant="outline" className="rounded-full border-primary text-primary hover:bg-primary hover:text-primary-foreground">
                  Rencontrer les mentors
                </Button>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 6. Section Khûbe */}
      <section className="py-20 md:py-28 bg-navy-deep">
        <div className="container mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <motion.div initial={{
              opacity: 0,
              x: -30
            }} whileInView={{
              opacity: 1,
              x: 0
            }} viewport={{
              once: true
            }}>
              <div className="bg-white rounded-2xl p-8 md:p-10">
                <span className="text-primary uppercase tracking-wider text-sm font-medium">Année de khûbe</span>
                <h2 className="text-3xl md:text-4xl font-serif font-bold text-navy-deep mt-4 mb-6">
                  La classe de <span className="text-primary">Khûbe</span>
                </h2>
                <div className="space-y-4 text-navy-deep/80 leading-relaxed">
                  <p>
                    Transformer une première tentative en <strong className="text-navy-deep">tremplin vers l'excellence</strong>. 
                    Notre classe de khûbe offre un accompagnement sur-mesure pour les étudiants qui souhaitent 
                    retenter leur chance avec les meilleures chances de succès.
                  </p>
                  <p>
                    <strong className="text-navy-deep">En 2026, WeiD repense la classe de khûbe.</strong> Certains cubent par accident, d'autres pour un niveau. 
                    Certains cubent à cause d'un 5 en maths mais cartonnent en dissertations alors que d'autres sont assurés d'au moins 18 en maths 
                    mais ne maîtrisent toujours pas l'épreuve de dissertation. L'un est bilingue en anglais, l'autre manque encore des bases. 
                    Qu'ont-ils à faire ensemble dans une classe de khûbe ?
                  </p>
                  <p>
                    Avec un <strong className="text-primary">effectif limité à 20 étudiants</strong>, 
                    notre programme de khûbe permet un suivi personnalisé unique : diagnostic approfondi des copies, 
                    plan de progression individualisé et coaching régulier.
                  </p>
                </div>
                
                {/* Mini stats */}
                <div className="grid grid-cols-3 gap-4 mt-8 mb-8">
                  <div className="text-center p-4 rounded-xl bg-navy-deep/5">
                    <div className="text-2xl font-serif font-bold text-primary">20</div>
                    <div className="text-xs text-navy-deep/60">étudiants maximum</div>
                  </div>
                  <div className="text-center p-4 rounded-xl bg-navy-deep/5">
                    <div className="text-2xl font-serif font-bold text-primary">+5,15</div>
                    <div className="text-xs text-navy-deep/60">points gagnés en moyenne en mathématiques</div>
                  </div>
                  <div className="text-center p-4 rounded-xl bg-navy-deep/5">
                    <div className="text-2xl font-serif font-bold text-primary">+3</div>
                    <div className="text-xs text-navy-deep/60">rangs gagnés</div>
                  </div>
                </div>

                <Button size="lg" className="rounded-full bg-navy-deep hover:bg-navy-deep/90 text-white" asChild>
                  <Link to="/formations/prepa-ecg/khube">
                    Découvrir notre classe de khûbe
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </Link>
                </Button>
              </div>
            </motion.div>

            {/* Image à droite */}
            <motion.div initial={{
              opacity: 0,
              x: 30
            }} whileInView={{
              opacity: 1,
              x: 0
            }} viewport={{
              once: true
            }} className="relative">
              <div className="relative h-96 rounded-3xl overflow-hidden">
                <img src={galleryClassroomWeid} alt="Accompagnement personnalisé en classe de khûbe" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-background/40 to-transparent" />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 7. Campus */}
      <CampusSection />

      {/* 8. Se projeter en prépa - Assister à un cours */}
      <section className="py-20 md:py-28 bg-section-light-bg">
        <div className="container mx-auto px-6">
          <div className="max-w-4xl mx-auto text-center">
            <motion.div initial={{
              opacity: 0,
              y: 30
            }} whileInView={{
              opacity: 1,
              y: 0
            }} viewport={{
              once: true
            }}>
              <span className="text-primary text-sm font-semibold tracking-wider uppercase">Découvrir WeiD</span>
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-section-light-fg mt-4 mb-6">
                Se projeter en prépa : <span className="text-primary">assister à un cours</span>
              </h2>
              <p className="text-section-light-muted leading-relaxed mb-8">
                Suis-je fait pour la classe préparatoire ? Les cours vont-ils me plaire ? Cet établissement est-il fait pour moi ?
                Autant de questions auxquelles il est difficile de répondre simplement en consultant un site internet. 
                L'engagement que représente la classe préparatoire nécessite de s'y projeter à l'avance. 
                C'est pourquoi nous offrons aux étudiants de Terminale la possibilité d'<strong className="text-section-light-fg">assister à un cours de classe préparatoire</strong>, dans la limite des places disponibles.
              </p>
              <div className="flex flex-wrap gap-4 justify-center">
                <Button size="lg" className="rounded-full" asChild>
                  <Link to="/assister-cours?program=prepa-ecg">S'inscrire en auditeur libre</Link>
                </Button>
                <Button size="lg" variant="outline" className="rounded-full border-section-light-fg text-section-light-fg hover:bg-section-light-fg hover:text-section-light-bg">
                  Être rappelé
                </Button>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 9. Parcours possibles */}
      <section className="py-20 md:py-28">
        <div className="container mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-16">
            <motion.div initial={{
              opacity: 0,
              x: -30
            }} whileInView={{
              opacity: 1,
              x: 0
            }} viewport={{
              once: true
            }}>
              <span className="section-subheading">Parcours possibles</span>
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4 mb-6">
                Tous les parcours <span className="text-gradient">disponibles</span>
              </h2>
              <p className="text-foreground/70 leading-relaxed mb-8">
                <strong className="text-foreground">Toutes les options sont proposées</strong>, toutes les combinaisons sont possibles.
              </p>
              
              <div className="grid grid-cols-2 gap-4">
                {[{
                  math: "Mathématiques approfondies",
                  eco: "ESH"
                }, {
                  math: "Mathématiques approfondies",
                  eco: "HGG"
                }, {
                  math: "Mathématiques appliquées",
                  eco: "ESH"
                }, {
                  math: "Mathématiques appliquées",
                  eco: "HGG"
                }].map((parcours, index) => (
                  <motion.div key={`${parcours.math}-${parcours.eco}`} initial={{
                    opacity: 0,
                    scale: 0.95
                  }} whileInView={{
                    opacity: 1,
                    scale: 1
                  }} viewport={{
                    once: true
                  }} transition={{
                    delay: index * 0.1
                  }} className="p-5 rounded-xl border border-primary/30 bg-secondary/30 hover:bg-secondary/50 hover:border-primary/50 transition-all text-center">
                    <span className="block text-foreground font-medium">{parcours.math}</span>
                    <span className="text-primary font-bold text-lg">& {parcours.eco}</span>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            <motion.div initial={{
              opacity: 0,
              x: 30
            }} whileInView={{
              opacity: 1,
              x: 0
            }} viewport={{
              once: true
            }}>
              <span className="section-subheading">Qui peut postuler ?</span>
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4 mb-6">
                Profils <span className="text-gradient">recherchés</span>
              </h2>
              <p className="text-foreground/70 leading-relaxed mb-8">
                Nous recrutons des étudiants dont la volonté de se dépasser s'allie à une forte curiosité intellectuelle.
              </p>
              
              <div className="space-y-4">
                {profils.map((profil, index) => (
                  <motion.div key={profil.title} initial={{
                    opacity: 0,
                    x: 20
                  }} whileInView={{
                    opacity: 1,
                    x: 0
                  }} viewport={{
                    once: true
                  }} transition={{
                    delay: index * 0.1
                  }} className="flex items-start gap-3 p-4 rounded-xl bg-gradient-to-r from-primary/5 to-gold/5 border border-primary/10">
                    <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-foreground">{profil.title}</strong>
                      <p className="text-foreground/60 text-sm mt-1">{profil.desc}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 10. Résultats individuels */}
      {featuredResults.length > 0 && (
        <section className="py-20 md:py-28 bg-navy-deep">
          <div className="container mx-auto px-6">
            <motion.div initial={{
              opacity: 0,
              y: 30
            }} whileInView={{
              opacity: 1,
              y: 0
            }} viewport={{
              once: true
            }} className="text-center mb-12">
              <span className="text-primary text-sm font-semibold tracking-wider uppercase">Nos étudiants</span>
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-white mt-4 mb-6">
                Quelques <span className="text-gradient">résultats individuels</span>
              </h2>
              <p className="text-white/70 max-w-2xl mx-auto">
                Découvrez les parcours de nos étudiants et leurs résultats aux concours.
              </p>
            </motion.div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
              {featuredResults.map((student, index) => (
                <motion.div key={student.id} initial={{
                  opacity: 0,
                  y: 30
                }} whileInView={{
                  opacity: 1,
                  y: 0
                }} viewport={{
                  once: true
                }} transition={{
                  delay: index * 0.1
                }}>
                  <StudentResultCard student={student} />
                </motion.div>
              ))}
            </div>

            <motion.div initial={{
              opacity: 0,
              y: 20
            }} whileInView={{
              opacity: 1,
              y: 0
            }} viewport={{
              once: true
            }} className="text-center">
              <Button size="lg" className="rounded-full" asChild>
                <Link to="/formations/prepa-ecg/resultats">
                  Voir tous nos résultats
                  <ArrowRight className="ml-2 w-4 h-4" />
                </Link>
              </Button>
            </motion.div>
          </div>
        </section>
      )}

      {/* 11. Admission - Intégrer WeiD */}
      <section className="py-20 md:py-28">
        <div className="container mx-auto px-6">
          <motion.div initial={{
            opacity: 0,
            y: 30
          }} whileInView={{
            opacity: 1,
            y: 0
          }} viewport={{
            once: true
          }} className="text-center max-w-3xl mx-auto mb-16">
            <span className="section-subheading">Admission</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4 mb-6">
              Intégrer WeiD Prépa <span className="text-gradient">ECG</span>
            </h2>
            <p className="text-foreground/70 leading-relaxed">
              Notre classe préparatoire ne figure pas dans Parcoursup : la candidature s'effectue directement auprès de WeiD via notre site internet.
              Notre mot d'ordre est de <strong className="text-foreground">recruter avec discernement</strong>.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {[{
              icon: Target,
              title: 'Recruter avec discernement',
              desc: 'Une présélection sur dossier, un long entretien qui doit révéler votre motivation. Ici, nous ne vous faisons pas croire qu\'il suffit de payer pour réussir.'
            }, {
              icon: CreditCard,
              title: 'Être responsable financièrement',
              desc: 'WeiD est la première prépa privée hors contrat à avoir mis un système d\'exonération des frais de scolarité, partiel ou total s\'appuyant sur les revenus fiscaux des parents.'
            }, {
              icon: Home,
              title: 'À vos côtés pour le logement',
              desc: 'WeiD dispose d\'un partenariat avec une résidence étudiante et des propriétaires à proximité des locaux. 60% de nos étudiants ne sont pas parisiens.'
            }].map((item, index) => (
              <motion.div key={item.title} initial={{
                opacity: 0,
                y: 30
              }} whileInView={{
                opacity: 1,
                y: 0
              }} viewport={{
                once: true
              }} transition={{
                delay: index * 0.15
              }} className="glass-card rounded-3xl p-8">
                <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center mb-6">
                  <item.icon className="w-7 h-7 text-primary" />
                </div>
                <h3 className="text-xl font-semibold text-foreground mb-3">{item.title}</h3>
                <p className="text-foreground/60">{item.desc}</p>
              </motion.div>
            ))}
          </div>

          <motion.div initial={{
            opacity: 0,
            y: 30
          }} whileInView={{
            opacity: 1,
            y: 0
          }} viewport={{
            once: true
          }} className="text-center mt-12">
            <Button size="lg" className="rounded-full" asChild>
              <Link to="/candidature?program=prepa-ecg">Candidater maintenant</Link>
            </Button>
          </motion.div>
        </div>
      </section>

      {/* 12. Nos Stages */}
      <section className="py-20 md:py-28 bg-section-light-bg">
        <div className="container mx-auto px-6">
          <motion.div initial={{
            opacity: 0,
            y: 30
          }} whileInView={{
            opacity: 1,
            y: 0
          }} viewport={{
            once: true
          }} className="text-center max-w-3xl mx-auto mb-12">
            <span className="text-primary text-sm font-semibold tracking-wider uppercase">Préparation complémentaire</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-section-light-fg mt-4 mb-6">
              Nos <span className="text-primary">Stages</span>
            </h2>
            <p className="text-section-light-muted leading-relaxed">
              Des programmes intensifs pour vous préparer à l'excellence : stages de pré-rentrée, 
              accompagnement annuel et formules sur mesure.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
            {stages.slice(0, 3).map((stage, index) => (
              <motion.div key={stage.id} initial={{
                opacity: 0,
                y: 30
              }} whileInView={{
                opacity: 1,
                y: 0
              }} viewport={{
                once: true
              }} transition={{
                delay: index * 0.1
              }}>
                <Link to={`/formations/prepa-ecg/stages/${stage.id}`}>
                  <div className="bg-white rounded-2xl p-6 h-full hover-lift group cursor-pointer border border-gray-200">
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                      <GraduationCap className="w-6 h-6 text-primary" />
                    </div>
                    <h3 className="text-xl font-serif font-bold text-section-light-fg mb-2 group-hover:text-primary transition-colors">
                      {stage.title}
                    </h3>
                    <p className="text-primary text-sm font-medium mb-3">{stage.subtitle}</p>
                    <div className="space-y-1 mb-4 text-sm">
                      <div className="flex items-center gap-2 text-section-light-muted">
                        <Euro className="w-4 h-4 text-primary" />
                        <span>{stage.price}</span>
                      </div>
                      <div className="flex items-center gap-2 text-section-light-muted">
                        <Calendar className="w-4 h-4 text-primary" />
                        <span>{stage.dates}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-primary font-semibold text-sm">
                      En savoir plus
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>

          <motion.div initial={{
            opacity: 0,
            y: 20
          }} whileInView={{
            opacity: 1,
            y: 0
          }} viewport={{
            once: true
          }} className="text-center">
            <Button size="lg" className="rounded-full" asChild>
              <Link to="/formations/prepa-ecg/stages">Voir tous nos stages <ArrowRight className="w-5 h-5 ml-2" /></Link>
            </Button>
          </motion.div>
        </div>
      </section>


      {/* FAQ GSEO - Questions fréquentes Prépa ECG */}
      <section className="py-20 md:py-28 bg-section-light-bg">
        <div className="container mx-auto px-6 max-w-4xl">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <span className="text-primary text-sm font-semibold tracking-wider uppercase">Questions fréquentes</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-section-light-fg mt-4 mb-6">
              FAQ Prépa <span className="text-primary">ECG</span>
            </h2>
          </motion.div>
          <Accordion type="single" collapsible className="space-y-4">
            {ecgFaqItems.map((item, index) => (
              <AccordionItem
                key={index}
                value={`ecg-faq-${index}`}
                className="bg-navy-deep border border-navy-deep/20 rounded-lg px-6"
              >
                <AccordionTrigger className="text-left font-serif text-lg hover:no-underline text-white">
                  {item.question}
                </AccordionTrigger>
                <AccordionContent className="text-white/70 leading-relaxed">
                  {item.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>
      <CTASection />
      <Footer />
    </main>
  );
};

export default PrepaECG;
import { useDocumentHead } from '@/hooks/useDocumentHead';
import { motion } from 'framer-motion';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { CTASection } from '@/components/CTASection';
import { CampusSection } from '@/components/CampusSection';
import { RankingTable } from '@/components/RankingTable';
import { SeriousYearSection } from '@/components/SeriousYearSection';
import { PrepaECGSubNav } from '@/components/FormationSubNav';
import { JPOBanner } from '@/components/JPOBanner';
import { ProgrammeOfficielCTA } from '@/components/ProgrammeOfficielCTA';
import { StudentResultCard } from '@/components/StudentResultCard';
import { WhyChooseWeidSection } from '@/components/WhyChooseWeidSection';
import { Button } from '@/components/ui/button';
import { GraduationCap, Users, Trophy, Calendar, BookOpen, Target, CheckCircle, ArrowRight, Home, CreditCard, Shield, Lightbulb, Heart, Star, Clock, Euro, MapPin, Zap, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';
import { stages } from '@/data/stages';
import { useCarreResults } from '@/hooks/useStudentResults';
import galleryClassroomWeid from '@/assets/gallery-classroom-weid.jpg';
import etudiantesTravailBinome from '@/assets/etudiantes-travail-binome.jpg';
import reunionProfesseursEcg from '@/assets/reunion-professeurs-ecg.jpg';
import weidStudentsGroup from '@/assets/weid-students-group.jpg';
import majeureEcg2025 from '@/assets/majeure-ecg-2025.jpg';
import { useMemo } from 'react';
import SchemaJsonLd from '@/components/SchemaJsonLd';
import { generateCourseSchema, prepaECGCourse, generateBreadcrumbSchema, generateFAQSchema } from '@/lib/schemas';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

const stats = [{
  value: '35%',
  label: "admis au Top 3 en moyenne sur 3 ans",
  icon: Trophy
}, {
  value: '100%',
  label: 'transparents sur nos résultats',
  icon: Target
}, {
  value: '50%',
  label: "d'étudiants par classe en moins",
  icon: Users
}, {
  value: '93%',
  label: "d'admis au Top 8 en moyenne sur 3 ans",
  icon: Calendar
}];


const profils = [{
  title: 'Lycéens',
  desc: 'Élèves en classe de Terminale (option mathématiques obligatoire).'
}, {
  title: 'Réorientation post-bac',
  desc: 'Possibilité d\'intégrer la première année après une année dans une autre filière.'
}, {
  title: 'Admission directe',
  desc: 'Certains étudiants candidatent pour intégrer directement la deuxième année.'
}, {
  title: 'Candidats « khûbes »',
  desc: 'Étudiants souhaitant repasser les concours après une première tentative.'
}];

const PrepaECG = () => {
  const courseSchema = useMemo(() => generateCourseSchema(prepaECGCourse), []);
  const breadcrumbSchema = useMemo(() => generateBreadcrumbSchema([
    { name: 'Accueil', url: 'https://weid.education' },
    { name: 'Formations', url: 'https://weid.education/#formations' },
    { name: 'Prépa ECG', url: 'https://weid.education/formations/prepa-ecg' }
  ]), []);

  useDocumentHead({
    title: 'Prépa ECG Paris — Classe Préparatoire ECG | WeiD Education',
    description: 'Prépa ECG à Paris en classes de 28 étudiants maximum : la prépa économique et commerciale avec les plus petits effectifs de Paris. Programme, accompagnement personnalisé et résultats pour intégrer HEC, ESSEC, ESCP.',
    canonicalUrl: 'https://weid.education/formations/prepa-ecg',
  });

  const {
    data: carreResults = []
  } = useCarreResults(true);
  const featuredResults = carreResults.slice(0, 3);
  
  return (
    <main className="min-h-screen bg-background">
      <SchemaJsonLd schema={courseSchema} />
      <SchemaJsonLd schema={breadcrumbSchema} />
      <SchemaJsonLd schema={ecgFaqSchema} />
      <Navbar />
      <JPOBanner />
      <PrepaECGSubNav />
      
      {/* 1. Hero Section - Prépa d'excellence */}
      <section className="relative min-h-[90vh] flex items-center overflow-hidden">
        {/* Background Image */}
        <div className="absolute inset-0">
          <img src={weidStudentsGroup} alt="Les étudiants de WeiD Prépa ECG" className="w-full h-full object-cover object-top" />
          <div className="absolute inset-0 bg-gradient-to-r from-background/60 via-background/40 to-transparent" />
        </div>
        
        <div className="container mx-auto px-6 relative z-10 py-32">
          <motion.div initial={{
            opacity: 0,
            y: 30
          }} animate={{
            opacity: 1,
            y: 0
          }} transition={{
            duration: 0.8
          }} className="max-w-2xl">
            
            <h1 className="text-4xl md:text-6xl font-serif font-bold text-foreground mb-6">
              WeiD Prépa <span className="text-primary font-bold" style={{ textShadow: '0 2px 4px rgba(0,0,0,0.7)' }}>ECG</span>
            </h1>
            
            <p className="text-xl md:text-2xl text-foreground leading-relaxed mb-8">
              La Classe Préparatoire ECG où étudier n'a plus la même signification. 
              Une des meilleures de France avec <strong className="text-primary drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]" style={{ textShadow: '0 0 10px hsl(28 80% 52% / 0.4), 0 2px 4px rgba(0,0,0,0.5)' }}>65% d'admis au Top 5</strong> en moyenne sur 3 ans.
            </p>
            
            <div className="flex flex-wrap gap-4">
              <Button size="lg" className="rounded-full" asChild>
                <Link to="/candidature?program=prepa-ecg">Candidater maintenant</Link>
              </Button>
              <Button size="lg" variant="outline" className="rounded-full border-foreground/30 hover:bg-foreground/10" asChild>
                <Link to="/brochure?program=prepa-ecg">Télécharger la brochure</Link>
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 bg-section-light-bg">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <motion.div key={stat.label} initial={{
                opacity: 0,
                y: 20
              }} whileInView={{
                opacity: 1,
                y: 0
              }} viewport={{
                once: true
              }} transition={{
                delay: index * 0.1
              }} className="text-center">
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

          {/* CTA Programme Officiel */}
          <div className="mt-12">
            <ProgrammeOfficielCTA variant="button" program="ecg" buttonLink="/brochure?program=programme-officiel-ecg" />
          </div>
        </div>
      </section>

      {/* 2. Pourquoi choisir WeiD / Ce qui nous distingue */}
      <WhyChooseWeidSection />

      {/* 3. Corps Professoral */}
      <section className="py-20 md:py-28 bg-section-light-bg">
        <div className="container mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <motion.div initial={{
              opacity: 0,
              x: -30
            }} whileInView={{
              opacity: 1,
              x: 0
            }} viewport={{
              once: true
            }}>
              {/* Encart bleu marine */}
              <div className="bg-navy-deep rounded-2xl p-8 md:p-10">
                <span className="text-primary text-sm font-semibold tracking-wider uppercase">Excellence pédagogique</span>
                <h2 className="text-3xl md:text-4xl font-serif font-bold text-white mt-4 mb-6">
                  Le corps <span className="text-primary">professoral</span>
                </h2>
                <div className="space-y-4 text-white/80 leading-relaxed">
                  <p>
                    Le corps professoral en prépa ECG est constitué sans concessions. Les professeurs ont en commun la passion de la discipline qu'ils enseignent, la capacité de la transmettre, l'enthousiasme qu'ils savent susciter, leur implication auprès des étudiants et les résultats qui ont fait leur notoriété.
                  </p>
                  <p>
                    Des professeurs ne confondant pas <span className="font-semibold text-white">émulation</span> <span className="text-white/80">et humiliation</span>. WeiD, c'est une volonté partagée de valoriser les « vrais bons » professeurs, les expérimentés comme ceux en devenir, ceux qui savent rendre clair ce qui peut sembler complexe, et révéler ce qu'il peut y avoir de complexe derrière ce qui paraît trop simple.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3 mt-8">
                  <Link to="/formations/prepa-ecg/professeurs" className="text-primary font-medium hover:underline underline-offset-4 inline-flex items-center gap-1">
                    Découvrir nos professeurs
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <span className="text-white/40">•</span>
                  <Link to="/assister-cours?program=prepa-ecg" className="text-primary font-medium hover:underline underline-offset-4 inline-flex items-center gap-1">
                    Assister à un cours
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </motion.div>

            <motion.div initial={{
              opacity: 0,
              x: 30
            }} whileInView={{
              opacity: 1,
              x: 0
            }} viewport={{
              once: true
            }} className="flex items-center justify-center">
              {/* Photo unique */}
              <div className="relative w-full rounded-2xl overflow-hidden">
                <img src={reunionProfesseursEcg} alt="Réunion de professeurs au campus WeiD" className="w-full h-auto object-cover rounded-2xl" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 4. Première année - Le sérieux d'une première année */}
      <SeriousYearSection />

      {/* 5. M&M's - Majeures & Mentors */}
      <section className="py-20 md:py-28 bg-section-light-bg">
        <div className="container mx-auto px-6">
          <motion.div initial={{
            opacity: 0,
            y: 30
          }} whileInView={{
            opacity: 1,
            y: 0
          }} viewport={{
            once: true
          }} className="text-center max-w-3xl mx-auto mb-12">
            <span className="text-primary text-sm font-semibold tracking-wider uppercase">Innovation pédagogique</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-section-light-fg mt-4 mb-6">
              M & M's : Majeures & <span className="text-primary">Mentors</span>
            </h2>
          </motion.div>

          <div className="grid lg:grid-cols-2 gap-8 max-w-6xl mx-auto">
            {/* Image avec légende */}
            <motion.div initial={{
              opacity: 0,
              x: -30
            }} whileInView={{
              opacity: 1,
              x: 0
            }} viewport={{
              once: true
            }} className="rounded-3xl overflow-hidden">
              <div className="relative">
                <img src={majeureEcg2025} alt="Majeure - 2025" className="w-full max-h-[400px] object-cover rounded-2xl" />
                <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent rounded-2xl" />
                <div className="absolute bottom-0 left-0 right-0 p-6 flex items-end justify-between">
                  <p className="text-sm text-foreground/80">
                    <strong className="text-primary">Majeure Tech</strong> — 2025
                  </p>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-foreground/60 uppercase tracking-wider">Animée par</span>
                    <span className="px-5 py-2.5 bg-background/50 backdrop-blur-sm rounded-full text-lg md:text-xl font-bold text-foreground border border-primary/20 whitespace-nowrap">
                      Mistral AI
                    </span>
                    <span className="px-5 py-2.5 bg-background/50 backdrop-blur-sm rounded-full text-lg md:text-xl font-bold text-foreground border border-primary/20">
                      Joko
                    </span>
                    <span className="px-5 py-2.5 bg-background/50 backdrop-blur-sm rounded-full text-lg md:text-xl font-bold text-foreground border border-primary/20">
                      Dust
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Texte */}
            <motion.div initial={{
              opacity: 0,
              x: 30
            }} whileInView={{
              opacity: 1,
              x: 0
            }} viewport={{
              once: true
            }} className="bg-background backdrop-blur-sm rounded-3xl p-8 md:p-10 flex flex-col justify-center border border-border/30">
              <p className="text-foreground/80 leading-relaxed mb-6">
                WeiD a été la première prépa à vous permettre d'entrer chaque mois en relation avec d'anciens préparationnaires, 
                et des professionnels dans le cadre de <strong className="text-foreground">majeures</strong> – Environnement, Droit, Finance, Entrepreneuriat, « Tech »âÂÂ¦ – 
                pour donner du sens à vos années de classe préparatoire, découvrir des métiers, préparer en connaissance de cause vos entretiens de personnalité comme votre avenir.
              </p>
              <p className="text-foreground/80 leading-relaxed">
                Une équipe de <strong className="text-primary">mentors</strong> d'écoles diverses a été constituée sous la direction d'une jeune étudiante ayant intégré HEC, 
                pour accompagner durant toute la préparation, partager leur expérience et aider à progresser dans les matières faibles.
              </p>
              <div className="flex flex-wrap gap-4 mt-8">
                <Button className="rounded-full" asChild>
                  <Link to="/formations/prepa-ecg/majeures">
                    Découvrir les majeures
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Link>
                </Button>
                <Button variant="outline" className="rounded-full border-primary text-primary hover:bg-primary hover:text-primary-foreground">
                  Rencontrer les mentors
                </Button>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 6. Section Khûbe */}
      <section className="py-20 md:py-28 bg-navy-deep">
        <div className="container mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <motion.div initial={{
              opacity: 0,
              x: -30
            }} whileInView={{
              opacity: 1,
              x: 0
            }} viewport={{
              once: true
            }}>
              <div className="bg-white rounded-2xl p-8 md:p-10">
                <span className="text-primary uppercase tracking-wider text-sm font-medium">Année de khûbe</span>
                <h2 className="text-3xl md:text-4xl font-serif font-bold text-navy-deep mt-4 mb-6">
                  La classe de <span className="text-primary">Khûbe</span>
                </h2>
                <div className="space-y-4 text-navy-deep/80 leading-relaxed">
                  <p>
                    Transformer une première tentative en <strong className="text-navy-deep">tremplin vers l'excellence</strong>. 
                    Notre classe de khûbe offre un accompagnement sur-mesure pour les étudiants qui souhaitent 
                    retenter leur chance avec les meilleures chances de succès.
                  </p>
                  <p>
                    <strong className="text-navy-deep">En 2026, WeiD repense la classe de khûbe.</strong> Certains cubent par accident, d'autres pour un niveau. 
                    Certains cubent à cause d'un 5 en maths mais cartonnent en dissertations alors que d'autres sont assurés d'au moins 18 en maths 
                    mais ne maîtrisent toujours pas l'épreuve de dissertation. L'un est bilingue en anglais, l'autre manque encore des bases. 
                    Qu'ont-ils à faire ensemble dans une classe de khûbe ?
                  </p>
                  <p>
                    Avec un <strong className="text-primary">effectif limité à 20 étudiants</strong>, 
                    notre programme de khûbe permet un suivi personnalisé unique : diagnostic approfondi des copies, 
                    plan de progression individualisé et coaching régulier.
                  </p>
                </div>
                
                {/* Mini stats */}
                <div className="grid grid-cols-3 gap-4 mt-8 mb-8">
                  <div className="text-center p-4 rounded-xl bg-navy-deep/5">
                    <div className="text-2xl font-serif font-bold text-primary">20</div>
                    <div className="text-xs text-navy-deep/60">étudiants maximum</div>
                  </div>
                  <div className="text-center p-4 rounded-xl bg-navy-deep/5">
                    <div className="text-2xl font-serif font-bold text-primary">+5,15</div>
                    <div className="text-xs text-navy-deep/60">points gagnés en moyenne en mathématiques</div>
                  </div>
                  <div className="text-center p-4 rounded-xl bg-navy-deep/5">
                    <div className="text-2xl font-serif font-bold text-primary">+3</div>
                    <div className="text-xs text-navy-deep/60">rangs gagnés</div>
                  </div>
                </div>

                <Button size="lg" className="rounded-full bg-navy-deep hover:bg-navy-deep/90 text-white" asChild>
                  <Link to="/formations/prepa-ecg/khube">
                    Découvrir notre classe de khûbe
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </Link>
                </Button>
              </div>
            </motion.div>

            {/* Image à droite */}
            <motion.div initial={{
              opacity: 0,
              x: 30
            }} whileInView={{
              opacity: 1,
              x: 0
            }} viewport={{
              once: true
            }} className="relative">
              <div className="relative h-96 rounded-3xl overflow-hidden">
                <img src={galleryClassroomWeid} alt="Accompagnement personnalisé en classe de khûbe" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-background/40 to-transparent" />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 7. Campus */}
      <CampusSection />

      {/* 8. Se projeter en prépa - Assister à un cours */}
      <section className="py-20 md:py-28 bg-section-light-bg">
        <div className="container mx-auto px-6">
          <div className="max-w-4xl mx-auto text-center">
            <motion.div initial={{
              opacity: 0,
              y: 30
            }} whileInView={{
              opacity: 1,
              y: 0
            }} viewport={{
              once: true
            }}>
              <span className="text-primary text-sm font-semibold tracking-wider uppercase">Découvrir WeiD</span>
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-section-light-fg mt-4 mb-6">
                Se projeter en prépa : <span className="text-primary">assister à un cours</span>
              </h2>
              <p className="text-section-light-muted leading-relaxed mb-8">
                Suis-je fait pour la classe préparatoire ? Les cours vont-ils me plaire ? Cet établissement est-il fait pour moi ?
                Autant de questions auxquelles il est difficile de répondre simplement en consultant un site internet. 
                L'engagement que représente la classe préparatoire nécessite de s'y projeter à l'avance. 
                C'est pourquoi nous offrons aux étudiants de Terminale la possibilité d'<strong className="text-section-light-fg">assister à un cours de classe préparatoire</strong>, dans la limite des places disponibles.
              </p>
              <div className="flex flex-wrap gap-4 justify-center">
                <Button size="lg" className="rounded-full" asChild>
                  <Link to="/assister-cours?program=prepa-ecg">S'inscrire en auditeur libre</Link>
                </Button>
                <Button size="lg" variant="outline" className="rounded-full border-section-light-fg text-section-light-fg hover:bg-section-light-fg hover:text-section-light-bg">
                  Être rappelé
                </Button>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 9. Parcours possibles */}
      <section className="py-20 md:py-28">
        <div className="container mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-16">
            <motion.div initial={{
              opacity: 0,
              x: -30
            }} whileInView={{
              opacity: 1,
              x: 0
            }} viewport={{
              once: true
            }}>
              <span className="section-subheading">Parcours possibles</span>
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4 mb-6">
                Tous les parcours <span className="text-gradient">disponibles</span>
              </h2>
              <p className="text-foreground/70 leading-relaxed mb-8">
                <strong className="text-foreground">Toutes les options sont proposées</strong>, toutes les combinaisons sont possibles.
              </p>
              
              <div className="grid grid-cols-2 gap-4">
                {[{
                  math: "Mathématiques approfondies",
                  eco: "ESH"
                }, {
                  math: "Mathématiques approfondies",
                  eco: "HGG"
                }, {
                  math: "Mathématiques appliquées",
                  eco: "ESH"
                }, {
                  math: "Mathématiques appliquées",
                  eco: "HGG"
                }].map((parcours, index) => (
                  <motion.div key={`${parcours.math}-${parcours.eco}`} initial={{
                    opacity: 0,
                    scale: 0.95
                  }} whileInView={{
                    opacity: 1,
                    scale: 1
                  }} viewport={{
                    once: true
                  }} transition={{
                    delay: index * 0.1
                  }} className="p-5 rounded-xl border border-primary/30 bg-secondary/30 hover:bg-secondary/50 hover:border-primary/50 transition-all text-center">
                    <span className="block text-foreground font-medium">{parcours.math}</span>
                    <span className="text-primary font-bold text-lg">& {parcours.eco}</span>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            <motion.div initial={{
              opacity: 0,
              x: 30
            }} whileInView={{
              opacity: 1,
              x: 0
            }} viewport={{
              once: true
            }}>
              <span className="section-subheading">Qui peut postuler ?</span>
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4 mb-6">
                Profils <span className="text-gradient">recherchés</span>
              </h2>
              <p className="text-foreground/70 leading-relaxed mb-8">
                Nous recrutons des étudiants dont la volonté de se dépasser s'allie à une forte curiosité intellectuelle.
              </p>
              
              <div className="space-y-4">
                {profils.map((profil, index) => (
                  <motion.div key={profil.title} initial={{
                    opacity: 0,
                    x: 20
                  }} whileInView={{
                    opacity: 1,
                    x: 0
                  }} viewport={{
                    once: true
                  }} transition={{
                    delay: index * 0.1
                  }} className="flex items-start gap-3 p-4 rounded-xl bg-gradient-to-r from-primary/5 to-gold/5 border border-primary/10">
                    <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-foreground">{profil.title}</strong>
                      <p className="text-foreground/60 text-sm mt-1">{profil.desc}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 10. Résultats individuels */}
      {featuredResults.length > 0 && (
        <section className="py-20 md:py-28 bg-navy-deep">
          <div className="container mx-auto px-6">
            <motion.div initial={{
              opacity: 0,
              y: 30
            }} whileInView={{
              opacity: 1,
              y: 0
            }} viewport={{
              once: true
            }} className="text-center mb-12">
              <span className="text-primary text-sm font-semibold tracking-wider uppercase">Nos étudiants</span>
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-white mt-4 mb-6">
                Quelques <span className="text-gradient">résultats individuels</span>
              </h2>
              <p className="text-white/70 max-w-2xl mx-auto">
                Découvrez les parcours de nos étudiants et leurs résultats aux concours.
              </p>
            </motion.div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
              {featuredResults.map((student, index) => (
                <motion.div key={student.id} initial={{
                  opacity: 0,
                  y: 30
                }} whileInView={{
                  opacity: 1,
                  y: 0
                }} viewport={{
                  once: true
                }} transition={{
                  delay: index * 0.1
                }}>
                  <StudentResultCard student={student} />
                </motion.div>
              ))}
            </div>

            <motion.div initial={{
              opacity: 0,
              y: 20
            }} whileInView={{
              opacity: 1,
              y: 0
            }} viewport={{
              once: true
            }} className="text-center">
              <Button size="lg" className="rounded-full" asChild>
                <Link to="/formations/prepa-ecg/resultats">
                  Voir tous nos résultats
                  <ArrowRight className="ml-2 w-4 h-4" />
                </Link>
              </Button>
            </motion.div>
          </div>
        </section>
      )}

      {/* 11. Admission - Intégrer WeiD */}
      <section className="py-20 md:py-28">
        <div className="container mx-auto px-6">
          <motion.div initial={{
            opacity: 0,
            y: 30
          }} whileInView={{
            opacity: 1,
            y: 0
          }} viewport={{
            once: true
          }} className="text-center max-w-3xl mx-auto mb-16">
            <span className="section-subheading">Admission</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4 mb-6">
              Intégrer WeiD Prépa <span className="text-gradient">ECG</span>
            </h2>
            <p className="text-foreground/70 leading-relaxed">
              Notre classe préparatoire ne figure pas dans Parcoursup : la candidature s'effectue directement auprès de WeiD via notre site internet.
              Notre mot d'ordre est de <strong className="text-foreground">recruter avec discernement</strong>.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {[{
              icon: Target,
              title: 'Recruter avec discernement',
              desc: 'Une présélection sur dossier, un long entretien qui doit révéler votre motivation. Ici, nous ne vous faisons pas croire qu\'il suffit de payer pour réussir.'
            }, {
              icon: CreditCard,
              title: 'Être responsable financièrement',
              desc: 'WeiD est la première prépa privée hors contrat à avoir mis un système d\'exonération des frais de scolarité, partiel ou total s\'appuyant sur les revenus fiscaux des parents.'
            }, {
              icon: Home,
              title: 'À vos côtés pour le logement',
              desc: 'WeiD dispose d\'un partenariat avec une résidence étudiante et des propriétaires à proximité des locaux. 60% de nos étudiants ne sont pas parisiens.'
            }].map((item, index) => (
              <motion.div key={item.title} initial={{
                opacity: 0,
                y: 30
              }} whileInView={{
                opacity: 1,
                y: 0
              }} viewport={{
                once: true
              }} transition={{
                delay: index * 0.15
              }} className="glass-card rounded-3xl p-8">
                <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center mb-6">
                  <item.icon className="w-7 h-7 text-primary" />
                </div>
                <h3 className="text-xl font-semibold text-foreground mb-3">{item.title}</h3>
                <p className="text-foreground/60">{item.desc}</p>
              </motion.div>
            ))}
          </div>

          <motion.div initial={{
            opacity: 0,
            y: 30
          }} whileInView={{
            opacity: 1,
            y: 0
          }} viewport={{
            once: true
          }} className="text-center mt-12">
            <Button size="lg" className="rounded-full" asChild>
              <Link to="/candidature?program=prepa-ecg">Candidater maintenant</Link>
            </Button>
          </motion.div>
        </div>
      </section>

      {/* 12. Nos Stages */}
      <section className="py-20 md:py-28 bg-section-light-bg">
        <div className="container mx-auto px-6">
          <motion.div initial={{
            opacity: 0,
            y: 30
          }} whileInView={{
            opacity: 1,
            y: 0
          }} viewport={{
            once: true
          }} className="text-center max-w-3xl mx-auto mb-12">
            <span className="text-primary text-sm font-semibold tracking-wider uppercase">Préparation complémentaire</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-section-light-fg mt-4 mb-6">
              Nos <span className="text-primary">Stages</span>
            </h2>
            <p className="text-section-light-muted leading-relaxed">
              Des programmes intensifs pour vous préparer à l'excellence : stages de pré-rentrée, 
              accompagnement annuel et formules sur mesure.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
            {stages.slice(0, 3).map((stage, index) => (
              <motion.div key={stage.id} initial={{
                opacity: 0,
                y: 30
              }} whileInView={{
                opacity: 1,
                y: 0
              }} viewport={{
                once: true
              }} transition={{
                delay: index * 0.1
              }}>
                <Link to={`/formations/prepa-ecg/stages/${stage.id}`}>
                  <div className="bg-white rounded-2xl p-6 h-full hover-lift group cursor-pointer border border-gray-200">
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                      <GraduationCap className="w-6 h-6 text-primary" />
                    </div>
                    <h3 className="text-xl font-serif font-bold text-section-light-fg mb-2 group-hover:text-primary transition-colors">
                      {stage.title}
                    </h3>
                    <p className="text-primary text-sm font-medium mb-3">{stage.subtitle}</p>
                    <div className="space-y-1 mb-4 text-sm">
                      <div className="flex items-center gap-2 text-section-light-muted">
                        <Euro className="w-4 h-4 text-primary" />
                        <span>{stage.price}</span>
                      </div>
                      <div className="flex items-center gap-2 text-section-light-muted">
                        <Calendar className="w-4 h-4 text-primary" />
                        <span>{stage.dates}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-primary font-semibold text-sm">
                      En savoir plus
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>

          <motion.div initial={{
            opacity: 0,
            y: 20
          }} whileInView={{
            opacity: 1,
            y: 0
          }} viewport={{
            once: true
          }} className="text-center">
            <Button size="lg" className="rounded-full" asChild>
              <Link to="/formations/prepa-ecg/stages">Voir tous nos stages <ArrowRight className="w-5 h-5 ml-2" /></Link>
            </Button>
          </motion.div>
        </div>
      </section>


      {/* FAQ GSEO - Questions fréquentes Prépa ECG */}
      <section className="py-20 md:py-28 bg-section-light-bg">
        <div className="container mx-auto px-6 max-w-4xl">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <span className="text-primary text-sm font-semibold tracking-wider uppercase">Questions fréquentes</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-section-light-fg mt-4 mb-6">
              FAQ Prépa <span className="text-primary">ECG</span>
            </h2>
          </motion.div>
          <Accordion type="single" collapsible className="space-y-4">
            {ecgFaqItems.map((item, index) => (
              <AccordionItem
                key={index}
                value={`ecg-faq-${index}`}
                className="bg-navy-deep border border-navy-deep/20 rounded-lg px-6"
              >
                <AccordionTrigger className="text-left font-serif text-lg hover:no-underline text-white">
                  {item.question}
                </AccordionTrigger>
                <AccordionContent className="text-white/70 leading-relaxed">
                  {item.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>
      <CTASection />
      <Footer />
    </main>
  );
};

export default PrepaECG;
import { useDocumentHead } from '@/hooks/useDocumentHead';
import { motion } from 'framer-motion';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { CTASection } from '@/components/CTASection';
import { CampusSection } from '@/components/CampusSection';
import { RankingTable } from '@/components/RankingTable';
import { SeriousYearSection } from '@/components/SeriousYearSection';
import { PrepaECGSubNav } from '@/components/FormationSubNav';
import { JPOBanner } from '@/components/JPOBanner';
import { ProgrammeOfficielCTA } from '@/components/ProgrammeOfficielCTA';
import { StudentResultCard } from '@/components/StudentResultCard';
import { WhyChooseWeidSection } from '@/components/WhyChooseWeidSection';
import { Button } from '@/components/ui/button';
import { GraduationCap, Users, Trophy, Calendar, BookOpen, Target, CheckCircle, ArrowRight, Home, CreditCard, Shield, Lightbulb, Heart, Star, Clock, Euro, MapPin, Zap, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';
import { stages } from '@/data/stages';
import { useCarreResults } from '@/hooks/useStudentResults';
import galleryClassroomWeid from '@/assets/gallery-classroom-weid.jpg';
import etudiantesTravailBinome from '@/assets/etudiantes-travail-binome.jpg';
import reunionProfesseursEcg from '@/assets/reunion-professeurs-ecg.jpg';
import weidStudentsGroup from '@/assets/weid-students-group.jpg';
import majeureEcg2025 from '@/assets/majeure-ecg-2025.jpg';
import { useMemo } from 'react';
import SchemaJsonLd from '@/components/SchemaJsonLd';
import { generateCourseSchema, prepaECGCourse, generateBreadcrumbSchema } from '@/lib/schemas';

const stats = [{
  value: '35%',
  label: "admis au Top 3 en moyenne sur 3 ans",
  icon: Trophy
}, {
  value: '100%',
  label: 'transparents sur nos résultats',
  icon: Target
}, {
  value: '50%',
  label: "d'étudiants par classe en moins",
  icon: Users
}, {
  value: '93%',
  label: "d'admis au Top 8 en moyenne sur 3 ans",
  icon: Calendar
}];


const profils = [{
  title: 'Lycéens',
  desc: 'Élèves en classe de Terminale (option mathématiques obligatoire).'
}, {
  title: 'Réorientation post-bac',
  desc: 'Possibilité d\'intégrer la première année après une année dans une autre filière.'
}, {
  title: 'Admission directe',
  desc: 'Certains étudiants candidatent pour intégrer directement la deuxième année.'
}, {
  title: 'Candidats « khûbes »',
  desc: 'Étudiants souhaitant repasser les concours après une première tentative.'
}];

const PrepaECG = () => {
  const courseSchema = useMemo(() => generateCourseSchema(prepaECGCourse), []);
  const breadcrumbSchema = useMemo(() => generateBreadcrumbSchema([
    { name: 'Accueil', url: 'https://weid.education' },
    { name: 'Formations', url: 'https://weid.education/#formations' },
    { name: 'Prépa ECG', url: 'https://weid.education/formations/prepa-ecg' }
  ]), []);

  useDocumentHead({
    title: 'Prépa ECG Paris — Classe Préparatoire ECG | WeiD Education',
    description: 'Prépa ECG à Paris en classes de 28 étudiants maximum : la prépa économique et commerciale avec les plus petits effectifs de Paris. Programme, accompagnement personnalisé et résultats pour intégrer HEC, ESSEC, ESCP.',
    canonicalUrl: 'https://weid.education/formations/prepa-ecg',
  });

  const {
    data: carreResults = []
  } = useCarreResults(true);
  const featuredResults = carreResults.slice(0, 3);
  
  return (
    <main className="min-h-screen bg-background">
      <SchemaJsonLd schema={courseSchema} />
      <SchemaJsonLd schema={breadcrumbSchema} />
      <Navbar />
      <JPOBanner />
      <PrepaECGSubNav />
      
      {/* 1. Hero Section - Prépa d'excellence */}
      <section className="relative min-h-[90vh] flex items-center overflow-hidden">
        {/* Background Image */}
        <div className="absolute inset-0">
          <img src={weidStudentsGroup} alt="Les étudiants de WeiD Prépa ECG" className="w-full h-full object-cover object-top" />
          <div className="absolute inset-0 bg-gradient-to-r from-background/60 via-background/40 to-transparent" />
        </div>
        
        <div className="container mx-auto px-6 relative z-10 py-32">
          <motion.div initial={{
            opacity: 0,
            y: 30
          }} animate={{
            opacity: 1,
            y: 0
          }} transition={{
            duration: 0.8
          }} className="max-w-2xl">
            
            <h1 className="text-4xl md:text-6xl font-serif font-bold text-foreground mb-6">
              WeiD Prépa <span className="text-primary font-bold" style={{ textShadow: '0 2px 4px rgba(0,0,0,0.7)' }}>ECG</span>
            </h1>
            
            <p className="text-xl md:text-2xl text-foreground leading-relaxed mb-8">
              La Classe Préparatoire ECG où étudier n'a plus la même signification. 
              Une des meilleures de France avec <strong className="text-primary drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]" style={{ textShadow: '0 0 10px hsl(28 80% 52% / 0.4), 0 2px 4px rgba(0,0,0,0.5)' }}>65% d'admis au Top 5</strong> en moyenne sur 3 ans.
            </p>
            
            <div className="flex flex-wrap gap-4">
              <Button size="lg" className="rounded-full" asChild>
                <Link to="/candidature?program=prepa-ecg">Candidater maintenant</Link>
              </Button>
              <Button size="lg" variant="outline" className="rounded-full border-foreground/30 hover:bg-foreground/10" asChild>
                <Link to="/brochure?program=prepa-ecg">Télécharger la brochure</Link>
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 bg-section-light-bg">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <motion.div key={stat.label} initial={{
                opacity: 0,
                y: 20
              }} whileInView={{
                opacity: 1,
                y: 0
              }} viewport={{
                once: true
              }} transition={{
                delay: index * 0.1
              }} className="text-center">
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

          {/* CTA Programme Officiel */}
          <div className="mt-12">
            <ProgrammeOfficielCTA variant="button" program="ecg" buttonLink="/brochure?program=programme-officiel-ecg" />
          </div>
        </div>
      </section>

      {/* 2. Pourquoi choisir WeiD / Ce qui nous distingue */}
      <WhyChooseWeidSection />

      {/* 3. Corps Professoral */}
      <section className="py-20 md:py-28 bg-section-light-bg">
        <div className="container mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <motion.div initial={{
              opacity: 0,
              x: -30
            }} whileInView={{
              opacity: 1,
              x: 0
            }} viewport={{
              once: true
            }}>
              {/* Encart bleu marine */}
              <div className="bg-navy-deep rounded-2xl p-8 md:p-10">
                <span className="text-primary text-sm font-semibold tracking-wider uppercase">Excellence pédagogique</span>
                <h2 className="text-3xl md:text-4xl font-serif font-bold text-white mt-4 mb-6">
                  Le corps <span className="text-primary">professoral</span>
                </h2>
                <div className="space-y-4 text-white/80 leading-relaxed">
                  <p>
                    Le corps professoral en prépa ECG est constitué sans concessions. Les professeurs ont en commun la passion de la discipline qu'ils enseignent, la capacité de la transmettre, l'enthousiasme qu'ils savent susciter, leur implication auprès des étudiants et les résultats qui ont fait leur notoriété.
                  </p>
                  <p>
                    Des professeurs ne confondant pas <span className="font-semibold text-white">émulation</span> <span className="text-white/80">et humiliation</span>. WeiD, c'est une volonté partagée de valoriser les « vrais bons » professeurs, les expérimentés comme ceux en devenir, ceux qui savent rendre clair ce qui peut sembler complexe, et révéler ce qu'il peut y avoir de complexe derrière ce qui paraît trop simple.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3 mt-8">
                  <Link to="/formations/prepa-ecg/professeurs" className="text-primary font-medium hover:underline underline-offset-4 inline-flex items-center gap-1">
                    Découvrir nos professeurs
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <span className="text-white/40">•</span>
                  <Link to="/assister-cours?program=prepa-ecg" className="text-primary font-medium hover:underline underline-offset-4 inline-flex items-center gap-1">
                    Assister à un cours
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </motion.div>

            <motion.div initial={{
              opacity: 0,
              x: 30
            }} whileInView={{
              opacity: 1,
              x: 0
            }} viewport={{
              once: true
            }} className="flex items-center justify-center">
              {/* Photo unique */}
              <div className="relative w-full rounded-2xl overflow-hidden">
                <img src={reunionProfesseursEcg} alt="Réunion de professeurs au campus WeiD" className="w-full h-auto object-cover rounded-2xl" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 4. Première année - Le sérieux d'une première année */}
      <SeriousYearSection />

      {/* 5. M&M's - Majeures & Mentors */}
      <section className="py-20 md:py-28 bg-section-light-bg">
        <div className="container mx-auto px-6">
          <motion.div initial={{
            opacity: 0,
            y: 30
          }} whileInView={{
            opacity: 1,
            y: 0
          }} viewport={{
            once: true
          }} className="text-center max-w-3xl mx-auto mb-12">
            <span className="text-primary text-sm font-semibold tracking-wider uppercase">Innovation pédagogique</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-section-light-fg mt-4 mb-6">
              M & M's : Majeures & <span className="text-primary">Mentors</span>
            </h2>
          </motion.div>

          <div className="grid lg:grid-cols-2 gap-8 max-w-6xl mx-auto">
            {/* Image avec légende */}
            <motion.div initial={{
              opacity: 0,
              x: -30
            }} whileInView={{
              opacity: 1,
              x: 0
            }} viewport={{
              once: true
            }} className="rounded-3xl overflow-hidden">
              <div className="relative">
                <img src={majeureEcg2025} alt="Majeure - 2025" className="w-full max-h-[400px] object-cover rounded-2xl" />
                <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent rounded-2xl" />
                <div className="absolute bottom-0 left-0 right-0 p-6 flex items-end justify-between">
                  <p className="text-sm text-foreground/80">
                    <strong className="text-primary">Majeure Tech</strong> — 2025
                  </p>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-foreground/60 uppercase tracking-wider">Animée par</span>
                    <span className="px-5 py-2.5 bg-background/50 backdrop-blur-sm rounded-full text-lg md:text-xl font-bold text-foreground border border-primary/20 whitespace-nowrap">
                      Mistral AI
                    </span>
                    <span className="px-5 py-2.5 bg-background/50 backdrop-blur-sm rounded-full text-lg md:text-xl font-bold text-foreground border border-primary/20">
                      Joko
                    </span>
                    <span className="px-5 py-2.5 bg-background/50 backdrop-blur-sm rounded-full text-lg md:text-xl font-bold text-foreground border border-primary/20">
                      Dust
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Texte */}
            <motion.div initial={{
              opacity: 0,
              x: 30
            }} whileInView={{
              opacity: 1,
              x: 0
            }} viewport={{
              once: true
            }} className="bg-background backdrop-blur-sm rounded-3xl p-8 md:p-10 flex flex-col justify-center border border-border/30">
              <p className="text-foreground/80 leading-relaxed mb-6">
                WeiD a été la première prépa à vous permettre d'entrer chaque mois en relation avec d'anciens préparationnaires, 
                et des professionnels dans le cadre de <strong className="text-foreground">majeures</strong> – Environnement, Droit, Finance, Entrepreneuriat, « Tech »âÂÂ¦ – 
                pour donner du sens à vos années de classe préparatoire, découvrir des métiers, préparer en connaissance de cause vos entretiens de personnalité comme votre avenir.
              </p>
              <p className="text-foreground/80 leading-relaxed">
                Une équipe de <strong className="text-primary">mentors</strong> d'écoles diverses a été constituée sous la direction d'une jeune étudiante ayant intégré HEC, 
                pour accompagner durant toute la préparation, partager leur expérience et aider à progresser dans les matières faibles.
              </p>
              <div className="flex flex-wrap gap-4 mt-8">
                <Button className="rounded-full" asChild>
                  <Link to="/formations/prepa-ecg/majeures">
                    Découvrir les majeures
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Link>
                </Button>
                <Button variant="outline" className="rounded-full border-primary text-primary hover:bg-primary hover:text-primary-foreground">
                  Rencontrer les mentors
                </Button>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 6. Section Khûbe */}
      <section className="py-20 md:py-28 bg-navy-deep">
        <div className="container mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <motion.div initial={{
              opacity: 0,
              x: -30
            }} whileInView={{
              opacity: 1,
              x: 0
            }} viewport={{
              once: true
            }}>
              <div className="bg-white rounded-2xl p-8 md:p-10">
                <span className="text-primary uppercase tracking-wider text-sm font-medium">Année de khûbe</span>
                <h2 className="text-3xl md:text-4xl font-serif font-bold text-navy-deep mt-4 mb-6">
                  La classe de <span className="text-primary">Khûbe</span>
                </h2>
                <div className="space-y-4 text-navy-deep/80 leading-relaxed">
                  <p>
                    Transformer une première tentative en <strong className="text-navy-deep">tremplin vers l'excellence</strong>. 
                    Notre classe de khûbe offre un accompagnement sur-mesure pour les étudiants qui souhaitent 
                    retenter leur chance avec les meilleures chances de succès.
                  </p>
                  <p>
                    <strong className="text-navy-deep">En 2026, WeiD repense la classe de khûbe.</strong> Certains cubent par accident, d'autres pour un niveau. 
                    Certains cubent à cause d'un 5 en maths mais cartonnent en dissertations alors que d'autres sont assurés d'au moins 18 en maths 
                    mais ne maîtrisent toujours pas l'épreuve de dissertation. L'un est bilingue en anglais, l'autre manque encore des bases. 
                    Qu'ont-ils à faire ensemble dans une classe de khûbe ?
                  </p>
                  <p>
                    Avec un <strong className="text-primary">effectif limité à 20 étudiants</strong>, 
                    notre programme de khûbe permet un suivi personnalisé unique : diagnostic approfondi des copies, 
                    plan de progression individualisé et coaching régulier.
                  </p>
                </div>
                
                {/* Mini stats */}
                <div className="grid grid-cols-3 gap-4 mt-8 mb-8">
                  <div className="text-center p-4 rounded-xl bg-navy-deep/5">
                    <div className="text-2xl font-serif font-bold text-primary">20</div>
                    <div className="text-xs text-navy-deep/60">étudiants maximum</div>
                  </div>
                  <div className="text-center p-4 rounded-xl bg-navy-deep/5">
                    <div className="text-2xl font-serif font-bold text-primary">+5,15</div>
                    <div className="text-xs text-navy-deep/60">points gagnés en moyenne en mathématiques</div>
                  </div>
                  <div className="text-center p-4 rounded-xl bg-navy-deep/5">
                    <div className="text-2xl font-serif font-bold text-primary">+3</div>
                    <div className="text-xs text-navy-deep/60">rangs gagnés</div>
                  </div>
                </div>

                <Button size="lg" className="rounded-full bg-navy-deep hover:bg-navy-deep/90 text-white" asChild>
                  <Link to="/formations/prepa-ecg/khube">
                    Découvrir notre classe de khûbe
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </Link>
                </Button>
              </div>
            </motion.div>

            {/* Image à droite */}
            <motion.div initial={{
              opacity: 0,
              x: 30
            }} whileInView={{
              opacity: 1,
              x: 0
            }} viewport={{
              once: true
            }} className="relative">
              <div className="relative h-96 rounded-3xl overflow-hidden">
                <img src={galleryClassroomWeid} alt="Accompagnement personnalisé en classe de khûbe" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-background/40 to-transparent" />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 7. Campus */}
      <CampusSection />

      {/* 8. Se projeter en prépa - Assister à un cours */}
      <section className="py-20 md:py-28 bg-section-light-bg">
        <div className="container mx-auto px-6">
          <div className="max-w-4xl mx-auto text-center">
            <motion.div initial={{
              opacity: 0,
              y: 30
            }} whileInView={{
              opacity: 1,
              y: 0
            }} viewport={{
              once: true
            }}>
              <span className="text-primary text-sm font-semibold tracking-wider uppercase">Découvrir WeiD</span>
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-section-light-fg mt-4 mb-6">
                Se projeter en prépa : <span className="text-primary">assister à un cours</span>
              </h2>
              <p className="text-section-light-muted leading-relaxed mb-8">
                Suis-je fait pour la classe préparatoire ? Les cours vont-ils me plaire ? Cet établissement est-il fait pour moi ?
                Autant de questions auxquelles il est difficile de répondre simplement en consultant un site internet. 
                L'engagement que représente la classe préparatoire nécessite de s'y projeter à l'avance. 
                C'est pourquoi nous offrons aux étudiants de Terminale la possibilité d'<strong className="text-section-light-fg">assister à un cours de classe préparatoire</strong>, dans la limite des places disponibles.
              </p>
              <div className="flex flex-wrap gap-4 justify-center">
                <Button size="lg" className="rounded-full" asChild>
                  <Link to="/assister-cours?program=prepa-ecg">S'inscrire en auditeur libre</Link>
                </Button>
                <Button size="lg" variant="outline" className="rounded-full border-section-light-fg text-section-light-fg hover:bg-section-light-fg hover:text-section-light-bg">
                  Être rappelé
                </Button>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 9. Parcours possibles */}
      <section className="py-20 md:py-28">
        <div className="container mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-16">
            <motion.div initial={{
              opacity: 0,
              x: -30
            }} whileInView={{
              opacity: 1,
              x: 0
            }} viewport={{
              once: true
            }}>
              <span className="section-subheading">Parcours possibles</span>
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4 mb-6">
                Tous les parcours <span className="text-gradient">disponibles</span>
              </h2>
              <p className="text-foreground/70 leading-relaxed mb-8">
                <strong className="text-foreground">Toutes les options sont proposées</strong>, toutes les combinaisons sont possibles.
              </p>
              
              <div className="grid grid-cols-2 gap-4">
                {[{
                  math: "Mathématiques approfondies",
                  eco: "ESH"
                }, {
                  math: "Mathématiques approfondies",
                  eco: "HGG"
                }, {
                  math: "Mathématiques appliquées",
                  eco: "ESH"
                }, {
                  math: "Mathématiques appliquées",
                  eco: "HGG"
                }].map((parcours, index) => (
                  <motion.div key={`${parcours.math}-${parcours.eco}`} initial={{
                    opacity: 0,
                    scale: 0.95
                  }} whileInView={{
                    opacity: 1,
                    scale: 1
                  }} viewport={{
                    once: true
                  }} transition={{
                    delay: index * 0.1
                  }} className="p-5 rounded-xl border border-primary/30 bg-secondary/30 hover:bg-secondary/50 hover:border-primary/50 transition-all text-center">
                    <span className="block text-foreground font-medium">{parcours.math}</span>
                    <span className="text-primary font-bold text-lg">& {parcours.eco}</span>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            <motion.div initial={{
              opacity: 0,
              x: 30
            }} whileInView={{
              opacity: 1,
              x: 0
            }} viewport={{
              once: true
            }}>
              <span className="section-subheading">Qui peut postuler ?</span>
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4 mb-6">
                Profils <span className="text-gradient">recherchés</span>
              </h2>
              <p className="text-foreground/70 leading-relaxed mb-8">
                Nous recrutons des étudiants dont la volonté de se dépasser s'allie à une forte curiosité intellectuelle.
              </p>
              
              <div className="space-y-4">
                {profils.map((profil, index) => (
                  <motion.div key={profil.title} initial={{
                    opacity: 0,
                    x: 20
                  }} whileInView={{
                    opacity: 1,
                    x: 0
                  }} viewport={{
                    once: true
                  }} transition={{
                    delay: index * 0.1
                  }} className="flex items-start gap-3 p-4 rounded-xl bg-gradient-to-r from-primary/5 to-gold/5 border border-primary/10">
                    <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-foreground">{profil.title}</strong>
                      <p className="text-foreground/60 text-sm mt-1">{profil.desc}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 10. Résultats individuels */}
      {featuredResults.length > 0 && (
        <section className="py-20 md:py-28 bg-navy-deep">
          <div className="container mx-auto px-6">
            <motion.div initial={{
              opacity: 0,
              y: 30
            }} whileInView={{
              opacity: 1,
              y: 0
            }} viewport={{
              once: true
            }} className="text-center mb-12">
              <span className="text-primary text-sm font-semibold tracking-wider uppercase">Nos étudiants</span>
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-white mt-4 mb-6">
                Quelques <span className="text-gradient">résultats individuels</span>
              </h2>
              <p className="text-white/70 max-w-2xl mx-auto">
                Découvrez les parcours de nos étudiants et leurs résultats aux concours.
              </p>
            </motion.div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
              {featuredResults.map((student, index) => (
                <motion.div key={student.id} initial={{
                  opacity: 0,
                  y: 30
                }} whileInView={{
                  opacity: 1,
                  y: 0
                }} viewport={{
                  once: true
                }} transition={{
                  delay: index * 0.1
                }}>
                  <StudentResultCard student={student} />
                </motion.div>
              ))}
            </div>

            <motion.div initial={{
              opacity: 0,
              y: 20
            }} whileInView={{
              opacity: 1,
              y: 0
            }} viewport={{
              once: true
            }} className="text-center">
              <Button size="lg" className="rounded-full" asChild>
                <Link to="/formations/prepa-ecg/resultats">
                  Voir tous nos résultats
                  <ArrowRight className="ml-2 w-4 h-4" />
                </Link>
              </Button>
            </motion.div>
          </div>
        </section>
      )}

      {/* 11. Admission - Intégrer WeiD */}
      <section className="py-20 md:py-28">
        <div className="container mx-auto px-6">
          <motion.div initial={{
            opacity: 0,
            y: 30
          }} whileInView={{
            opacity: 1,
            y: 0
          }} viewport={{
            once: true
          }} className="text-center max-w-3xl mx-auto mb-16">
            <span className="section-subheading">Admission</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4 mb-6">
              Intégrer WeiD Prépa <span className="text-gradient">ECG</span>
            </h2>
            <p className="text-foreground/70 leading-relaxed">
              Notre classe préparatoire ne figure pas dans Parcoursup : la candidature s'effectue directement auprès de WeiD via notre site internet.
              Notre mot d'ordre est de <strong className="text-foreground">recruter avec discernement</strong>.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {[{
              icon: Target,
              title: 'Recruter avec discernement',
              desc: 'Une présélection sur dossier, un long entretien qui doit révéler votre motivation. Ici, nous ne vous faisons pas croire qu\'il suffit de payer pour réussir.'
            }, {
              icon: CreditCard,
              title: 'Être responsable financièrement',
              desc: 'WeiD est la première prépa privée hors contrat à avoir mis un système d\'exonération des frais de scolarité, partiel ou total s\'appuyant sur les revenus fiscaux des parents.'
            }, {
              icon: Home,
              title: 'À vos côtés pour le logement',
              desc: 'WeiD dispose d\'un partenariat avec une résidence étudiante et des propriétaires à proximité des locaux. 60% de nos étudiants ne sont pas parisiens.'
            }].map((item, index) => (
              <motion.div key={item.title} initial={{
                opacity: 0,
                y: 30
              }} whileInView={{
                opacity: 1,
                y: 0
              }} viewport={{
                once: true
              }} transition={{
                delay: index * 0.15
              }} className="glass-card rounded-3xl p-8">
                <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center mb-6">
                  <item.icon className="w-7 h-7 text-primary" />
                </div>
                <h3 className="text-xl font-semibold text-foreground mb-3">{item.title}</h3>
                <p className="text-foreground/60">{item.desc}</p>
              </motion.div>
            ))}
          </div>

          <motion.div initial={{
            opacity: 0,
            y: 30
          }} whileInView={{
            opacity: 1,
            y: 0
          }} viewport={{
            once: true
          }} className="text-center mt-12">
            <Button size="lg" className="rounded-full" asChild>
              <Link to="/candidature?program=prepa-ecg">Candidater maintenant</Link>
            </Button>
          </motion.div>
        </div>
      </section>

      {/* 12. Nos Stages */}
      <section className="py-20 md:py-28 bg-section-light-bg">
        <div className="container mx-auto px-6">
          <motion.div initial={{
            opacity: 0,
            y: 30
          }} whileInView={{
            opacity: 1,
            y: 0
          }} viewport={{
            once: true
          }} className="text-center max-w-3xl mx-auto mb-12">
            <span className="text-primary text-sm font-semibold tracking-wider uppercase">Préparation complémentaire</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-section-light-fg mt-4 mb-6">
              Nos <span className="text-primary">Stages</span>
            </h2>
            <p className="text-section-light-muted leading-relaxed">
              Des programmes intensifs pour vous préparer à l'excellence : stages de pré-rentrée, 
              accompagnement annuel et formules sur mesure.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
            {stages.slice(0, 3).map((stage, index) => (
              <motion.div key={stage.id} initial={{
                opacity: 0,
                y: 30
              }} whileInView={{
                opacity: 1,
                y: 0
              }} viewport={{
                once: true
              }} transition={{
                delay: index * 0.1
              }}>
                <Link to={`/formations/prepa-ecg/stages/${stage.id}`}>
                  <div className="bg-white rounded-2xl p-6 h-full hover-lift group cursor-pointer border border-gray-200">
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                      <GraduationCap className="w-6 h-6 text-primary" />
                    </div>
                    <h3 className="text-xl font-serif font-bold text-section-light-fg mb-2 group-hover:text-primary transition-colors">
                      {stage.title}
                    </h3>
                    <p className="text-primary text-sm font-medium mb-3">{stage.subtitle}</p>
                    <div className="space-y-1 mb-4 text-sm">
                      <div className="flex items-center gap-2 text-section-light-muted">
                        <Euro className="w-4 h-4 text-primary" />
                        <span>{stage.price}</span>
                      </div>
                      <div className="flex items-center gap-2 text-section-light-muted">
                        <Calendar className="w-4 h-4 text-primary" />
                        <span>{stage.dates}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-primary font-semibold text-sm">
                      En savoir plus
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>

          <motion.div initial={{
            opacity: 0,
            y: 20
          }} whileInView={{
            opacity: 1,
            y: 0
          }} viewport={{
            once: true
          }} className="text-center">
            <Button size="lg" className="rounded-full" asChild>
              <Link to="/formations/prepa-ecg/stages">Voir tous nos stages <ArrowRight className="w-5 h-5 ml-2" /></Link>
            </Button>
          </motion.div>
        </div>
      </section>

      <CTASection />
      <Footer />
    </main>
  );
};

export default PrepaECG;
