import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import BrochureRequestForm from '@/components/BrochureRequestForm';
import { useSearchParams } from 'react-router-dom';
import { useDocumentHead } from '@/hooks/useDocumentHead';
import weidStudentsGroup from '@/assets/weid-students-group.jpg';

const Brochure = () => {
  const [searchParams] = useSearchParams();
  const defaultProgram = searchParams.get('program') || '';

  useDocumentHead({
    title: 'Télécharger la brochure — WeiD Education',
    description: "Recevez gratuitement la brochure de WeiD Education : programmes, pédagogie, campus et modalités d'admission de nos prépas ECG, MPSI et School Talents à Paris 16e.",
    canonicalUrl: 'https://weid.education/brochure',
  });

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="relative min-h-[90vh] flex items-center pt-24 pb-16">
        {/* Background Image */}
        <div className="absolute inset-0">
          <img 
            src={weidStudentsGroup} 
            alt="Les étudiants de WeiD" 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-background/80 via-background/50 to-transparent" />
        </div>

        <div className="container max-w-xl mx-auto px-4 relative z-10">
          <div className="text-center mb-8">
            <h1 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-4">
              {defaultProgram?.includes('programme-officiel') 
                ? 'Téléchargez le programme officiel' 
                : 'Téléchargez notre brochure'}
            </h1>
            <p className="text-muted-foreground">
              {defaultProgram?.includes('programme-officiel')
                ? 'Le programme complet tel que défini par le Ministère.'
                : 'Découvrez nos programmes d\'excellence et notre pédagogie unique.'}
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
