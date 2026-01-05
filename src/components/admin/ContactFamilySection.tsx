import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Users, Plus, Link2, Unlink, Mail, Phone, Pencil, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import LinkContactDialog from './LinkContactDialog';
import AddParentDialog from './AddParentDialog';

interface ContactFamilySectionProps {
  contactId: string;
}

interface Parent {
  id: string;
  civilite: string | null;
  prenom: string | null;
  nom: string | null;
  email: string | null;
  telephone: string | null;
  relation: string | null;
  linked_contact_id: string | null;
  contact_id: string;
}

const ContactFamilySection = ({ contactId }: ContactFamilySectionProps) => {
  const [linkDialogOpen, setLinkDialogOpen] = useState(false);
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [editingParent, setEditingParent] = useState<Parent | null>(null);
  const [selectedRelation, setSelectedRelation] = useState<'parent1' | 'parent2'>('parent1');
  
  const queryClient = useQueryClient();

  // Fetch parents for this contact
  const { data: parents, isLoading } = useQuery({
    queryKey: ['contact-parents', contactId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('parents')
        .select('*')
        .eq('contact_id', contactId)
        .order('relation', { ascending: true });
      if (error) throw error;
      return data as Parent[];
    },
  });

  // Fetch interaction counts for linked contacts
  const { data: linkedContactsInteractions } = useQuery({
    queryKey: ['linked-contacts-interactions', parents?.map(p => p.linked_contact_id).filter(Boolean)],
    queryFn: async () => {
      const linkedIds = parents?.map(p => p.linked_contact_id).filter(Boolean) as string[];
      if (!linkedIds.length) return {};
      
      const counts: Record<string, number> = {};
      
      for (const id of linkedIds) {
        const { count, error } = await supabase
          .from('interactions')
          .select('*', { count: 'exact', head: true })
          .eq('contact_id', id);
        if (!error) {
          counts[id] = count || 0;
        }
      }
      
      return counts;
    },
    enabled: !!parents?.some(p => p.linked_contact_id),
  });

  // Unlink contact from parent
  const unlinkMutation = useMutation({
    mutationFn: async (parentId: string) => {
      const { error } = await supabase
        .from('parents')
        .update({ linked_contact_id: null })
        .eq('id', parentId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contact-parents', contactId] });
      toast.success('Contact délié');
    },
    onError: () => {
      toast.error('Erreur lors du déliage');
    },
  });

  // Delete parent
  const deleteMutation = useMutation({
    mutationFn: async (parentId: string) => {
      const { error } = await supabase
        .from('parents')
        .delete()
        .eq('id', parentId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contact-parents', contactId] });
      toast.success('Parent supprimé');
    },
    onError: () => {
      toast.error('Erreur lors de la suppression');
    },
  });

  const getRelationLabel = (relation: string | null) => {
    switch (relation) {
      case 'parent1': return 'Parent 1';
      case 'parent2': return 'Parent 2';
      case 'tuteur': return 'Tuteur';
      default: return 'Parent';
    }
  };

  const parent1 = parents?.find(p => p.relation === 'parent1');
  const parent2 = parents?.find(p => p.relation === 'parent2');

  const handleAddOrEdit = (relation: 'parent1' | 'parent2', parent?: Parent) => {
    setSelectedRelation(relation);
    if (parent) {
      setEditingParent(parent);
    } else {
      setEditingParent(null);
    }
    setAddDialogOpen(true);
  };

  const handleLink = (relation: 'parent1' | 'parent2') => {
    setSelectedRelation(relation);
    setLinkDialogOpen(true);
  };

  const renderParentCard = (parent: Parent | undefined, relation: 'parent1' | 'parent2') => {
    if (!parent) {
      return (
        <Card className="bg-[hsl(220,20%,16%)] border-[hsl(220,20%,22%)] border-dashed">
          <CardContent className="p-4 text-center">
            <p className="text-sm text-muted-foreground mb-3">
              Aucun {relation === 'parent1' ? 'parent 1' : 'parent 2'} enregistré
            </p>
            <div className="flex justify-center gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleAddOrEdit(relation)}
                className="text-xs"
              >
                <Plus className="h-3 w-3 mr-1" />
                Ajouter
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleLink(relation)}
                className="text-xs"
              >
                <Link2 className="h-3 w-3 mr-1" />
                Lier contact
              </Button>
            </div>
          </CardContent>
        </Card>
      );
    }

    const interactionCount = parent.linked_contact_id 
      ? linkedContactsInteractions?.[parent.linked_contact_id] || 0
      : 0;

    return (
      <Card className="bg-[hsl(220,20%,16%)] border-[hsl(220,20%,22%)]">
        <CardContent className="p-4">
          <div className="flex items-start justify-between mb-2">
            <div>
              <p className="font-medium text-foreground">
                {parent.civilite && `${parent.civilite} `}
                {parent.prenom} {parent.nom}
              </p>
              <Badge variant="outline" className="text-[10px] mt-1">
                {getRelationLabel(parent.relation)}
              </Badge>
            </div>
            <div className="flex gap-1">
              <Button
                size="icon"
                variant="ghost"
                className="h-7 w-7"
                onClick={() => handleAddOrEdit(relation, parent)}
              >
                <Pencil className="h-3 w-3" />
              </Button>
              <Button
                size="icon"
                variant="ghost"
                className="h-7 w-7 text-destructive"
                onClick={() => deleteMutation.mutate(parent.id)}
              >
                <Trash2 className="h-3 w-3" />
              </Button>
            </div>
          </div>

          <div className="space-y-1 text-sm text-muted-foreground">
            {parent.email && (
              <p className="flex items-center gap-2">
                <Mail className="h-3 w-3" />
                {parent.email}
              </p>
            )}
            {parent.telephone && (
              <p className="flex items-center gap-2">
                <Phone className="h-3 w-3" />
                {parent.telephone}
              </p>
            )}
          </div>

          {parent.linked_contact_id ? (
            <div className="mt-3 pt-3 border-t border-[hsl(220,20%,22%)]">
              <div className="flex items-center justify-between">
                <Badge className="bg-green-500/10 text-green-400 text-[10px]">
                  ⚡ Contact lié ({interactionCount} interactions)
                </Badge>
                <Button
                  size="sm"
                  variant="ghost"
                  className="h-6 text-xs text-muted-foreground"
                  onClick={() => unlinkMutation.mutate(parent.id)}
                >
                  <Unlink className="h-3 w-3 mr-1" />
                  Délier
                </Button>
              </div>
            </div>
          ) : (
            <div className="mt-3 pt-3 border-t border-[hsl(220,20%,22%)]">
              <Button
                size="sm"
                variant="outline"
                className="w-full text-xs"
                onClick={() => handleLink(relation)}
              >
                <Link2 className="h-3 w-3 mr-1" />
                Lier à un contact existant
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    );
  };

  if (isLoading) {
    return <div className="text-center text-muted-foreground py-8">Chargement...</div>;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium text-foreground flex items-center gap-2">
          <Users className="h-4 w-4" />
          Famille
        </h3>
        <Button size="sm" variant="outline" onClick={() => handleAddOrEdit('parent1')}>
          <Plus className="h-3 w-3 mr-1" />
          Ajouter parent
        </Button>
      </div>

      <div className="grid gap-3">
        {renderParentCard(parent1, 'parent1')}
        {renderParentCard(parent2, 'parent2')}
      </div>

      <LinkContactDialog
        open={linkDialogOpen}
        onOpenChange={setLinkDialogOpen}
        contactId={contactId}
        relation={selectedRelation}
        existingParent={parents?.find(p => p.relation === selectedRelation) || null}
      />

      <AddParentDialog
        open={addDialogOpen}
        onOpenChange={setAddDialogOpen}
        contactId={contactId}
        relation={selectedRelation}
        editingParent={editingParent}
      />
    </div>
  );
};

export default ContactFamilySection;
