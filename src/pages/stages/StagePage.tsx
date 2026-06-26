import { useParams, Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { Button } from '@/components/ui/button';
import {
  GraduationCap, Users, Calendar, MapPin, Euro, Clock,
  CheckCircle, ArrowRight, Trophy, Star, BookOpen, Target, Loader2,
  CalendarDays, TrendingUp
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useStageBySlug, useStageProfessors } from '@/hooks/useStages';
import { useDocumentHead } from '@/hooks/useDocumentHead';
import { getStageSeo, buildStageSeoFromDb } from '@/data/stagesSeo';
import { StageCheckoutButton } from '@/components/StageCheckoutButton';
import mathsCoursImg from '@/assets/summer-camp/maths-cours.jpg';
import tennisImg from '@/assets/summer-camp/tennis.jpg';
import aventureImg from '@/assets/summer-camp/aventure.jpg';
import summerCampHero from '@/assets/summer-camp/hero-cover.png';
import heroCharacters from '@/assets/summer-camp/hero-characters.png';
import chateauBlois from '@/assets/summer-camp/chateau-blois.jpg';
import studentsGroup from '@/assets/weid-students-group.jpg';
import studentsJoy from '@/assets/about-students-joy.jpg';
import students1 from '@/assets/campus-students-1.jpg';
import students2 from '@/assets/campus-students-2.jpg';
import elevesDrone from '@/assets/weid-eleves-drone.jpg';
import working1 from '@/assets/campus-working-1.jpg';

const values = [
  { icon: Target, title: 'Exigence', description: 'Une formation intense, qui fait rimer rigueur de travail avec épanouissement intellectuel.' },
  { icon: Trophy, title: 'Excellence', description: 'Une connaissance fine des exigences du concours transmise par des enseignants expérimentés.' },
  { icon: Users, title: 'Émulation', description: 'Des effectifs réduits pour permettre l\'émergence de promotions soudées.' },
];

// ── Contenu spécifique au stage de pré-rentrée (programme maths terminale → prépa) ──
const preRentreeProgramIntro =
  "Le passage de la terminale à la classe préparatoire est une marche importante : le rythme s'accélère, la rigueur attendue change de dimension et les automatismes de calcul deviennent décisifs. Ce stage reprend les notions clés du programme de terminale pour les hisser au niveau d'exigence de la prépa, séance après séance. L'objectif : arriver en septembre avec des bases solides et la bonne méthode de travail.";

const preRentreeSchedule = [
  { date: 'Lundi 10 août', time: '9h - 12h', theme: 'Logique, raisonnement et démonstration : récurrence, quantificateurs et rigueur de rédaction' },
  { date: 'Mardi 11 août', time: '9h - 12h', theme: 'Calcul algébrique : sommes et produits (Σ, Π), manipulations et automatismes' },
  { date: 'Mercredi 12 août', time: '9h - 12h', theme: 'Fonctions usuelles : étude de fonctions avec la précision attendue en prépa' },
  { date: 'Jeudi 13 août', time: '9h - 12h', theme: 'Suites numériques : du programme de terminale aux attendus de la classe préparatoire' },
  { date: 'Mardi 18 août', time: '9h - 12h', theme: 'Limites, continuité et dérivabilité' },
  { date: 'Mercredi 19 août', time: '9h - 12h', theme: 'Polynômes et premiers pas vers le calcul intégral' },
  { date: 'Jeudi 20 août', time: '9h - 11h', theme: 'Probabilités et synthèse méthodologique : aborder la rentrée en confiance' },
];

const preRentreeResults = {
  intro:
    "WeiD Prépa est aujourd'hui l'une des meilleures prépas ECG de France, portée par l'excellence de ses étudiants en mathématiques. Ces résultats récompensent un travail entamé dès la pré-rentrée.",
  stats: [
    { value: '18,35/20', label: 'de moyenne en maths approfondies au concours, toutes écoles confondues' },
    { value: '19/20', label: "de moyenne des étudiants à l'épreuve de mathématiques d'HEC" },
    { value: '18,5/20', label: 'de moyenne en mathématiques pour nos cubes (khûbes)' },
  ],
};

const preRentreeProgressions = [
  { value: '+4,8 pts', label: 'Maths HEC' },
  { value: '+5,5 pts', label: 'LV1' },
  { value: '+4 pts', label: 'ESH' },
  { value: '+3,9 pts', label: 'Culture Générale' },
];

const preRentreePhotos = [studentsGroup, studentsJoy, students1, working1, students2, elevesDrone];

const StagePage = () => {
  const { slug } = useParams<{ slug: string }>();
  const { data: stage, isLoading, error } = useStageBySlug(slug || '');
  const { data: professors } = useStageProfessors(stage?.id || '');

  // SEO : entrée dédiée par slug en priorité, sinon construite depuis la ligne Supabase.
  const seo = getStageSeo(slug) ?? (stage ? buildStageSeoFromDb(stage) : null);
  useDocumentHead(
    seo ?? {
      title: 'Stage WeiD (Wade) — Prépa ECG',
      description: 'Stage WeiD pour préparer la classe préparatoire ECG.',
      canonicalUrl: `https://weid.education/formations/prepa-ecg/stages/${slug ?? ''}`,
    }
  );

  if (isLoading) {
    return (
      <main className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </main>
    );
  }

  if (error || !stage) {
    return <Navigate to="/formations/prepa-ecg/stages" replace />;
  }

  const features = Array.isArray(stage.features) ? stage.features as string[] : [];
  const benefits = Array.isArray(stage.benefits) ? stage.benefits as string[] : [];
  const priceDisplay = stage.price_on_request 
    ? 'Sur demande' 
    : stage.price_display || (stage.price_cents ? `${stage.price_cents / 100}€` : 'Non défini');

  return (
    <main className="min-h-screen bg-background">
      <Navbar />
      
      {/* Hero Section */}
      <section className="relative pt-32 pb-20 md:pt-40 md:pb-28 overflow-hidden">
        {slug === 'summer-camp' && (
          <>
            <img src={summerCampHero} alt="" className="absolute inset-0 w-full h-full object-cover opacity-60" />
            <div className="absolute inset-0 bg-gradient-to-r from-background/90 via-background/80 to-background/40" />
            <img
              src={heroCharacters}
              alt=""
              className="absolute -bottom-[42%] right-0 h-[225%] w-auto object-contain object-right-bottom pointer-events-none opacity-35"
            />
          </>
        )}
        {slug !== 'summer-camp' && (
          <>
            <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-background to-gold/5" />
            <div className="absolute top-20 right-0 w-96 h-96 bg-primary/20 rounded-full blur-3xl" />
            <div className="absolute bottom-0 left-0 w-72 h-72 bg-gold/20 rounded-full blur-3xl" />
          </>
        )}
        
        <div className="container mx-auto px-6 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-4xl"
          >
            <Link to="/formations/prepa-ecg/stages" className="inline-flex items-center gap-2 text-primary hover:text-primary/80 transition-colors mb-6">
              <ArrowRight className="w-4 h-4 rotate-180" />
              Retour aux stages
            </Link>
            
            <div className="flex items-center gap-4 mb-6">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-gold-light flex items-center justify-center">
                <GraduationCap className="w-8 h-8 text-background" />
              </div>
              <span className="px-4 py-2 rounded-full text-sm font-semibold bg-gradient-to-r from-primary to-gold-light text-background">
                Stage WeiD
              </span>
            </div>
            
            <h1 className="text-4xl md:text-6xl font-serif font-bold text-foreground mb-4">
              {stage.title}
            </h1>
            
            <p className="text-xl md:text-2xl text-gradient font-medium mb-6">
              {stage.subtitle}
            </p>
            
            <p className="text-lg text-foreground/70 leading-relaxed mb-8 max-w-3xl">
              {stage.description}
            </p>
            
            <div className="flex flex-wrap gap-4">
              {stage.calendly_url ? (
                <Button size="lg" className="rounded-full" asChild>
                  <a href={stage.calendly_url} target="_blank" rel="noopener noreferrer">
                    Prendre rendez-vous
                  </a>
                </Button>
              ) : (
                <Button size="lg" className="rounded-full" asChild>
                  <Link to="/contact">
                    Nous contacter
                  </Link>
                </Button>
              )}
              {stage.price_cents && !stage.price_on_request ? (
                <StageCheckoutButton stage={stage} />
              ) : (
                <Button size="lg" variant="outline" className="rounded-full" asChild>
                  <Link to="/candidature">
                    S'inscrire
                  </Link>
                </Button>
              )}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Info Cards */}
      <section className="pt-24 pb-20 bg-secondary/30 relative overflow-hidden -mt-16 z-20">
        {/* Gradient fade top */}
        <div className="absolute top-0 left-0 right-0 h-24 bg-gradient-to-b from-background to-transparent z-[1]" />
        {/* Gradient fade bottom */}
        <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-background to-transparent z-[1]" />
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="glass-card p-7 rounded-2xl text-center"
            >
              <Euro className="w-9 h-9 text-primary mx-auto mb-3" />
              <p className="text-[1.65rem] font-serif font-bold text-foreground">{priceDisplay}</p>
              <p className="text-sm text-foreground/60">Prix</p>
            </motion.div>
            
            {stage.duration && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="glass-card p-7 rounded-2xl text-center"
            >
              <Clock className="w-9 h-9 text-primary mx-auto mb-3" />
              <p className="text-[1.65rem] font-serif font-bold text-foreground">{stage.duration}</p>
              <p className="text-sm text-foreground/60">Durée</p>
            </motion.div>
            )}
            
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="glass-card p-7 rounded-2xl text-center"
            >
              <Calendar className="w-9 h-9 text-primary mx-auto mb-3" />
              <p className="text-[1.4rem] font-serif font-bold text-foreground">{stage.dates_text || 'Non défini'}</p>
              <p className="text-sm text-foreground/60">Dates</p>
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 }}
              className="glass-card p-7 rounded-2xl text-center"
            >
              <MapPin className="w-9 h-9 text-primary mx-auto mb-3" />
              <p className="text-[1.15rem] font-serif font-bold text-foreground">{stage.location || 'Non défini'}</p>
              <p className="text-sm text-foreground/60">Lieu</p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Values / Programme */}
      {slug === 'summer-camp' ? (
        <section className="py-20 md:py-28">
          <div className="container mx-auto px-6">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center max-w-3xl mx-auto mb-16"
            >
              <span className="section-subheading">Au programme</span>
              <h2 className="text-3xl md:text-5xl font-serif font-bold text-foreground mt-4">
                Un stage <span className="text-gradient">complet</span>
              </h2>
            </motion.div>

            {/* Mathématiques block */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="glass-card rounded-3xl overflow-hidden mb-10 max-w-3xl mx-auto"
            >
              <div className="grid lg:grid-cols-2">
                <div className="p-8 md:p-12 flex flex-col justify-center">
                  <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-primary/20 text-primary w-fit mb-4">
                    Matin ou après-midi
                  </span>
                  <h3 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-6">
                    Mathématiques
                  </h3>
                  <ul className="space-y-4 text-foreground/80">
                    <li className="flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                      <span>5 demi-journées de cours de mathématiques avec un professeur de classe préparatoire</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                      <span>Maîtriser et consolider les acquis de Terminale</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                      <span>Anticiper les exigences de la prépa</span>
                    </li>
                  </ul>
                </div>
                <div className="relative h-64 lg:h-auto">
                  <img src={mathsCoursImg} alt="Cours de mathématiques" className="absolute inset-0 w-full h-full object-cover" />
                </div>
              </div>
            </motion.div>

            {/* Formulas */}
            <div className="grid md:grid-cols-2 gap-8 max-w-3xl mx-auto">
              {/* Formule A: Tennis */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.1 }}
                className="glass-card rounded-3xl overflow-hidden hover-lift"
              >
                <div className="relative h-80 md:h-96">
                  <img src={tennisImg} alt="Tennis" className="absolute inset-0 w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-background/90 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-6">
                    <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-primary/20 text-primary backdrop-blur-sm mb-2">
                      Matin ou après-midi
                    </span>
                    <h3 className="text-2xl md:text-3xl font-serif font-bold text-foreground">
                      Formule A : <span className="text-primary">Tennis</span>
                    </h3>
                  </div>
                </div>
                <div className="p-6">
                  <p className="text-foreground/80">
                    Mathématiques + 3h d'entraînements encadrés par un moniteur diplômé
                  </p>
                </div>
              </motion.div>

              {/* Formule B: Aventure */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2 }}
                className="glass-card rounded-3xl overflow-hidden hover-lift"
              >
                <div className="relative h-80 md:h-96">
                  <img src={aventureImg} alt="Aventure" className="absolute inset-0 w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-background/90 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-6">
                    <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-primary/20 text-primary backdrop-blur-sm mb-2">
                      Matin ou après-midi
                    </span>
                    <h3 className="text-2xl md:text-3xl font-serif font-bold text-foreground">
                      Formule B : <span className="text-primary">Aventure</span>
                    </h3>
                  </div>
                </div>
                <div className="p-6">
                  <p className="text-foreground/80">
                    Mathématiques + activités variées : accrobranche, karting, padel…
                  </p>
                </div>
              </motion.div>
            </div>
          </div>
        </section>
      ) : (
        <section className="py-20 md:py-28">
          <div className="container mx-auto px-6">
            <div className="grid md:grid-cols-3 gap-8 mb-16">
              {values.map((value, index) => (
                <motion.div
                  key={value.title}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="glass-card p-8 rounded-2xl text-center hover-lift"
                >
                  <div className="w-16 h-16 mx-auto rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                    <value.icon className="w-8 h-8 text-primary" />
                  </div>
                  <h3 className="text-xl font-serif font-semibold text-foreground mb-2">
                    {value.title}
                  </h3>
                  <p className="text-foreground/60">
                    {value.description}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Target Audience */}
      <section className="py-20 md:py-28 bg-secondary/30 relative overflow-hidden">
        {slug === 'summer-camp' && (
          <>
            <div 
              className="absolute inset-0 bg-cover bg-center opacity-20"
              style={{ backgroundImage: `url(${chateauBlois})` }}
            />
            <div className="absolute inset-0 bg-secondary/60" />
          </>
        )}
        {/* Gradient fade top */}
        <div className="absolute top-0 left-0 right-0 h-32 bg-gradient-to-b from-background to-transparent z-[1]" />
        {/* Gradient fade bottom */}
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-background to-transparent z-[1]" />
        <div className="container mx-auto px-6 relative z-10">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-6">
                À qui s'adresse ce <span className="text-gradient">stage</span> ?
              </h2>
              <p className="text-foreground/70 leading-relaxed mb-8">
                {stage.target_audience}
              </p>
              
              {stage.calendly_url && (
                <Button className="rounded-full" asChild>
                  <a href={stage.calendly_url} target="_blank" rel="noopener noreferrer">
                    Prendre rendez-vous pour en savoir plus
                  </a>
                </Button>
              )}
            </motion.div>

            {features.length > 0 && (
              <motion.div
                initial={{ opacity: 0, x: 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
              >
                <div className="glass-card rounded-3xl p-8">
                  <h3 className="text-2xl font-serif font-semibold text-foreground mb-6">
                    {slug === 'summer-camp' ? 'Encadrement' : 'Ce que comprend le stage'}
                  </h3>
                  <div className="space-y-4">
                    {(slug === 'summer-camp'
                      ? [
                          'Cours de tennis à l\'AAJ Tennis Blois',
                          'Hébergement au cœur de Blois dans un internat',
                          'Activités variées prévues dans la région des châteaux de la Loire',
                        ]
                      : features
                    ).map((item, index) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, x: 20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: index * 0.1 }}
                        className="flex items-start gap-3"
                      >
                        <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                        <span className="text-foreground/80">{item}</span>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </section>


      {/* ── Sections spécifiques au stage de pré-rentrée ── */}
      {slug === 'pre-rentree' && (
        <>
          {/* Programme : calendrier des séances (terminale → prépa) */}
          <section className="py-20 md:py-28">
            <div className="container mx-auto px-6">
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="text-center max-w-3xl mx-auto mb-12"
              >
                <span className="section-subheading">Le programme</span>
                <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4 mb-6">
                  De la terminale à la <span className="text-gradient">classe préparatoire</span> en mathématiques
                </h2>
                <p className="text-foreground/70 leading-relaxed">{preRentreeProgramIntro}</p>
              </motion.div>

              <div className="max-w-4xl mx-auto space-y-4">
                {preRentreeSchedule.map((session, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.05 }}
                    className="flex flex-col md:flex-row md:items-center gap-4 p-6 rounded-2xl glass-card border border-primary/10 hover:border-primary/30 transition-all duration-300"
                  >
                    <div className="flex items-center gap-4 md:w-64 flex-shrink-0">
                      <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                        <CalendarDays className="w-6 h-6 text-primary" />
                      </div>
                      <div>
                        <p className="font-serif font-bold text-foreground">{session.date}</p>
                        <p className="text-sm text-foreground/60">{session.time}</p>
                      </div>
                    </div>
                    <p className="text-foreground/80 leading-relaxed md:border-l md:border-primary/10 md:pl-6">
                      {session.theme}
                    </p>
                  </motion.div>
                ))}
              </div>
            </div>
          </section>

          {/* Résultats en mathématiques + progressions khûbe */}
          <section className="py-20 md:py-28 bg-secondary/30">
            <div className="container mx-auto px-6">
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="text-center max-w-3xl mx-auto mb-12"
              >
                <span className="section-subheading">Nos résultats</span>
                <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4 mb-6">
                  L'excellence en <span className="text-gradient">mathématiques</span>
                </h2>
                <p className="text-foreground/70 leading-relaxed">{preRentreeResults.intro}</p>
              </motion.div>

              <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto mb-16">
                {preRentreeResults.stats.map((stat, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                    className="glass-card p-8 rounded-2xl text-center"
                  >
                    <Trophy className="w-8 h-8 text-primary mx-auto mb-4" />
                    <div className="text-4xl md:text-5xl font-serif font-bold text-primary mb-3">{stat.value}</div>
                    <p className="text-sm text-foreground/70 leading-relaxed">{stat.label}</p>
                  </motion.div>
                ))}
              </div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="max-w-5xl mx-auto"
              >
                <div className="flex items-center justify-center gap-3 mb-8">
                  <TrendingUp className="w-6 h-6 text-primary" />
                  <h3 className="text-xl md:text-2xl font-serif font-bold text-foreground text-center">
                    Progressions moyennes de nos étudiants en <span className="text-gradient">khûbe</span> (3<sup>e</sup> année)
                  </h3>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {preRentreeProgressions.map((prog, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, scale: 0.9 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      viewport={{ once: true }}
                      transition={{ delay: index * 0.1 }}
                      className={`p-6 rounded-2xl text-center border ${index === 0 ? 'bg-gradient-to-br from-primary/15 to-gold/10 border-primary/30' : 'glass-card border-primary/10'}`}
                    >
                      <div className="text-3xl md:text-4xl font-serif font-bold text-primary mb-1">{prog.value}</div>
                      <div className="text-sm text-foreground/60">{prog.label}</div>
                    </motion.div>
                  ))}
                </div>
                <p className="text-xs text-foreground/50 text-center mt-6">
                  Progressions moyennes constatées entre le niveau d'entrée et les résultats au concours pour nos cubes.
                </p>
              </motion.div>
            </div>
          </section>

          {/* Pourquoi faire ce stage (raisons / préparer la rentrée) */}
          {benefits.length > 0 && (
            <section className="py-20 md:py-28">
              <div className="container mx-auto px-6">
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  className="text-center max-w-3xl mx-auto mb-12"
                >
                  <span className="section-subheading">Les avantages</span>
                  <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4 mb-6">
                    Pourquoi faire ce <span className="text-gradient">stage</span> pour préparer la rentrée ?
                  </h2>
                </motion.div>

                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
                  {benefits.map((benefit, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: index * 0.1 }}
                      className="flex items-start gap-3 p-6 rounded-xl bg-gradient-to-r from-primary/5 to-gold/5 border border-primary/10"
                    >
                      <Star className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                      <span className="text-foreground/80">{benefit}</span>
                    </motion.div>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* Galerie : nos étudiants */}
          <section className="py-20 md:py-28 bg-secondary/30">
            <div className="container mx-auto px-6">
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="text-center max-w-3xl mx-auto mb-12"
              >
                <span className="section-subheading">La communauté WeiD</span>
                <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4 mb-6">
                  Nos <span className="text-gradient">étudiants</span>
                </h2>
                <p className="text-foreground/70 leading-relaxed">
                  Rejoignez une promotion soudée et ambitieuse, portée par l'émulation et l'esprit d'équipe.
                </p>
              </motion.div>

              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 max-w-5xl mx-auto">
                {preRentreePhotos.map((photo, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, scale: 0.95 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.08 }}
                    className={`overflow-hidden rounded-2xl ${index === 0 ? 'col-span-2 row-span-2' : ''}`}
                  >
                    <img
                      src={photo}
                      alt={`Étudiants WeiD ${index + 1}`}
                      loading="lazy"
                      className="w-full h-full object-cover aspect-[4/3] hover:scale-105 transition-transform duration-500"
                    />
                  </motion.div>
                ))}
              </div>
            </div>
          </section>
        </>
      )}

      {/* Professors */}
      {professors && professors.length > 0 && (
        <section className="py-20 md:py-28 bg-secondary/30">
          <div className="container mx-auto px-6">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="max-w-3xl mx-auto text-center"
            >
              <span className="section-subheading">Corps professoral</span>
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4 mb-8">
                {professors.length > 1 ? 'Vos professeurs' : 'Votre professeur'}
              </h2>
              
              <div className="grid gap-6">
                {professors.map((professor) => (
                  <div key={professor.id} className="glass-card rounded-3xl p-8">
                    <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-primary/10 flex items-center justify-center overflow-hidden">
                      {professor.photo_url ? (
                        <img src={professor.photo_url} alt={professor.name} className="w-full h-full object-cover" />
                      ) : (
                        <BookOpen className="w-10 h-10 text-primary" />
                      )}
                    </div>
                    <h3 className="text-2xl font-serif font-bold text-foreground mb-4">
                      {professor.name}
                    </h3>
                    <p className="text-foreground/70 leading-relaxed italic">
                      {professor.bio}
                    </p>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="py-20 md:py-28">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="glass-card rounded-3xl p-12 text-center max-w-4xl mx-auto"
          >
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-6">
              Prêt à rejoindre le <span className="text-gradient">stage</span> ?
            </h2>
            <p className="text-foreground/70 mb-8 max-w-2xl mx-auto">
              Le nombre de places étant limité, inscrivez-vous dès maintenant pour garantir votre participation.
            </p>
            <div className="flex flex-wrap gap-4 justify-center">
              {stage.calendly_url ? (
                <Button size="lg" className="rounded-full" asChild>
                  <a href={stage.calendly_url} target="_blank" rel="noopener noreferrer">
                    Prendre rendez-vous
                  </a>
                </Button>
              ) : (
                <Button size="lg" className="rounded-full" asChild>
                  <Link to="/contact">
                    Nous contacter
                  </Link>
                </Button>
              )}
              {stage.price_cents && !stage.price_on_request ? (
                <StageCheckoutButton stage={stage} variant="outline" />
              ) : (
                <Button size="lg" variant="outline" className="rounded-full" asChild>
                  <Link to="/candidature">
                    Réserver ma place
                  </Link>
                </Button>
              )}
            </div>
          </motion.div>
        </div>
      </section>

      <Footer />
    </main>
  );
};

export default StagePage;
