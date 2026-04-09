import { useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { GraduationCap, BookOpen, Users, Clock, Calculator, Atom, Cpu, Globe, Cog, CheckCircle, Target, ArrowRight, Play, FlaskConical } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { CTASection } from '@/components/CTASection';
import { CampusSection } from '@/components/CampusSection';
import { PrepaSciSubNav } from '@/components/FormationSubNav';
import { JPOBanner } from '@/components/JPOBanner';
import ParcoursOrganigramme from '@/components/ParcoursOrganigramme';
import RepartitionHoraire from '@/components/RepartitionHoraire';
import ProfessorCards from '@/components/ProfessorCards';
import SchemaJsonLd from '@/components/SchemaJsonLd';
import { Footer } from '@/components/Footer';
import { CTASection } from '@/components/CTASection';
import { CampusSection } from '@/components/CampusSection';
import { PrepaSciSubNav } from '@/components/FormationSubNav';
import { JPOBanner } from '@/components/JPOBanner';
import ParcoursOrganigramme from '@/components/ParcoursOrganigramme';
import RepartitionHoraire from '@/components/RepartitionHoraire';
const professorEstablishments: Record<string, string> = {
  'Pierre Rizkallah': 'Ginette',
  'Philippe Gallic': 'Henri IV',
  'Catherine Velay': 'Louis Le Grand',
  'Daniel Sadoun': 'Saint-Louis',
  'Axel Delmotte': 'WeiD',
  'Samy Sissaid': 'Polytechnique'
};

const subjects = [
  { icon: Calculator, name: "Mathématiques", hours: "12h/semaine", description: "Analyse, algèbre, géométrie et probabilités — cœur de la MPSI" },
  { icon: Atom, name: "Physique", hours: "6h/semaine", description: "Mécanique, thermodynamique, optique, électromagnétisme" },
  { icon: FlaskConical, name: "Chimie", hours: "2h/semaine", description: "Chimie générale et organique" },
  { icon: Cog, name: "Sciences de l'Ingénieur", hours: "2h/semaine", description: "Mécanique, électronique, automatique" },
  { icon: Cpu, name: "Informatique", hours: "2h/semaine", description: "Algorithmique et programmation (Python, OCaml)" },
  { icon: Globe, name: "Français-Philosophie & Langues", hours: "4h/semaine", description: "3h de français-philo + anglais (volume renforcé chez WeiD)" },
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

  const {
    data: professors,
    isLoading: isLoadingProfessors
  } = useProfessors('prepa-scientifique');

  const featuredProfessors = (() => {
    if (!professors) return [];
    const priorityNames = ['Philippe Gallic', 'Catherine Velay'];
    const priority = professors.filter(p => priorityNames.includes(p.name));
    const others = professors.filter(p => !priorityNames.includes(p.name));
    return [...priority, ...others].slice(0, 4);
  })();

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
                title: "Vers la filière MP",
                description: "En 2e année, vous intégrez la filière MP avec le choix entre option SI et option Informatique. Cela reste la même filière MP/MP*."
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
              Nos <span className="text-primary">professeurs</span> MPSI
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Des professeurs d'excellence issus des meilleures classes préparatoires parisiennes.
            </p>
          </motion.div>

          {isLoadingProfessors ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
              {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-40 rounded-2xl" />)}
            </div>
          ) : featuredProfessors.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
              {featuredProfessors.map((professor, index) => (
                <motion.div
                  key={professor.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-navy-deep rounded-2xl p-4 text-center group hover:bg-navy-deep/90 transition-all relative"
                >
                  {professorEstablishments[professor.name] && (
                    <div className="absolute -top-2 -right-2 bg-primary text-primary-foreground text-[10px] font-semibold px-2 py-0.5 rounded-full shadow-md">
                      {professorEstablishments[professor.name]}
                    </div>
                  )}
                  {professor.photo_url ? (
                    <img src={professor.photo_url} alt={professor.name} className="w-16 h-16 rounded-full object-cover mx-auto mb-3 group-hover:scale-105 transition-transform" />
                  ) : (
                    <div className="w-16 h-16 rounded-full bg-white/10 flex items-center justify-center mx-auto mb-3 group-hover:scale-105 transition-transform">
                      <GraduationCap className="w-8 h-8 text-primary" />
                    </div>
                  )}
                  <h4 className="font-semibold text-white text-sm">{professor.name}</h4>
                  <p className="text-xs text-primary">{professor.subject}</p>
                </motion.div>
              ))}
            </div>
          ) : null}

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

      <CampusSection />
      <CTASection />
      <Footer />
    </main>
  );
};

export default PrepaMPSIDediee;
