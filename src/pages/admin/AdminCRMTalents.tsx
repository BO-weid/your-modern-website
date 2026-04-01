import { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import AdminLayout from '@/components/admin/AdminLayout';
import { useContactProfile } from '@/hooks/useContactProfile';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Search, Download, RefreshCw, ExternalLink } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { toast } from 'sonner';

const NATURE_OPTIONS = ['Je suis élève', 'Je suis parent', ''] as const;
const QUALIFICATION_OPTIONS = ['A qualifier', 'Qualifié', 'Non qualifié', 'En attente', ''] as const;
const STATUT_OPTIONS = ['Nouveau', 'Message sur LinkedIn', 'Appelé', 'Relancé', 'RDV fixé', 'Inscrit', 'Perdu', ''] as const;
const PRIORITE_OPTIONS = ['Haute', 'Moyenne', 'Basse', ''] as const;

type TalentsContact = {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string | null;
  discipline_artistique: string | null;
  classe: string | null;
  profil: string | null;
  source: string | null;
  notes: string | null;
  tags: string[] | null;
  created_at: string;
  status: string;
  programs_interested: string[] | null;
};

const AdminCRMTalentsInner = () => {
  const [search, setSearch] = useState('');
  const [filterNature, setFilterNature] = useState<string>('all');
  const [filterNiveau, setFilterNiveau] = useState<string>('all');
  const queryClient = useQueryClient();
  const { openContactProfile } = useContactProfile();

  // Fetch contacts interested in school-talents
  const { data: contacts = [], isLoading, refetch } = useQuery({
    queryKey: ['crm-talents-contacts'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('contacts')
        .select('*')
        .contains('programs_interested', ['school-talents'])
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data as TalentsContact[];
    },
  });

  // Fetch interactions for these contacts to get "Nature du lead" and comments
  const contactIds = contacts.map(c => c.id);
  const { data: interactions = [] } = useQuery({
    queryKey: ['crm-talents-interactions', contactIds],
    queryFn: async () => {
      if (contactIds.length === 0) return [];
      const { data, error } = await supabase
        .from('interactions')
        .select('*')
        .in('contact_id', contactIds)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data;
    },
    enabled: contactIds.length > 0,
  });

  // Build interaction map (latest interaction per contact)
  const interactionMap = useMemo(() => {
    const map: Record<string, any> = {};
    for (const interaction of interactions) {
      if (!map[interaction.contact_id]) {
        map[interaction.contact_id] = interaction;
      }
    }
    return map;
  }, [interactions]);

  // Parse tags for talents-specific fields
  const getTagValue = (tags: string[] | null, prefix: string): string => {
    if (!tags) return '';
    const tag = tags.find(t => t.startsWith(prefix + ':'));
    return tag ? tag.split(':')[1] : '';
  };

  // Update contact tags mutation
  const updateTagsMutation = useMutation({
    mutationFn: async ({ contactId, tags }: { contactId: string; tags: string[] }) => {
      const { error } = await supabase
        .from('contacts')
        .update({ tags })
        .eq('id', contactId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['crm-talents-contacts'] });
    },
  });

  const setTagValue = (contact: TalentsContact, prefix: string, value: string) => {
    const currentTags = contact.tags || [];
    const filteredTags = currentTags.filter(t => !t.startsWith(prefix + ':'));
    const newTags = value ? [...filteredTags, `${prefix}:${value}`] : filteredTags;
    updateTagsMutation.mutate({ contactId: contact.id, tags: newTags });
  };

  // Update contact notes mutation
  const updateNotesMutation = useMutation({
    mutationFn: async ({ contactId, notes }: { contactId: string; notes: string }) => {
      const { error } = await supabase
        .from('contacts')
        .update({ notes })
        .eq('id', contactId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['crm-talents-contacts'] });
    },
  });

  // Filter contacts
  const filteredContacts = useMemo(() => {
    return contacts.filter(contact => {
      const matchesSearch = search === '' ||
        contact.first_name.toLowerCase().includes(search.toLowerCase()) ||
        contact.last_name.toLowerCase().includes(search.toLowerCase()) ||
        contact.email.toLowerCase().includes(search.toLowerCase()) ||
        (contact.discipline_artistique || '').toLowerCase().includes(search.toLowerCase());

      const nature = getTagValue(contact.tags, 'nature');
      const matchesNature = filterNature === 'all' || nature === filterNature;

      const matchesNiveau = filterNiveau === 'all' || contact.classe === filterNiveau;

      return matchesSearch && matchesNature && matchesNiveau;
    });
  }, [contacts, search, filterNature, filterNiveau]);

  // Export CSV
  const exportCSV = () => {
    const headers = ['Date', 'Nom', 'Prénom', 'Email', 'Téléphone', 'Nature', 'Discipline', 'Niveau', 'Statut', 'Qualification', 'Source', 'Priorité'];
    const rows = filteredContacts.map(c => [
      format(new Date(c.created_at), 'dd/MM/yyyy', { locale: fr }),
      c.last_name,
      c.first_name,
      c.email,
      c.phone || '',
      getTagValue(c.tags, 'nature'),
      c.discipline_artistique || '',
      c.classe || '',
      getTagValue(c.tags, 'statut_talents'),
      getTagValue(c.tags, 'qualification'),
      c.source || '',
      getTagValue(c.tags, 'priorite'),
    ]);

    const csv = [headers.join(','), ...rows.map(r => r.map(v => `"${v}"`).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `crm-talents-${format(new Date(), 'yyyy-MM-dd')}.csv`;
    a.click();
    toast.success('Export CSV téléchargé');
  };

  const niveauOptions = ['Seconde', 'Première', 'Terminale', 'Post-Bac', 'Autre'];

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-[hsl(220,20%,14%)] border border-[hsl(220,20%,20%)] rounded-lg p-4">
          <p className="text-sm text-muted-foreground">Total leads</p>
          <p className="text-2xl font-bold text-foreground">{contacts.length}</p>
        </div>
        <div className="bg-[hsl(220,20%,14%)] border border-[hsl(220,20%,20%)] rounded-lg p-4">
          <p className="text-sm text-muted-foreground">Élèves</p>
          <p className="text-2xl font-bold text-foreground">
            {contacts.filter(c => getTagValue(c.tags, 'nature') === 'Je suis élève').length}
          </p>
        </div>
        <div className="bg-[hsl(220,20%,14%)] border border-[hsl(220,20%,20%)] rounded-lg p-4">
          <p className="text-sm text-muted-foreground">Parents</p>
          <p className="text-2xl font-bold text-foreground">
            {contacts.filter(c => getTagValue(c.tags, 'nature') === 'Je suis parent').length}
          </p>
        </div>
        <div className="bg-[hsl(220,20%,14%)] border border-[hsl(220,20%,20%)] rounded-lg p-4">
          <p className="text-sm text-muted-foreground">À qualifier</p>
          <p className="text-2xl font-bold text-foreground">
            {contacts.filter(c => getTagValue(c.tags, 'qualification') === 'A qualifier' || !getTagValue(c.tags, 'qualification')).length}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-[200px] max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Rechercher nom, email, discipline..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]"
          />
        </div>

        <Select value={filterNature} onValueChange={setFilterNature}>
          <SelectTrigger className="w-[180px] bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
            <SelectValue placeholder="Nature du lead" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Toutes natures</SelectItem>
            <SelectItem value="Je suis élève">Élève</SelectItem>
            <SelectItem value="Je suis parent">Parent</SelectItem>
          </SelectContent>
        </Select>

        <Select value={filterNiveau} onValueChange={setFilterNiveau}>
          <SelectTrigger className="w-[160px] bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
            <SelectValue placeholder="Niveau" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous niveaux</SelectItem>
            {niveauOptions.map(n => (
              <SelectItem key={n} value={n}>{n}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Button variant="outline" size="sm" onClick={() => refetch()} className="border-[hsl(220,20%,20%)]">
          <RefreshCw className="h-4 w-4 mr-1" /> Actualiser
        </Button>

        <Button variant="outline" size="sm" onClick={exportCSV} className="border-[hsl(220,20%,20%)]">
          <Download className="h-4 w-4 mr-1" /> Export CSV
        </Button>

        <span className="text-sm text-muted-foreground ml-auto">
          {filteredContacts.length} contact{filteredContacts.length > 1 ? 's' : ''}
        </span>
      </div>

      {/* Table */}
      <div className="border border-[hsl(220,20%,20%)] rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="border-[hsl(220,20%,20%)] hover:bg-transparent">
                <TableHead className="text-muted-foreground whitespace-nowrap">Date</TableHead>
                <TableHead className="text-muted-foreground">Nom</TableHead>
                <TableHead className="text-muted-foreground">Prénom</TableHead>
                <TableHead className="text-muted-foreground whitespace-nowrap">Nature du lead</TableHead>
                <TableHead className="text-muted-foreground">Discipline</TableHead>
                <TableHead className="text-muted-foreground">Niveau</TableHead>
                <TableHead className="text-muted-foreground whitespace-nowrap">Statut Contact</TableHead>
                <TableHead className="text-muted-foreground">Qualification</TableHead>
                <TableHead className="text-muted-foreground">Source</TableHead>
                <TableHead className="text-muted-foreground">Priorité</TableHead>
                <TableHead className="text-muted-foreground">Email</TableHead>
                <TableHead className="text-muted-foreground">Téléphone</TableHead>
                <TableHead className="text-muted-foreground">Commentaires</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={13} className="text-center py-8 text-muted-foreground">
                    Chargement...
                  </TableCell>
                </TableRow>
              ) : filteredContacts.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={13} className="text-center py-8 text-muted-foreground">
                    Aucun contact trouvé
                  </TableCell>
                </TableRow>
              ) : (
                filteredContacts.map((contact) => (
                  <TableRow
                    key={contact.id}
                    className="border-[hsl(220,20%,20%)] hover:bg-[hsl(220,20%,14%)] cursor-pointer"
                    onClick={() => openContactProfile(contact as any)}
                  >
                    <TableCell className="whitespace-nowrap text-sm">
                      {format(new Date(contact.created_at), 'dd/MM/yyyy', { locale: fr })}
                    </TableCell>
                    <TableCell className="font-medium">{contact.last_name}</TableCell>
                    <TableCell>{contact.first_name}</TableCell>
                    <TableCell onClick={(e) => e.stopPropagation()}>
                      <Select
                        value={getTagValue(contact.tags, 'nature') || 'none'}
                        onValueChange={(v) => setTagValue(contact, 'nature', v === 'none' ? '' : v)}
                      >
                        <SelectTrigger className="w-[140px] h-8 text-xs bg-transparent border-[hsl(220,20%,20%)]">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="none">—</SelectItem>
                          <SelectItem value="Je suis élève">
                            <Badge className="bg-orange-500/20 text-orange-400 border-0">Je suis élève</Badge>
                          </SelectItem>
                          <SelectItem value="Je suis parent">
                            <Badge className="bg-green-500/20 text-green-400 border-0">Je suis parent</Badge>
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell className="text-sm max-w-[150px] truncate">{contact.discipline_artistique || '—'}</TableCell>
                    <TableCell onClick={(e) => e.stopPropagation()}>
                      {contact.classe ? (
                        <Badge variant="outline" className={
                          contact.classe === 'Terminale' ? 'bg-purple-500/20 text-purple-400 border-0' :
                          contact.classe === 'Première' ? 'bg-blue-500/20 text-blue-400 border-0' :
                          contact.classe === 'Seconde' ? 'bg-yellow-500/20 text-yellow-400 border-0' :
                          contact.classe === 'Post-Bac' ? 'bg-red-500/20 text-red-400 border-0' :
                          'bg-gray-500/20 text-gray-400 border-0'
                        }>
                          {contact.classe}
                        </Badge>
                      ) : '—'}
                    </TableCell>
                    <TableCell onClick={(e) => e.stopPropagation()}>
                      <Select
                        value={getTagValue(contact.tags, 'statut_talents') || 'none'}
                        onValueChange={(v) => setTagValue(contact, 'statut_talents', v === 'none' ? '' : v)}
                      >
                        <SelectTrigger className="w-[150px] h-8 text-xs bg-transparent border-[hsl(220,20%,20%)]">
                          <SelectValue placeholder="—" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="none">—</SelectItem>
                          {STATUT_OPTIONS.filter(Boolean).map(s => (
                            <SelectItem key={s} value={s as string}>{s}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell onClick={(e) => e.stopPropagation()}>
                      <Select
                        value={getTagValue(contact.tags, 'qualification') || 'none'}
                        onValueChange={(v) => setTagValue(contact, 'qualification', v === 'none' ? '' : v)}
                      >
                        <SelectTrigger className="w-[130px] h-8 text-xs bg-transparent border-[hsl(220,20%,20%)]">
                          <SelectValue placeholder="—" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="none">—</SelectItem>
                          {QUALIFICATION_OPTIONS.filter(Boolean).map(q => (
                            <SelectItem key={q} value={q as string}>{q}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">{contact.source || '—'}</TableCell>
                    <TableCell onClick={(e) => e.stopPropagation()}>
                      <Select
                        value={getTagValue(contact.tags, 'priorite') || 'none'}
                        onValueChange={(v) => setTagValue(contact, 'priorite', v === 'none' ? '' : v)}
                      >
                        <SelectTrigger className="w-[110px] h-8 text-xs bg-transparent border-[hsl(220,20%,20%)]">
                          <SelectValue placeholder="—" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="none">—</SelectItem>
                          {PRIORITE_OPTIONS.filter(Boolean).map(p => (
                            <SelectItem key={p} value={p as string}>{p}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell className="text-sm max-w-[200px] truncate">{contact.email}</TableCell>
                    <TableCell className="text-sm">{contact.phone || '—'}</TableCell>
                    <TableCell className="text-sm max-w-[200px] truncate text-muted-foreground">
                      {interactionMap[contact.id]?.comments || contact.notes || '—'}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </div>
    </div>
  );
};

const AdminCRMTalents = () => {
  return (
    <AdminLayout title="CRM Talents" description="Gestion des leads WeiD School Talents">
      <AdminCRMTalentsInner />
    </AdminLayout>
  );
};

export default AdminCRMTalents;
