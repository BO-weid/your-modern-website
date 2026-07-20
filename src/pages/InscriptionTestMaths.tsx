import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { SEOHead } from '@/components/SEOHead';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { CheckCircle, Calendar, Clock, MapPin } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

const InscriptionTestMaths = () => {
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    program: '',
    sessionId: '',
  });

  const { data: sessions } = useQuery({
    queryKey: ['math-test-sessions-public'],
    queryFn: async () => {
      const { data, error } = await (supabase
        .from('math_test_sessions')
        .select('*')
        .eq('is_active', true)
        .gte('date_session', new Date().toISOString())
        .order('date_session') as any);
      if (error) throw error;
      return data as Array<{
        id: string;
        date_session: string;
        duree_minutes: number;
        lieu: string;
        max_participants: number | null;
      }>;
    },
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.sessionId || !formData.program) {
      toast.error('Veuillez sélectionner une session et un programme');
      return;
    }
    setIsSubmitting(true);
    try {
      const { error } = await (supabase.from('math_test_inscriptions') as any).insert({
        session_id: formData.sessionId,
        first_name: formData.firstName,
        last_name: formData.lastName,
        email: formData.email,
        phone: formData.phone || null,
        program: formData.program,
      });
      if (error) throw error;
      setSubmitted(true);
    } catch {
      toast.error("Une erreur est survenue. Veuillez réessayer.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submitted) {
    const selectedSession = sessions?.find(s => s.id === formData.sessionId);
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <SEOHead title="Inscription confirmée — Test de mathématiques" description="Votre inscription au test de mathématiques est confirmée." />
        <Card className="max-w-lg w-full text-center">
          <CardContent className="pt-8 pb-8 space-y-4">
            <CheckCircle className="h-16 w-16 text-emerald-500 mx-auto" />
            <h1 className="text-2xl font-serif font-bold text-foreground">Inscription confirmée</h1>
            <p className="text-muted-foreground">
              Merci {formData.firstName}, votre inscription au test de mathématiques est confirmée.
            </p>
            {selectedSession && (
              <div className="bg-muted/50 rounded-lg p-4 text-sm space-y-2 text-left">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-primary" />
                  <span>{format(new Date(selectedSession.date_session), "EEEE d MMMM yyyy 'à' HH'h'mm", { locale: fr })}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-primary" />
                  <span>Durée : {selectedSession.duree_minutes} minutes</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-primary" />
                  <span>{selectedSession.lieu}</span>
                </div>
              </div>
            )}
            <p className="text-xs text-muted-foreground">
              Vous recevrez un email de confirmation avec les détails pratiques.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <SEOHead title="Inscription au test de mathématiques — WeiD, prépa privée" description="Inscrivez-vous à une session du test de mathématiques, étape obligatoire du processus de candidature à WeiD Prépa ECG et MPSI." />
      <div className="max-w-2xl mx-auto px-4 py-16">
        <div className="text-center mb-10">
          <h1 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-3">
            Test de mathématiques
          </h1>
          <p className="text-muted-foreground max-w-xl mx-auto">
            Le test de mathématiques est une étape obligatoire du processus de candidature 
            à WeiD Prépa ECG et WeiD Prépa MPSI. Choisissez votre session et inscrivez-vous ci-dessous.
          </p>
        </div>

        {/* Sessions disponibles */}
        {sessions && sessions.length > 0 && (
          <div className="grid gap-3 mb-8">
            {sessions.map((session) => (
              <div
                key={session.id}
                onClick={() => setFormData(prev => ({ ...prev, sessionId: session.id }))}
                className={`flex items-center gap-4 p-4 rounded-lg border cursor-pointer transition-all ${
                  formData.sessionId === session.id
                    ? 'border-primary bg-primary/5 ring-1 ring-primary'
                    : 'border-border hover:border-primary/50'
                }`}
              >
                <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center shrink-0 ${
                  formData.sessionId === session.id ? 'border-primary' : 'border-muted-foreground/30'
                }`}>
                  {formData.sessionId === session.id && (
                    <div className="w-2 h-2 rounded-full bg-primary" />
                  )}
                </div>
                <div className="flex-1">
                  <p className="font-medium text-foreground">
                    {format(new Date(session.date_session), "EEEE d MMMM yyyy", { locale: fr })}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {format(new Date(session.date_session), "HH'h'mm", { locale: fr })} — Durée : {session.duree_minutes} min
                  </p>
                </div>
                <MapPin className="h-4 w-4 text-muted-foreground shrink-0" />
              </div>
            ))}
          </div>
        )}

        {sessions && sessions.length === 0 && (
          <Card className="mb-8">
            <CardContent className="py-8 text-center text-muted-foreground">
              Aucune session n'est disponible pour le moment. Veuillez revenir ultérieurement.
            </CardContent>
          </Card>
        )}

        {/* Formulaire */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-serif">Vos informations</CardTitle>
            <CardDescription>Remplissez le formulaire pour vous inscrire à la session sélectionnée.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="firstName">Prénom *</Label>
                  <Input
                    id="firstName"
                    required
                    value={formData.firstName}
                    onChange={e => setFormData(p => ({ ...p, firstName: e.target.value }))}
                  />
                </div>
                <div>
                  <Label htmlFor="lastName">Nom *</Label>
                  <Input
                    id="lastName"
                    required
                    value={formData.lastName}
                    onChange={e => setFormData(p => ({ ...p, lastName: e.target.value }))}
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="email">Email *</Label>
                <Input
                  id="email"
                  type="email"
                  required
                  value={formData.email}
                  onChange={e => setFormData(p => ({ ...p, email: e.target.value }))}
                />
              </div>
              <div>
                <Label htmlFor="phone">Téléphone</Label>
                <Input
                  id="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={e => setFormData(p => ({ ...p, phone: e.target.value }))}
                />
              </div>
              <div>
                <Label>Programme *</Label>
                <Select value={formData.program} onValueChange={v => setFormData(p => ({ ...p, program: v }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Choisir un programme" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="prepa-ecg">WeiD Prépa ECG</SelectItem>
                    <SelectItem value="prepa-mpsi">WeiD Prépa MPSI</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button type="submit" className="w-full" size="lg" disabled={isSubmitting || !formData.sessionId}>
                {isSubmitting ? 'Inscription en cours...' : "S'inscrire au test"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <p className="text-xs text-muted-foreground text-center mt-6">
          Campus WeiD — 67 avenue Raymond Poincaré, 75016 Paris
        </p>
      </div>
    </div>
  );
};

export default InscriptionTestMaths;
