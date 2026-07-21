import { motion } from 'framer-motion';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { CTASection } from '@/components/CTASection';
import { JPOBanner } from '@/components/JPOBanner';
import { PrepaSciSubNav } from '@/components/FormationSubNav';
import { PageHero } from '@/components/PageHero';
import { useDocumentHead } from '@/hooks/useDocumentHead';
import { ProgrammeOfficielCTA } from '@/components/ProgrammeOfficielCTA';
import { Button } from '@/components/ui/button';
import { Calculator, Atom, Cpu, FlaskConical, BookOpen, Globe, Wrench, ArrowRight, CheckCircle, Clock, Calendar } from 'lucide-react';
import { Link } from 'react-router-dom';
import campusClassroom from '@/assets/campus-classroom.jpg';
import { MPSIScheduleGrid } from '@/components/MPSIScheduleGrid';

const matieres = [
  {
    name: 'Mathématiques',
    icon: Calculator,
    color: 'bg-primary',
    heures: '12h/semaine',
    description: 'Au cœur de la formation MPSI, les mathématiques développent rigueur et abstraction.',
    details: ['Analyse (suites, fonctions, intégrales)', 'Algèbre linéaire (espaces vectoriels, matrices)', 'Géométrie', 'Probabilités'],
  },
  {
    name: 'Physique',
    icon: Atom,
    color: 'bg-gold',
    heures: '8h/semaine',
    description: 'Comprendre les lois fondamentales qui régissent notre univers.',
    details: ['Mécanique du point et des systèmes', 'Électromagnétisme', 'Thermodynamique', 'Ondes et optique'],
  },
  {
    name: 'Chimie',
    icon: FlaskConical,
    color: 'bg-accent',
    heures: '2h/semaine',
    description: 'De la structure de la matière aux réactions chimiques.',
    details: ['Architecture de la matière', 'Thermochimie', 'Cinétique chimique', 'Solutions aqueuses'],
  },
  {
    name: 'Informatique',
    icon: Cpu,
    color: 'bg-primary/80',
    heures: '2h/semaine (option)',
    description: 'Programmation et algorithmique pour les futurs ingénieurs.',
    details: ['Python', 'Algorithmique', 'Structures de données', 'Bases de données'],
  },
  {
    name: 'Sciences de l\'Ingénieur',
    icon: Wrench,
    color: 'bg-gold/80',
    heures: '2h/semaine (option)',
    description: 'Analyse et conception de systèmes pluritechnologiques.',
    details: ['Mécanique des systèmes', 'Automatique', 'Électronique', 'Modélisation'],
  },
  {
    name: 'Français-Philosophie',
    icon: BookOpen,
    color: 'bg-accent/80',
    heures: '3h/semaine',
    description: 'Développer l\'esprit critique et la capacité d\'argumentation.',
    details: ['Dissertation', 'Résumé', 'Analyse de texte', 'Culture générale'],
  },
  {
    name: 'Langues vivantes',
    icon: Globe,
    color: 'bg-primary/60',
    heures: '3h/semaine',
    description: 'Anglais obligatoire, LV2 optionnelle pour les concours.',
    details: ['Compréhension écrite/orale', 'Expression écrite/orale', 'Civilisation', 'Vocabulaire scientifique'],
  },
];

