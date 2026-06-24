import { motion } from 'framer-motion';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { JPOBanner } from '@/components/JPOBanner';
import { CTASection } from '@/components/CTASection';
import { PageHero } from '@/components/PageHero';
import { Button } from '@/components/ui/button';
import { Link, useSearchParams } from 'react-router-dom';
import { Heart, Users, CheckCircle, Euro, GraduationCap, Mail, ArrowRight, Shield, Sparkles } from 'lucide-react';
import { useDocumentHead } from '@/hooks/useDocumentHead';
import campusStudents from '@/assets/campus-students-1.jpg';

const Boursiers = () => {
  const [searchParams] = useSearchParams();
  const program = searchParams.get('program') || 'ecg';
  const programLabel = program === 'mpsi' ? 'MPSI' : 'ECG';

  useDocumentHead({
    title: 'Aide financière et boursiers — WeiD Education',
    description: "WeiD rend l'excellence accessible : exonération partielle ou totale des frais de scolarité selon les revenus. Découvrez notre programme d'aide financière pour les prépas ECG et MPSI.",
    canonicalUrl: 'https://weid.education/boursiers',
  });

  const engagements = [
    {
      icon: Heart,
      title: "L'excellence pour tous",
      description: "Nous croyons que le talent et la motivation ne doivent pas être freinés par des considérations financières."
    },
    {
      icon: Euro,
      title: "Exonération des frais",
      description: "Système d'exonération partielle ou totale des frais de scolarité basé sur les revenus fiscaux des parents."
    },
    {
      icon: Shield,
      title: "Pionnier en la matière",
      description: "WeiD est la première classe préparatoire privée hors contrat à avoir mis en place ce système."
    },
    {
      icon: Users,
      title: "Accompagnement personnalisé",
      description: "Chaque situation est étudiée individuellement pour trouver la meilleure solution."
    },
  ];

  const etapes = [
    {
      numero: "1",
      titre: "Candidature",
      description: "Déposez votre dossier de candidature complet via notre formulaire en ligne."
    },
    {
      numero: "2",
      titre: "Admission",
      description: "Votre dossier est évalué sur vos mérites académiques et votre motivation."
    },
    {
      numero: "3",
      titre: "Étude financière",
      description: "Une fois admis, nous étudions votre situation pour déterminer le niveau d'exonération."
    },
    {
      numero: "4",
      titre: "Attribution",
      description: "Vous recevez une proposition adaptée à votre situation familiale."
    },
  ];

  return (
    <main className="min-h-screen bg-background">
      <Navbar />
      <JPOBanner />
      
      <PageHero 
        title="Étudiants"
        titleHighlight="Boursiers"
        subtitle={`Programme d'aide financière pour la prépa ${programLabel}`}
        description="Nous considérons que les frais de scolarité ne doivent pas être un obstacle à l'investissement dans des études supérieures d'excellence."
        images={[campusStudents]}
      />

      {/* Engagement Section */}
      <section className="py-20 md:py-28">
        <div className="container mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <span className="text-primary text-sm font-semibold tracking-wider uppercase">Notre engagement</span>
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4 mb-6">
                L'excellence accessible <span className="text-primary">à tous</span>
              </h2>
              <div className="space-y-4 text-foreground/70 leading-relaxed">
                <p>
                  WeiD est la <strong className="text-foreground">première classe préparatoire privée hors contrat</strong> à avoir mis en place un système d'exonération des frais de scolarité, partiel ou total, s'appuyant sur les revenus fiscaux des parents.
                </p>
                <p>
                  Cette initiative reflète notre conviction profonde : <strong className="text-foreground">le talent et la détermination</strong> doivent être les seuls critères d'accès à une formation d'excellence.
                </p>
                <p className="text-foreground/60 text-sm italic border-l-2 border-primary/30 pl-4">
                  L'attribution de ces bourses ne se fait qu'une fois le dossier de candidature accepté.
                </p>
              </div>

              <div className="mt-8 flex flex-wrap gap-4">
                <Button size="lg" className="rounded-full" asChild>
                  <Link to={`/candidature?program=prepa-${program}`}>
                    <GraduationCap className="w-5 h-5 mr-2" />
                    Candidater maintenant
                  </Link>
                </Button>
                <Button size="lg" variant="outline" className="rounded-full" asChild>
                  <Link to="/contact">
                    <Mail className="w-5 h-5 mr-2" />
                    Nous contacter
                  </Link>
                </Button>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="relative"
            >
              <img 
                src={campusStudents} 
                alt="Étudiants WeiD" 
                className="rounded-3xl shadow-2xl"
              />
              <div className="absolute -bottom-6 -left-6 bg-primary text-primary-foreground p-6 rounded-2xl shadow-xl">
                <div className="flex items-center gap-3">
                  <Sparkles className="w-8 h-8" />
                  <div>
                    <div className="text-2xl font-bold">100%</div>
                    <div className="text-sm opacity-90">des boursiers accompagnés</div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Nos engagements */}
      <section className="py-20 md:py-28 bg-section-light-bg">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-3xl mx-auto mb-16"
          >
            <span className="text-primary text-sm font-semibold tracking-wider uppercase">Ce qui nous différencie</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-section-light-fg mt-4 mb-6">
              Nos <span className="text-primary">engagements</span>
            </h2>
          </motion.div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {engagements.map((engagement, index) => (
              <motion.div
                key={engagement.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="bg-white rounded-2xl p-6 border border-border hover:border-primary/30 transition-all group"
              >
                <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                  <engagement.icon className="w-7 h-7 text-primary" />
                </div>
                <h3 className="text-lg font-serif font-bold text-section-light-fg mb-2">
                  {engagement.title}
                </h3>
                <p className="text-section-light-muted text-sm leading-relaxed">
                  {engagement.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Comment ça marche */}
      <section className="py-20 md:py-28">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-3xl mx-auto mb-16"
          >
            <span className="text-primary text-sm font-semibold tracking-wider uppercase">Processus</span>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4 mb-6">
              Comment ça <span className="text-primary">marche</span> ?
            </h2>
            <p className="text-foreground/70">
              Un processus simple et transparent pour vous accompagner dans votre démarche.
            </p>
          </motion.div>

          <div className="max-w-4xl mx-auto">
            <div className="grid md:grid-cols-2 gap-6">
              {etapes.map((etape, index) => (
                <motion.div
                  key={etape.numero}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="flex gap-4 p-6 rounded-2xl bg-primary/5 border border-primary/10"
                >
                  <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center text-primary-foreground font-bold text-lg flex-shrink-0">
                    {etape.numero}
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground mb-1">{etape.titre}</h3>
                    <p className="text-foreground/60 text-sm">{etape.description}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA Contact */}
      <section className="py-20 md:py-28 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wMyI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMiIvPjwvZz48L2c+PC9zdmc+')] opacity-50" />
        <div className="absolute top-0 right-0 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
        
        <div className="container mx-auto px-6 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-3xl mx-auto"
          >
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-white mb-6">
              Des questions sur notre <span className="text-primary">programme boursiers</span> ?
            </h2>
            <p className="text-slate-300 mb-8 leading-relaxed">
              Notre équipe est à votre disposition pour répondre à toutes vos questions concernant l'aide financière et les modalités d'attribution.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Button size="lg" className="rounded-full bg-gradient-to-r from-primary to-amber-500 hover:from-primary/90 hover:to-amber-500/90" asChild>
                <Link to="/contact">
                  <Mail className="w-5 h-5 mr-2" />
                  Nous contacter
                </Link>
              </Button>
              <Button size="lg" variant="outline" className="rounded-full border-white/30 text-white hover:bg-white/10" asChild>
                <a href="mailto:contact@weid.one">
                  contact@weid.one
                  <ArrowRight className="w-4 h-4 ml-2" />
                </a>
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

export default Boursiers;
