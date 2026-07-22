import { useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { GraduationCap, Users, Target, Mic, ArrowRight, CheckCircle, Award, BookOpen, TrendingUp, Shield } from 'lucide-react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { CTASection } from '@/components/CTASection';
import { CampusSection } from '@/components/CampusSection';
import { PrepaSciSubNav } from '@/components/FormationSubNav';
import { JPOBanner } from '@/components/JPOBanner';
import BrochureCTA from '@/components/BrochureCTA';
import SchemaJsonLd from '@/components/SchemaJsonLd';
import { generateFAQSchema } from '@/lib/schemas';
import ProfessorCards from '@/components/ProfessorCards';
import { LabAnnouncementSection } from '@/components/LabAnnouncementSection';
import { TransparencyPartnershipSection } from '@/components/TransparencyPartnershipSection';
import { useDocumentHead } from '@/hooks/useDocumentHead';
import etudiantsClasseHero from '@/assets/etudiants-classe-hero.jpg';
import coursEncadrement from '@/assets/travail/cours-encadrement.jpg';
import concoursBlancWeid from '@/assets/concours-blanc-weid.jpg';

const avantages = [
  {
    icon: Users,
    title: "Effectif ultra-réduit",
    description: "Un effectif très réduit en 5/2 pour un suivi quasi-individuel. Chaque étudiant bénéficie d'une attention personnalisée."
  },
  {
    icon: Award,
    title: "Professeurs d'excellence",
    description: "Des enseignants qui connaissent parfaitement les attentes des jurys de concours les plus prestigieux."
  },
  {
    icon: Target,
    title: "Progression ciblée",
    description: "Diagnostic précis de vos points faibles et programme de remédiation personnalisé pour maximiser votre progression."
  },
  {
    icon: Mic,
    title: "Préparation orale intensive",
    description: "Simulations régulières d'oraux pour maximiser vos chances — souvent le facteur décisif pour les 5/2."
  },
  {
    icon: TrendingUp,
    title: "Ambition partagée",
    description: "Rejoignez une promotion motivée qui vise le top des classements : X, ENS, Mines Paris, Centrale."
  },
];

const profilItems = [
  "Avoir effectué 2 années de CPGE en filière MP ou MP*",
  "Motivation forte pour intégrer une école du top 5-10",
  "Capacité d'analyse de ses résultats aux concours passés",
  "Détermination et rigueur dans le travail",
];

const faqItems = [
  {
    question: "Qu'est-ce qu'une prépa 5/2 en MP ?",
    answer: "Une 5/2 est un étudiant qui effectue une troisième année de classe préparatoire scientifique en filière MP, après la MPSI puis une première année de MP, pour repasser les concours des grandes écoles d'ingénieurs (Polytechnique, ENS, Mines Paris, Centrale) avec une année de maturité et de préparation supplémentaire."
  },
  {
    question: "Qui peut faire une 5/2 en MP ?",
    answer: "Tout étudiant ayant effectué deux années de CPGE scientifique en filière MP ou MP*. Chez WeiD Education, nous recherchons des candidats motivés pour viser les écoles du top 5-10, capables d'analyser leurs résultats aux concours passés et déterminés dans leur travail."
  },
  {
    question: "Pourquoi faire une 5/2 en MP ?",
    answer: "Avec un an de préparation et de maturité en plus, les 5/2 obtiennent souvent des résultats nettement supérieurs à leur première tentative : l'année permet de consolider les acquis, de combler les lacunes et d'affiner sa méthode de travail, notamment aux oraux — souvent le facteur décisif pour les 5/2."
  },
  {
    question: "Comment se déroule l'année de 5/2 chez WeiD Education ?",
    answer: "Les 5/2 bénéficient d'un effectif très réduit et d'un suivi quasi individuel : diagnostic précis des points faibles, programme de remédiation personnalisé, préparation orale intensive et concours blancs réguliers, au sein d'une classe de MP dynamique et ambitieuse à Paris 16e."
  },
  {
    question: "Quelle différence entre 5/2, cube et khûbe ?",
    answer: "Aucune sur le principe : « 5/2 » désigne la troisième année de prépa en filière scientifique, tandis que « cube » ou « khûbe » désignent la même année en prépa commerciale ECG. Dans les deux cas, il s'agit de repasser les concours après une année supplémentaire de préparation."
  },
];

const faqSchema = generateFAQSchema(faqItems);

const courseSchema = {
  "@context": "https://schema.org",
  "@type": "Course",
  "name": "Classe 5/2 en MP — prépa scientifique",
  "alternateName": ["Prépa 5/2", "Classe de 5/2", "Cube MP", "Khûbe scientifique"],
  "description": "Troisième année de classe préparatoire scientifique (5/2) en filière MP : effectif ultra-réduit, remédiation personnalisée et préparation orale intensive pour repasser les concours X, ENS, Mines Paris et Centrale.",
  "url": "https://weid.education/formations/prepa-scientifique/mp-52",
  "provider": {
    "@type": "EducationalOrganization",
    "name": "WeiD Education — Enseignement supérieur privé",
    "url": "https://weid.education"
  }
};

const pageSchemas = [courseSchema, faqSchema];

const PrepaMP52 = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const canonicalUrl = 'https://weid.education/formations/prepa-scientifique/mp-52';

  const breadcrumbSchema = useMemo(() => ({
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Accueil", "item": "https://weid.education" },
      { "@type": "ListItem", "position": 2, "name": "Formations", "item": "https://weid.education/formations" },
      { "@type": "ListItem", "position": 3, "name": "Prépa Scientifique", "item": "https://weid.education/formations/prepa-scientifique" },
      { "@type": "ListItem", "position": 4, "name": "Classe 5/2 MP", "item": canonicalUrl }
    ]
  }), []);

  useDocumentHead({
    title: "Prépa 5/2 en MP à Paris : classe 5/2 dédiée | WeiD Education, prépa privée",
    description: "Faire une prépa 5/2 en MP : classe 5/2 dédiée à effectif ultra-réduit chez WeiD Education, prépa privée à Paris 16e. Remédiation sur-mesure et oraux intensifs pour viser X, ENS, Mines Paris et Centrale.",
    canonicalUrl,
    keywords: "prépa 5/2, prépa 5/2 MP, classe 5/2, 5/2 MP, 5/2 MP*, cube prépa scientifique, khûbe, cinq demis, redoubler prépa maths spé, troisième année prépa scientifique, prépa privée Paris",
    structuredData: pageSchemas,
  });

  return (
    <main className="min-h-screen bg-background">
      <Navbar />
      <JPOBanner />
      <PrepaSciSubNav />

      <SchemaJsonLd schema={breadcrumbSchema} />

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 overflow-hidden">
        <div className="absolute inset-0">
          <img src={etudiantsClasseHero} alt="Étudiants WeiD en classe" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-b from-background/90 via-background/75 to-background" />
        </div>
        <div className="container mx-auto px-4 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-4xl mx-auto text-center"
          >
            <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full mb-6">
              <GraduationCap className="w-5 h-5" />
              <span className="text-sm font-medium">Classe de 5/2</span>
            </div>
            <h1 className="text-4xl md:text-6xl font-serif font-bold text-foreground mb-6">
              Prépa <span className="text-primary">5/2 en MP</span> — Visez les Meilleures Écoles d'Ingénieurs
            </h1>
            <p className="text-xl text-muted-foreground leading-relaxed mb-8 max-w-3xl mx-auto">
              Un effectif très réduit pour une année décisive. Un accompagnement sur-mesure par des professeurs experts des concours les plus prestigieux.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/candidature?program=mp-52"
                className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-8 py-4 rounded-xl font-semibold hover:bg-primary/90 transition-colors"
              >
                Candidater
                <ArrowRight className="w-5 h-5" />
              </Link>
              <a
                href="#quest-ce-quun-52"
                className="inline-flex items-center gap-2 border-2 border-primary/20 text-primary px-8 py-4 rounded-xl font-semibold hover:bg-primary/5 transition-colors"
              >
                En savoir plus
              </a>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Qu'est-ce qu'un 5/2 ? */}
      <section id="quest-ce-quun-52" className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-12"
            >
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-4">
                Qu'est-ce qu'un <span className="text-primary">5/2</span> ?
              </h2>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="space-y-6"
            >
              <div className="bg-background rounded-2xl p-8 shadow-sm border border-border">
                <p className="text-lg text-muted-foreground leading-relaxed mb-4">
                  Une <strong className="text-foreground">prépa 5/2 en MP</strong> est une <strong className="text-foreground">troisième année de classe préparatoire scientifique</strong> : après la MPSI en 1ère année puis la MP en 2ème année, l'étudiant refait une année de MP pour repasser les concours d'entrée aux Grandes Écoles d'ingénieurs. Faire une prépa 5/2, c'est l'équivalent de « cuber » — les « cubes » ou « khûbes » — en prépa commerciale ECG.
                </p>
                <p className="text-lg text-muted-foreground leading-relaxed mb-4">
                  C'est une <strong className="text-foreground">stratégie gagnante</strong> : avec un an de plus de maturité et de préparation, les 5/2 obtiennent souvent des résultats <strong className="text-foreground">nettement supérieurs</strong> à leur première tentative. L'année supplémentaire permet de consolider les acquis, combler les lacunes et affiner sa méthode de travail.
                </p>
                <p className="text-lg text-muted-foreground leading-relaxed mb-4">
                  Cette année décisive permet de viser les écoles les plus prestigieuses : <strong className="text-foreground">Polytechnique (X), les ENS, Mines Paris, Centrale Paris, ESPCI, Ponts ParisTech</strong> et bien d'autres encore.
                </p>
                <p className="text-lg text-muted-foreground leading-relaxed">
                  Pour tout comprendre avant de vous décider, consultez notre <Link to="/blog/prepa-5-2-mp-guide-complet" className="text-primary font-semibold hover:underline">guide complet de la prépa 5/2 en MP</Link>.
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* L'accompagnement WeiD */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-4">
              L'accompagnement <span className="text-primary">WeiD</span> pour les 5/2
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Un encadrement d'exception pour transformer votre année de 5/2 en réussite.
            </p>
          </motion.div>

          <div className="grid lg:grid-cols-2 gap-10 items-center max-w-5xl mx-auto">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="order-2 lg:order-1"
            >
              <img
                src={coursEncadrement}
                alt="Encadrement individualisé des étudiants WeiD"
                className="rounded-3xl shadow-xl w-full h-full object-cover"
              />
            </motion.div>

            <div className="space-y-4 order-1 lg:order-2">
              {[
                { icon: Users, text: "Un effectif très réduit en 5/2 : un encadrement véritablement individualisé" },
                { icon: Award, text: "Des professeurs ayant une expérience considérable dans la préparation aux concours les plus prestigieux" },
                { icon: Target, text: "Un suivi personnalisé : identification des lacunes, programme de travail adapté, entraînement ciblé" },
                { icon: Mic, text: "Préparation intensive aux épreuves orales — souvent le facteur décisif pour les 5/2" },
                { icon: Shield, text: "Intégration dans une classe de MP dynamique et ambitieuse" },
              ].map((item, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.05 }}
                  className="flex items-start gap-4 bg-muted/30 rounded-xl p-5 border border-border"
                >
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <item.icon className="w-5 h-5 text-primary" />
                  </div>
                  <span className="text-foreground leading-relaxed">{item.text}</span>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Pourquoi choisir WeiD */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-4">
              Pourquoi choisir WeiD pour votre <span className="text-primary">5/2</span> ?
            </h2>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {avantages.map((item, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.08 }}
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

      {/* Section Professeurs — équipe pédagogique complète de la classe MP */}
      <ProfessorCards
        filiere="mp"
        title="professeurs en MP"
        subtitle="L'équipe pédagogique complète de la classe MP : des professeurs d'excellence qui connaissent parfaitement les attentes des jurys des concours les plus prestigieux."
        maxCards={12}
        priorityNames={[]}
      />

      {/* Profil des candidats */}
      <section className="py-20 bg-muted/30">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-12"
            >
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-4">
                Profil des <span className="text-primary">candidats</span> recherchés
              </h2>
              <p className="text-lg text-muted-foreground">
                Nous recherchons des étudiants déterminés à donner le meilleur d'eux-mêmes.
              </p>
            </motion.div>

            <div className="space-y-4">
              {profilItems.map((item, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.08 }}
                  className="flex items-center gap-4 bg-background rounded-xl p-5 border border-border shadow-sm"
                >
                  <CheckCircle className="w-6 h-6 text-primary flex-shrink-0" />
                  <span className="text-lg text-foreground">{item}</span>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* FAQ prépa 5/2 en MP */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-12"
            >
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-4">
                Questions fréquentes sur la <span className="text-primary">prépa 5/2 en MP</span>
              </h2>
            </motion.div>

            <div className="space-y-6">
              {faqItems.map((item, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.05 }}
                  className="bg-muted/30 rounded-2xl p-8 border border-border"
                >
                  <h3 className="text-xl font-serif font-bold text-foreground mb-3">{item.question}</h3>
                  <p className="text-muted-foreground leading-relaxed">{item.answer}</p>
                </motion.div>
              ))}
            </div>

            <p className="text-center mt-10 text-lg text-muted-foreground">
              Pour aller plus loin, consultez notre <Link to="/blog/prepa-5-2-mp-guide-complet" className="text-primary font-semibold hover:underline">guide complet de la prépa 5/2 en MP</Link>.
            </p>
          </div>
        </div>
      </section>

      {/* CTA Rejoignez */}
      <section className="py-24 md:py-32 relative overflow-hidden">
        <div className="absolute inset-0">
          <img src={concoursBlancWeid} alt="Concours blanc WeiD" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-navy-deep/70" />
        </div>
        <div className="container mx-auto px-4 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="max-w-3xl mx-auto text-center"
          >
            <div className="w-16 h-16 rounded-2xl bg-primary/20 flex items-center justify-center mx-auto mb-6">
              <BookOpen className="w-8 h-8 text-primary" />
            </div>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-white mb-4">
              Rejoignez nos <span className="text-primary">5/2</span>
            </h2>
            <p className="text-lg text-white/80 mb-8 max-w-xl mx-auto">
              Faites de cette année supplémentaire votre tremplin vers l'excellence.
            </p>
            <Link
              to="/candidature?program=mp-52"
              className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-10 py-4 rounded-xl font-semibold text-lg hover:bg-primary/90 transition-colors"
            >
              Candidater maintenant
              <ArrowRight className="w-5 h-5" />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Comparer les filières */}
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
                Filière MPSI
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/formations/prepa-scientifique/pcsi"
                className="inline-flex items-center gap-2 border-2 border-primary/20 text-primary px-6 py-3 rounded-xl font-semibold hover:bg-primary/5 transition-colors"
              >
                Filière PCSI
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

export default PrepaMP52;
