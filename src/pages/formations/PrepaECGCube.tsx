import { motion } from 'framer-motion';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { PrepaECGSubNav } from '@/components/FormationSubNav';
import { Button } from '@/components/ui/button';
import { StudentResultCard } from '@/components/StudentResultCard';
import { useKhubeResults } from '@/hooks/useStudentResults';
import {
  Trophy, ArrowRight, ArrowDown, Star, BookOpen, Zap, Loader2, Globe, GraduationCap
} from 'lucide-react';
import { Link } from 'react-router-dom';
import khubeSurMesureHero from '@/assets/khube-sur-mesure-hero.jpg';
import benedicteOurbak from '@/assets/professors/benedicte-ourbak.png';
import jeanBaptisteChaniot from '@/assets/professors/jean-baptiste-chaniot.png';
import {
  khubeMathsAppro, khubeMathsAppli, KHUBE_MAX_EFFECTIF,
} from '@/data/khubeStats';
import { orderByName, KHUBE_ORDER } from '@/lib/studentOrder';
import { useDocumentHead } from '@/hooks/useDocumentHead';

// Trajectoires d'admissibilité 2026 (texte officiel « Khûbe sur-mesure » : S, R, M)
const trajectoires2026 = [
  { initiale: 'S.', ecole: 'admissible en parisienne', gains: '+11 maths II · +9,5 maths I · +7 lettres-philo · +4 ESH (HEC/ESSEC)' },
  { initiale: 'R.', ecole: 'admissible en parisienne', gains: '+11 maths I · +5 maths II · +4 géopolitique HEC' },
  { initiale: 'M.', ecole: 'admissible en parisienne', gains: '+10 maths I · +7 lettres-philo · +7 espagnol · +6 synthèse' },
];

// Équipe pédagogique mise en avant pour la khûbe (bloc compact).
// Les titres « concours » (alumni / major HEC) ressortent en orange.
const equipe = [
  {
    nom: 'Bénédicte Ourbak',
    matiere: 'Géopolitique — HGG',
    photo: benedicteOurbak,
    icon: Globe,
    accroche: (
      <>
        <span className="text-primary font-semibold">Alumni HEC Paris</span>, agrégée d'histoire
        (12e au concours 2024). Elle enseigne l'HGG en carré comme en khûbe.
      </>
    ),
  },
  {
    nom: 'Jean-Baptiste Chaniot',
    matiere: 'ESH',
    photo: jeanBaptisteChaniot,
    icon: GraduationCap,
    accroche: (
      <>
        <span className="text-primary font-semibold">Major du concours HEC Paris</span> (2018),
        doctorant en économie au CREST sous la direction du prix Nobel Philippe Aghion. Il enseigne
        l'ESH en carré comme en khûbe.
      </>
    ),
  },
];

