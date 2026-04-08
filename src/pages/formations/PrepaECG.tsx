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
  label: 'transparents sur nos rÃÂ©sultats',
  icon: Target
}, {
  value: '50%',
  label: "d'ÃÂ©tudiants par classe en moins",
  icon: Users
}, {
  value: '93%',
  label: "d'admis au Top 8 en moyenne sur 3 ans",
  icon: Calendar
}];


const profils = [{
  title: 'LycÃÂ©ens',
  desc: 'ÃÂlÃÂ¨ves en classe de Terminale (option mathÃÂ©matiques obligatoire).'
}, {
  title: 'RÃÂ©orientation post-bac',
  desc: 'PossibilitÃÂ© d\'intÃÂ©grer la premiÃÂ¨re annÃÂ©e aprÃÂ¨s une annÃÂ©e dans une autre filiÃÂ¨re.'
}, {
  title: 'Admission directe',
  desc: 'Certains ÃÂ©tudiants candidatent pour intÃÂ©grer directement la deuxiÃÂ¨me annÃÂ©e.'
}, {
  title: 'Candidats ÃÂ« khÃÂ»bes ÃÂ»',
  desc: 'ÃÂtudiants souhaitant repasser les concours aprÃÂ¨s une premiÃÂ¨re tentative.'
}];

