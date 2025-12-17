import { motion } from 'framer-motion';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { GraduationCap, ArrowRight, Calendar, Euro, Clock, MapPin, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useStages } from '@/hooks/useStages';

const StagesIndex = () => {
  const { data: stages, isLoading } = useStages();

  const activeStages = stages?.filter(s => s.status === 'active') || [];

  return (
    <main className="min-h-screen bg-background">
      <Navbar />
      
      {/* Hero Section */}
      <section className="relative pt-32 pb-20 md:pt-40 md:pb-28 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-background to-gold/5" />
        <div className="absolute top-20 right-0 w-96 h-96 bg-primary/20 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 w-72 h-72 bg-gold/20 rounded-full blur-3xl" />
        
        <div className="container mx-auto px-6 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="max-w-4xl"
          >
            <Link to="/formations/prepa-ecg" className="inline-flex items-center gap-2 text-primary hover:text-primary/80 transition-colors mb-6">
              <ArrowRight className="w-4 h-4 rotate-180" />
              Retour à la prépa ECG
            </Link>
            
            <div className="flex items-center gap-4 mb-6">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-gold-light flex items-center justify-center">
                <GraduationCap className="w-8 h-8 text-background" />
              </div>
            </div>
            
            <h1 className="text-4xl md:text-6xl font-serif font-bold text-foreground mb-6">
              Nos <span className="text-gradient">Stages</span>
            </h1>
            
            <p className="text-xl md:text-2xl text-foreground/70 leading-relaxed">
              Des programmes intensifs pour vous préparer à l'excellence. 
              Stages de pré-rentrée, accompagnement annuel et formules sur mesure.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Stages Grid */}
      <section className="py-20 md:py-28">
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
                    <div className="glass-card rounded-2xl p-8 h-full hover-lift group cursor-pointer">
                      <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center mb-6 group-hover:bg-primary/20 transition-colors">
                        <GraduationCap className="w-7 h-7 text-primary" />
                      </div>
                      
                      <h3 className="text-2xl font-serif font-bold text-foreground mb-2 group-hover:text-primary transition-colors">
                        {stage.title}
                      </h3>
                      
                      <p className="text-primary font-medium mb-4">
                        {stage.subtitle}
                      </p>
                      
                      <p className="text-foreground/60 mb-6 line-clamp-3">
                        {stage.description}
                      </p>
                      
                      <div className="space-y-2 mb-6">
                        <div className="flex items-center gap-2 text-sm text-foreground/70">
                          <Euro className="w-4 h-4 text-primary" />
                          <span>{stage.price_on_request ? 'Sur demande' : stage.price_display || (stage.price_cents ? `${stage.price_cents / 100}€` : 'Non défini')}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-foreground/70">
                          <Clock className="w-4 h-4 text-primary" />
                          <span>{stage.duration || 'Non défini'}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-foreground/70">
                          <Calendar className="w-4 h-4 text-primary" />
                          <span>{stage.dates_text || 'Non défini'}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-foreground/70">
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
                <a href="https://tally.so/r/nW2oye" target="_blank" rel="noopener noreferrer">
                  Nous contacter
                </a>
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
