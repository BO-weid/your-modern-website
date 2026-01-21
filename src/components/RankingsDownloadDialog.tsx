import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Loader2, CheckCircle, Download, FileText } from 'lucide-react';

interface RankingsDownloadDialogProps {
  trigger?: React.ReactNode;
  className?: string;
}

const RankingsDownloadDialog = ({ trigger, className }: RankingsDownloadDialogProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
  });
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.firstName || !formData.lastName || !formData.email) {
      toast({
        title: 'Erreur',
        description: 'Veuillez remplir tous les champs',
        variant: 'destructive',
      });
      return;
    }

    setIsLoading(true);

    try {
      // Save contact to database
      const { error: contactError } = await supabase.from('contacts').upsert({
        first_name: formData.firstName,
        last_name: formData.lastName,
        email: formData.email,
        source: 'rankings-download',
        status: 'nouveau',
        programs_interested: ['prepa-ecg'],
      }, {
        onConflict: 'email',
        ignoreDuplicates: false,
      });

      if (contactError) {
        console.error('Error saving contact:', contactError);
      }

      // Create interaction
      const { data: contactData } = await supabase
        .from('contacts')
        .select('id')
        .eq('email', formData.email)
        .single();

      if (contactData) {
        await supabase.from('interactions').insert({
          contact_id: contactData.id,
          interaction_type: 'rankings_download',
          program: 'prepa-ecg',
          comments: 'Téléchargement des classements PDF',
        });
      }

      setIsSuccess(true);
      toast({
        title: 'Merci !',
        description: 'Votre téléchargement va commencer automatiquement.',
      });

      // Trigger download after short delay
      setTimeout(() => {
        const link = document.createElement('a');
        link.href = 'https://wvzpjqdhsriwyhzizind.supabase.co/storage/v1/object/public/brochures/classements-weid-2025.pdf';
        link.download = 'classements-weid-2025.pdf';
        link.target = '_blank';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }, 500);

    } catch (error: any) {
      console.error('Error:', error);
      toast({
        title: 'Erreur',
        description: error.message || 'Une erreur est survenue',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setIsOpen(false);
    if (isSuccess) {
      setIsSuccess(false);
      setFormData({ firstName: '', lastName: '', email: '' });
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="outline" className={className}>
            <Download className="w-4 h-4 mr-2" />
            Télécharger en PDF
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        {isSuccess ? (
          <div className="text-center py-6">
            <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="h-8 w-8 text-green-500" />
            </div>
            <DialogTitle className="text-xl font-serif mb-2">
              Téléchargement lancé !
            </DialogTitle>
            <DialogDescription className="mb-4">
              Si le téléchargement ne démarre pas automatiquement, cliquez sur le bouton ci-dessous.
            </DialogDescription>
            <div className="flex flex-col gap-3">
              <Button asChild>
                <a 
                  href="https://wvzpjqdhsriwyhzizind.supabase.co/storage/v1/object/public/brochures/classements-weid-2025.pdf"
                  download="classements-weid-2025.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Download className="w-4 h-4 mr-2" />
                  Télécharger le PDF
                </a>
              </Button>
              <Button variant="ghost" onClick={handleClose}>
                Fermer
              </Button>
            </div>
          </div>
        ) : (
          <>
            <DialogHeader>
              <div className="flex items-center gap-3 mb-2">
                <div className="w-10 h-10 bg-primary/20 rounded-lg flex items-center justify-center">
                  <FileText className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <DialogTitle className="text-lg font-serif">
                    Télécharger les classements
                  </DialogTitle>
                  <DialogDescription className="text-sm">
                    Classements SIGEM & Major-Prépa 2025
                  </DialogDescription>
                </div>
              </div>
            </DialogHeader>

            <form onSubmit={handleSubmit} className="space-y-4 mt-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label htmlFor="firstName">Prénom</Label>
                  <Input
                    id="firstName"
                    value={formData.firstName}
                    onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                    placeholder="Prénom"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lastName">Nom</Label>
                  <Input
                    id="lastName"
                    value={formData.lastName}
                    onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                    placeholder="Nom"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="votre@email.com"
                  required
                />
              </div>

              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Chargement...
                  </>
                ) : (
                  <>
                    <Download className="h-4 w-4 mr-2" />
                    Télécharger le PDF
                  </>
                )}
              </Button>

              <p className="text-xs text-muted-foreground text-center">
                En téléchargeant, vous acceptez de recevoir des informations de WeiD.
              </p>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default RankingsDownloadDialog;
