import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { JPOBanner } from '@/components/JPOBanner';
import { PrepaSciSubNav } from '@/components/FormationSubNav';
import { ProgrammeOfficielCTA } from '@/components/ProgrammeOfficielCTA';
import { motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useDocumentHead } from '@/hooks/useDocumentHead';

const PrepaMPSIProgrammeOfficiel = () => {
  useDocumentHead({
    title: "Programme officiel MPSI — prépa scientifique | WeiD Education",
    description: "Consultez le programme officiel de la filière MPSI préparé à WeiD Education, prépa scientifique à Paris 16e. Téléchargez le détail des attendus du ministère par matière.",
    canonicalUrl: "https://weid.education/formations/prepa-scientifique/programme-officiel",
  });

  return (
    <main className="min-h-screen bg-background">
      <Navbar />
      <JPOBanner />
      <PrepaSciSubNav />
      
      <section className="py-16 md:py-24">
        <div className="container mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <Button variant="ghost" className="text-foreground/70 hover:text-foreground" asChild>
              <Link to="/formations/prepa-mpsi">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Retour à la prépa Scientifique
              </Link>
            </Button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="max-w-4xl mx-auto"
          >
            <ProgrammeOfficielCTA variant="default" program="mpsi" />
          </motion.div>
        </div>
      </section>

      <Footer />
    </main>
  );
};

export default PrepaMPSIProgrammeOfficiel;
