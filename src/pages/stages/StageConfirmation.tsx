import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { CheckCircle, Calendar, Download, Mail, ArrowLeft, Clock, MapPin, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { supabase } from '@/integrations/supabase/client';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';

interface EnrollmentDetails {
  id: string;
  stage: {
    title: string;
    subtitle: string;
    dates_text: string;
    location: string;
    address: string;
    calendly_url: string | null;
    duration: string;
  };
  contact: {
    first_name: string;
    last_name: string;
    email: string;
  };
  amount_paid_cents: number;
  invoice_url: string | null;
  paid_at: string;
}

const StageConfirmation = () => {
  const [searchParams] = useSearchParams();
  const enrollmentId = searchParams.get('enrollment_id');
  const [enrollment, setEnrollment] = useState<EnrollmentDetails | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchEnrollment = async () => {
      if (!enrollmentId) {
        setError('Aucune inscription trouvée');
        setIsLoading(false);
        return;
      }

      const { data, error: fetchError } = await supabase
        .from('stage_enrollments')
        .select(`
          id,
          amount_paid_cents,
          invoice_url,
          paid_at,
          stage:stages(title, subtitle, dates_text, location, address, calendly_url, duration),
          contact:contacts(first_name, last_name, email)
        `)
        .eq('id', enrollmentId)
        .single();

      if (fetchError || !data) {
        setError('Impossible de charger les détails de l\'inscription');
        setIsLoading(false);
        return;
      }

      setEnrollment(data as unknown as EnrollmentDetails);
      setIsLoading(false);
    };

    fetchEnrollment();
  }, [enrollmentId]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error || !enrollment) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="container mx-auto px-4 py-20">
          <Card className="max-w-lg mx-auto">
            <CardContent className="pt-6 text-center">
              <p className="text-destructive mb-4">{error || 'Erreur inconnue'}</p>
              <Button asChild>
                <Link to="/formations/prepa-ecg/stages">Retour aux stages</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
        <Footer />
      </div>
    );
  }

  const calendlyUrl = enrollment.stage.calendly_url || 'https://calendly.com/weid-prepa/rendez-vous-stage';

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="container mx-auto px-4 py-12 md:py-20">
        <div className="max-w-3xl mx-auto space-y-8">
          {/* Success Header */}
          <div className="text-center space-y-4">
            <div className="w-20 h-20 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle className="w-12 h-12 text-green-600" />
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-foreground">
              Inscription confirmée !
            </h1>
            <p className="text-lg text-muted-foreground">
              Merci {enrollment.contact.first_name}, votre inscription au stage a été validée avec succès.
            </p>
          </div>

          {/* Enrollment Details */}
          <Card>
            <CardHeader>
              <CardTitle>Détails de votre inscription</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-secondary/50 rounded-lg p-4">
                <h3 className="font-semibold text-lg">{enrollment.stage.title}</h3>
                {enrollment.stage.subtitle && (
                  <p className="text-muted-foreground">{enrollment.stage.subtitle}</p>
                )}
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="flex items-start gap-3">
                  <Calendar className="w-5 h-5 text-primary mt-0.5" />
                  <div>
                    <p className="font-medium">Dates</p>
                    <p className="text-sm text-muted-foreground">{enrollment.stage.dates_text}</p>
                  </div>
                </div>

                {enrollment.stage.duration && (
                  <div className="flex items-start gap-3">
                    <Clock className="w-5 h-5 text-primary mt-0.5" />
                    <div>
                      <p className="font-medium">Durée</p>
                      <p className="text-sm text-muted-foreground">{enrollment.stage.duration}</p>
                    </div>
                  </div>
                )}

                {enrollment.stage.location && (
                  <div className="flex items-start gap-3">
                    <MapPin className="w-5 h-5 text-primary mt-0.5" />
                    <div>
                      <p className="font-medium">Lieu</p>
                      <p className="text-sm text-muted-foreground">
                        {enrollment.stage.location}
                        {enrollment.stage.address && <><br />{enrollment.stage.address}</>}
                      </p>
                    </div>
                  </div>
                )}

                <div className="flex items-start gap-3">
                  <Mail className="w-5 h-5 text-primary mt-0.5" />
                  <div>
                    <p className="font-medium">Email</p>
                    <p className="text-sm text-muted-foreground">{enrollment.contact.email}</p>
                  </div>
                </div>
              </div>

              {enrollment.amount_paid_cents && (
                <div className="border-t pt-4 flex justify-between items-center">
                  <span className="font-medium">Montant payé</span>
                  <span className="text-lg font-bold text-primary">
                    {(enrollment.amount_paid_cents / 100).toFixed(2)} €
                  </span>
                </div>
              )}

              {enrollment.invoice_url && (
                <Button variant="outline" className="w-full" asChild>
                  <a href={enrollment.invoice_url} target="_blank" rel="noopener noreferrer">
                    <Download className="w-4 h-4 mr-2" />
                    Télécharger la facture
                  </a>
                </Button>
              )}
            </CardContent>
          </Card>

          {/* Calendly Booking */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-primary" />
                Prendre rendez-vous
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-muted-foreground">
                Pour préparer au mieux votre stage, nous vous invitons à prendre rendez-vous 
                avec notre équipe pédagogique. Ce rendez-vous permettra de :
              </p>
              <ul className="list-disc list-inside space-y-1 text-muted-foreground text-sm">
                <li>Faire connaissance et évaluer votre niveau</li>
                <li>Définir vos objectifs pour le stage</li>
                <li>Répondre à toutes vos questions</li>
              </ul>
              
              {/* Calendly Embed */}
              <div className="bg-secondary/30 rounded-lg overflow-hidden">
                <iframe
                  src={`${calendlyUrl}?embed_domain=${window.location.hostname}&embed_type=Inline&hide_gdpr_banner=1&primary_color=0f766e`}
                  width="100%"
                  height="650"
                  frameBorder="0"
                  title="Prendre rendez-vous"
                  className="min-w-[320px]"
                />
              </div>
            </CardContent>
          </Card>

          {/* Next Steps */}
          <Card>
            <CardHeader>
              <CardTitle>Prochaines étapes</CardTitle>
            </CardHeader>
            <CardContent>
              <ol className="list-decimal list-inside space-y-3 text-muted-foreground">
                <li>
                  <span className="font-medium text-foreground">Email de confirmation</span>
                  <p className="text-sm ml-5">Vous allez recevoir un email de confirmation à {enrollment.contact.email}</p>
                </li>
                <li>
                  <span className="font-medium text-foreground">Prenez rendez-vous</span>
                  <p className="text-sm ml-5">Utilisez le calendrier ci-dessus pour planifier un entretien préalable</p>
                </li>
                <li>
                  <span className="font-medium text-foreground">Préparez-vous</span>
                  <p className="text-sm ml-5">Nous vous enverrons les informations pratiques quelques jours avant le stage</p>
                </li>
              </ol>
            </CardContent>
          </Card>

          {/* Back Button */}
          <div className="text-center">
            <Button variant="outline" asChild>
              <Link to="/formations/prepa-ecg/stages">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Retour aux stages
              </Link>
            </Button>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default StageConfirmation;
