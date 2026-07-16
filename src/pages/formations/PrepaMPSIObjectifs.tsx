import { motion } from 'framer-motion';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { CTASection } from '@/components/CTASection';
import { JPOBanner } from '@/components/JPOBanner';
import { PrepaSciSubNav } from '@/components/FormationSubNav';
import { PageHero } from '@/components/PageHero';
import { useDocumentHead } from '@/hooks/useDocumentHead';
import { Button } from '@/components/ui/button';
import { Star, Brain, Building2, TrendingUp, Zap, GraduationCap, Target, ArrowRight, CheckCircle, Lightbulb, Atom } from 'lucide-react';
import { Link } from 'react-router-dom';
import coursTableauWeid from '@/assets/travail/cours-tableau-weid.jpg';

const concours = [
  {
    name: 'Concours X-ENS',
    icon: Star,
    color: 'from-primary to-gold',
    description: 'Les écoles les plus prestigieuses de France',
    ecoles: [
      'École Polytechnique (X)',
      'ENS Ulm',
      'ENS Lyon',
      'ENS Paris-Saclay',
      'ENS Rennes',
      'ESPCI Paris',
    ],
  },
  {
    name: 'Concours Centrale-Supélec',
    icon: Building2,
    color: 'from-gold to-gold-light',
    description: '15 écoles d\'ingénieurs généralistes',
    ecoles: [
      'CentraleSupélec',
      'Centrale Lyon',
      'Centrale Lille',
      'Centrale Nantes',
      'Centrale Marseille',
      'Arts et Métiers',
      'Institut d\'Optique',
    ],
  },
  {
    name: 'Concours Mines-Ponts',
    icon: TrendingUp,
    color: 'from-primary to-accent',
    description: '28 écoles dont les plus grandes',
    ecoles: [
      'Mines Paris - PSL',
      'École des Ponts ParisTech',
      'ISAE-Supaéro',
      'Télécom Paris',
      'ENSAE Paris',
      'ENSTA Paris',
      'Mines Nancy, Saint-Étienne...',
    ],
  },
  {
    name: 'Concours CCINP',
    icon: Zap,
    color: 'from-accent to-primary',
    description: '70 écoles d\'ingénieurs',
    ecoles: [
      'Bordeaux INP',
      'Grenoble INP',
      'INP Toulouse',
      'ENSIMAG',
      'Supoptique',
      'Et 65 autres écoles...',
    ],
  },
  {
    name: 'Concours E3A-Polytech',
    icon: GraduationCap,
    color: 'from-gold-light to-gold',
    description: '69 écoles du réseau Polytech',
    ecoles: [
      'Polytech Paris-Saclay',
      'Polytech Montpellier',
      'Polytech Nantes',
      'Polytech Grenoble',
      'ESTP',
      'Et 64 autres écoles...',
    ],
  },
];

