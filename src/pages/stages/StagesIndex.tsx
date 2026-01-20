import { motion } from 'framer-motion';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { PageHero } from '@/components/PageHero';
import { PrepaECGSubNav } from '@/components/FormationSubNav';
import { Button } from '@/components/ui/button';
import { GraduationCap, ArrowRight, Calendar, Euro, Clock, MapPin, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useStages } from '@/hooks/useStages';
import heroImage1 from '@/assets/travail/groupe-travail-documents.jpg';
import heroImage2 from '@/assets/travail/groupe-insep-travail.jpg';
import heroImage3 from '@/assets/travail/coaching-individuel-2.jpg';

const StagesIndex = () => {
  const { data: stages, isLoading } = useStages();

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
                <motion.div
                  key={stage.id}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Link to={`/formations/prepa-ecg/stages/${stage.slug}`}>
                    <div className="bg-navy-deep rounded-2xl p-8 h-full hover-lift group cursor-pointer shadow-xl border border-navy-deep/50">
                      <div className="w-14 h-14 rounded-xl bg-primary/20 flex items-center justify-center mb-6 group-hover:bg-primary/30 transition-colors">
                        <GraduationCap className="w-7 h-7 text-primary" />
                      </div>
                      
                      <h3 className="text-2xl font-serif font-bold text-white mb-2 group-hover:text-primary transition-colors">
                        {stage.title}
                      </h3>
                      
                      <p className="text-primary font-medium mb-4">
                        {stage.subtitle}
                      </p>
                      
                      <p className="text-white/70 mb-6 line-clamp-3">
                        {stage.description}
                      </p>
                      
                      <div className="space-y-2 mb-6">
                        <div className="flex items-center gap-2 text-sm text-white/80">
                          <Euro className="w-4 h-4 text-primary" />
                          <span>{stage.price_on_request ? 'Sur demande' : stage.price_display || (stage.price_cents ? `${stage.price_cents / 100}€` : 'Non défini')}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-white/80">
                          <Clock className="w-4 h-4 text-primary" />
                          <span>{stage.duration || 'Non défini'}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-white/80">
                          <Calendar className="w-4 h-4 text-primary" />
                          <span>{stage.dates_text || 'Non défini'}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-white/80">
                          <MapPin className="w-4 h-4 text-primary" />
                          <span className="truncate">{stage.location || 'Non défini'}</span>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2 text-primary font-semibold">
                        En savoir plus
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                      </div>
                    </div>
                  </Link>
                </motion.div>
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
