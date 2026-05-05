import { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { CheckCircle2, ArrowRight, Calendar, BookOpen } from 'lucide-react';
import { trackCompleteRegistration } from '@/hooks/useMetaPixel';
import { Footer } from '@/components/Footer';

const WeidPrepaThankYou = () => {
  useEffect(() => {
    // Track completion
    trackCompleteRegistration({
      programName: 'WeiD Prépa',
      landingPageSlug: 'weid-prepa',
      value: 0,
    });
  }, []);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <main className="flex-1 flex items-center justify-center py-20">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="max-w-lg mx-auto text-center"
          >
            <div className="w-16 h-16 bg-green-100 dark:bg-green-950 rounded-full flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="w-8 h-8 text-green-600" />
            </div>

            <h1 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-4">
              Brochure envoyée !
            </h1>
            <p className="text-lg text-muted-foreground mb-8">
              Consultez votre boîte mail — vous recevrez le programme détaillé dans les prochaines minutes.
              Pensez à vérifier vos spams.
            </p>

            <div className="bg-card border border-border rounded-xl p-6 mb-8 text-left">
              <p className="text-sm font-semibold text-foreground mb-4">Et maintenant ?</p>
              <ul className="space-y-3">
                <li className="flex items-start gap-3 text-sm text-muted-foreground">
                  <Calendar className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                  <span>Inscrivez-vous à une <a href="/portes-ouvertes" className="text-primary font-medium hover:underline">Journée Portes Ouvertes</a> pour visiter le campus</span>
                </li>
                <li className="flex items-start gap-3 text-sm text-muted-foreground">
                  <BookOpen className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                  <span>Venez <a href="/assister-cours" className="text-primary font-medium hover:underline">assister à un cours</a> pour découvrir la méthode WeiD</span>
                </li>
              </ul>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button size="lg" className="rounded-full" asChild>
                <a href="/portes-ouvertes">
                  Réserver une JPO
                  <ArrowRight className="w-4 h-4 ml-2" />
                </a>
              </Button>
              <Button variant="outline" size="lg" className="rounded-full" asChild>
                <a href="/candidature">Déposer une candidature</a>
              </Button>
            </div>
          </motion.div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default WeidPrepaThankYou;
