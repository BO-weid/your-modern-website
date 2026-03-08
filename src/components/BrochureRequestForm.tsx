import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Loader2, CheckCircle, BookOpen } from 'lucide-react';

// Mapping programme -> fichier brochure (synchronisé avec l'Edge Function)
const BROCHURE_FILES: Record<string, string> = {
  'prepa-ecg': 'brochure-prepa-ecg.pdf',
  'school-talents': 'Brochure_WeiD_School_Talents.pdf',
  'prepa-scientifique': 'brochure-prepa-scientifique.pdf',
  'programme-officiel-mpsi': 'programme-officiel-mpsi.pdf',
  'programme-officiel-ecg': 'programme-officiel-ecg.pdf',
  'comparatif-sportifs': 'comparatif-formations-sportifs.pdf',
  'summer-camp': 'PLAQUETTE_SUMMERCAMP_WEID.pdf',
};

// URL de base des brochures sur le même domaine (évite les blocages navigateur/extension)
const STORAGE_URL = '/brochures';

const getBrochureUrl = (filename: string) => {
  const url = `${STORAGE_URL}/${encodeURIComponent(filename)}`;
  const token = new URLSearchParams(window.location.search).get('__lovable_token');
  return token ? `${url}?__lovable_token=${encodeURIComponent(token)}` : url;
};

const programs = [
  { value: 'prepa-ecg', label: 'Brochure Prépa ECG' },
  { value: 'programme-officiel-ecg', label: 'Programme officiel ECG' },
  { value: 'programme-officiel-mpsi', label: 'Programme officiel MPSI' },
  { value: 'school-talents', label: 'Brochure WeiD School Talents' },
  { value: 'prepa-scientifique', label: 'Brochure Prépa Scientifique' },
  { value: 'comparatif-sportifs', label: 'Comparatif formations sportifs de haut niveau' },
];

interface BrochureRequestFormProps {
  defaultProgram?: string;
  className?: string;
}

const BrochureRequestForm = ({ defaultProgram, className }: BrochureRequestFormProps) => {
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    comments: '',
    program: defaultProgram || '',
  });
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.firstName || !formData.lastName || !formData.email || !formData.phone || !formData.program) {
      toast({
        title: 'Erreur',
        description: 'Veuillez remplir tous les champs obligatoires',
        variant: 'destructive',
      });
      return;
    }

    setIsLoading(true);

    // Ouvrir le PDF de manière synchrone AVANT l'appel async pour éviter le blocage popup
    const filename = BROCHURE_FILES[formData.program];
    const pdfUrl = filename ? getBrochureUrl(filename) : null;
    let pdfWindow: Window | null = null;
    if (pdfUrl) {
      pdfWindow = window.open('about:blank', '_blank');
    }

    try {
      const { data, error } = await supabase.functions.invoke('send-brochure', {
        body: {
          first_name: formData.firstName,
          last_name: formData.lastName,
          email: formData.email,
          phone: formData.phone,
          comments: formData.comments,
          program: formData.program,
        },
      });

      if (error) throw error;

      // Priorité: nouvel onglet ; fallback: même onglet si popup bloquée
      if (pdfUrl) {
        if (pdfWindow) {
          pdfWindow.location.href = pdfUrl;
        } else {
          window.location.assign(pdfUrl);
        }
      }

      setIsSuccess(true);
      toast({
        title: 'Brochure envoyée !',
        description: 'Vous recevrez la brochure par email dans quelques instants.',
      });
    } catch (error: any) {
      console.error('Error sending brochure:', error);
      // Fermer la fenêtre pré-ouverte en cas d'erreur
      if (pdfWindow) pdfWindow.close();
      toast({
        title: 'Erreur',
        description: error.message || 'Une erreur est survenue lors de l\'envoi de la brochure',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (isSuccess) {
    const successFilename = BROCHURE_FILES[formData.program];
    const pdfUrl = successFilename ? getBrochureUrl(successFilename) : null;

    return (
      <div className={`bg-card border border-border rounded-xl p-8 text-center ${className}`}>
        <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
          <CheckCircle className="h-8 w-8 text-green-500" />
        </div>
        <h3 className="text-xl font-serif font-semibold text-foreground mb-2">
          Brochure envoyée !
        </h3>
        <p className="text-muted-foreground mb-4">
          Consultez votre boîte mail pour télécharger la brochure.
        </p>
        {pdfUrl && (
          <Button
            asChild
            className="mb-3 w-full sm:w-auto"
          >
            <a href={pdfUrl} target="_blank" rel="noopener noreferrer">
              Télécharger la brochure
            </a>
          </Button>
        )}
        <div>
          <Button
            variant="outline"
            onClick={() => {
              setIsSuccess(false);
              setFormData({ firstName: '', lastName: '', email: '', phone: '', comments: '', program: defaultProgram || '' });
            }}
          >
            Demander une autre brochure
          </Button>
        </div>
      </div>
    );
  }

  const isProgrammeOfficiel = formData.program?.includes('programme-officiel') || defaultProgram?.includes('programme-officiel');
  const title = isProgrammeOfficiel ? 'Recevoir le programme officiel' : 'Recevoir la brochure';
  const subtitle = isProgrammeOfficiel ? 'Document officiel du Ministère' : 'Gratuit et sans engagement';

  return (
    <div className={`bg-card border border-border rounded-xl p-6 md:p-8 ${className}`}>
      <div className="flex items-center gap-3 mb-6">
        <div className="w-12 h-12 bg-primary/20 rounded-lg flex items-center justify-center">
          <BookOpen className="h-6 w-6 text-primary" />
        </div>
        <div>
          <h3 className="text-xl font-serif font-semibold text-foreground">
            {title}
          </h3>
          <p className="text-sm text-muted-foreground">
            {subtitle}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="firstName">Prénom *</Label>
            <Input
              id="firstName"
              value={formData.firstName}
              onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
              placeholder="Votre prénom"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="lastName">Nom *</Label>
            <Input
              id="lastName"
              value={formData.lastName}
              onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
              placeholder="Votre nom"
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email *</Label>
            <Input
              id="email"
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              placeholder="votre@email.com"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="phone">Téléphone *</Label>
            <Input
              id="phone"
              type="tel"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              placeholder="06 12 34 56 78"
              required
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="program">Formation *</Label>
          <Select
            value={formData.program}
            onValueChange={(value) => setFormData({ ...formData, program: value })}
          >
            <SelectTrigger>
              <SelectValue placeholder="Sélectionnez une formation" />
            </SelectTrigger>
            <SelectContent>
              {programs.map((program) => (
                <SelectItem key={program.value} value={program.value}>
                  {program.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="comments">Commentaires (optionnel)</Label>
          <Textarea
            id="comments"
            value={formData.comments}
            onChange={(e) => setFormData({ ...formData, comments: e.target.value })}
            placeholder="Avez-vous des questions ou des précisions à apporter ?"
            rows={3}
          />
        </div>

        <Button type="submit" className="w-full" disabled={isLoading}>
          {isLoading ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Envoi en cours...
            </>
          ) : (
            'Recevoir la brochure'
          )}
        </Button>

        <p className="text-xs text-muted-foreground text-center">
          En soumettant ce formulaire, vous acceptez de recevoir des informations de WeiD.
        </p>
      </form>
    </div>
  );
};

export default BrochureRequestForm;