const PrepaMPSIProgramme = () => {
  useDocumentHead({
    title: "Programme de la prépa scientifique | WeiD Education",
    description: "Le programme détaillé de la prépa scientifique WeiD (MPSI/PCSI) à Paris 16e : maths, physique, chimie, informatique, sciences de l'ingénieur, volumes horaires et organisation.",
    canonicalUrl: "https://weid.education/formations/prepa-scientifique/programme",
  });

  return (
    <main className="min-h-screen bg-background">
      <Navbar />
      <JPOBanner />
      <PrepaSciSubNav />

      <PageHero
        title="Le programme Scientifique"
        subtitle="Programme détaillé"
        description="Découvrez en détail le contenu de la formation Scientifique : matières enseignées, volumes horaires et organisation pédagogique."
        images={[campusClassroom]}
        primaryAction={{ label: "Candidater", href: "/candidature?program=prepa-mpsi" }}
        secondaryAction={{ label: "Nos professeurs", href: "/formations/prepa-mpsi/professeurs" }}
        breadcrumb={{ label: "Prépa Scientifique", href: "/formations/prepa-mpsi" }}
      />

      {/* Les matières */}
      <section className="py-20 md:py-28">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-3xl mx-auto mb-16"
          >
            <span className="text-primary text-sm font-semibold tracking-wider uppercase">Enseignements</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4 mb-6">
              Les <span className="text-primary">matières</span> enseignées
            </h2>
            <p className="text-foreground/70">
              Un programme équilibré entre sciences fondamentales, sciences de l'ingénieur et humanités, 
              pour une formation complète.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {matieres.map((matiere, index) => (
              <motion.div
                key={matiere.name}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="glass-card rounded-2xl p-6 hover:border-primary/30 transition-all group"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className={`w-12 h-12 rounded-xl ${matiere.color} flex items-center justify-center`}>
                    <matiere.icon className="w-6 h-6 text-white" />
                  </div>
                  <span className="text-sm font-medium text-primary bg-primary/10 px-3 py-1 rounded-full">
                    {matiere.heures}
                  </span>
                </div>
                <h3 className="text-xl font-serif font-bold text-foreground mb-2">{matiere.name}</h3>
                <p className="text-foreground/60 text-sm mb-4">{matiere.description}</p>
                <ul className="space-y-2">
                  {matiere.details.map((detail, i) => (
                    <li key={i} className="flex items-center gap-2 text-sm text-foreground/70">
                      <CheckCircle className="w-4 h-4 text-primary flex-shrink-0" />
                      {detail}
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </div>

          {/* CTA Programme Officiel */}
          <div className="mt-16">
            <ProgrammeOfficielCTA />
          </div>
        </div>
      </section>

      {/* Spécificités WeiD */}
      <section className="py-20 md:py-28 bg-section-light-bg">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-3xl mx-auto mb-12"
          >
            <span className="text-primary text-sm font-semibold tracking-wider uppercase">La différence WeiD</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-section-light-fg mt-4 mb-6">
              Ce qui nous <span className="text-primary">distingue</span>
            </h2>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {[
              {
                icon: Clock,
                title: '+1h de LV/Français',
                desc: '3h au lieu de 2h dans les autres prépas, pour exceller aussi aux écrits de culture générale.',
              },
              {
                icon: Calendar,
                title: 'Effectifs réduits',
                desc: '24 étudiants maximum par classe pour un suivi personnalisé impossible ailleurs.',
              },
              {
                icon: BookOpen,
                title: 'Khôlles garanties',
                desc: 'Chaque étudiant passe toutes ses khôlles, sans exception. Pas de tirage au sort.',
              },
            ].map((item, index) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="bg-white rounded-2xl p-8 text-center border border-border"
              >
                <div className="w-14 h-14 mx-auto rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                  <item.icon className="w-7 h-7 text-primary" />
                </div>
                <h3 className="text-lg font-serif font-bold text-section-light-fg mb-2">{item.title}</h3>
                <p className="text-section-light-muted text-sm">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Emploi du temps */}
      <section className="py-20 md:py-28 relative overflow-hidden">
        {/* Background sombre */}
        <div className="absolute inset-0 bg-slate-900" />
        
        <div className="container mx-auto px-6 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-3xl mx-auto mb-12"
          >
            <span className="text-primary text-sm font-semibold tracking-wider uppercase">Organisation</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-white mt-4 mb-6">
              L'emploi du temps <span className="text-primary">type</span>
            </h2>
            <p className="text-white/80">
              Un rythme soutenu mais équilibré, avec des DS le lundi matin, des khôlles régulières 
              et des RDV pédagogiques individuels pour un suivi personnalisé.
            </p>
          </motion.div>

          <MPSIScheduleGrid />

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mt-6 p-4 bg-primary/10 rounded-xl text-center max-w-6xl mx-auto"
          >
            <p className="text-white/70 text-sm">
              <strong className="text-primary">Étude surveillée facultative</strong> de 19h30 à 21h30 • 
              <strong className="text-primary ml-2">Accès 24/7</strong> aux locaux pour les internes
            </p>
          </motion.div>
        </div>
      </section>

      {/* Options */}
      <section className="py-20 md:py-28 bg-section-light-bg">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-3xl mx-auto mb-12"
          >
            <span className="text-primary text-sm font-semibold tracking-wider uppercase">Choix d'option</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-section-light-fg mt-4 mb-6">
              SII ou <span className="text-primary">Informatique</span> ?
            </h2>
            <p className="text-section-light-muted">
              En MPSI, vous devez choisir entre Sciences de l'Ingénieur (SII) et Informatique. 
              Ce choix influence votre orientation en 2ème année.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="bg-white rounded-3xl p-8 border border-border"
            >
              <div className="w-14 h-14 rounded-xl bg-gold/10 flex items-center justify-center mb-6">
                <Wrench className="w-7 h-7 text-gold" />
              </div>
              <h3 className="text-2xl font-serif font-bold text-section-light-fg mb-4">Option SII</h3>
              <p className="text-section-light-muted mb-4">
                Pour ceux qui veulent comprendre le fonctionnement des systèmes techniques et industriels.
              </p>
              <ul className="space-y-2">
                {['Mécanique des systèmes', 'Automatique', 'Électronique', 'Mène vers MP ou PSI (filière PSI ouverte chez WeiD dès 2028)'].map((item, i) => (
                  <li key={i} className="flex items-center gap-2 text-section-light-muted text-sm">
                    <CheckCircle className="w-4 h-4 text-gold flex-shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="bg-white rounded-3xl p-8 border border-border"
            >
              <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center mb-6">
                <Cpu className="w-7 h-7 text-primary" />
              </div>
              <h3 className="text-2xl font-serif font-bold text-section-light-fg mb-4">Option Informatique</h3>
              <p className="text-section-light-muted mb-4">
                Pour ceux qui sont passionnés par la programmation et les algorithmes.
              </p>
              <ul className="space-y-2">
                {['Programmation Python', 'Algorithmique avancée', 'Structures de données', 'Option Informatique au sein de la filière MP'].map((item, i) => (
                  <li key={i} className="flex items-center gap-2 text-section-light-muted text-sm">
                    <CheckCircle className="w-4 h-4 text-primary flex-shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </motion.div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center"
          >
            <h3 className="text-2xl font-serif font-bold text-foreground mb-6">
              Convaincu par notre programme ?
            </h3>
            <div className="flex flex-wrap justify-center gap-4">
              <Button size="lg" className="rounded-full" asChild>
                <Link to="/candidature?program=prepa-mpsi">
                  Candidater
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" className="rounded-full border-primary text-primary hover:bg-primary hover:text-primary-foreground" asChild>
                <Link to="/formations/prepa-mpsi/admission">Processus d'admission</Link>
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      <CTASection />
      <Footer />
    </main>
  );
};

export default PrepaMPSIProgramme;
