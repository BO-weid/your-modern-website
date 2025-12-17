import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { motion } from 'framer-motion';
import { MapPin, Phone, Mail, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import campusStudents2 from '@/assets/campus-students-2.jpg';
import campusClassroom from '@/assets/campus-classroom.jpg';

const Contact = () => {
  return (
    <main className="min-h-screen bg-background">
      <Navbar />
      
      {/* Hero Section */}
      <section className="pt-32 pb-16 relative overflow-hidden">
        <div className="absolute inset-0">
          <img 
            src={campusStudents2} 
            alt="Étudiants WeiD" 
            className="w-full h-full object-cover opacity-20"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-background/80 via-background/90 to-background" />
        </div>
        <div className="container mx-auto px-6 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center max-w-3xl mx-auto"
          >
            <h1 className="text-4xl md:text-5xl font-serif font-bold text-foreground mb-6">
              Contactez-nous
            </h1>
            <p className="text-lg text-muted-foreground">
              Une question sur nos formations ? Prenez rendez-vous avec notre équipe ou contactez-nous directement.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Contact Content */}
      <section className="py-16">
        <div className="container mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-12">
            {/* Contact Info */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
            >
              <h2 className="text-2xl font-serif font-bold text-foreground mb-8">
                Nos coordonnées
              </h2>
              
              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center flex-shrink-0">
                    <MapPin className="text-primary" size={24} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground mb-1">Adresse</h3>
                    <p className="text-muted-foreground">
                      WeiD Education<br />
                      Paris, France
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Mail className="text-primary" size={24} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground mb-1">Email</h3>
                    <a href="mailto:contact@weid.education" className="text-primary hover:underline">
                      contact@weid.education
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Clock className="text-primary" size={24} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground mb-1">Horaires</h3>
                    <p className="text-muted-foreground">
                      Lundi - Vendredi : 9h00 - 18h00<br />
                      Samedi : Sur rendez-vous
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-10">
                <h3 className="font-semibold text-foreground mb-4">Prendre rendez-vous</h3>
                <Button size="lg" asChild>
                  <a href="https://tally.so/r/nW2oye" target="_blank" rel="noopener noreferrer">
                    Réserver un créneau
                  </a>
                </Button>
              </div>
            </motion.div>

            {/* Calendly Embed Placeholder */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              className="bg-card rounded-2xl border border-border p-8"
            >
              <h2 className="text-2xl font-serif font-bold text-foreground mb-6">
                Journées Portes Ouvertes
              </h2>
              <p className="text-muted-foreground mb-6">
                Participez à nos prochaines Journées Portes Ouvertes pour découvrir nos locaux, 
                rencontrer nos professeurs et en savoir plus sur nos formations.
              </p>
              <Button variant="nav" size="lg" className="w-full" asChild>
                <a href="https://tally.so/r/mZ8xvv" target="_blank" rel="noopener noreferrer">
                  S'inscrire aux Portes Ouvertes
                </a>
              </Button>

              <div className="mt-8 pt-8 border-t border-border">
                <h3 className="font-semibold text-foreground mb-4">Candidater</h3>
                <p className="text-muted-foreground mb-4">
                  Vous souhaitez rejoindre WeiD ? Déposez votre candidature en ligne.
                </p>
                <Button variant="outline" size="lg" className="w-full" asChild>
                  <a href="https://tally.so/r/wo2xMV" target="_blank" rel="noopener noreferrer">
                    Télécharger la brochure
                  </a>
                </Button>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
};

export default Contact;
