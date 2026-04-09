import { useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { GraduationCap, BookOpen, Users, Clock, FlaskConical, Cog, Calculator, Globe, ChevronRight, CheckCircle, Target, ArrowRight, Play } from 'lucide-react';
import ProfessorCards from '@/components/ProfessorCards';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { CTASection } from '@/components/CTASection';
import { CampusSection } from '@/components/CampusSection';
import { PrepaSciSubNav } from '@/components/FormationSubNav';
import { JPOBanner } from '@/components/JPOBanner';
import ParcoursOrganigramme from '@/components/ParcoursOrganigramme';
import RepartitionHoraire from '@/components/RepartitionHoraire';

const PrepaPCSI = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const canonicalUrl = 'https://weid.education/formations/prepa-scientifique/pcsi';

  const breadcrumbSchema = useMemo(() => ({
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Accueil", "item": "https://weid.education" },
      { "@type": "ListItem", "position": 2, "name": "Formations", "item": "https://weid.education/formations" },
      { "@type": "ListItem", "position": 3, "name": "Prépa Scientifique", "item": "https://weid.education/formations/prepa-scientifique" },
      { "@type": "ListItem", "position": 4, "name": "PCSI", "item": canonicalUrl }
    ]
  }), []);

  const subjects = [
    { icon: Calculator, name: "Mathématiques", hours: "10h/semaine", description: "Analyse, algèbre, géométrie et probabilités" },
    { icon: FlaskConical, name: "Physique", hours: "8h/semaine", description: "Mécanique, thermodynamique, optique, électromagnétisme" },
    { icon: FlaskConical, name: "Chimie", hours: "4h/semaine", description: "Chimie générale, organique et minérale" },
    { icon: Cog, name: "Sciences de l'Ingénieur", hours: "4h/semaine", description: "Mécanique, électronique, automatique, informatique" },
    { icon: Globe, name: "Français-Philosophie", hours: "2h/semaine", description: "Dissertation, résumé, synthèse, culture générale" },
    { icon: Globe, name: "Langues vivantes", hours: "2h/semaine", description: "Anglais obligatoire + LV2 facultative" },
  ];

  const advantages = [
    "Effectifs réduits (28 élèves maximum par classe)",
    "Encadrement personnalisé et suivi individuel",
    "Colles hebdomadaires dans toutes les matières",
    "Concours blancs réguliers en conditions réelles",
    "Préparation spécifique aux concours (CCINP, Mines-Ponts, Centrale, X-ENS)",
    "Accès aux écoles d'ingénieurs les plus prestigieuses",
  ];

  const professors = [
    {
      name: "À venir",
      subject: "Physique-Chimie",
      background: "Professeur expérimenté de classes préparatoires",
      photo: null,
    },
    {
      name: "À venir",
      subject: "Mathématiques",
      background: "Professeur agrégé, grandes classes préparatoires parisiennes",
      photo: null,
    },
    {
      name: "À venir",
      subject: "Sciences de l'Ingénieur",
      background: "Ingénieur et professeur de SI en CPGE",
      photo: null,
    },
  ];

  return (
    <main className="min-h-screen bg-background">
      <Navbar />
      <JPOBanner />
      <PrepaSciSubNav />

      <script type="application/ld+json">
        {JSON.stringify(breadcrumbSchema)}
      </script>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-muted/30" />
        <div className="container mx-auto px-4 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-4xl mx-auto text-center"
          >
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full mb-6">
              <GraduationCap className="w-5 h-5" />
              <span className="text-sm font-medium">Nouvelle filière — Rentrée 2026</span>
            </div>
            <h1 className="text-4xl md:text-6xl font-serif font-bold text-foreground mb-6">
              Prépa <span className="text-primary">PCSI</span>
            </h1>
            <p className="text-xl text-muted-foreground leading-relaxed mb-4 max-w-3xl mx-auto">
              La filière PCSI (Physique, Chimie, Sciences de l'Ingénieur) est la voie idéale
              pour les élèves passionnés par les sciences expérimentales et les sciences de l'ingénieur.
            </p>
            <p className="text-lg text-muted-foreground leading-relaxed mb-8 max-w-3xl mx-auto">
              En 2e année, deux options s'offrent à vous : <strong className="text-foreground">option SI vers PSI/PSI*</strong> ou <strong className="text-foreground">option Chimie vers PC/PC*</strong>.
              Les deux mènent aux mêmes grandes écoles d'excellence.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/candidature?program=prepa-pcsi"
                className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-8 py-4 rounded-xl font-semibold hover:bg-primary/90 transition-colors"
              >
                Candidater pour la rentrée 2026
                <ArrowRight className="w-5 h-5" />
              </Link>
              <Link
                to="/formations/prepa-scientifique"
                className="inline-flex items-center gap-2 border-2 border-primary/20 text-primary px-8 py-4 rounded-xl font-semibold hover:bg-primary/5 transition-colors"
              >
                Toutes nos prépas scientifiques
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Pourquoi PCSI */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-4">
              Pourquoi choisir la filière <span className="text-primary">PCSI</span> ?
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              La PCSI se distingue de la MPSI par un équilibre renforcé entre physique, chimie et sciences de l'ingénieur.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {[
              {
                icon: FlaskConical,
                title: "Physique-Chimie renforcée",
                description: "Plus de chimie qu'en MPSI, avec une approche expérimentale poussée. Idéal pour les profils attirés par les sciences de la matière."
              },
              {
                icon: Cog,
                title: "Deux options en 2e année",
                description: "Option SI vers PSI/PSI* : accent sur les sciences de l'ingénieur. Option Chimie vers PC/PC* : approfondissement en chimie et physique."
              },
              {
                icon: Target,
                title: "Mêmes grandes écoles",
                description: "Accès aux concours Polytechnique, ENS, Centrale-Supélec, Mines-Ponts, CCINP, E3A — comme en MPSI."
              }
            ].map((item, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="bg-background rounded-2xl p-8 shadow-sm border border-border"
              >
                <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mb-6">
                  <item.icon className="w-7 h-7 text-primary" />
                </div>
                <h3 className="text-xl font-serif font-bold text-foreground mb-3">{item.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{item.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Programme */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-4">
              Programme de la <span className="text-primary">PCSI</span>
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Un programme équilibré entre théorie et pratique, conçu pour préparer aux concours les plus sélectifs.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {subjects.map((subject, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.05 }}
                className="bg-background rounded-xl p-6 border border-border hover:shadow-md transition-shadow"
              >
                <div className="flex items-center gap-3 mb-3">
                  <subject.icon className="w-5 h-5 text-primary" />
                  <h3 className="font-serif font-bold text-foreground">{subject.name}</h3>
                </div>
                <div className="inline-flex items-center gap-1 bg-primary/10 text-primary text-sm px-3 py-1 rounded-full mb-3">
                  <Clock className="w-3 h-3" />
                  {subject.hours}
                </div>
                <p className="text-sm text-muted-foreground">{subject.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Organigramme des parcours */}
      <ParcoursOrganigramme />

      {/* Répartition horaire 2e année */}
      <RepartitionHoraire />

      {/* Avantages WeiD */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-12"
            >
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-4">
                L'avantage WeiD pour votre <span className="text-primary">PCSI</span>
              </h2>
              <p className="text-lg text-muted-foreground">
                Un cadre d'excellence pour réussir votre prépa scientifique.
              </p>
            </motion.div>

            <div className="grid md:grid-cols-2 gap-4">
              {advantages.map((advantage, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.05 }}
                  className="flex items-center gap-3 bg-background rounded-xl p-4 border border-border"
                >
                  <CheckCircle className="w-5 h-5 text-primary flex-shrink-0" />
                  <span className="text-foreground">{advantage}</span>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Professeurs */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-14"
          >
            <span className="text-primary text-sm font-semibold tracking-wider uppercase">Équipe pédagogique</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4 mb-4">
              Nos <span className="text-primary">professeurs</span> PCSI
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Des professeurs d'excellence issus des meilleures classes préparatoires parisiennes.
              Profils détaillés à venir.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            {professors.map((prof, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="bg-navy-deep rounded-2xl p-6 text-center"
              >
                <div className="w-20 h-20 rounded-full bg-white/10 flex items-center justify-center mx-auto mb-4">
                  <GraduationCap className="w-10 h-10 text-primary" />
                </div>
                <h3 className="text-lg font-semibold text-white">{prof.name}</h3>
                <p className="text-primary text-sm font-medium mt-1">{prof.subject}</p>
                <p className="text-white/60 text-xs mt-2">{prof.background}</p>
              </motion.div>
            ))}
          </div>

          <div className="text-center mt-8">
            <Link
              to="/formations/prepa-scientifique/professeurs"
              className="inline-flex items-center gap-2 text-primary hover:text-primary/80 font-medium transition-colors"
            >
              Découvrir tous nos professeurs
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Témoignages vidéo */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-14"
          >
            <span className="text-primary text-sm font-semibold tracking-wider uppercase">Témoignages</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4 mb-4">
              La parole à nos <span className="text-primary">étudiants</span>
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Découvrez les témoignages de nos étudiants et les expérimentations en sciences.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            {/* Video placeholder 1 */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="space-y-4"
            >
              <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-navy-deep/10 border border-border flex items-center justify-center">
                <div className="text-center p-8">
                  <Play className="w-12 h-12 text-primary/40 mx-auto mb-3" />
                  <p className="text-muted-foreground text-sm">Témoignage étudiant — À venir</p>
                </div>
              </div>
              <h3 className="text-lg font-semibold text-foreground">Témoignage d'un étudiant PCSI</h3>
              <p className="text-muted-foreground text-sm">
                Un étudiant partage son expérience en filière PCSI et ses ambitions pour les concours.
              </p>
            </motion.div>

            {/* Video placeholder 2 */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="space-y-4"
            >
              <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-navy-deep/10 border border-border flex items-center justify-center">
                <div className="text-center p-8">
                  <FlaskConical className="w-12 h-12 text-primary/40 mx-auto mb-3" />
                  <p className="text-muted-foreground text-sm">Expérimentations en sciences — À venir</p>
                </div>
              </div>
              <h3 className="text-lg font-semibold text-foreground">Nos travaux pratiques PCSI</h3>
              <p className="text-muted-foreground text-sm">
                Immersion dans les TP de physique-chimie et sciences de l'ingénieur.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Navigation entre filières */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-2xl font-serif font-bold text-foreground mb-6">
              Comparer les filières
            </h2>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/formations/prepa-scientifique/mpsi"
                className="inline-flex items-center gap-2 border-2 border-primary/20 text-primary px-6 py-3 rounded-xl font-semibold hover:bg-primary/5 transition-colors"
              >
                <BookOpen className="w-5 h-5" />
                Découvrir la filière MPSI
                <ChevronRight className="w-4 h-4" />
              </Link>
              <Link
                to="/formations/prepa-scientifique"
                className="inline-flex items-center gap-2 border-2 border-primary/20 text-primary px-6 py-3 rounded-xl font-semibold hover:bg-primary/5 transition-colors"
              >
                <Users className="w-5 h-5" />
                Toutes nos prépas scientifiques
                <ChevronRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <CampusSection />
      <CTASection />
      <Footer />
    </main>
  );
};

export default PrepaPCSI;
