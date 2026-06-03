import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { Plus, Upload, X } from 'lucide-react';

interface AddCandidatureDialogProps {
  onSuccess?: () => void;
}

const AddCandidatureDialog = ({ onSuccess }: AddCandidatureDialogProps) => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    ville: '',
    code_postal: '',
    lycee_origine: '',
    program: 'prepa-ecg',
    niveau: '',
    notes_admin: '',
  });

  // Legal representative state
  const [parentData, setParentData] = useState({
    civilite: '',
    prenom: '',
    nom: '',
    email: '',
    telephone: '',
    code_postal: '',
    ville: '',
    relation: '',
  });

  // Files state
  const [bulletins, setBulletins] = useState<File[]>([]);
  const [copies, setCopies] = useState<File[]>([]);
  const [documentComplementaire, setDocumentComplementaire] = useState<File | null>(null);

  const resetForm = () => {
    setFormData({
      first_name: '',
      last_name: '',
      email: '',
      phone: '',
      ville: '',
      code_postal: '',
      lycee_origine: '',
      program: 'prepa-ecg',
      niveau: '',
      notes_admin: '',
    });
    setParentData({
      civilite: '',
      prenom: '',
      nom: '',
      email: '',
      telephone: '',
      code_postal: '',
      ville: '',
      relation: '',
    });
    setBulletins([]);
    setCopies([]);
    setDocumentComplementaire(null);
  };

  const createCandidatureMutation = useMutation({
    mutationFn: async () => {
      setIsSubmitting(true);

      // 1. Create or find contact
      let contactId: string;
      const { data: existingContact } = await supabase
        .from('contacts')
        .select('id')
        .eq('email', formData.email)
        .single();

      if (existingContact) {
        contactId = existingContact.id;
        // Update contact info
        await supabase
          .from('contacts')
          .update({
            first_name: formData.first_name,
            last_name: formData.last_name,
            phone: formData.phone || null,
            ville: formData.ville || null,
            code_postal: formData.code_postal || null,
            lycee_origine: formData.lycee_origine || null,
          })
          .eq('id', contactId);
      } else {
        const { data: newContact, error: contactError } = await supabase
          .from('contacts')
          .insert({
            first_name: formData.first_name,
            last_name: formData.last_name,
            email: formData.email,
            phone: formData.phone || null,
            ville: formData.ville || null,
            code_postal: formData.code_postal || null,
            lycee_origine: formData.lycee_origine || null,
            source: 'admin_manual',
            status: 'qualified',
          })
          .select('id')
          .single();

        if (contactError) throw contactError;
        contactId = newContact.id;
      }

      // 2. Create candidature
      const { data: candidature, error: candidatureError } = await supabase
        .from('candidatures')
        .insert({
          contact_id: contactId,
          program: formData.program,
          niveau: formData.niveau || null,
          status: 'en_cours',
          source_type: 'admin_manual',
          notes_admin: formData.notes_admin || null,
          current_step: 4,
          submitted_at: new Date().toISOString(),
        })
        .select('id')
        .single();

      if (candidatureError) throw candidatureError;
      const candidatureId = candidature.id;

      // 3. Upload bulletins
      const bulletinUrls: string[] = [];
      for (let i = 0; i < bulletins.length; i++) {
        const file = bulletins[i];
        const fileExt = file.name.split('.').pop();
        const fileName = `${candidatureId}/bulletin-${i + 1}-${Date.now()}.${fileExt}`;
        
        const { error: uploadError } = await supabase.storage
          .from('candidatures-documents')
          .upload(fileName, file);
        
        if (!uploadError) {
          bulletinUrls.push(fileName);
        }
      }

      // 4. Upload copies
      const copiesUrls: string[] = [];
      for (let i = 0; i < copies.length; i++) {
        const file = copies[i];
        const fileExt = file.name.split('.').pop();
        const fileName = `${candidatureId}/copie-${i + 1}-${Date.now()}.${fileExt}`;
        
        const { error: uploadError } = await supabase.storage
          .from('candidatures-documents')
          .upload(fileName, file);
        
        if (!uploadError) {
          copiesUrls.push(fileName);
        }
      }

      // 5. Upload document complémentaire
      let cvUrl: string | null = null;
      if (documentComplementaire) {
        const fileExt = documentComplementaire.name.split('.').pop();
        const fileName = `${candidatureId}/doc-complementaire-${Date.now()}.${fileExt}`;
        
        const { error: uploadError } = await supabase.storage
          .from('candidatures-documents')
          .upload(fileName, documentComplementaire);
        
        if (!uploadError) {
          cvUrl = fileName;
        }
      }

      // 6. Update candidature with document URLs
      if (bulletinUrls.length > 0 || copiesUrls.length > 0 || cvUrl) {
        await supabase
          .from('candidatures')
          .update({
            bulletins_urls: bulletinUrls.length > 0 ? bulletinUrls : null,
            copies_bac_urls: copiesUrls.length > 0 ? copiesUrls : null,
            cv_url: cvUrl,
          })
          .eq('id', candidatureId);
      }

      // 7. Create parent record if data provided
      const hasParentData = parentData.prenom || parentData.nom || parentData.email || parentData.telephone;
      if (hasParentData) {
        await supabase
          .from('parents')
          .insert({
            contact_id: contactId,
            civilite: parentData.civilite || null,
            prenom: parentData.prenom || null,
            nom: parentData.nom || null,
            email: parentData.email || null,
            telephone: parentData.telephone || null,
            code_postal: parentData.code_postal || null,
            ville: parentData.ville || null,
            relation: parentData.relation || null,
          });
      }

      return candidatureId;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-candidatures'] });
      toast({ title: 'Candidature créée avec succès' });
      setOpen(false);
      resetForm();
      onSuccess?.();
    },
    onError: (error: any) => {
      toast({ 
        title: 'Erreur', 
        description: error.message, 
        variant: 'destructive' 
      });
    },
    onSettled: () => {
      setIsSubmitting(false);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.first_name || !formData.last_name || !formData.email) {
      toast({ 
        title: 'Champs requis manquants', 
        description: 'Veuillez remplir le prénom, nom et email.',
        variant: 'destructive' 
      });
      return;
    }

    createCandidatureMutation.mutate();
  };

  const handleBulletinChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      setBulletins(prev => [...prev, ...Array.from(files)]);
    }
    e.target.value = '';
  };

  const handleCopiesChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      setCopies(prev => [...prev, ...Array.from(files)]);
    }
    e.target.value = '';
  };

  const removeBulletin = (index: number) => {
    setBulletins(prev => prev.filter((_, i) => i !== index));
  };

  const removeCopie = (index: number) => {
    setCopies(prev => prev.filter((_, i) => i !== index));
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2">
          <Plus className="w-4 h-4" />
          Nouvelle candidature
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto bg-[hsl(220,20%,12%)] border-[hsl(220,20%,18%)]">
        <DialogHeader>
          <DialogTitle className="text-foreground">Ajouter une candidature manuellement</DialogTitle>
          <DialogDescription>
            Créez une candidature pour un candidat qui a postulé par un autre canal (email, téléphone, etc.)
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Contact Info */}
          <div className="space-y-4">
            <h4 className="font-medium text-foreground">Informations du candidat</h4>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="first_name">Prénom *</Label>
                <Input
                  id="first_name"
                  value={formData.first_name}
                  onChange={e => setFormData(prev => ({ ...prev, first_name: e.target.value }))}
                  className="bg-[hsl(220,20%,16%)] border-[hsl(220,20%,22%)]"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="last_name">Nom *</Label>
                <Input
                  id="last_name"
                  value={formData.last_name}
                  onChange={e => setFormData(prev => ({ ...prev, last_name: e.target.value }))}
                  className="bg-[hsl(220,20%,16%)] border-[hsl(220,20%,22%)]"
                  required
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="email">Email *</Label>
              <Input
                id="email"
                type="email"
                value={formData.email}
                onChange={e => setFormData(prev => ({ ...prev, email: e.target.value }))}
                className="bg-[hsl(220,20%,16%)] border-[hsl(220,20%,22%)]"
                required
              />
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="phone">Téléphone</Label>
                <Input
                  id="phone"
                  value={formData.phone}
                  onChange={e => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                  className="bg-[hsl(220,20%,16%)] border-[hsl(220,20%,22%)]"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="lycee">Lycée d'origine</Label>
                <Input
                  id="lycee"
                  value={formData.lycee_origine}
                  onChange={e => setFormData(prev => ({ ...prev, lycee_origine: e.target.value }))}
                  className="bg-[hsl(220,20%,16%)] border-[hsl(220,20%,22%)]"
                />
              </div>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="code_postal">Code postal</Label>
                <Input
                  id="code_postal"
                  value={formData.code_postal}
                  onChange={e => setFormData(prev => ({ ...prev, code_postal: e.target.value }))}
                  className="bg-[hsl(220,20%,16%)] border-[hsl(220,20%,22%)]"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="ville">Ville</Label>
                <Input
                  id="ville"
                  value={formData.ville}
                  onChange={e => setFormData(prev => ({ ...prev, ville: e.target.value }))}
                  className="bg-[hsl(220,20%,16%)] border-[hsl(220,20%,22%)]"
                />
              </div>
            </div>
          </div>

          {/* Formation */}
          <div className="space-y-4">
            <h4 className="font-medium text-foreground">Formation</h4>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="program">Programme *</Label>
                <Select 
                  value={formData.program} 
                  onValueChange={v => setFormData(prev => ({ ...prev, program: v }))}
                >
                  <SelectTrigger className="bg-[hsl(220,20%,16%)] border-[hsl(220,20%,22%)]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
                    <SelectItem value="prepa-ecg">Prépa ECG</SelectItem>
                    <SelectItem value="prepa-mpsi">Prépa Scientifique</SelectItem>
                    <SelectItem value="prepa-pcsi">Prépa PCSI</SelectItem>
                    <SelectItem value="school-talents">School Talents</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="niveau">Niveau</Label>
                <Input
                  id="niveau"
                  placeholder="Ex: Terminale, Bac+1..."
                  value={formData.niveau}
                  onChange={e => setFormData(prev => ({ ...prev, niveau: e.target.value }))}
                  className="bg-[hsl(220,20%,16%)] border-[hsl(220,20%,22%)]"
                />
              </div>
            </div>
          </div>

          {/* Responsable légal */}
          <div className="space-y-4">
            <h4 className="font-medium text-foreground">Responsable légal (optionnel)</h4>
            <div className="grid sm:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="parent_civilite">Civilité</Label>
                <Select 
                  value={parentData.civilite} 
                  onValueChange={v => setParentData(prev => ({ ...prev, civilite: v }))}
                >
                  <SelectTrigger className="bg-[hsl(220,20%,16%)] border-[hsl(220,20%,22%)]">
                    <SelectValue placeholder="Sélectionner" />
                  </SelectTrigger>
                  <SelectContent className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
                    <SelectItem value="M.">M.</SelectItem>
                    <SelectItem value="Mme">Mme</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="parent_prenom">Prénom</Label>
                <Input
                  id="parent_prenom"
                  value={parentData.prenom}
                  onChange={e => setParentData(prev => ({ ...prev, prenom: e.target.value }))}
                  className="bg-[hsl(220,20%,16%)] border-[hsl(220,20%,22%)]"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="parent_nom">Nom</Label>
                <Input
                  id="parent_nom"
                  value={parentData.nom}
                  onChange={e => setParentData(prev => ({ ...prev, nom: e.target.value }))}
                  className="bg-[hsl(220,20%,16%)] border-[hsl(220,20%,22%)]"
                />
              </div>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="parent_email">Email</Label>
                <Input
                  id="parent_email"
                  type="email"
                  value={parentData.email}
                  onChange={e => setParentData(prev => ({ ...prev, email: e.target.value }))}
                  className="bg-[hsl(220,20%,16%)] border-[hsl(220,20%,22%)]"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="parent_telephone">Téléphone</Label>
                <Input
                  id="parent_telephone"
                  value={parentData.telephone}
                  onChange={e => setParentData(prev => ({ ...prev, telephone: e.target.value }))}
                  className="bg-[hsl(220,20%,16%)] border-[hsl(220,20%,22%)]"
                />
              </div>
            </div>
            <div className="grid sm:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="parent_code_postal">Code postal</Label>
                <Input
                  id="parent_code_postal"
                  value={parentData.code_postal}
                  onChange={e => setParentData(prev => ({ ...prev, code_postal: e.target.value }))}
                  className="bg-[hsl(220,20%,16%)] border-[hsl(220,20%,22%)]"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="parent_ville">Ville</Label>
                <Input
                  id="parent_ville"
                  value={parentData.ville}
                  onChange={e => setParentData(prev => ({ ...prev, ville: e.target.value }))}
                  className="bg-[hsl(220,20%,16%)] border-[hsl(220,20%,22%)]"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="parent_relation">Relation</Label>
                <Select 
                  value={parentData.relation} 
                  onValueChange={v => setParentData(prev => ({ ...prev, relation: v }))}
                >
                  <SelectTrigger className="bg-[hsl(220,20%,16%)] border-[hsl(220,20%,22%)]">
                    <SelectValue placeholder="Sélectionner" />
                  </SelectTrigger>
                  <SelectContent className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
                    <SelectItem value="pere">Père</SelectItem>
                    <SelectItem value="mere">Mère</SelectItem>
                    <SelectItem value="tuteur">Tuteur</SelectItem>
                    <SelectItem value="autre">Autre</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Documents */}
          <div className="space-y-4">
            <h4 className="font-medium text-foreground">Documents</h4>
            
            {/* Bulletins */}
            <div className="space-y-2">
              <Label>Bulletins scolaires</Label>
              <div className="flex flex-wrap gap-2 mb-2">
                {bulletins.map((file, i) => (
                  <div key={i} className="flex items-center gap-2 bg-[hsl(220,20%,18%)] px-3 py-1.5 rounded-md text-sm">
                    <span className="truncate max-w-[150px]">{file.name}</span>
                    <button type="button" onClick={() => removeBulletin(i)}>
                      <X className="w-4 h-4 text-muted-foreground hover:text-destructive" />
                    </button>
                  </div>
                ))}
              </div>
              <div className="border-2 border-dashed border-[hsl(220,20%,25%)] rounded-lg p-4 text-center hover:border-primary/50 transition-colors">
                <Input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  multiple
                  onChange={handleBulletinChange}
                  className="hidden"
                  id="add-bulletins"
                />
                <label htmlFor="add-bulletins" className="cursor-pointer block">
                  <Upload className="w-5 h-5 mx-auto mb-2 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">Cliquez pour ajouter des bulletins</span>
                </label>
              </div>
            </div>

            {/* Copies */}
            <div className="space-y-2">
              <Label>Copies (Philosophie, Maths, SES/HGG...)</Label>
              <div className="flex flex-wrap gap-2 mb-2">
                {copies.map((file, i) => (
                  <div key={i} className="flex items-center gap-2 bg-[hsl(220,20%,18%)] px-3 py-1.5 rounded-md text-sm">
                    <span className="truncate max-w-[150px]">{file.name}</span>
                    <button type="button" onClick={() => removeCopie(i)}>
                      <X className="w-4 h-4 text-muted-foreground hover:text-destructive" />
                    </button>
                  </div>
                ))}
              </div>
              <div className="border-2 border-dashed border-[hsl(220,20%,25%)] rounded-lg p-4 text-center hover:border-primary/50 transition-colors">
                <Input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  multiple
                  onChange={handleCopiesChange}
                  className="hidden"
                  id="add-copies"
                />
                <label htmlFor="add-copies" className="cursor-pointer block">
                  <Upload className="w-5 h-5 mx-auto mb-2 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">Cliquez pour ajouter des copies</span>
                </label>
              </div>
            </div>

            {/* Document complémentaire */}
            <div className="space-y-2">
              <Label>Document complémentaire (optionnel)</Label>
              {documentComplementaire ? (
                <div className="flex items-center gap-2 bg-[hsl(220,20%,18%)] px-3 py-1.5 rounded-md text-sm">
                  <span className="truncate max-w-[200px]">{documentComplementaire.name}</span>
                  <button type="button" onClick={() => setDocumentComplementaire(null)}>
                    <X className="w-4 h-4 text-muted-foreground hover:text-destructive" />
                  </button>
                </div>
              ) : (
                <div className="border-2 border-dashed border-[hsl(220,20%,25%)] rounded-lg p-4 text-center hover:border-primary/50 transition-colors">
                  <Input
                    type="file"
                    accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                    onChange={e => {
                      const file = e.target.files?.[0];
                      if (file) setDocumentComplementaire(file);
                      e.target.value = '';
                    }}
                    className="hidden"
                    id="add-doc-comp"
                  />
                  <label htmlFor="add-doc-comp" className="cursor-pointer block">
                    <Upload className="w-5 h-5 mx-auto mb-2 text-muted-foreground" />
                    <span className="text-sm text-muted-foreground">CV, lettre ou autre document</span>
                  </label>
                </div>
              )}
            </div>
          </div>

          {/* Notes */}
          <div className="space-y-2">
            <Label htmlFor="notes">Notes administratives</Label>
            <Textarea
              id="notes"
              placeholder="Informations complémentaires, contexte de la candidature..."
              value={formData.notes_admin}
              onChange={e => setFormData(prev => ({ ...prev, notes_admin: e.target.value }))}
              className="bg-[hsl(220,20%,16%)] border-[hsl(220,20%,22%)] min-h-[80px]"
            />
          </div>

          <DialogFooter>
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => setOpen(false)}
              disabled={isSubmitting}
            >
              Annuler
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Création en cours...' : 'Créer la candidature'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AddCandidatureDialog;
