import { motion } from 'framer-motion';
import { GraduationCap, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';

export const SchoolTalentsCTA = () => {
  return (
    <section className="py-20 md:py-28 bg-muted/30">
      <div className="container mx-auto px-4 md:px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="max-w-3xl mx-auto text-center"
        >
          <GraduationCap className="w-16 h-16 text-primary mx-auto mb-6" />
          <h2 className="text-3xl md:text-4xl font-bold mb-6 text-foreground">
            Prêt à rejoindre WeiD School Talents ?
          </h2>
          <p className="text-lg text-foreground/70 mb-8">
            Déposez votre candidature dès maintenant et commencez votre parcours vers l'excellence.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button asChild size="lg" className="gap-2">
              <Link to="/candidature?program=school-talents">
                Candidater
                <ArrowRight className="w-5 h-5" />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link to="/formations/weid-school-talents/admission#bourses">
                En savoir plus sur les bourses
              </Link>
            </Button>
          </div>
        </motion.div>
      </div>
    </section>
  );
};
