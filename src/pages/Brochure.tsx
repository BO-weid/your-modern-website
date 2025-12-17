import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import BrochureRequestForm from '@/components/BrochureRequestForm';
import { useSearchParams } from 'react-router-dom';

const Brochure = () => {
  const [searchParams] = useSearchParams();
  const defaultProgram = searchParams.get('program') || '';

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="pt-24 pb-16">
        <div className="container max-w-xl mx-auto px-4">
          <div className="text-center mb-8">
            <h1 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-4">
              Téléchargez notre brochure
            </h1>
            <p className="text-muted-foreground">
              Découvrez nos programmes d'excellence et notre pédagogie unique.
            </p>
          </div>

          <BrochureRequestForm defaultProgram={defaultProgram} />
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Brochure;
