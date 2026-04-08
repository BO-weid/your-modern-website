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
  label: 'transparents sur nos rÃ©sultats',
  icon: Target
}, {
  value: '50%',
  label: "d'Ã©tudiants par classe en moins",
  icon: Users
}, {
  value: '93%',
  label: "d'admis au Top 8 en moyenne sur 3 ans",
  icon: Calendar
}];


const profils = [{
  title: 'LycÃ©ens',
  desc: 'ÃlÃ¨ves en classe de Terminale (option mathÃ©matiques obligatoire).'
}, {
  title: 'RÃ©orientation post-bac',
  desc: 'PossibilitÃ© d\'intÃ©grer la premiÃ¨re annÃ©e aprÃ¨s une annÃ©e dans une autre filiÃ¨re.'
}, {
  title: 'Admission directe',
  desc: 'Certains Ã©tudiants candidatent pour intÃ©grer directement la deuxiÃ¨me annÃ©e.'
}, {
  title: 'Candidats Â« khÃ»bes Â»',
  desc: 'Ãtudiants souhaitant repasser les concours aprÃ¨s une premiÃ¨re tentative.'
}];

const PrepaECG = () => {
  const courseSchema = useMemo(() => generateCourseSchema(prepaECGCourse), []);
  const breadcrumbSchema = useMemo(() => generateBreadcrumbSchema([
    { name: 'Accueil', url: 'https://weid.education' },
    { name: 'Formations', url: 'https://weid.education/#formations' },
    { name: 'Prépa ECG', url: 'https://weid.education/formations/prepa-ecg' }
  ]), []);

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
      
      {/* 1. Hero Section - PrÃ©pa d'excellence */}
      <section className="relative min-h-[90vh] flex items-center overflow-hidden">
        {/* Background Image */}
        <div className="absolute inset-0">
          <img src={weidStudentsGroup} alt="Les Ã©tudiants de WeiD PrÃ©pa ECG" className="w-full h-full object-cover object-top" />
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
              WeiD PrÃ©pa <span className="text-primary font-bold" style={{ textShadow: '0 2px 4px rgba(0,0,0,0.7)' }}>ECG</span>
            </h1>
            
            <p className="text-xl md:text-2xl text-foreground leading-relaxed mb-8">
              La Classe PrÃ©paratoire ECG oÃ¹ Ã©tudier n'a plus la mÃªme signification. 
              Une des meilleures de France avec <strong className="text-primary drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]" style={{ textShadow: '0 0 10px hsl(28 80% 52% / 0.4), 0 2px 4px rgba(0,0,0,0.5)' }}>65% d'admis au Top 5</strong> en moyenne sur 3 ans.
            </p>
            
            <div className="flex flex-wrap gap-4">
              <Button size="lg" className="rounded-full" asChild>
                <Link to="/candidature?program=prepa-ecg">Candidater maintenant</Link>
              </Button>
              <Button size="lg" variant="outline" className="rounded-full border-foreground/30 hover:bg-foreground/10" asChild>
                <Link to="/brochure?program=prepa-ecg">TÃ©lÃ©charger la brochure</Link>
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
                <span className="text-primary text-sm font-semibold tracking-wider uppercase">Excellence pÃ©dagogique</span>
                <h2 className="text-3xl md:text-4xl font-serif font-bold text-white mt-4 mb-6">
                  Le corps <span className="text-primary">professoral</span>
                </h2>
                <div className="space-y-4 text-white/80 leading-relaxed">
                  <p>
                    Le corps professoral en prÃ©pa ECG est constituÃ© sans concessions. Les professeurs ont en commun la passion de la discipline qu'ils enseignent, la capacitÃ© de la transmettre, l'enthousiasme qu'ils savent susciter, leur implication auprÃ¨s des Ã©tudiants et les rÃ©sultats qui ont fait leur notoriÃ©tÃ©.
                  </p>
                  <p>
                    Des professeurs ne confondant pas <span className="font-semibold text-white">Ã©mulation</span> <span className="text-white/80">et humiliation</span>. WeiD, c'est une volontÃ© partagÃ©e de valoriser les Â« vrais bons Â» professeurs, les expÃ©rimentÃ©s comme ceux en devenir, ceux qui savent rendre clair ce qui peut sembler complexe, et rÃ©vÃ©ler ce qu'il peut y avoir de complexe derriÃ¨re ce qui paraÃ®t trop simple.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3 mt-8">
                  <Link to="/formations/prepa-ecg/professeurs" className="text-primary font-medium hover:underline underline-offset-4 inline-flex items-center gap-1">
                    DÃ©couvrir nos professeurs
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <span className="text-white/40">â¢</span>
                  <Link to="/assister-cours?program=prepa-ecg" className="text-primary font-medium hover:underline underline-offset-4 inline-flex items-center gap-1">
                    Assister Ã  un cours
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
                <img src={reunionProfesseursEcg} alt="RÃ©union de professeurs au campus WeiD" className="w-full h-auto object-cover rounded-2xl" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 4. PremiÃ¨re annÃ©e - Le sÃ©rieux d'une premiÃ¨re annÃ©e */}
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
            <span className="text-primary text-sm font-semibold tracking-wider uppercase">Innovation pÃ©dagogique</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-section-light-fg mt-4 mb-6">
              M & M's : Majeures & <span className="text-primary">Mentors</span>
            </h2>
          </motion.div>

          <div className="grid lg:grid-cols-2 gap-8 max-w-6xl mx-auto">
            {/* Image avec lÃ©gende */}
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
                    <strong className="text-primary">Majeure Tech</strong> â 2025
                  </p>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-foreground/60 uppercase tracking-wider">AnimÃ©e par</span>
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
                WeiD a Ã©tÃ© la premiÃ¨re prÃ©pa Ã  vous permettre d'entrer chaque mois en relation avec d'anciens prÃ©parationnaires, 
                et des professionnels dans le cadre de <strong className="text-foreground">majeures</strong> â Environnement, Droit, Finance, Entrepreneuriat, Â« Tech Â»â¦ â 
                pour donner du sens Ã  vos annÃ©es de classe prÃ©paratoire, dÃ©couvrir des mÃ©tiers, prÃ©parer en connaissance de cause vos entretiens de personnalitÃ© comme votre avenir.
              </p>
              <p className="text-foreground/80 leading-relaxed">
                Une Ã©quipe de <strong className="text-primary">mentors</strong> d'Ã©coles diverses a Ã©tÃ© constituÃ©e sous la direction d'une jeune Ã©tudiante ayant intÃ©grÃ© HEC, 
                pour accompagner durant toute la prÃ©paration, partager leur expÃ©rience et aider Ã  progresser dans les matiÃ¨res faibles.
              </p>
              <div className="flex flex-wrap gap-4 mt-8">
                <Button className="rounded-full" asChild>
                  <Link to="/formations/prepa-ecg/majeures">
                    DÃ©couvrir les majeures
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

      {/* 6. Section KhÃ»be */}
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
                <span className="text-primary uppercase tracking-wider text-sm font-medium">AnnÃ©e de khÃ»be</span>
                <h2 className="text-3xl md:text-4xl font-serif font-bold text-navy-deep mt-4 mb-6">
                  La classe de <span className="text-primary">KhÃ»be</span>
                </h2>
                <div className="space-y-4 text-navy-deep/80 leading-relaxed">
                  <p>
                    Transformer une premiÃ¨re tentative en <strong className="text-navy-deep">tremplin vers l'excellence</strong>. 
                    Notre classe de khÃ»be offre un accompagnement sur-mesure pour les Ã©tudiants qui souhaitent 
                    retenter leur chance avec les meilleures chances de succÃ¨s.
                  </p>
                  <p>
                    <strong className="text-navy-deep">En 2026, WeiD repense la classe de khÃ»be.</strong> Certains cubent par accident, d'autres pour un niveau. 
                    Certains cubent Ã  cause d'un 5 en maths mais cartonnent en dissertations alors que d'autres sont assurÃ©s d'au moins 18 en maths 
                    mais ne maÃ®trisent toujours pas l'Ã©preuve de dissertation. L'un est bilingue en anglais, l'autre manque encore des bases. 
                    Qu'ont-ils Ã  faire ensemble dans une classe de khÃ»be ?
                  </p>
                  <p>
                    Avec un <strong className="text-primary">effectif limitÃ© Ã  20 Ã©tudiants</strong>, 
                    notre programme de khÃ»be permet un suivi personnalisÃ© unique : diagnostic approfondi des copies, 
                    plan de progression individualisÃ© et coaching rÃ©gulier.
                  </p>
                </div>
                
                {/* Mini stats */}
                <div className="grid grid-cols-3 gap-4 mt-8 mb-8">
                  <div className="text-center p-4 rounded-xl bg-navy-deep/5">
                    <div className="text-2xl font-serif font-bold text-primary">20</div>
                    <div className="text-xs text-navy-deep/60">Ã©tudiants maximum</div>
                  </div>
                  <div className="text-center p-4 rounded-xl bg-navy-deep/5">
                    <div className="text-2xl font-serif font-bold text-primary">+5,15</div>
                    <div className="text-xs text-navy-deep/60">points gagnÃ©s en moyenne en mathÃ©matiques</div>
                  </div>
                  <div className="text-center p-4 rounded-xl bg-navy-deep/5">
                    <div className="text-2xl font-serif font-bold text-primary">+3</div>
                    <div className="text-xs text-navy-deep/60">rangs gagnÃ©s</div>
                  </div>
                </div>

                <Button size="lg" className="rounded-full bg-navy-deep hover:bg-navy-deep/90 text-white" asChild>
                  <Link to="/formations/prepa-ecg/khube">
                    DÃ©couvrir notre classe de khÃ»be
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </Link>
                </Button>
              </div>
            </motion.div>

            {/* Image Ã  droite */}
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
                <img src={galleryClassroomWeid} alt="Accompagnement personnalisÃ© en classe de khÃ»be" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-background/40 to-transparent" />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 7. Campus */}
      <CampusSection />

      {/* 8. Se projeter en prÃ©pa - Assister Ã  un cours */}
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
              <span className="text-primary text-sm font-semibold tracking-wider uppercase">DÃ©couvrir WeiD</span>
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-section-light-fg mt-4 mb-6">
                Se projeter en prÃ©pa : <span className="text-primary">assister Ã  un cours</span>
              </h2>
              <p className="text-section-light-muted leading-relaxed mb-8">
                Suis-je fait pour la classe prÃ©paratoire ? Les cours vont-ils me plaire ? Cet Ã©tablissement est-il fait pour moi ?
                Autant de questions auxquelles il est difficile de rÃ©pondre simplement en consultant un site internet. 
                L'engagement que reprÃ©sente la classe prÃ©paratoire nÃ©cessite de s'y projeter Ã  l'avance. 
                C'est pourquoi nous offrons aux Ã©tudiants de Terminale la possibilitÃ© d'<strong className="text-section-light-fg">assister Ã  un cours de classe prÃ©paratoire</strong>, dans la limite des places disponibles.
              </p>
              <div className="flex flex-wrap gap-4 justify-center">
                <Button size="lg" className="rounded-full" asChild>
                  <Link to="/assister-cours?program=prepa-ecg">S'inscrire en auditeur libre</Link>
                </Button>
                <Button size="lg" variant="outline" className="rounded-full border-section-light-fg text-section-light-fg hover:bg-section-light-fg hover:text-section-light-bg">
                  Ãtre rappelÃ©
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
                <strong className="text-foreground">Toutes les options sont proposÃ©es</strong>, toutes les combinaisons sont possibles.
              </p>
              
              <div className="grid grid-cols-2 gap-4">
                {[{
                  math: "MathÃ©matiques approfondies",
                  eco: "ESH"
                }, {
                  math: "MathÃ©matiques approfondies",
                  eco: "HGG"
                }, {
                  math: "MathÃ©matiques appliquÃ©es",
                  eco: "ESH"
                }, {
                  math: "MathÃ©matiques appliquÃ©es",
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
                Profils <span className="text-gradient">recherchÃ©s</span>
              </h2>
              <p className="text-foreground/70 leading-relaxed mb-8">
                Nous recrutons des Ã©tudiants dont la volontÃ© de se dÃ©passer s'allie Ã  une forte curiositÃ© intellectuelle.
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

      {/* 10. RÃ©sultats individuels */}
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
              <span className="text-primary text-sm font-semibold tracking-wider uppercase">Nos Ã©tudiants</span>
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-white mt-4 mb-6">
                Quelques <span className="text-gradient">rÃ©sultats individuels</span>
              </h2>
              <p className="text-white/70 max-w-2xl mx-auto">
                DÃ©couvrez les parcours de nos Ã©tudiants et leurs rÃ©sultats aux concours.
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
                  Voir tous nos rÃ©sultats
                  <ArrowRight className="ml-2 w-4 h-4" />
                </Link>
              </Button>
            </motion.div>
          </div>
        </section>
      )}

      {/* 11. Admission - IntÃ©grer WeiD */}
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
              IntÃ©grer WeiD PrÃ©pa <span className="text-gradient">ECG</span>
            </h2>
            <p className="text-foreground/70 leading-relaxed">
              Notre classe prÃ©paratoire ne figure pas dans Parcoursup : la candidature s'effectue directement auprÃ¨s de WeiD via notre site internet.
              Notre mot d'ordre est de <strong className="text-foreground">recruter avec discernement</strong>.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {[{
              icon: Target,
              title: 'Recruter avec discernement',
              desc: 'Une prÃ©sÃ©lection sur dossier, un long entretien qui doit rÃ©vÃ©ler votre motivation. Ici, nous ne vous faisons pas croire qu\'il suffit de payer pour rÃ©ussir.'
            }, {
              icon: CreditCard,
              title: 'Ãtre responsable financiÃ¨rement',
              desc: 'WeiD est la premiÃ¨re prÃ©pa privÃ©e hors contrat Ã  avoir mis un systÃ¨me d\'exonÃ©ration des frais de scolaritÃ©, partiel ou total s\'appuyant sur les revenus fiscaux des parents.'
            }, {
              icon: Home,
              title: 'Ã vos cÃ´tÃ©s pour le logement',
              desc: 'WeiD dispose d\'un partenariat avec une rÃ©sidence Ã©tudiante et des propriÃ©taires Ã  proximitÃ© des locaux. 60% de nos Ã©tudiants ne sont pas parisiens.'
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
            <span className="text-primary text-sm font-semibold tracking-wider uppercase">PrÃ©paration complÃ©mentaire</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-section-light-fg mt-4 mb-6">
              Nos <span className="text-primary">Stages</span>
            </h2>
            <p className="text-section-light-muted leading-relaxed">
              Des programmes intensifs pour vous prÃ©parer Ã  l'excellence : stages de prÃ©-rentrÃ©e, 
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
