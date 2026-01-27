import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useQueryClient } from '@tanstack/react-query';
import { Upload, X, FileText, Loader2 } from 'lucide-react';

const positionCategories = [
  { value: 'professeur', label: 'Professeur' },
  { value: 'caller', label: 'Caller' },
  { value: 'admin', label: 'Membre Admin' },
  { value: 'autre', label: 'Autre' },
];

interface AddHRApplicationDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const AddHRApplicationDialog = ({ open, onOpenChange }: AddHRApplicationDialogProps) => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [attachments, setAttachments] = useState<File[]>([]);
  
  const [formData, setFormData] = useState({
    civilite: '',
    prenom: '',
    nom: '',
    email: '',
    telephone: '',
    positionType: '',
    qualifications: '',
    motivation: '',
  });

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'cv' | 'attachments') => {
    const files = e.target.files;
    if (!files) return;
    
    if (type === 'cv') {
      setCvFile(files[0]);
    } else {
      setAttachments(prev => [...prev, ...Array.from(files)]);
    }
  };

  const removeAttachment = (index: number) => {
    setAttachments(prev => prev.filter((_, i) => i !== index));
  };

  const uploadFile = async (file: File, folder: string) => {
    const fileExt = file.name.split('.').pop();
    const fileName = `${folder}/${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
    
    const { error } = await supabase.storage
      .from('hr-documents')
      .upload(fileName, file);
    
    if (error) throw error;
    return fileName;
  };

  const resetForm = () => {
    setFormData({
      civilite: '',
      prenom: '',
      nom: '',
      email: '',
      telephone: '',
      positionType: '',
      qualifications: '',
      motivation: '',
    });
    setCvFile(null);
    setAttachments([]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.prenom || !formData.nom || !formData.email || !formData.positionType) {
      toast({
        title: 'Erreur',
        description: 'Veuillez remplir tous les champs obligatoires.',
        variant: 'destructive',
      });
      return;
    }
    
    setIsSubmitting(true);

    try {
      // Create contact
      const { data: contact, error: contactError } = await supabase
        .from('contacts')
        .insert({
          civilite: formData.civilite,
          first_name: formData.prenom,
          last_name: formData.nom,
          email: formData.email,
          phone: formData.telephone,
          profil: 'candidat_rh',
          source: 'admin_manual',
        })
        .select()
        .single();

      if (contactError) throw contactError;

      // Upload CV if provided
      let cvUrl: string | null = null;
      if (cvFile) {
        cvUrl = await uploadFile(cvFile, 'cv');
      }

      // Upload additional attachments
      const attachmentUrls: string[] = [];
      for (const file of attachments) {
        const url = await uploadFile(file, 'attachments');
        attachmentUrls.push(url);
      }

      // Build comments with attachment URLs if any
      let comments = '';
      if (attachmentUrls.length > 0) {
        comments = `Pièces jointes: ${attachmentUrls.join(', ')}`;
      }

      // Create HR application
      const { error: hrError } = await supabase
        .from('hr_applications')
        .insert({
          contact_id: contact.id,
          position_type: formData.positionType,
          qualifications: formData.qualifications,
          motivation: formData.motivation,
          cv_url: cvUrl || '',
          comments: comments,
          status: 'nouveau',
        });

      if (hrError) throw hrError;

      // Create interaction
      await supabase.from('interactions').insert({
        contact_id: contact.id,
        interaction_type: 'candidature_rh',
        comments: `Candidature ajoutée manuellement - Poste: ${formData.positionType}`,
      });

      toast({
        title: 'Candidature créée',
        description: 'La candidature a été ajoutée avec succès.',
      });

      queryClient.invalidateQueries({ queryKey: ['admin-hr-applications'] });
      resetForm();
      onOpenChange(false);
    } catch (error) {
      console.error('Error creating application:', error);
      toast({
        title: 'Erreur',
        description: "Une erreur est survenue lors de la création de la candidature.",
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
        <DialogHeader>
          <DialogTitle className="text-foreground font-serif">
            Ajouter une candidature
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Personal Info */}
          <div className="grid sm:grid-cols-3 gap-4">
            <div>
              <Label className="text-muted-foreground">Civilité</Label>
              <Select 
                value={formData.civilite} 
                onValueChange={v => handleInputChange('civilite', v)}
              >
                <SelectTrigger className="bg-[hsl(220,20%,18%)] border-[hsl(220,20%,24%)]">
                  <SelectValue placeholder="Choisir" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="M.">M.</SelectItem>
                  <SelectItem value="Mme">Mme</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-muted-foreground">Prénom *</Label>
              <Input
                value={formData.prenom}
                onChange={e => handleInputChange('prenom', e.target.value)}
                className="bg-[hsl(220,20%,18%)] border-[hsl(220,20%,24%)]"
                required
              />
            </div>
            <div>
              <Label className="text-muted-foreground">Nom *</Label>
              <Input
                value={formData.nom}
                onChange={e => handleInputChange('nom', e.target.value)}
                className="bg-[hsl(220,20%,18%)] border-[hsl(220,20%,24%)]"
                required
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <Label className="text-muted-foreground">Email *</Label>
              <Input
                type="email"
                value={formData.email}
                onChange={e => handleInputChange('email', e.target.value)}
                className="bg-[hsl(220,20%,18%)] border-[hsl(220,20%,24%)]"
                required
              />
            </div>
            <div>
              <Label className="text-muted-foreground">Téléphone</Label>
              <Input
                type="tel"
                value={formData.telephone}
                onChange={e => handleInputChange('telephone', e.target.value)}
                className="bg-[hsl(220,20%,18%)] border-[hsl(220,20%,24%)]"
              />
            </div>
          </div>

          {/* Position Type */}
          <div>
            <Label className="text-muted-foreground">Catégorie de poste *</Label>
            <Select 
              value={formData.positionType} 
              onValueChange={v => handleInputChange('positionType', v)}
            >
              <SelectTrigger className="bg-[hsl(220,20%,18%)] border-[hsl(220,20%,24%)]">
                <SelectValue placeholder="Choisir une catégorie" />
              </SelectTrigger>
              <SelectContent>
                {positionCategories.map(cat => (
                  <SelectItem key={cat.value} value={cat.value}>
                    {cat.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Qualifications */}
          <div>
            <Label className="text-muted-foreground">Qualifications & Expérience</Label>
            <Textarea
              value={formData.qualifications}
              onChange={e => handleInputChange('qualifications', e.target.value)}
              placeholder="Diplômes, certifications, expériences..."
              rows={3}
              className="bg-[hsl(220,20%,18%)] border-[hsl(220,20%,24%)]"
            />
          </div>

          {/* Motivation */}
          <div>
            <Label className="text-muted-foreground">Motivation / Notes</Label>
            <Textarea
              value={formData.motivation}
              onChange={e => handleInputChange('motivation', e.target.value)}
              placeholder="Notes sur le candidat..."
              rows={3}
              className="bg-[hsl(220,20%,18%)] border-[hsl(220,20%,24%)]"
            />
          </div>

          {/* CV Upload */}
          <div>
            <Label className="text-muted-foreground mb-2 block">CV</Label>
            <div className="border-2 border-dashed border-[hsl(220,20%,24%)] rounded-lg p-4 bg-[hsl(220,20%,16%)]">
              {cvFile ? (
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-primary" />
                    <span className="text-sm text-foreground">{cvFile.name}</span>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setCvFile(null)}
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              ) : (
                <div className="text-center">
                  <Upload className="w-6 h-6 mx-auto mb-2 text-muted-foreground" />
                  <Input
                    type="file"
                    accept=".pdf,.doc,.docx"
                    onChange={e => handleFileChange(e, 'cv')}
                    className="hidden"
                    id="cv-upload"
                  />
                  <Button type="button" variant="outline" size="sm" asChild>
                    <label htmlFor="cv-upload" className="cursor-pointer">
                      Sélectionner un CV
                    </label>
                  </Button>
                  <p className="text-xs text-muted-foreground mt-1">PDF, DOC, DOCX</p>
                </div>
              )}
            </div>
          </div>

          {/* Additional Attachments */}
          <div>
            <Label className="text-muted-foreground mb-2 block">Pièces jointes additionnelles</Label>
            <div className="border-2 border-dashed border-[hsl(220,20%,24%)] rounded-lg p-4 bg-[hsl(220,20%,16%)]">
              {attachments.length > 0 && (
                <div className="space-y-2 mb-3">
                  {attachments.map((file, index) => (
                    <div key={index} className="flex items-center justify-between bg-[hsl(220,20%,18%)] p-2 rounded">
                      <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4 text-primary" />
                        <span className="text-sm text-foreground">{file.name}</span>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeAttachment(index)}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
              <div className="text-center">
                <Input
                  type="file"
                  accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                  onChange={e => handleFileChange(e, 'attachments')}
                  className="hidden"
                  id="attachments-upload"
                  multiple
                />
                <Button type="button" variant="outline" size="sm" asChild>
                  <label htmlFor="attachments-upload" className="cursor-pointer">
                    <Upload className="w-4 h-4 mr-2" />
                    Ajouter des fichiers
                  </label>
                </Button>
                <p className="text-xs text-muted-foreground mt-1">
                  Lettres, certifications, etc.
                </p>
              </div>
            </div>
          </div>

          {/* Submit */}
          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="flex-1"
            >
              Annuler
            </Button>
            <Button type="submit" className="flex-1" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Création...
                </>
              ) : (
                'Créer la candidature'
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AddHRApplicationDialog;
