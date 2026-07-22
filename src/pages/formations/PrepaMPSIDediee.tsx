import { useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { GraduationCap, Clock, Calculator, Atom, Cpu, Globe, Cog, CheckCircle, Target, ArrowRight, FlaskConical } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { CTASection } from '@/components/CTASection';
import { CampusSection } from '@/components/CampusSection';
import { PrepaSciSubNav } from '@/components/FormationSubNav';
import { JPOBanner } from '@/components/JPOBanner';
import ParcoursOrganigramme from '@/components/ParcoursOrganigramme';
import RepartitionHoraire from '@/components/RepartitionHoraire';
import ProfessorCards from '@/components/ProfessorCards';
import { LabAnnouncementSection } from '@/components/LabAnnouncementSection';
import { TransparencyPartnershipSection } from '@/components/TransparencyPartnershipSection';
import BrochureCTA from '@/components/BrochureCTA';
import SchemaJsonLd from '@/components/SchemaJsonLd';
import { useDocumentHead } from '@/hooks/useDocumentHead';



const subjects = [
  { icon: Calculator, name: "Mathématiques", hours: "12h/semaine", description: "Analyse, algèbre, géométrie et probabilités — cœur de la MPSI" },
  { icon: Atom, name: "Physique", hours: "6h/semaine", description: "Mécanique, thermodynamique, optique, électromagnétisme" },
  { icon: FlaskConical, name: "Chimie", hours: "2h/semaine", description: "Chimie générale et organique" },
  { icon: Cog, name: "Sciences de l'Ingénieur", hours: "2h/semaine", description: "Mécanique, électronique, automatique" },
  { icon: Cpu, name: "Informatique", hours: "2h/semaine", description: "Algorithmique et programmation (Python, OCaml)" },
  { icon: Globe, name: "Français-Philosophie & Langues", hours: "4h/semaine", description: "2h de français-philo + 2h d'anglais" },
];

const advantages = [
  "Effectifs réduits (28 élèves maximum par classe)",
  "Encadrement personnalisé et suivi individuel",
  "Colles hebdomadaires dans toutes les matières",
  "Concours blancs réguliers en conditions réelles",
  "Préparation spécifique aux concours (CCINP, Mines-Ponts, Centrale, X-ENS)",
  "Accès aux écoles d'ingénieurs les plus prestigieuses",
];

const PrepaMPSIDediee = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const canonicalUrl = 'https://weid.education/formations/prepa-scientifique/mpsi';

  const breadcrumbSchema = useMemo(() => ({
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Accueil", "item": "https://weid.education" },
      { "@type": "ListItem", "position": 2, "name": "Formations", "item": "https://weid.education/formations" },
      { "@type": "ListItem", "position": 3, "name": "Prépa Scientifique", "item": "https://weid.education/formations/prepa-scientifique" },
      { "@type": "ListItem", "position": 4, "name": "MPSI", "item": canonicalUrl }
    ]
  }), []);

  useDocumentHead({
    title: "Prépa MPSI à Paris 16e | WeiD Education",
    description: "La filière MPSI (Maths, Physique, Sciences de l'Ingénieur) à WeiD Education, Paris 16e : effectifs réduits, colles hebdomadaires et accès aux meilleures écoles d'ingénieurs.",
    canonicalUrl,
  });


  return (
    <main className="min-h-screen bg-background">
      <Navbar />
      <JPOBanner />
      <PrepaSciSubNav />

      <SchemaJsonLd schema={breadcrumbSchema} />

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
              <span className="text-sm font-medium">Filière scientifique</span>
            </div>
            <h1 className="text-4xl md:text-6xl font-serif font-bold text-foreground mb-6">
              Prépa <span className="text-primary">MPSI</span>
            </h1>
            <p className="text-xl text-muted-foreground leading-relaxed mb-4 max-w-3xl mx-auto">
              La filière MPSI (Mathématiques, Physique, Sciences de l'Ingénieur) est la voie royale
              pour les élèves passionnés par les mathématiques et la physique théorique.
            </p>
            <p className="text-lg text-muted-foreground leading-relaxed mb-8 max-w-3xl mx-auto">
              En 2e année, la MPSI mène à la filière <strong className="text-foreground">MP/MP*</strong>, avec le choix entre option SI et option Informatique.
              À partir de la <strong className="text-foreground">rentrée 2028</strong>, elle donnera aussi accès à la filière <strong className="text-foreground">PSI/PSI*</strong> (option SI) — pour les étudiants entrant en MPSI en septembre 2027.
              Elle ouvre l'accès aux mêmes grandes écoles d'excellence que la PCSI.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/candidature?program=prepa-mpsi"
                className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-8 py-4 rounded-xl font-semibold hover:bg-primary/90 transition-colors"
              >
                Candidater maintenant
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

      {/* Pourquoi MPSI */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-4">
              Pourquoi choisir la filière <span className="text-primary">MPSI</span> ?
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              La MPSI se distingue par la place centrale des mathématiques et de la physique théorique.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {[
              {
                icon: Calculator,
                title: "Mathématiques au cœur",
                description: "12h de maths par semaine : analyse, algèbre, géométrie. La MPSI est la filière avec le plus grand volume de mathématiques."
              },
              {
                icon: Cog,
                title: "Vers la filière MP — et PSI dès 2028",
                description: "En 2e année, vous intégrez la filière MP/MP* avec le choix entre option SI et option Informatique. À partir de la rentrée 2028, la filière PSI/PSI* sera aussi accessible depuis la MPSI (option SI)."
              },
              {
                icon: Target,
                title: "Mêmes grandes écoles",
                description: "Accès aux concours Polytechnique, ENS, Centrale-Supélec, Mines-Ponts, CCINP, E3A — comme en PCSI."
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

      {/* Professeurs — très tôt dans la page */}
      <ProfessorCards filiere="mpsi" title="professeurs en MPSI" subtitle="L'équipe pédagogique complète de la classe MPSI : des professeurs d'excellence issus des meilleures classes préparatoires parisiennes." maxCards={12} priorityNames={[]} />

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
              Programme de la <span className="text-primary">MPSI</span>
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Un programme exigeant centré sur les mathématiques, complété par la physique, la chimie et l'informatique.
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
                L'avantage WeiD pour votre <span className="text-primary">MPSI</span>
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
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="space-y-4"
            >
              <div className="relative w-full aspect-video rounded-xl overflow-hidden shadow-xl">
                <iframe
                  src="https://www.youtube.com/embed/uMinKzV0fqQ?rel=0&modestbranding=1"
                  className="absolute inset-0 w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                  allowFullScreen
                  title="Témoignage étudiant WeiD Prépa MPSI"
                />
              </div>
              <h3 className="text-lg font-semibold text-foreground">Témoignage d'un étudiant MPSI</h3>
              <p className="text-muted-foreground text-sm">
                Un étudiant partage son expérience en filière MPSI et ses ambitions pour les concours.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="space-y-4"
            >
              <div className="relative w-full aspect-video rounded-xl overflow-hidden shadow-xl">
                <iframe
                  src="https://www.youtube.com/embed/roAk5_SjQqc?rel=0&modestbranding=1"
                  className="absolute inset-0 w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                  allowFullScreen
                  title="Immersion en TP"
                />
              </div>
              <h3 className="text-lg font-semibold text-foreground">Nos travaux pratiques</h3>
              <p className="text-muted-foreground text-sm">
                Immersion dans les TP de physique-chimie réalisés par nos étudiants.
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
                to="/formations/prepa-scientifique/pcsi"
                className="inline-flex items-center gap-2 border-2 border-primary/20 text-primary px-6 py-3 rounded-xl font-semibold hover:bg-primary/5 transition-colors"
              >
                Découvrir la PCSI
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/formations/prepa-scientifique"
                className="inline-flex items-center gap-2 border-2 border-border text-foreground px-6 py-3 rounded-xl font-semibold hover:bg-muted/50 transition-colors"
              >
                Vue d'ensemble
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Laboratoire — nouveau à la rentrée 2026 */}
      <LabAnnouncementSection />
      <TransparencyPartnershipSection />

      {/* CTA Brochure discret */}
      <BrochureCTA variant="inline" text="Télécharger notre brochure complète" />

      <CampusSection />
      <CTASection />
      <Footer />
    </main>
  );
};

export default PrepaMPSIDediee;
