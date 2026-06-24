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

const StagesIndex = () => {
  const { data: stages, isLoading } = useStages();

  useDocumentHead(STAGES_INDEX_SEO);

  const activeStages = stages?.filter(s => s.status === 'active') || [];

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

      {/* Stages Grid */}
      <section className="py-20 md:py-28 bg-white">
        <div className="container mx-auto px-6">
          {isLoading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
            </div>
          ) : activeStages.length === 0 ? (
            <div className="text-center py-20 text-foreground/60">
              Aucun stage disponible pour le moment.
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {activeStages.map((stage, index) => (
                <StageCard key={stage.id} stage={stage} index={index} />
              ))}
            </div>
          )}
        </div>
      </section>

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
