import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';
import { Calendar, Mail, Phone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import campusStudents1 from '@/assets/campus-students-1.jpg';

export const CTASection = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: '-100px' });

  return (
    <section className="py-24 md:py-32 relative overflow-hidden" ref={ref}>
      {/* Background Image */}
      <div className="absolute inset-0">
        <img 
          src={campusStudents1} 
          alt="Étudiants WeiD" 
          className="w-full h-full object-cover opacity-15"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background via-background/90 to-background" />
      </div>
      {/* Background Effects */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
      </div>

      <div className="container mx-auto px-6 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.8 }}
          className="max-w-4xl mx-auto text-center"
        >
          <span className="section-subheading">Prêt à nous rejoindre ?</span>
          <h2 className="section-heading mt-4 mb-6">
            Construisons ensemble<br />
            <span className="text-gradient">votre avenir</span>
          </h2>
          <p className="text-lg text-foreground/70 mb-12 max-w-2xl mx-auto">
            Participez à nos Journées Portes Ouvertes ou prenez rendez-vous 
            pour découvrir notre approche unique de l'enseignement.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
            <Button variant="hero" size="xl" className="gap-3" asChild>
              <Link to="/portes-ouvertes">
                <Calendar className="w-5 h-5" />
                Journées Portes Ouvertes
              </Link>
            </Button>
            <Button variant="heroOutline" size="xl" className="gap-3" asChild>
              <Link to="/contact">
                <Mail className="w-5 h-5" />
                Nous contacter
              </Link>
            </Button>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <motion.a
              href="mailto:contact@weid.education"
              initial={{ opacity: 0, y: 20 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="glass-card rounded-2xl p-6 text-center hover-lift cursor-pointer"
            >
              <div className="w-12 h-12 mx-auto rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                <Mail className="w-6 h-6 text-primary" />
              </div>
              <h3 className="font-semibold text-foreground mb-2">Email</h3>
              <p className="text-foreground/60">contact@weid.education</p>
            </motion.a>

            <motion.a
              href="tel:+33756846757"
              initial={{ opacity: 0, y: 20 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="glass-card rounded-2xl p-6 text-center hover-lift cursor-pointer"
            >
              <div className="w-12 h-12 mx-auto rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                <Phone className="w-6 h-6 text-primary" />
              </div>
              <h3 className="font-semibold text-foreground mb-2">Téléphone</h3>
              <p className="text-foreground/60">+33 (0) 7 56 84 67 57</p>
            </motion.a>

            <motion.a
              href="https://calendly.com/simon-chaussende/rdv"
              target="_blank"
              rel="noopener noreferrer"
              initial={{ opacity: 0, y: 20 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: 0.5 }}
              className="glass-card rounded-2xl p-6 text-center hover-lift cursor-pointer sm:col-span-2 lg:col-span-1"
            >
              <div className="w-12 h-12 mx-auto rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                <Calendar className="w-6 h-6 text-primary" />
              </div>
              <h3 className="font-semibold text-foreground mb-2">Rendez-vous</h3>
              <p className="text-foreground/60">Réservez un créneau</p>
            </motion.a>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
