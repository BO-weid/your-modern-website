import { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Search, Link2, Mail, User } from 'lucide-react';
import { toast } from 'sonner';

interface LinkContactDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  contactId: string;
  relation: 'parent1' | 'parent2' | 'tuteur';
  existingParent: {
    id: string;
    prenom: string | null;
    nom: string | null;
    email: string | null;
  } | null;
}

interface Contact {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string | null;
  profil: string | null;
}

const LinkContactDialog = ({
  open,
  onOpenChange,
  contactId,
  relation,
  existingParent,
}: LinkContactDialogProps) => {
  const [searchTerm, setSearchTerm] = useState('');
  const queryClient = useQueryClient();
  const trimmedTerm = searchTerm.trim();

  // Recherche SERVEUR (ilike côté Postgres) plutôt que de charger tous les
  // contacts puis filtrer côté client. Indispensable : le client Supabase plafonne
  // un .select() à 1000 lignes (cf. pagination ailleurs dans le code). L'ancienne
  // version chargeait au plus 1000 contacts triés par nom → tout contact trié après
  // le 1000ᵉ était INTROUVABLE dans la recherche (cause du « on ne peut pas toujours
  // lier »). Ici la recherche tape toute la table, sans plafond.
  const { data: searchResults, isFetching } = useQuery({
    queryKey: ['link-contact-search', contactId, trimmedTerm],
    enabled: open && trimmedTerm.length >= 2,
    queryFn: async () => {
      // On neutralise les caractères qui casseraient la syntaxe du filtre .or()
      // de PostgREST (virgule, parenthèses) ou le motif ilike (%, *, \).
      const safe = trimmedTerm.replace(/[,()%*\\]/g, ' ').trim();
      if (safe.length < 2) return [] as Contact[];
      const pattern = `%${safe}%`;
      const { data, error } = await supabase
        .from('contacts')
        .select('id, first_name, last_name, email, phone, profil')
        .or(`first_name.ilike.${pattern},last_name.ilike.${pattern},email.ilike.${pattern}`)
        .neq('id', contactId) // on n'affiche jamais le contact courant
        .order('last_name', { ascending: true })
        .limit(25);
      if (error) throw error;
      return data as Contact[];
    },
  });

  const filteredContacts = useMemo(() => searchResults ?? [], [searchResults]);
  const resultIds = useMemo(() => filteredContacts.map((c) => c.id), [filteredContacts]);

  // Compteur d'interactions, limité aux résultats affichés (≤ 25 contacts) — évite
  // l'ancienne requête « toutes les interactions » qui, elle aussi, était plafonnée
  // à 1000 lignes et faussait les compteurs.
  const { data: interactionCounts } = useQuery({
    queryKey: ['link-contact-interaction-counts', resultIds.join(',')],
    enabled: resultIds.length > 0,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('interactions')
        .select('contact_id')
        .in('contact_id', resultIds);
      if (error) throw error;
      const counts: Record<string, number> = {};
      (data || []).forEach((item: any) => {
        counts[item.contact_id] = (counts[item.contact_id] || 0) + 1;
      });
      return counts;
    },
  });

  // Link contact mutation
  const linkMutation = useMutation({
    mutationFn: async (linkedContactId: string) => {
      // Get the linked contact data depuis les résultats de recherche affichés.
      const linkedContact = filteredContacts.find((c) => c.id === linkedContactId);
      if (!linkedContact) throw new Error('Contact non trouvé');

      if (existingParent) {
        // Update existing parent
        const { error } = await supabase
          .from('parents')
          .update({ 
            linked_contact_id: linkedContactId,
            prenom: linkedContact.first_name,
            nom: linkedContact.last_name,
            email: linkedContact.email,
            telephone: linkedContact.phone,
          })
          .eq('id', existingParent.id);
        if (error) throw error;
      } else {
        // Create new parent with linked contact
        const { error } = await supabase
          .from('parents')
          .insert({
            contact_id: contactId,
            linked_contact_id: linkedContactId,
            relation,
            prenom: linkedContact.first_name,
            nom: linkedContact.last_name,
            email: linkedContact.email,
            telephone: linkedContact.phone,
          });
        if (error) throw error;
      }

      // Update linked contact profil to 'parent' if not already set
      if (!linkedContact.profil) {
        await supabase
          .from('contacts')
          .update({ profil: 'parent' })
          .eq('id', linkedContactId);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contact-parents', contactId] });
      queryClient.invalidateQueries({ queryKey: ['crm-contacts'] });
      toast.success('Contact lié comme parent');
      onOpenChange(false);
      setSearchTerm('');
    },
    onError: (error) => {
      toast.error('Erreur lors de la liaison: ' + (error as Error).message);
    },
  });

  const getRelationLabel = () => {
    switch (relation) {
      case 'parent1': return 'Parent 1';
      case 'parent2': return 'Parent 2';
      case 'tuteur': return 'Tuteur';
      default: return 'Parent';
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-[hsl(220,20%,12%)] border-[hsl(220,20%,18%)] max-w-md">
        <DialogHeader>
          <DialogTitle className="text-foreground">
            Lier un contact existant
          </DialogTitle>
          <DialogDescription>
            Recherchez un contact pour le lier comme {getRelationLabel().toLowerCase()}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Rechercher par nom ou email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]"
              autoFocus
            />
          </div>

          {searchTerm.length > 0 && searchTerm.length < 2 && (
            <p className="text-xs text-muted-foreground text-center py-2">
              Saisissez au moins 2 caractères pour rechercher
            </p>
          )}

          {filteredContacts.length > 0 && (
            <div className="space-y-2 max-h-60 overflow-y-auto">
              {filteredContacts.map((contact) => {
                const interactionCount = interactionCounts?.[contact.id] || 0;
                
                return (
                  <div
                    key={contact.id}
                    className="p-3 rounded-lg bg-[hsl(220,20%,16%)] hover:bg-[hsl(220,20%,18%)] cursor-pointer transition-colors"
                    onClick={() => linkMutation.mutate(contact.id)}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <p className="font-medium text-foreground flex items-center gap-2">
                          <User className="h-3 w-3" />
                          {contact.first_name} {contact.last_name}
                          {contact.profil === 'parent' && (
                            <Badge variant="outline" className="text-[10px]">Parent</Badge>
                          )}
                        </p>
                        <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                          <Mail className="h-3 w-3" />
                          {contact.email}
                        </p>
                      </div>
                      <div className="text-right">
                        <Badge variant="secondary" className="text-[10px]">
                          {interactionCount} interactions
                        </Badge>
                      </div>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      className="w-full mt-2 text-xs"
                      disabled={linkMutation.isPending}
                    >
                      <Link2 className="h-3 w-3 mr-1" />
                      Lier comme {getRelationLabel()}
                    </Button>
                  </div>
                );
              })}
            </div>
          )}

          {trimmedTerm.length >= 2 && isFetching && filteredContacts.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-4">
              Recherche en cours…
            </p>
          )}

          {trimmedTerm.length >= 2 && !isFetching && filteredContacts.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-4">
              Aucun contact trouvé pour "{searchTerm}"
            </p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default LinkContactDialog;
