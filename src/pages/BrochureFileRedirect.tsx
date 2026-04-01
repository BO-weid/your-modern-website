import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { CheckCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import weidStudentsGroup from '@/assets/weid-students-group.jpg';

const BrochureFileRedirect = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="relative min-h-[90vh] flex items-center pt-24 pb-16">
        <div className="absolute inset-0">
          <img
            src={weidStudentsGroup}
            alt="Les étudiants de WeiD"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-background/80 via-background/50 to-transparent" />
        </div>

        <div className="container max-w-xl mx-auto px-4 relative z-10">
          <div className="bg-card border border-border rounded-xl p-8 text-center">
            <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="h-8 w-8 text-green-500" />
            </div>
            <h1 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-4">Brochure envoyée !</h1>
            <p className="text-muted-foreground mb-6">Consultez votre boîte mail pour télécharger la brochure.</p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button asChild variant="outline">
                <Link to="/brochure">Demander une autre brochure</Link>
              </Button>
              <Button asChild>
                <Link to="/contact">Nous contacter</Link>
              </Button>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default BrochureFileRedirect;