const PrepaMPSIObjectifs = () => {
  useDocumentHead({
    title: "Objectifs & écoles cibles — prépa scientifique | WeiD Education",
    description: "Les grandes écoles d'ingénieurs visées par la prépa scientifique WeiD (MPSI/PCSI) : X-ENS, Centrale-Supélec, Mines-Ponts, CCINP. Découvrez nos concours et écoles cibles.",
    canonicalUrl: "https://weid.education/formations/prepa-scientifique/objectifs",
  });

  return (
    <main className="min-h-screen bg-background">
      <Navbar />
      <JPOBanner />
      <PrepaSciSubNav />

      <PageHero
        title="Les grandes écoles d'ingénieurs"
        subtitle={<><span className="text-primary">Objectifs & Écoles cibles</span></>}
        description="La prépa Scientifique est la voie royale vers les plus prestigieuses écoles d'ingénieurs françaises. Découvrez les concours accessibles et les écoles que vous pourrez intégrer."
        images={[coursTableauWeid]}
        primaryAction={{ label: "Candidater", href: "/candidature?program=prepa-mpsi" }}
        secondaryAction={{ label: "Notre programme", href: "/formations/prepa-mpsi/programme" }}
        breadcrumb={{ label: "Prépa Scientifique", href: "/formations/prepa-mpsi" }}
      />

      {/* Pourquoi faire une prépa */}
      <section className="py-20 md:py-28">
        <div className="container mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <span className="text-primary text-sm font-semibold tracking-wider uppercase">La voie de l'excellence</span>
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4 mb-6">
                Pourquoi faire une <span className="text-primary">prépa</span> ?
              </h2>
              <div className="space-y-4 text-foreground/70 leading-relaxed">
                <p>
                  La classe préparatoire reste le <strong className="text-foreground">meilleur moyen d'accéder aux grandes écoles d'ingénieurs</strong>. 
                  Elle offre une formation intellectuelle rigoureuse qui dépasse largement la préparation aux concours.
                </p>
                <p>
                  En deux ans, vous développerez des <strong className="text-primary">capacités d'analyse, de synthèse et de travail</strong> 
                  qui vous serviront toute votre vie professionnelle.
                </p>
                <p>
                  Contrairement aux idées reçues, la prépa n'est pas synonyme de souffrance. 
                  Chez WeiD, nous croyons que l'<strong className="text-foreground">exigence peut rimer avec bienveillance</strong>.
                </p>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="space-y-4"
            >
              {[
                { icon: Brain, title: 'Formation intellectuelle', desc: 'Développez une rigueur et une méthode de travail uniques' },
                { icon: Target, title: 'Accès aux meilleures écoles', desc: 'Les grandes écoles recrutent majoritairement en prépa' },
                { icon: Lightbulb, title: 'Polyvalence', desc: 'Une formation généraliste qui ouvre toutes les portes' },
                { icon: Atom, title: 'Excellence scientifique', desc: 'Maîtrisez les mathématiques et la physique à haut niveau' },
              ].map((item, index) => (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="flex items-start gap-4 p-4 rounded-xl bg-primary/5 border border-primary/10"
                >
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <item.icon className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-foreground">{item.title}</h4>
                    <p className="text-sm text-foreground/60">{item.desc}</p>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* Les Concours */}
      <section className="py-20 md:py-28 bg-section-light-bg">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-3xl mx-auto mb-16"
          >
            <span className="text-primary text-sm font-semibold tracking-wider uppercase">Les concours</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-section-light-fg mt-4 mb-6">
              Toutes les portes <span className="text-primary">s'ouvrent</span>
            </h2>
            <p className="text-section-light-muted">
              La filière Scientifique donne accès à l'ensemble des concours des écoles d'ingénieurs. 
              Voici les principaux concours et les écoles associées.
            </p>
          </motion.div>

          <div className="space-y-8">
            {concours.map((c, index) => (
              <motion.div
                key={c.name}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="bg-white rounded-3xl p-8 border border-border"
              >
                <div className="flex flex-col md:flex-row md:items-start gap-6">
                  <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${c.color} flex items-center justify-center flex-shrink-0`}>
                    <c.icon className="w-8 h-8 text-white" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-2xl font-serif font-bold text-section-light-fg mb-2">{c.name}</h3>
                    <p className="text-primary font-medium mb-4">{c.description}</p>
                    <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-3">
                      {c.ecoles.map((ecole, i) => (
                        <div key={i} className="flex items-center gap-2 text-section-light-muted">
                          <CheckCircle className="w-4 h-4 text-primary flex-shrink-0" />
                          <span className="text-sm">{ecole}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Plaidoyer pour les sciences */}
      <section className="py-20 md:py-28">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="max-w-4xl mx-auto text-center"
          >
            <span className="text-primary text-sm font-semibold tracking-wider uppercase">Notre vision</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4 mb-8">
              Plaidoyer pour les <span className="text-primary">sciences</span>
            </h2>
            
            <div className="bg-gradient-to-br from-primary/5 to-gold/5 rounded-3xl p-8 md:p-12 border border-primary/20 text-left">
              <blockquote className="space-y-4 text-foreground/70 leading-relaxed italic">
                <p>
                  « Les mathématiques et la physique sont bien plus que des outils : elles sont une <strong className="text-foreground not-italic">façon de penser le monde</strong>. 
                  Elles nous apprennent à abstraire, à modéliser, à démontrer.
                </p>
                <p>
                  La prépa scientifique n'est pas qu'une préparation aux concours. C'est une <strong className="text-primary not-italic">formation de l'esprit</strong> qui vous accompagnera toute votre vie.
                </p>
                <p>
                  Chez WeiD, nous croyons que les sciences doivent être enseignées avec passion, 
                  car c'est cette passion qui fait la différence entre un étudiant qui subit et un étudiant qui <strong className="text-foreground not-italic">s'épanouit</strong>. »
                </p>
              </blockquote>
              <p className="mt-6 text-right text-foreground/60 text-sm">
                — David Colle, Directeur de l'établissement
              </p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-section-light-bg">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center"
          >
            <h3 className="text-2xl font-serif font-bold text-section-light-fg mb-6">
              Prêt à rejoindre l'aventure ?
            </h3>
            <div className="flex flex-wrap justify-center gap-4">
              <Button size="lg" className="rounded-full" asChild>
                <Link to="/candidature?program=prepa-mpsi">
                  Candidater
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" className="rounded-full border-primary text-primary hover:bg-primary hover:text-primary-foreground" asChild>
                <Link to="/formations/prepa-mpsi/programme">Voir le programme</Link>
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

export default PrepaMPSIObjectifs;
