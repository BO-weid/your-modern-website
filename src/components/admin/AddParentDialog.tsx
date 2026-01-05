import { useState, useEffect } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Save } from 'lucide-react';
import { toast } from 'sonner';

interface AddParentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  contactId: string;
  relation: 'parent1' | 'parent2' | 'tuteur';
  editingParent: {
    id: string;
    civilite: string | null;
    prenom: string | null;
    nom: string | null;
    email: string | null;
    telephone: string | null;
    relation: string | null;
  } | null;
}

const AddParentDialog = ({
  open,
  onOpenChange,
  contactId,
  relation,
  editingParent,
}: AddParentDialogProps) => {
  const queryClient = useQueryClient();
  
  const [formData, setFormData] = useState({
    civilite: '',
    prenom: '',
    nom: '',
    email: '',
    telephone: '',
    relation: relation as string,
  });

  useEffect(() => {
    if (editingParent) {
      setFormData({
        civilite: editingParent.civilite || '',
        prenom: editingParent.prenom || '',
        nom: editingParent.nom || '',
        email: editingParent.email || '',
        telephone: editingParent.telephone || '',
        relation: editingParent.relation || relation,
      });
    } else {
      setFormData({
        civilite: '',
        prenom: '',
        nom: '',
        email: '',
        telephone: '',
        relation: relation,
      });
    }
  }, [editingParent, relation, open]);

  const saveMutation = useMutation({
    mutationFn: async () => {
      if (editingParent) {
        // Update existing parent
        const { error } = await supabase
          .from('parents')
          .update({
            civilite: formData.civilite || null,
            prenom: formData.prenom || null,
            nom: formData.nom || null,
            email: formData.email || null,
            telephone: formData.telephone || null,
            relation: formData.relation,
          })
          .eq('id', editingParent.id);
        if (error) throw error;
      } else {
        // Create new parent
        const { error } = await supabase
          .from('parents')
          .insert({
            contact_id: contactId,
            civilite: formData.civilite || null,
            prenom: formData.prenom || null,
            nom: formData.nom || null,
            email: formData.email || null,
            telephone: formData.telephone || null,
            relation: formData.relation,
          });
        if (error) throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contact-parents', contactId] });
      toast.success(editingParent ? 'Parent modifié' : 'Parent ajouté');
      onOpenChange(false);
    },
    onError: (error) => {
      toast.error('Erreur: ' + (error as Error).message);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.prenom && !formData.nom && !formData.email) {
      toast.error('Veuillez remplir au moins le prénom, nom ou email');
      return;
    }
    saveMutation.mutate();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-[hsl(220,20%,12%)] border-[hsl(220,20%,18%)] max-w-md">
        <DialogHeader>
          <DialogTitle className="text-foreground">
            {editingParent ? 'Modifier le parent' : 'Ajouter un parent'}
          </DialogTitle>
          <DialogDescription>
            {editingParent 
              ? 'Modifiez les informations du parent' 
              : 'Renseignez les informations du parent'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Civilité</Label>
              <Select 
                value={formData.civilite} 
                onValueChange={(v) => setFormData(prev => ({ ...prev, civilite: v }))}
              >
                <SelectTrigger className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
                  <SelectValue placeholder="Choisir" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="M.">M.</SelectItem>
                  <SelectItem value="Mme">Mme</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="space-y-2">
              <Label>Relation</Label>
              <Select 
                value={formData.relation} 
                onValueChange={(v) => setFormData(prev => ({ ...prev, relation: v }))}
              >
                <SelectTrigger className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="parent1">Parent 1</SelectItem>
                  <SelectItem value="parent2">Parent 2</SelectItem>
                  <SelectItem value="tuteur">Tuteur</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Prénom</Label>
              <Input
                value={formData.prenom}
                onChange={(e) => setFormData(prev => ({ ...prev, prenom: e.target.value }))}
                className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]"
              />
            </div>
            <div className="space-y-2">
              <Label>Nom</Label>
              <Input
                value={formData.nom}
                onChange={(e) => setFormData(prev => ({ ...prev, nom: e.target.value }))}
                className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Email</Label>
            <Input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
              className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]"
            />
          </div>

          <div className="space-y-2">
            <Label>Téléphone</Label>
            <Input
              value={formData.telephone}
              onChange={(e) => setFormData(prev => ({ ...prev, telephone: e.target.value }))}
              className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]"
            />
          </div>

          <Button 
            type="submit" 
            className="w-full" 
            disabled={saveMutation.isPending}
          >
            <Save className="h-4 w-4 mr-2" />
            {editingParent ? 'Enregistrer' : 'Ajouter'}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AddParentDialog;