const PrepaECG = () => {
  const courseSchema = useMemo(() => generateCourseSchema(prepaECGCourse), []);
  const breadcrumbSchema = useMemo(() => generateBreadcrumbSchema([
    { name: 'Accueil', url: 'https://weid.education' },
    { name: 'Formations', url: 'https://weid.education/#formations' },
    { name: 'PrÃ©pa ECG', url: 'https://weid.education/formations/prepa-ecg' }
  ]), []);

  const {
  useDocumentHead({
    title: 'Pr\u00e9pa ECG Paris \u2014 Classe Pr\u00e9paratoire ECG | WeiD Education',
    description: 'Pr\u00e9pa ECG \u00e0 Paris en classes de 28 \u00e9tudiants maximum : la pr\u00e9pa \u00e9conomique et commerciale avec les plus petits effectifs de Paris. Programme, accompagnement personnalis\u00e9 et r\u00e9sultats pour int\u00e9grer HEC, ESSEC, ESCP.',
    canonicalUrl: 'https://weid.education/formations/prepa-ecg',
  });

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
      
      {/* 1. Hero Section - PrÃÂ©pa d'excellence */}
      <section className="relative min-h-[90vh] flex items-center overflow-hidden">
        {/* Background Image */}
        <div className="absolute inset-0">
          <img src={weidStudentsGroup} alt="Les ÃÂ©tudiants de WeiD PrÃÂ©pa ECG" className="w-full h-full object-cover object-top" />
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
              WeiD PrÃÂ©pa <span className="text-primary font-bold" style={{ textShadow: '0 2px 4px rgba(0,0,0,0.7)' }}>ECG</span>
            </h1>
            
            <p className="text-xl md:text-2xl text-foreground leading-relaxed mb-8">
              La Classe PrÃÂ©paratoire ECG oÃÂ¹ ÃÂ©tudier n'a plus la mÃÂªme signification. 
              Une des meilleures de France avec <strong className="text-primary drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]" style={{ textShadow: '0 0 10px hsl(28 80% 52% / 0.4), 0 2px 4px rgba(0,0,0,0.5)' }}>65% d'admis au Top 5</strong> en moyenne sur 3 ans.
            </p>
            
            <div className="flex flex-wrap gap-4">
              <Button size="lg" className="rounded-full" asChild>
                <Link to="/candidature?program=prepa-ecg">Candidater maintenant</Link>
              </Button>
              <Button size="lg" variant="outline" className="rounded-full border-foreground/30 hover:bg-foreground/10" asChild>
                <Link to="/brochure?program=prepa-ecg">TÃÂ©lÃÂ©charger la brochure</Link>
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
                <span className="text-primary text-sm font-semibold tracking-wider uppercase">Excellence pÃÂ©dagogique</span>
                <h2 className="text-3xl md:text-4xl font-serif font-bold text-white mt-4 mb-6">
                  Le corps <span className="text-primary">professoral</span>
                </h2>
                <div className="space-y-4 text-white/80 leading-relaxed">
                  <p>
                    Le corps professoral en prÃÂ©pa ECG est constituÃÂ© sans concessions. Les professeurs ont en commun la passion de la discipline qu'ils enseignent, la capacitÃÂ© de la transmettre, l'enthousiasme qu'ils savent susciter, leur implication auprÃÂ¨s des ÃÂ©tudiants et les rÃÂ©sultats qui ont fait leur notoriÃÂ©tÃÂ©.
                  </p>
                  <p>
                    Des professeurs ne confondant pas <span className="font-semibold text-white">ÃÂ©mulation</span> <span className="text-white/80">et humiliation</span>. WeiD, c'est une volontÃÂ© partagÃÂ©e de valoriser les ÃÂ« vrais bons ÃÂ» professeurs, les expÃÂ©rimentÃÂ©s comme ceux en devenir, ceux qui savent rendre clair ce qui peut sembler complexe, et rÃÂ©vÃÂ©ler ce qu'il peut y avoir de complexe derriÃÂ¨re ce qui paraÃÂ®t trop simple.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3 mt-8">
                  <Link to="/formations/prepa-ecg/professeurs" className="text-primary font-medium hover:underline underline-offset-4 inline-flex items-center gap-1">
                    DÃÂ©couvrir nos professeurs
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                  <span className="text-white/40">Ã¢ÂÂ¢</span>
                  <Link to="/assister-cours?program=prepa-ecg" className="text-primary font-medium hover:underline underline-offset-4 inline-flex items-center gap-1">
                    Assister ÃÂ  un cours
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
                <img src={reunionProfesseursEcg} alt="RÃÂ©union de professeurs au campus WeiD" className="w-full h-auto object-cover rounded-2xl" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 4. PremiÃÂ¨re annÃÂ©e - Le sÃÂ©rieux d'une premiÃÂ¨re annÃÂ©e */}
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
            <span className="text-primary text-sm font-semibold tracking-wider uppercase">Innovation pÃÂ©dagogique</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-section-light-fg mt-4 mb-6">
              M & M's : Majeures & <span className="text-primary">Mentors</span>
            </h2>
          </motion.div>

          <div className="grid lg:grid-cols-2 gap-8 max-w-6xl mx-auto">
            {/* Image avec lÃÂ©gende */}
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
                    <strong className="text-primary">Majeure Tech</strong> Ã¢ÂÂ 2025
                  </p>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-foreground/60 uppercase tracking-wider">AnimÃÂ©e par</span>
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
                WeiD a ÃÂ©tÃÂ© la premiÃÂ¨re prÃÂ©pa ÃÂ  vous permettre d'entrer chaque mois en relation avec d'anciens prÃÂ©parationnaires, 
                et des professionnels dans le cadre de <strong className="text-foreground">majeures</strong> Ã¢ÂÂ Environnement, Droit, Finance, Entrepreneuriat, ÃÂ« Tech ÃÂ»Ã¢ÂÂ¦ Ã¢ÂÂ 
                pour donner du sens ÃÂ  vos annÃÂ©es de classe prÃÂ©paratoire, dÃÂ©couvrir des mÃÂ©tiers, prÃÂ©parer en connaissance de cause vos entretiens de personnalitÃÂ© comme votre avenir.
              </p>
              <p className="text-foreground/80 leading-relaxed">
                Une ÃÂ©quipe de <strong className="text-primary">mentors</strong> d'ÃÂ©coles diverses a ÃÂ©tÃÂ© constituÃÂ©e sous la direction d'une jeune ÃÂ©tudiante ayant intÃÂ©grÃÂ© HEC, 
                pour accompagner durant toute la prÃÂ©paration, partager leur expÃÂ©rience et aider ÃÂ  progresser dans les matiÃÂ¨res faibles.
              </p>
              <div className="flex flex-wrap gap-4 mt-8">
                <Button className="rounded-full" asChild>
                  <Link to="/formations/prepa-ecg/majeures">
                    DÃÂ©couvrir les majeures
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

      {/* 6. Section KhÃÂ»be */}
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
                <span className="text-primary uppercase tracking-wider text-sm font-medium">AnnÃÂ©e de khÃÂ»be</span>
                <h2 className="text-3xl md:text-4xl font-serif font-bold text-navy-deep mt-4 mb-6">
                  La classe de <span className="text-primary">KhÃÂ»be</span>
                </h2>
                <div className="space-y-4 text-navy-deep/80 leading-relaxed">
                  <p>
                    Transformer une premiÃÂ¨re tentative en <strong className="text-navy-deep">tremplin vers l'excellence</strong>. 
                    Notre classe de khÃÂ»be offre un accompagnement sur-mesure pour les ÃÂ©tudiants qui souhaitent 
                    retenter leur chance avec les meilleures chances de succÃÂ¨s.
                  </p>
                  <p>
                    <strong className="text-navy-deep">En 2026, WeiD repense la classe de khÃÂ»be.</strong> Certains cubent par accident, d'autres pour un niveau. 
                    Certains cubent ÃÂ  cause d'un 5 en maths mais cartonnent en dissertations alors que d'autres sont assurÃÂ©s d'au moins 18 en maths 
                    mais ne maÃÂ®trisent toujours pas l'ÃÂ©preuve de dissertation. L'un est bilingue en anglais, l'autre manque encore des bases. 
                    Qu'ont-ils ÃÂ  faire ensemble dans une classe de khÃÂ»be ?
                  </p>
                  <p>
                    Avec un <strong className="text-primary">effectif limitÃÂ© ÃÂ  20 ÃÂ©tudiants</strong>, 
                    notre programme de khÃÂ»be permet un suivi personnalisÃÂ© unique : diagnostic approfondi des copies, 
                    plan de progression individualisÃÂ© et coaching rÃÂ©gulier.
                  </p>
                </div>
                
                {/* Mini stats */}
                <div className="grid grid-cols-3 gap-4 mt-8 mb-8">
                  <div className="text-center p-4 rounded-xl bg-navy-deep/5">
                    <div className="text-2xl font-serif font-bold text-primary">20</div>
                    <div className="text-xs text-navy-deep/60">ÃÂ©tudiants maximum</div>
                  </div>
                  <div className="text-center p-4 rounded-xl bg-navy-deep/5">
                    <div className="text-2xl font-serif font-bold text-primary">+5,15</div>
                    <div className="text-xs text-navy-deep/60">points gagnÃÂ©s en moyenne en mathÃÂ©matiques</div>
                  </div>
                  <div className="text-center p-4 rounded-xl bg-navy-deep/5">
                    <div className="text-2xl font-serif font-bold text-primary">+3</div>
                    <div className="text-xs text-navy-deep/60">rangs gagnÃÂ©s</div>
                  </div>
                </div>

                <Button size="lg" className="rounded-full bg-navy-deep hover:bg-navy-deep/90 text-white" asChild>
                  <Link to="/formations/prepa-ecg/khube">
                    DÃÂ©couvrir notre classe de khÃÂ»be
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </Link>
                </Button>
              </div>
            </motion.div>

            {/* Image ÃÂ  droite */}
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
                <img src={galleryClassroomWeid} alt="Accompagnement personnalisÃÂ© en classe de khÃÂ»be" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-background/40 to-transparent" />
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 7. Campus */}
      <CampusSection />

      {/* 8. Se projeter en prÃÂ©pa - Assister ÃÂ  un cours */}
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
              <span className="text-primary text-sm font-semibold tracking-wider uppercase">DÃÂ©couvrir WeiD</span>
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-section-light-fg mt-4 mb-6">
                Se projeter en prÃÂ©pa : <span className="text-primary">assister ÃÂ  un cours</span>
              </h2>
              <p className="text-section-light-muted leading-relaxed mb-8">
                Suis-je fait pour la classe prÃÂ©paratoire ? Les cours vont-ils me plaire ? Cet ÃÂ©tablissement est-il fait pour moi ?
                Autant de questions auxquelles il est difficile de rÃÂ©pondre simplement en consultant un site internet. 
                L'engagement que reprÃÂ©sente la classe prÃÂ©paratoire nÃÂ©cessite de s'y projeter ÃÂ  l'avance. 
                C'est pourquoi nous offrons aux ÃÂ©tudiants de Terminale la possibilitÃÂ© d'<strong className="text-section-light-fg">assister ÃÂ  un cours de classe prÃÂ©paratoire</strong>, dans la limite des places disponibles.
              </p>
              <div className="flex flex-wrap gap-4 justify-center">
                <Button size="lg" className="rounded-full" asChild>
                  <Link to="/assister-cours?program=prepa-ecg">S'inscrire en auditeur libre</Link>
                </Button>
                <Button size="lg" variant="outline" className="rounded-full border-section-light-fg text-section-light-fg hover:bg-section-light-fg hover:text-section-light-bg">
                  ÃÂtre rappelÃÂ©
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
                <strong className="text-foreground">Toutes les options sont proposÃÂ©es</strong>, toutes les combinaisons sont possibles.
              </p>
              
              <div className="grid grid-cols-2 gap-4">
                {[{
                  math: "MathÃÂ©matiques approfondies",
                  eco: "ESH"
                }, {
                  math: "MathÃÂ©matiques approfondies",
                  eco: "HGG"
                }, {
                  math: "MathÃÂ©matiques appliquÃÂ©es",
                  eco: "ESH"
                }, {
                  math: "MathÃÂ©matiques appliquÃÂ©es",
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
                Profils <span className="text-gradient">recherchÃÂ©s</span>
              </h2>
              <p className="text-foreground/70 leading-relaxed mb-8">
                Nous recrutons des ÃÂ©tudiants dont la volontÃÂ© de se dÃÂ©passer s'allie ÃÂ  une forte curiositÃÂ© intellectuelle.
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

      {/* 10. RÃÂ©sultats individuels */}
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
              <span className="text-primary text-sm font-semibold tracking-wider uppercase">Nos ÃÂ©tudiants</span>
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-white mt-4 mb-6">
                Quelques <span className="text-gradient">rÃÂ©sultats individuels</span>
              </h2>
              <p className="text-white/70 max-w-2xl mx-auto">
                DÃÂ©couvrez les parcours de nos ÃÂ©tudiants et leurs rÃÂ©sultats aux concours.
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
                  Voir tous nos rÃÂ©sultats
                  <ArrowRight className="ml-2 w-4 h-4" />
                </Link>
              </Button>
            </motion.div>
          </div>
        </section>
      )}

      {/* 11. Admission - IntÃÂ©grer WeiD */}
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
              IntÃÂ©grer WeiD PrÃÂ©pa <span className="text-gradient">ECG</span>
            </h2>
            <p className="text-foreground/70 leading-relaxed">
              Notre classe prÃÂ©paratoire ne figure pas dans Parcoursup : la candidature s'effectue directement auprÃÂ¨s de WeiD via notre site internet.
              Notre mot d'ordre est de <strong className="text-foreground">recruter avec discernement</strong>.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {[{
              icon: Target,
              title: 'Recruter avec discernement',
              desc: 'Une prÃÂ©sÃÂ©lection sur dossier, un long entretien qui doit rÃÂ©vÃÂ©ler votre motivation. Ici, nous ne vous faisons pas croire qu\'il suffit de payer pour rÃÂ©ussir.'
            }, {
              icon: CreditCard,
              title: 'ÃÂtre responsable financiÃÂ¨rement',
              desc: 'WeiD est la premiÃÂ¨re prÃÂ©pa privÃÂ©e hors contrat ÃÂ  avoir mis un systÃÂ¨me d\'exonÃÂ©ration des frais de scolaritÃÂ©, partiel ou total s\'appuyant sur les revenus fiscaux des parents.'
            }, {
              icon: Home,
              title: 'ÃÂ vos cÃÂ´tÃÂ©s pour le logement',
              desc: 'WeiD dispose d\'un partenariat avec une rÃÂ©sidence ÃÂ©tudiante et des propriÃÂ©taires ÃÂ  proximitÃÂ© des locaux. 60% de nos ÃÂ©tudiants ne sont pas parisiens.'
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
            <span className="text-primary text-sm font-semibold tracking-wider uppercase">PrÃÂ©paration complÃÂ©mentaire</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-section-light-fg mt-4 mb-6">
              Nos <span className="text-primary">Stages</span>
            </h2>
            <p className="text-section-light-muted leading-relaxed">
              Des programmes intensifs pour vous prÃÂ©parer ÃÂ  l'excellence : stages de prÃÂ©-rentrÃÂ©e, 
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
