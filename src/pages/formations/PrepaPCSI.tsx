import { useEffect, useMemo } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { GraduationCap, BookOpen, Users, Clock, FlaskConical, Cog, Calculator, Globe, ChevronRight, CheckCircle, Target, ArrowRight } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import CTASection from '@/components/CTASection';
import CampusSection from '@/components/CampusSection';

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
      { "@type": "ListItem", "position": 4, "name": "PCSI/PSI", "item": canonicalUrl }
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
    "Effectifs réduits (20 élèves maximum par classe)",
    "Encadrement personnalisé et suivi individuel",
    "Colles hebdomadaires dans toutes les matières",
    "Concours blancs réguliers en conditions réelles",
    "Préparation spécifique aux concours (CCP, Mines-Ponts, Centrale, X-ENS)",
    "Accès aux écoles d'ingénieurs les plus prestigieuses",
  ];

  return (
    <main className="min-h-screen">
      <Helmet>
        <title>Prépa PCSI/PSI Paris - WeiD Éducation | Rentrée 2026</title>
        <meta name="description" content="Prépa PCSI/PSI à Paris chez WeiD Éducation. Petites classes, suivi individualisé, préparation aux concours des grandes écoles d'ingénieurs. Rentrée 2026." />
        <link rel="canonical" href={canonicalUrl} />
      </Helmet>

      <Navbar />

      <script type="application/ld+json">
        {JSON.stringify(breadcrumbSchema)}
      </script>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-secondary/5" />
        <div className="container mx-auto px-4 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-4xl mx-auto text-center"
          >
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full mb-6">
              <GraduationCap className="w-5 h-5" />
              <span className="text-sm font-medium">Nouvelle filière - Rentrée 2026</span>
            </div>
            <h1 className="text-4xl md:text-6xl font-serif font-bold text-section-light-fg mb-6">
              Prépa <span className="text-primary">PCSI/PSI</span>
            </h1>
            <p className="text-xl text-section-light-muted leading-relaxed mb-8 max-w-3xl mx-auto">
              La filière PCSI (Physique, Chimie, Sciences de l'Ingénieur) est la voie idéale
              pour les élèves passionnés par les sciences expérimentales et les sciences de l'ingénieur.
              Elle mène en deuxième année à la classe PSI (Physique et Sciences de l'Ingénieur).
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/contact?program=prepa-scientifique-pcsi"
                className="inline-flex items-center gap-2 bg-primary text-white px-8 py-4 rounded-xl font-semibold hover:bg-primary/90 transition-colors"
              >
                Candidater pour la rentrée 2026
                <ArrowRight className="w-5 h-5" />
              </Link>
              <Link
                to="/formations/prepa-scientifique"
                className="inline-flex items-center gap-2 border-2 border-primary/20 text-primary px-8 py-4 rounded-xl font-semibold hover:bg-primary/5 transition-colors"
              >
                Découvrir toutes nos prépas scientifiques
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Différences PCSI vs MPSI */}
      <section className="py-20 bg-section-light">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-section-light-fg mb-4">
              Pourquoi choisir la filière PCSI/PSI ?
            </h2>
            <p className="text-lg text-section-light-muted max-w-2xl mx-auto">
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
                title: "Sciences de l'Ingénieur",
                description: "Une formation complète en SI dès la première année : mécanique, électronique, automatique et informatique industrielle."
              },
              {
                icon: Target,
                title: "Large éventail de concours",
                description: "Accès aux concours Centrale-Supélec, Mines-Ponts, CCP, e3a et X-ENS filière PSI."
              }
            ].map((item, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="bg-white rounded-2xl p-8 shadow-sm border border-border"
              >
                <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mb-6">
                  <item.icon className="w-7 h-7 text-primary" />
                </div>
                <h3 className="text-xl font-serif font-bold text-section-light-fg mb-3">{item.title}</h3>
                <p className="text-section-light-muted leading-relaxed">{item.description}</p>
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
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-section-light-fg mb-4">
              Programme de la PCSI
            </h2>
            <p className="text-lg text-section-light-muted max-w-2xl mx-auto">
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
                className="bg-white rounded-xl p-6 border border-border hover:shadow-md transition-shadow"
              >
                <div className="flex items-center gap-3 mb-3">
                  <subject.icon className="w-5 h-5 text-primary" />
                  <h3 className="font-serif font-bold text-section-light-fg">{subject.name}</h3>
                </div>
                <div className="inline-flex items-center gap-1 bg-primary/10 text-primary text-sm px-3 py-1 rounded-full mb-3">
                  <Clock className="w-3 h-3" />
                  {subject.hours}
                </div>
                <p className="text-sm text-section-light-muted">{subject.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Avantages WeiD */}
      <section className="py-20 bg-section-light">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-12"
            >
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-section-light-fg mb-4">
                L'avantage WeiD pour votre PCSI
              </h2>
              <p className="text-lg text-section-light-muted">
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
                  className="flex items-center gap-3 bg-white rounded-xl p-4 border border-border"
                >
                  <CheckCircle className="w-5 h-5 text-primary flex-shrink-0" />
                  <span className="text-section-light-fg">{advantage}</span>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Navigation entre filières */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-2xl font-serif font-bold text-section-light-fg mb-6">
              Comparer les filières
            </h2>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/formations/prepa-scientifique/mpsi"
                className="inline-flex items-center gap-2 border-2 border-primary/20 text-primary px-6 py-3 rounded-xl font-semibold hover:bg-primary/5 transition-colors"
              >
                <BookOpen className="w-5 h-5" />
                Découvrir la filière MPSI/MP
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