const temoignagesKhube = [
  {
    quote: "J'ai choisi de khûber à WeiD en prépa ECG et je n'aurais pas pu être plus satisfaite de la formation que j'y ai reçue ! Simon Chaussende et David Colle, les deux fondateurs de WeiD sont véritablement passionnés par leur travail, et cela se ressent. Nous avons été accompagnés de A à Z, de la préparation des écrits aux oraux, le tout avec un suivi psychologique essentiel en prépa mais trop souvent négligé ailleurs. Grâce à WeiD j'ai intégré le top 3 !",
    author: "Carla Filippi",
    ecole: "Intégrée ESCP",
    annee: "Khûbe 2025",
  },
  {
    quote: "Aucun regret, j'étais ravie d'être là cette année et si c'était à refaire je recommencerais. WeiD m'a permis d'intégrer l'Essec. Chez WeiD, j'ai beaucoup apprécié les effectifs réduits dans les classes, l'ambiance de très saine compétition et tournée vers l'entraide ainsi que le dévouement des professeurs.",
    author: "Jeanne Février",
    ecole: "Intégrée ESSEC",
    annee: "Khûbe 2024",
  },
  {
    quote: "WeiD c'est : un super enseignement grâce à d'excellents professeurs, un effectif réduit qui permet aux élèves de mieux apprendre et comprendre. C'est une super prépa et je suis content d'avoir été élève à Weid. Les petits effectifs, les locaux ouverts 24/24h et l'engagement des professeurs ont été les éléments les plus marquants.",
    author: "Benjamin Mephon",
    ecole: "Intégré ESSEC",
    annee: "Khûbe 2024",
  },
  {
    quote: "Mon plus grand progrès cette année fut en maths grâce à Monsieur Matterra. Toujours souriant et blagueur dès 8h du matin, il n'hésitera pas à prendre son temps sur un point du cours qui bloque, pour être sûr que nous suivons tous en même temps : personne n'est laissé derrière. Je dois en partie mon admissibilité à l'ESSEC à lui.",
    author: "Jaime Carneiro",
    ecole: "Intégré ESSEC",
    annee: "Khûbe 2025",
  },
  {
    quote: "Monsieur Matterra rend accessible à tous les mathématiques, matière essentielle en prépa. Son approche ludique et instructive permet à tous les élèves de comprendre et aborder les maths, et m'a permis de prendre confiance en moi face aux sujets.",
    author: "Lazare Hochet-Raab",
    ecole: "Intégré ESSEC",
    annee: "Khûbe 2025",
  },
  {
    quote: "WeiD a changé beaucoup de choses dans mon parcours dans le monde de la prépa. Au-delà des originalités proposées, la prépa se démarque par sa rigueur et sa bienveillance sincère. Un grand merci à tous les professeurs et l'équipe pédagogique pour cette superbe année qui a tout changé dans ma conception de la classe préparatoire.",
    author: "Roman Blanchard",
    ecole: "Intégré EDHEC",
    annee: "Khûbe 2025",
  },
];

const cubeStructuredData = [
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Accueil", "item": "https://weid.education" },
      { "@type": "ListItem", "position": 2, "name": "Prépa ECG", "item": "https://weid.education/formations/prepa-ecg" },
      { "@type": "ListItem", "position": 3, "name": "Prépa Cube (khûbe)", "item": "https://weid.education/formations/prepa-ecg/khube" }
    ]
  },
  {
    "@context": "https://schema.org",
    "@type": "Course",
    "name": "Cube ECG — troisième année de prépa ECG",
    "alternateName": ["Prépa Cube", "Cube ECG", "Khûbe ECG", "Khube"],
    "description": "Troisième année de classe préparatoire ECG (cube ou khûbe) sur-mesure : cours en classe étoile ou consolidation matière par matière, effectif réduit, pour repasser les concours BCE et intégrer HEC, ESSEC, ESCP.",
    "url": "https://weid.education/formations/prepa-ecg/khube",
    "provider": {
      "@type": "EducationalOrganization",
      "name": "WeiD Education — Enseignement supérieur privé",
      "url": "https://weid.education"
    }
  }
];

