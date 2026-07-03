import { motion } from 'framer-motion';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { PageHero } from '@/components/PageHero';
import { PrepaECGSubNav } from '@/components/FormationSubNav';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useStages } from '@/hooks/useStages';
import { StageCard } from '@/components/StageCard';
import { useDocumentHead } from '@/hooks/useDocumentHead';
import { STAGES_INDEX_SEO } from '@/data/stagesSeo';
import heroImage1 from '@/assets/travail/groupe-travail-documents.jpg';
import heroImage2 from '@/assets/travail/groupe-insep-travail.jpg';
import heroImage3 from '@/assets/travail/coaching-individuel-2.jpg';

// URL publique du site Ascension (la bannière y renvoie).
const ASCENSION_URL = 'https://ascension.weid.education';

// Les 3 stages de mathématiques, dans l'ordre voulu (indépendant de la BDD).
const MATHS_SLUGS = ['summer-camp', 'pre-rentree', 'maths-appliquees-2a'];

const StagesIndex = () => {
  const { data: stages, isLoading } = useStages();

  useDocumentHead(STAGES_INDEX_SEO);

  const activeStages = stages?.filter((s) => s.status === 'active') || [];
  const bySlug = (slug: string) => activeStages.find((s) => s.slug === slug);

  // 1. Les stages de maths (ordre explicite). 2. Le suivi annuel.
  // La bannière Ascension remplace l'ancienne carte « weid-ascension ».
  const mathsStages = MATHS_SLUGS.map(bySlug).filter(Boolean) as typeof activeStages;
  const suiviStage = bySlug('suivi-annuel');
  const knownSlugs = new Set([...MATHS_SLUGS, 'suivi-annuel', 'weid-ascension']);
  const otherStages = activeStages.filter((s) => !knownSlugs.has(s.slug));

  return (
    <main className="min-h-screen bg-background">
      <Navbar />

      {/* Hero Section */}
      <PageHero
        images={[heroImage1, heroImage2, heroImage3]}
        breadcrumb={{ label: 'Retour à la prépa ECG', href: '/formations/prepa-ecg' }}
        title="Nos"
        titleHighlight="Stages"
        subtitle="Des programmes intensifs pour vous préparer à l'excellence."
        description="Stages de pré-rentrée, accompagnement annuel et formules sur mesure."
        minHeight="min-h-[50vh]"
        overlayOpacity={45}
      />

      <PrepaECGSubNav />

      {isLoading ? (
        <section className="py-20 md:py-28 bg-white">
          <div className="flex items-center justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        </section>
      ) : (
        <>
          {/* 1. LES STAGES DE MATHÉMATIQUES */}
          <section className="pt-20 md:pt-28 pb-14 bg-white">
            <div className="container mx-auto px-6">
              <div className="max-w-3xl mb-10 md:mb-14">
                <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary mb-3">
                  Se préparer en mathématiques
                </p>
                <h2 className="text-3xl md:text-4xl font-serif font-bold text-navy mb-4">
                  Nos stages de <span className="text-gradient">mathématiques</span>
                </h2>
                <p className="text-navy/70 text-lg">
                  Trois formats pour arriver — et rester — au niveau en maths&nbsp;:
                  le Summer Camp avant la prépa, la pré-rentrée en visio, et la remise
                  à niveau en maths appliquées entre la 1ʳᵉ et la 2ᵉ année.
                </p>
              </div>

              {mathsStages.length + otherStages.length === 0 ? (
                <div className="text-center py-10 text-foreground/60">
                  Aucun stage disponible pour le moment.
                </div>
              ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {mathsStages.map((stage, index) => (
                    <StageCard key={stage.id} stage={stage} index={index} />
                  ))}
                  {otherStages.map((stage, index) => (
                    <StageCard key={stage.id} stage={stage} index={index} />
                  ))}
                </div>
              )}
            </div>
          </section>

          {/* 2. LA PRÉPA COMPLÉMENTAIRE EN LIGNE (bannière → site Ascension) */}
          <section className="pb-14 bg-white">
            <div className="container mx-auto px-6">
              <div className="max-w-3xl mb-10 md:mb-12">
                <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary mb-3">
                  Une fois en prépa
                </p>
                <h2 className="text-3xl md:text-4xl font-serif font-bold text-navy mb-4">
                  La prépa complémentaire <span className="text-gradient">en ligne</span>
                </h2>
                <p className="text-navy/70 text-lg">
                  Tout au long de l&apos;année, WeiD Ascension vous accompagne pour
                  viser plus haut&nbsp;: cours en direct, méthode et suivi
                  personnalisé — avec des temps forts en présentiel.
                </p>
              </div>

              <motion.a
                href={ASCENSION_URL}
                target="_blank"
                rel="noopener noreferrer"
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="group relative flex min-h-[300px] items-center overflow-hidden rounded-2xl shadow-xl md:min-h-[340px]"
              >
                <img
                  src="/ascension/brand/hero-montagne.jpg"
                  alt=""
                  aria-hidden="true"
                  className="absolute inset-0 h-full w-full object-cover object-[65%_center] transition-transform duration-500 group-hover:scale-105"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-r from-navy-deep via-navy/85 to-navy/25"
                />
                <div className="relative z-10 max-w-2xl px-8 py-10 text-cream md:px-14 md:py-12">
                  <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-orange-light">
                    Pour les 2ᵉ années &amp; khûbes
                  </p>
                  <h2 className="font-serif text-3xl font-bold leading-tight md:text-4xl">
                    WeiD Ascension
                  </h2>
                  <p className="mt-3 max-w-xl text-cream/85 md:text-lg">
                    Le site complet&nbsp;: cours en direct, méthode, suivi
                    personnalisé et communauté. Découvrez-le en un clic.
                  </p>
                  <span className="mt-6 inline-flex items-center gap-2 rounded-full bg-orange px-6 py-3 text-sm font-semibold text-navy transition-colors group-hover:bg-orange-light">
                    Découvrir le site Ascension
                    <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">
                      &rarr;
                    </span>
                  </span>
                </div>
              </motion.a>
            </div>
          </section>

          {/* 3. LE SUIVI ANNUEL */}
          {suiviStage && (
            <section className="pb-20 md:pb-28 bg-white">
              <div className="container mx-auto px-6">
                <div className="max-w-3xl mb-10">
                  <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary mb-3">
                    Toute l&apos;année
                  </p>
                  <h2 className="text-3xl md:text-4xl font-serif font-bold text-navy mb-4">
                    Le suivi tout au long de l&apos;année
                  </h2>
                  <p className="text-navy/70 text-lg">
                    Un accompagnement continu, pour avancer avec méthode du lycée
                    jusqu&apos;au concours.
                  </p>
                </div>
                <div className="max-w-sm">
                  <StageCard stage={suiviStage} index={0} />
                </div>
              </div>
            </section>
          )}
        </>
      )}

      {/* CTA */}
      <section className="py-20 md:py-28 bg-secondary/30">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center max-w-3xl mx-auto"
          >
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-6">
              Une question sur nos <span className="text-gradient">stages</span> ?
            </h2>
            <p className="text-foreground/70 mb-8">
              Notre équipe est à votre disposition pour vous accompagner dans le choix du programme adapté à vos besoins.
            </p>
            <div className="flex flex-wrap gap-4 justify-center">
              <Button size="lg" className="rounded-full" asChild>
                <a href="https://calendly.com/simon-chaussende/rdv" target="_blank" rel="noopener noreferrer">
                  Prendre rendez-vous
                </a>
              </Button>
              <Button size="lg" variant="outline" className="rounded-full" asChild>
                <Link to="/contact">
                  Nous contacter
                </Link>
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      <Footer />
    </main>
  );
};

export default StagesIndex;
