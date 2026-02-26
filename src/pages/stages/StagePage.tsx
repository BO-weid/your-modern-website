import { useParams, Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { 
  GraduationCap, Users, Calendar, MapPin, Euro, Clock, 
  CheckCircle, ArrowRight, Trophy, Star, BookOpen, Target, Loader2
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useStageBySlug, useStageProfessors } from '@/hooks/useStages';
import { StageCheckoutButton } from '@/components/StageCheckoutButton';

const values = [
  { icon: Target, title: 'Exigence', description: 'Une formation intense, qui fait rimer rigueur de travail avec épanouissement intellectuel.' },
  { icon: Trophy, title: 'Excellence', description: 'Une connaissance fine des exigences du concours transmise par des enseignants expérimentés.' },
  { icon: Users, title: 'Émulation', description: 'Des effectifs réduits pour permettre l\'émergence de promotions soudées.' },
];

const StagePage = () => {
  const { slug } = useParams<{ slug: string }>();
  const { data: stage, isLoading, error } = useStageBySlug(slug || '');
  const { data: professors } = useStageProfessors(stage?.id || '');

  if (isLoading) {
    return (
      <main className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </main>
    );
  }

  if (error || !stage) {
    return <Navigate to="/formations/prepa-ecg/stages" replace />;
  }

  const features = Array.isArray(stage.features) ? stage.features as string[] : [];
  const benefits = Array.isArray(stage.benefits) ? stage.benefits as string[] : [];
  const priceDisplay = stage.price_on_request 
    ? 'Sur demande' 
    : stage.price_display || (stage.price_cents ? `${stage.price_cents / 100}€` : 'Non défini');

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
            <Link to="/formations/prepa-ecg/stages" className="inline-flex items-center gap-2 text-primary hover:text-primary/80 transition-colors mb-6">
              <ArrowRight className="w-4 h-4 rotate-180" />
              Retour aux stages
            </Link>
            
            <div className="flex items-center gap-4 mb-6">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-gold-light flex items-center justify-center">
                <GraduationCap className="w-8 h-8 text-background" />
              </div>
              <span className="px-4 py-2 rounded-full text-sm font-semibold bg-gradient-to-r from-primary to-gold-light text-background">
                Stage WeiD
              </span>
            </div>
            
            <h1 className="text-4xl md:text-6xl font-serif font-bold text-foreground mb-4">
              {stage.title}
            </h1>
            
            <p className="text-xl md:text-2xl text-gradient font-medium mb-6">
              {stage.subtitle}
            </p>
            
            <p className="text-lg text-foreground/70 leading-relaxed mb-8 max-w-3xl">
              {stage.description}
            </p>
            
            <div className="flex flex-wrap gap-4">
              {stage.calendly_url ? (
                <Button size="lg" className="rounded-full" asChild>
                  <a href={stage.calendly_url} target="_blank" rel="noopener noreferrer">
                    Prendre rendez-vous
                  </a>
                </Button>
              ) : (
                <Button size="lg" className="rounded-full" asChild>
                  <Link to="/contact">
                    Nous contacter
                  </Link>
                </Button>
              )}
              {stage.price_cents && !stage.price_on_request ? (
                <StageCheckoutButton stage={stage} />
              ) : (
                <Button size="lg" variant="outline" className="rounded-full" asChild>
                  <Link to="/candidature">
                    S'inscrire
                  </Link>
                </Button>
              )}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Info Cards */}
      <section className="py-12 bg-secondary/30">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="glass-card p-6 rounded-2xl text-center"
            >
              <Euro className="w-8 h-8 text-primary mx-auto mb-3" />
              <p className="text-2xl font-serif font-bold text-foreground">{priceDisplay}</p>
              <p className="text-sm text-foreground/60">Prix</p>
            </motion.div>
            
            {stage.duration && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="glass-card p-6 rounded-2xl text-center"
            >
              <Clock className="w-8 h-8 text-primary mx-auto mb-3" />
              <p className="text-2xl font-serif font-bold text-foreground">{stage.duration}</p>
              <p className="text-sm text-foreground/60">Durée</p>
            </motion.div>
            )}
            
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="glass-card p-6 rounded-2xl text-center"
            >
              <Calendar className="w-8 h-8 text-primary mx-auto mb-3" />
              <p className="text-xl font-serif font-bold text-foreground">{stage.dates_text || 'Non défini'}</p>
              <p className="text-sm text-foreground/60">Dates</p>
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 }}
              className="glass-card p-6 rounded-2xl text-center"
            >
              <MapPin className="w-8 h-8 text-primary mx-auto mb-3" />
              <p className="text-lg font-serif font-bold text-foreground">{stage.location || 'Non défini'}</p>
              <p className="text-sm text-foreground/60">Lieu</p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-20 md:py-28">
        <div className="container mx-auto px-6">
          <div className="grid md:grid-cols-3 gap-8 mb-16">
            {values.map((value, index) => (
              <motion.div
                key={value.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="glass-card p-8 rounded-2xl text-center hover-lift"
              >
                <div className="w-16 h-16 mx-auto rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                  <value.icon className="w-8 h-8 text-primary" />
                </div>
                <h3 className="text-xl font-serif font-semibold text-foreground mb-2">
                  {value.title}
                </h3>
                <p className="text-foreground/60">
                  {value.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Target Audience */}
      <section className="py-20 md:py-28 bg-secondary/30">
        <div className="container mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <span className="section-subheading">Public ciblé</span>
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4 mb-6">
                À qui s'adresse ce <span className="text-gradient">stage</span> ?
              </h2>
              <p className="text-foreground/70 leading-relaxed mb-8">
                {stage.target_audience}
              </p>
              
              {stage.calendly_url && (
                <Button className="rounded-full" asChild>
                  <a href={stage.calendly_url} target="_blank" rel="noopener noreferrer">
                    Prendre rendez-vous pour en savoir plus
                  </a>
                </Button>
              )}
            </motion.div>

            {features.length > 0 && (
              <motion.div
                initial={{ opacity: 0, x: 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
              >
                <div className="glass-card rounded-3xl p-8">
                  <h3 className="text-2xl font-serif font-semibold text-foreground mb-6">
                    Ce que comprend le stage
                  </h3>
                  <div className="space-y-4">
                    {features.map((feature, index) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, x: 20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: index * 0.1 }}
                        className="flex items-start gap-3"
                      >
                        <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                        <span className="text-foreground/80">{feature}</span>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </section>

      {/* Benefits */}
      {benefits.length > 0 && (
        <section className="py-20 md:py-28">
          <div className="container mx-auto px-6">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center max-w-3xl mx-auto mb-12"
            >
              <span className="section-subheading">Les avantages</span>
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4 mb-6">
                Pourquoi faire ce <span className="text-gradient">stage</span> ?
              </h2>
            </motion.div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
              {benefits.map((benefit, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="flex items-start gap-3 p-6 rounded-xl bg-gradient-to-r from-primary/5 to-gold/5 border border-primary/10"
                >
                  <Star className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                  <span className="text-foreground/80">{benefit}</span>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Professors */}
      {professors && professors.length > 0 && (
        <section className="py-20 md:py-28 bg-secondary/30">
          <div className="container mx-auto px-6">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="max-w-3xl mx-auto text-center"
            >
              <span className="section-subheading">Corps professoral</span>
              <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mt-4 mb-8">
                {professors.length > 1 ? 'Vos professeurs' : 'Votre professeur'}
              </h2>
              
              <div className="grid gap-6">
                {professors.map((professor) => (
                  <div key={professor.id} className="glass-card rounded-3xl p-8">
                    <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-primary/10 flex items-center justify-center overflow-hidden">
                      {professor.photo_url ? (
                        <img src={professor.photo_url} alt={professor.name} className="w-full h-full object-cover" />
                      ) : (
                        <BookOpen className="w-10 h-10 text-primary" />
                      )}
                    </div>
                    <h3 className="text-2xl font-serif font-bold text-foreground mb-4">
                      {professor.name}
                    </h3>
                    <p className="text-foreground/70 leading-relaxed italic">
                      {professor.bio}
                    </p>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="py-20 md:py-28">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="glass-card rounded-3xl p-12 text-center max-w-4xl mx-auto"
          >
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-6">
              Prêt à rejoindre le <span className="text-gradient">stage</span> ?
            </h2>
            <p className="text-foreground/70 mb-8 max-w-2xl mx-auto">
              Les places sont limitées. Réservez dès maintenant pour garantir votre place dans ce programme d'excellence.
            </p>
            <div className="flex flex-wrap gap-4 justify-center">
              {stage.calendly_url ? (
                <Button size="lg" className="rounded-full" asChild>
                  <a href={stage.calendly_url} target="_blank" rel="noopener noreferrer">
                    Prendre rendez-vous
                  </a>
                </Button>
              ) : (
                <Button size="lg" className="rounded-full" asChild>
                  <Link to="/contact">
                    Nous contacter
                  </Link>
                </Button>
              )}
              {stage.price_cents && !stage.price_on_request ? (
                <StageCheckoutButton stage={stage} variant="outline" />
              ) : (
                <Button size="lg" variant="outline" className="rounded-full" asChild>
                  <Link to="/candidature">
                    Réserver ma place
                  </Link>
                </Button>
              )}
            </div>
          </motion.div>
        </div>
      </section>

      <Footer />
    </main>
  );
};

export default StagePage;