const PrepaECGCube = () => {
  const { data: khubeResults, isLoading } = useKhubeResults(true);
  const orderedKhubes = orderByName(khubeResults ?? [], KHUBE_ORDER);

  useDocumentHead({
    title: 'Prépa Cube ECG (khûbe) : une 3e année sur-mesure | WeiD Education, prépa privée',
    description: "Cuber en prépa ECG : WeiD Education, prépa privée à Paris, propose une cube (khûbe) sur-mesure — cours étoile ou consolidation matière par matière pour intégrer le Top 3 (HEC, ESSEC, ESCP). +7 pts en maths.",
    canonicalUrl: 'https://weid.education/formations/prepa-ecg/khube',
    keywords: 'prépa cube, cube ECG, cube prépa HEC, khûbe ECG, khube, cuber en prépa, redoubler prépa ECG, troisième année prépa ECG, prépa privée Paris',
    structuredData: cubeStructuredData,
  });

  const scrollToId = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <main className="min-h-screen bg-background">
      <Navbar />
      <PrepaECGSubNav />

      {/* Hero Section — photo « sur-mesure » plein écran */}
      <section className="relative min-h-[60vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={khubeSurMesureHero}
            alt="Accompagnement sur-mesure en prépa cube (khûbe) ECG chez WeiD Education, prépa privée à Paris"
            className="w-full h-full object-cover"
          />
          <div
            className="absolute inset-0"
            style={{ backgroundColor: 'hsl(var(--background) / 0.55)' }}
          />
        </div>

        <div className="container mx-auto px-6 relative z-10 py-28 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-4xl mx-auto"
          >
            <Link
              to="/formations/prepa-ecg"
              className="inline-flex items-center gap-2 text-primary hover:text-primary/80 transition-colors mb-6"
            >
              <ArrowRight className="w-4 h-4 rotate-180" />
              Retour à la Prépa ECG
            </Link>

            <div className="mb-6">
              <p className="inline-flex items-center gap-2 bg-primary/15 text-primary px-4 py-2 rounded-full text-sm font-medium">
                Prépa Cube ECG — 3ᵉ année de prépa
              </p>
            </div>

            <h1 className="text-4xl md:text-5xl lg:text-6xl font-serif font-bold text-foreground mb-6">
              Une khûbe <span className="text-gradient">sur-mesure</span>
            </h1>

            <p className="text-xl md:text-2xl text-foreground/80 leading-relaxed mb-8 max-w-2xl mx-auto">
              Intégrer les Écoles dont vous ne pouviez pas<br />rêver l'an dernier.
            </p>

            <div className="flex flex-wrap gap-4 justify-center">
              <Button size="lg" className="rounded-full" asChild>
                <Link to="/candidature">Candidater en khûbe</Link>
              </Button>
              <Button size="lg" variant="outline" className="rounded-full" asChild>
                <a href="https://calendly.com/simon-chaussende/rdv" target="_blank" rel="noopener noreferrer">
                  Être rappelé
                </a>
              </Button>
            </div>

            <button
              type="button"
              onClick={() => scrollToId('progressions')}
              className="group inline-flex items-center gap-2 mt-10 text-sm font-medium text-foreground/60 hover:text-primary transition-colors"
            >
              Voir les progressions de nos cubes
              <ArrowDown className="w-4 h-4 group-hover:translate-y-0.5 transition-transform" />
            </button>
          </motion.div>
        </div>
      </section>

      {/* Témoignage vidéo — Jaimé (section claire) */}
      <section className="py-20 md:py-28 bg-section-light-bg">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-3xl mx-auto mb-12"
          >
            <span className="section-subheading">Ils l'ont vécu</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-section-light-fg mt-4 mb-4">
              Jaimé, intégré à l'<span className="text-primary">ESSEC</span> après sa khûbe
            </h2>
            <p className="text-section-light-fg/70">
              +12 points en maths I entre sa 2e année et sa khûbe. Il raconte son année chez WeiD.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="max-w-4xl mx-auto"
          >
            <div className="relative aspect-video rounded-3xl overflow-hidden shadow-2xl">
              <iframe
                src="https://www.youtube.com/embed/V1s82RpT_PQ?start=991"
                title="Témoignage de Jaimé - Khûbe WeiD"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="absolute inset-0 w-full h-full"
              />
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mt-8"
          >
            <button
              type="button"
              onClick={() => scrollToId('temoignages')}
              className="group inline-flex items-center gap-2 text-sm font-medium text-section-light-fg/70 hover:text-primary transition-colors"
            >
              Voir les autres témoignages de cubes sur les professeurs
              <ArrowDown className="w-4 h-4 group-hover:translate-y-0.5 transition-transform" />
            </button>
          </motion.div>
        </div>
      </section>

      {/* Notre philosophie — la khûbe sur-mesure (section sombre, texte officiel) */}
      <section className="py-20 md:py-28 bg-background">
        <div className="container mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-10 lg:gap-16 items-center max-w-6xl mx-auto">
            {/* Discours (gauche) */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <span className="section-subheading">Notre philosophie</span>
              <h2 className="text-3xl md:text-4xl lg:text-5xl font-serif font-bold text-foreground mt-4 mb-6">
                Du <span className="text-gradient">sur-mesure</span>
              </h2>
              <div className="space-y-5 text-foreground/80 leading-relaxed">
                <p>
                  En 2026, WeiD lance une khûbe d'un nouveau genre. Quelle est la logique d'une
                  classe de khûbes unique si certains ont échoué au concours à cause des maths
                  alors que d'autres y ont déjà performé, que certains maîtrisent parfaitement
                  l'épreuve de dissertation ou une langue alors que d'autres s'y cassent encore
                  les dents&nbsp;?
                </p>
                <p>
                  Ce n'est donc pas une classe de khûbe standardisée — nécessairement hétérogène —
                  qu'il faut à qui veut repasser le concours.
                </p>
                <p>
                  Avec un effectif global de khûbe de {KHUBE_MAX_EFFECTIF} maximum, nous identifions
                  quelles matières, ou chapitres au sein d'une matière, peuvent vous faire prétendre&nbsp;:
                </p>
                <ul className="space-y-3">
                  <li className="flex gap-3">
                    <span className="text-primary font-bold flex-shrink-0">•</span>
                    <span>
                      un cours en classe «&nbsp;étoile&nbsp;», où tout sera orienté vers
                      l'entraînement intensif aux épreuves les plus difficiles du concours&nbsp;;
                    </span>
                  </li>
                  <li className="flex gap-3">
                    <span className="text-primary font-bold flex-shrink-0">•</span>
                    <span>
                      un travail de consolidation dans d'autres, lorsque les bases ne sont pas
                      assez solides.
                    </span>
                  </li>
                </ul>
                <p>
                  Vous hésitez encore&nbsp;? Lisez notre{' '}
                  <Link to="/blog/prepa-cube-ecg-khube" className="text-primary font-semibold hover:underline">
                    guide complet de la prépa cube en ECG
                  </Link>.
                </p>
              </div>
            </motion.div>

            {/* Le secret d'une khûbe réussie (droite, deux cartes empilées) */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="space-y-5"
            >
              <p className="text-sm uppercase tracking-[0.2em] text-primary font-semibold">
                Le secret d'une khûbe réussie
              </p>
              <div className="bg-cream p-7 rounded-3xl border-l-4 border-primary shadow-card">
                <div className="flex items-center gap-3 mb-3">
                  <BookOpen className="w-6 h-6 text-primary flex-shrink-0" />
                  <h3 className="text-lg font-serif font-bold text-navy-deep">Un nouveau carré</h3>
                </div>
                <p className="text-navy-deep/80 text-sm leading-relaxed">
                  Avoir l'humilité de se penser tel un <strong className="text-primary">nouveau
                  carré</strong> dans certaines matières.
                </p>
              </div>
              <div className="bg-cream p-7 rounded-3xl border-l-4 border-primary shadow-card">
                <div className="flex items-center gap-3 mb-3">
                  <Zap className="w-6 h-6 text-primary flex-shrink-0" />
                  <h3 className="text-lg font-serif font-bold text-navy-deep">Une machine de guerre</h3>
                </div>
                <p className="text-navy-deep/80 text-sm leading-relaxed">
                  Devenir <strong className="text-primary">machine de guerre</strong> dans
                  d'autres — par des TD intensifs calés sur les vrais sujets de concours.
                </p>
              </div>
            </motion.div>
          </div>

          {/* Équipe pédagogique — bloc compact */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="max-w-3xl mx-auto mt-16"
          >
            <div className="text-center mb-6">
              <p className="text-sm uppercase tracking-[0.2em] text-foreground/50">
                Une équipe qui l'incarne
              </p>
              <p className="font-serif text-lg text-foreground/85 mt-2">
                Des professeurs qui ont vécu les concours.
              </p>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              {equipe.map((membre) => (
                <div
                  key={membre.nom}
                  className="glass-card rounded-2xl p-5 flex items-center gap-4"
                >
                  <img
                    src={membre.photo}
                    alt={membre.nom}
                    className="w-14 h-14 rounded-full object-cover flex-shrink-0 border border-primary/30"
                  />
                  <div>
                    <div className="flex items-center gap-1.5 text-primary mb-0.5">
                      <membre.icon className="w-3.5 h-3.5" />
                      <span className="text-xs font-semibold">{membre.matiere}</span>
                    </div>
                    <h4 className="font-serif font-bold text-foreground text-sm">{membre.nom}</h4>
                    <p className="text-foreground/60 text-xs leading-snug mt-1">{membre.accroche}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="text-center mt-6">
              <Button variant="outline" className="rounded-full" asChild>
                <Link to="/formations/prepa-ecg/professeurs">
                  Voir toute l'équipe pédagogique
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Link>
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Progression — maths en vedette (section claire) */}
      <section id="progressions" className="scroll-mt-36 py-20 md:py-28 bg-section-light-bg">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-4xl mx-auto mb-12"
          >
            <span className="section-subheading">Résultats aux concours BCE 2025/2026</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-section-light-fg mt-4">
              La progression de nos <span className="text-primary">khûbes</span>
            </h2>
          </motion.div>

          {/* Maths = machines de guerre */}
          <div className="max-w-4xl mx-auto mb-12">
            <div className="flex items-center justify-center gap-2 text-primary mb-6">
              <Zap className="w-5 h-5" />
              <span className="uppercase tracking-wider text-sm font-semibold">
                En mathématiques, des machines de guerre
              </span>
            </div>
            <div className="grid sm:grid-cols-2 gap-6">
              {[khubeMathsAppro, khubeMathsAppli].map((stat, index) => (
                <motion.div
                  key={stat.key}
                  initial={{ opacity: 0, y: 30, scale: 0.95 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-navy-deep rounded-3xl p-8 md:p-10 text-center border-2 border-primary/40 shadow-card"
                >
                  <div className="text-6xl md:text-7xl font-serif font-bold text-gradient lining-nums tabular-nums leading-none mb-3">
                    {stat.value}
                  </div>
                  <div className="text-base md:text-lg font-semibold text-cream mb-1">
                    {stat.label}
                  </div>
                  <div className="text-xs md:text-sm text-cream/60">
                    épreuve parisienne (ESSEC/HEC) · {stat.period}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          <p className="text-center text-xs text-section-light-muted max-w-2xl mx-auto mt-10">
            Progression&nbsp;= écart de note entre la 2<sup>e</sup> année et la khûbe, à l'épreuve
            parisienne (ESSEC/HEC). +6,7&nbsp;pts de moyenne en maths approfondies sur 3 promotions
            (2024-2026).
          </p>
        </div>
      </section>

      {/* Nos khûbes 2025 — résultats individuels (section sombre, cartes dynamiques) */}
      <section className="py-20 md:py-28 bg-secondary">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-3xl mx-auto mb-16"
          >
            <span className="section-subheading">Nos khûbes</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4 mb-6">
              Ils ont <span className="text-gradient">progressé</span> avec WeiD
            </h2>
            <p className="text-foreground/70">
              Des trajectoires réelles, école intégrée et points gagnés à l'appui.
            </p>
          </motion.div>

          {isLoading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="w-8 h-8 text-primary animate-spin" />
            </div>
          ) : (
            <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
              {orderedKhubes.slice(0, 6).map((student, index, list) => (
                <div
                  key={student.id}
                  className={list.length === 4 && index === 3 ? 'md:col-start-2' : ''}
                >
                  <StudentResultCard student={student} index={index} variant="khube" />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Khûbes 2026 — ça réussit aussi (bandeau blanc, juste après les 2025) */}
      <section className="py-20 md:py-28 bg-section-light-bg">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-3xl mx-auto mb-12"
          >
            <span className="section-subheading">Khûbe commando · promotion 2026</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-section-light-fg mt-4 mb-4">
              Et c'est déjà le cas pour nos <span className="text-primary">khûbes 2026</span>
            </h2>
            <p className="text-section-light-fg/70 leading-relaxed">
              Les premières admissibilités de la promotion en cours, mesurées en points gagnés
              entre la 2e année et la khûbe.
            </p>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto mb-12">
            {trajectoires2026.map((t, index) => (
              <motion.div
                key={t.initiale + t.ecole}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.08 }}
                className="bg-navy-deep p-6 rounded-2xl flex items-start gap-4 shadow-card"
              >
                <div className="w-12 h-12 rounded-full bg-primary/15 flex items-center justify-center flex-shrink-0">
                  <span className="text-lg font-serif font-bold text-primary">{t.initiale}</span>
                </div>
                <div>
                  <p className="font-semibold text-primary mb-1">{t.ecole}</p>
                  <p className="text-sm text-cream/70 leading-snug">{t.gains}</p>
                </div>
              </motion.div>
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center"
          >
            <Button size="lg" className="rounded-full" asChild>
              <Link to="/formations/prepa-ecg/resultats">
                <Trophy className="w-5 h-5 mr-2" />
                Voir nos résultats 2026
              </Link>
            </Button>
          </motion.div>
        </div>
      </section>

      {/* Témoignages (section sombre, tout en bas) */}
      <section id="temoignages" className="scroll-mt-36 py-20 md:py-28 bg-background">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-3xl mx-auto mb-16"
          >
            <span className="section-subheading">Témoignages</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4 mb-6">
              Ils ont <span className="text-gradient">khûbé</span> chez WeiD
            </h2>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {temoignagesKhube.slice(0, 6).map((temoignage, index) => (
              <motion.div
                key={temoignage.author}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.15 }}
                className="glass-card rounded-3xl p-8 shadow-card"
              >
                <div className="flex items-center gap-2 mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-primary text-primary" />
                  ))}
                </div>
                <blockquote className="text-foreground/80 italic mb-6 leading-relaxed">
                  "{temoignage.quote}"
                </blockquote>
                <div>
                  <p className="font-semibold text-foreground">{temoignage.author}</p>
                  <p className="text-primary text-sm">{temoignage.ecole}</p>
                  <p className="text-foreground/50 text-xs">{temoignage.annee}</p>
                </div>
              </motion.div>
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mt-12"
          >
            <Button variant="outline" className="rounded-full" asChild>
              <Link to="/temoignages">Voir tous les témoignages</Link>
            </Button>
          </motion.div>
        </div>
      </section>

      {/* CTA Final */}
      <section className="py-20 md:py-28 bg-gradient-to-br from-primary/10 via-background to-gold/5">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-3xl mx-auto"
          >
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-6">
              Prêt à transformer votre <span className="text-gradient">parcours</span> ?
            </h2>
            <p className="text-foreground/70 leading-relaxed mb-8">
              Prenez rendez-vous avec notre équipe pédagogique pour discuter de votre projet
              et découvrir comment notre khûbe sur-mesure peut vous aider à atteindre vos objectifs.
            </p>
            <div className="flex flex-wrap gap-4 justify-center">
              <Button size="lg" className="rounded-full" asChild>
                <Link to="/candidature">Candidater maintenant</Link>
              </Button>
              <Button size="lg" variant="outline" className="rounded-full" asChild>
                <a href="https://calendly.com/simon-chaussende/rdv" target="_blank" rel="noopener noreferrer">
                  Être rappelé
                </a>
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      <Footer />
    </main>
  );
};

export default PrepaECGCube;
