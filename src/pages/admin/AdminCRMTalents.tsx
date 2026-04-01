import { useState, useMemo, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import AdminLayout from '@/components/admin/AdminLayout';
import { useContactProfile } from '@/hooks/useContactProfile';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Search, Download, RefreshCw, TableIcon, Kanban, ListTodo, Upload } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { toast } from 'sonner';
import TalentsKanbanView from '@/components/admin/TalentsKanbanView';
import TalentsTasksView from '@/components/admin/TalentsTasksView';
import { cn } from '@/lib/utils';

const STATUT_OPTIONS = [
  'Appelé sans réponse', 'Eu au téléphone', 'Faux numéro', 'Mail envoyé',
  'Message sur le répondeur', 'SMS envoyé', 'Vu en direct',
];

const QUALIFICATION_OPTIONS = [
  'A qualifier', 'Contact intéressant', 'MQL potentiel (année pro)',
  'MQL potentiel (dans 1 an min)', 'MQL validé', 'MQL validé +++',
  'Entretien planifié', 'Candidature en cours', 'Candidature effectuée',
  'Candidature refusée', 'En attente de confirmation', 'Confirmation finale',
  'Deal mort', 'Déchet',
];

const PRIORITE_OPTIONS = ['P1 (MQL)', 'P2 (MQL potentiel)', "P3 (don't know)"];
const TYPE_OPTIONS = ['Artiste', 'Sportif', 'Autre'];
const NATURE_OPTIONS = ['Je suis un élève', 'Je suis un prof', 'Je suis une entreprise', 'Autre'];
const NIVEAU_OPTIONS = ['Seconde', 'Première', 'Terminale', 'Post-Bac', 'Autre'];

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

const getTagValue = (tags: string[] | null, prefix: string): string => {
  if (!tags) return '';
  const tag = tags.find(t => t.startsWith(prefix + ':'));
  return tag ? tag.substring(prefix.length + 1) : '';
};

const AdminCRMTalentsInner = () => {
  const [search, setSearch] = useState('');
  const [filterNature, setFilterNature] = useState<string>('all');
  const [filterNiveau, setFilterNiveau] = useState<string>('all');
  const [filterQualif, setFilterQualif] = useState<string>('all');
  const [filterType, setFilterType] = useState<string>('all');
  const queryClient = useQueryClient();
  const { openContactProfile } = useContactProfile();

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

  const contactIds = useMemo(() => contacts.map(c => c.id), [contacts]);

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

  const interactionMap = useMemo(() => {
    const map: Record<string, any> = {};
    for (const interaction of interactions) {
      if (!map[interaction.contact_id]) map[interaction.contact_id] = interaction;
    }
    return map;
  }, [interactions]);

  const updateTagsMutation = useMutation({
    mutationFn: async ({ contactId, tags }: { contactId: string; tags: string[] }) => {
      const { error } = await supabase.from('contacts').update({ tags }).eq('id', contactId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['crm-talents-contacts'] });
    },
  });

  const setTagValue = useCallback((contact: TalentsContact, prefix: string, value: string) => {
    const currentTags = contact.tags || [];
    const filteredTags = currentTags.filter(t => !t.startsWith(prefix + ':'));
    const newTags = value ? [...filteredTags, `${prefix}:${value}`] : filteredTags;
    updateTagsMutation.mutate({ contactId: contact.id, tags: newTags });
  }, [updateTagsMutation]);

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
      const qualif = getTagValue(contact.tags, 'qualification');
      const matchesQualif = filterQualif === 'all' || qualif === filterQualif;
      const type = getTagValue(contact.tags, 'type_talent');
      const matchesType = filterType === 'all' || type === filterType;

      return matchesSearch && matchesNature && matchesNiveau && matchesQualif && matchesType;
    });
  }, [contacts, search, filterNature, filterNiveau, filterQualif, filterType]);

  // CSV Import handler
  const handleCSVImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const text = await file.text();
    const lines = text.split('\n');
    const headers = lines[0].split(',').map(h => h.replace(/"/g, '').trim());

    let imported = 0;
    for (let i = 1; i < lines.length; i++) {
      if (!lines[i].trim()) continue;
      // Simple CSV parsing (handles quoted fields)
      const values: string[] = [];
      let current = '';
      let inQuotes = false;
      for (const char of lines[i]) {
        if (char === '"') { inQuotes = !inQuotes; }
        else if (char === ',' && !inQuotes) { values.push(current.trim()); current = ''; }
        else { current += char; }
      }
      values.push(current.trim());

      const row: Record<string, string> = {};
      headers.forEach((h, idx) => { row[h] = values[idx] || ''; });

      const email = row['Adresse mail']?.toLowerCase().trim();
      if (!email) continue;

      const lastName = row['Nom'] || '';
      const firstName = row['Prenom'] || '';
      const phone = row['Téléphone'] || '';
      const source = row['Source'] || '';
      const discipline = row['Discipline'] || '';
      const classe = row['Quelle classe ?'] || '';
      const comments = row['Commentaires'] || '';
      const type = row['Artiste/Sportif'] || '';
      const nature = row['Nature du lead'] || '';
      const qualif = row['Qualification'] || '';
      const priorite = row['Priorité'] || '';
      const statut = row['Statut Contact'] || '';
      const nextStep = row['Next Step'] || '';
      const commentLead = row['Commentaires du lead'] || '';

      // Parse nature to clean format
      let cleanNature = '';
      if (nature.includes('parent')) cleanNature = 'Je suis parent';
      else if (nature.includes('élève') || nature.includes('eleve')) cleanNature = 'Je suis élève';
      else if (nature.includes('entreprise')) cleanNature = 'Je suis une entreprise';
      else if (nature) cleanNature = 'Autre';

      const tags: string[] = [];
      if (cleanNature) tags.push(`nature:${cleanNature}`);
      if (qualif) tags.push(`qualification:${qualif}`);
      if (priorite) tags.push(`priorite:${priorite}`);
      if (statut) tags.push(`statut_talents:${statut}`);
      if (type) tags.push(`type_talent:${type}`);
      if (nextStep) tags.push(`next_step:${nextStep}`);
      if (commentLead) tags.push(`commentaire_lead:${commentLead}`);

      // Parse discipline from nature string (after | separator)
      let parsedDiscipline = discipline;
      if (!parsedDiscipline && nature.includes('|')) {
        parsedDiscipline = nature.split('|').pop()?.trim() || '';
      }

      try {
        // Check if contact exists
        const { data: existing } = await supabase
          .from('contacts')
          .select('id, tags, programs_interested')
          .eq('email', email)
          .maybeSingle();

        if (existing) {
          // Merge tags
          const existingTags = existing.tags || [];
          const mergedTags = [...existingTags.filter((t: string) => {
            const prefix = t.split(':')[0];
            return !tags.some(nt => nt.startsWith(prefix + ':'));
          }), ...tags];

          const programs = existing.programs_interested || [];
          if (!programs.includes('school-talents')) programs.push('school-talents');

          await supabase.from('contacts').update({
            tags: mergedTags,
            programs_interested: programs,
            ...(parsedDiscipline && { discipline_artistique: parsedDiscipline }),
            ...(classe && { classe }),
            ...(comments && { notes: comments }),
            ...(phone && !existing ? { phone } : {}),
          }).eq('id', existing.id);
        } else {
          await supabase.from('contacts').insert({
            first_name: firstName || 'N/A',
            last_name: lastName || 'N/A',
            email,
            phone: phone || null,
            source: source || 'import-notion',
            discipline_artistique: parsedDiscipline || null,
            classe: classe || null,
            notes: comments || null,
            programs_interested: ['school-talents'],
            tags,
            status: 'new',
          });
        }
        imported++;
      } catch (err) {
        console.error('Import error for', email, err);
      }
    }

    toast.success(`${imported} contacts importés`);
    refetch();
    e.target.value = '';
  };

  const exportCSV = () => {
    const headers = ['Date', 'Nom', 'Prénom', 'Email', 'Téléphone', 'Type', 'Nature', 'Discipline', 'Niveau', 'Statut Contact', 'Qualification', 'Source', 'Priorité', 'Next Step', 'Commentaires'];
    const rows = filteredContacts.map(c => [
      format(new Date(c.created_at), 'dd/MM/yyyy', { locale: fr }),
      c.last_name, c.first_name, c.email, c.phone || '',
      getTagValue(c.tags, 'type_talent'),
      getTagValue(c.tags, 'nature'),
      c.discipline_artistique || '',
      c.classe || '',
      getTagValue(c.tags, 'statut_talents'),
      getTagValue(c.tags, 'qualification'),
      c.source || '',
      getTagValue(c.tags, 'priorite'),
      getTagValue(c.tags, 'next_step'),
      interactionMap[c.id]?.comments || c.notes || '',
    ]);

    const csv = [headers.join(','), ...rows.map(r => r.map(v => `"${(v || '').replace(/"/g, '""')}"`).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `crm-talents-${format(new Date(), 'yyyy-MM-dd')}.csv`;
    a.click();
    toast.success('Export CSV téléchargé');
  };

  const handleQualificationChange = (contact: TalentsContact, newQualif: string) => {
    setTagValue(contact, 'qualification', newQualif);
  };

  const InlineSelect = ({ contact, prefix, options, width = 'w-[140px]' }: { contact: TalentsContact; prefix: string; options: string[]; width?: string }) => (
    <Select
      value={getTagValue(contact.tags, prefix) || 'none'}
      onValueChange={(v) => setTagValue(contact, prefix, v === 'none' ? '' : v)}
    >
      <SelectTrigger className={cn(width, "h-8 text-xs bg-transparent border-[hsl(220,20%,20%)]")}>
        <SelectValue placeholder="—" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="none">—</SelectItem>
        {options.map(o => <SelectItem key={o} value={o}>{o}</SelectItem>)}
      </SelectContent>
    </Select>
  );

  // Stats - same as CRM dashboard style
  const stats = useMemo(() => {
    const toCallToday = contacts.filter(c => {
      const statut = getTagValue(c.tags, 'statut_talents');
      return statut === 'Appelé sans réponse' || statut === 'Message sur le répondeur' || !statut;
    }).length;
    const confirmationsJPO = contacts.filter(c => getTagValue(c.tags, 'qualification') === 'Entretien planifié' || getTagValue(c.tags, 'qualification') === 'Candidature en cours').length;
    const reunionsInfo = contacts.filter(c => getTagValue(c.tags, 'statut_talents') === 'Eu au téléphone' || getTagValue(c.tags, 'statut_talents') === 'Vu en direct').length;
    const conversionBrochure = contacts.filter(c => {
      const q = getTagValue(c.tags, 'qualification');
      return q?.startsWith('MQL validé') || q === 'Candidature effectuée' || q === 'Confirmation finale';
    }).length;
    const leadsChauds = contacts.filter(c => {
      const p = getTagValue(c.tags, 'priorite');
      return p === 'P1 (MQL)';
    }).length;
    return { toCallToday, confirmationsJPO, reunionsInfo, conversionBrochure, leadsChauds };
  }, [contacts]);

  return (
    <div className="space-y-4">
      {/* Stats boxes */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
        {[
          { label: 'À rappeler aujourd\'hui', value: stats.toCallToday, icon: '📞' },
          { label: 'Confirmations JPO', value: stats.confirmationsJPO, icon: '✅' },
          { label: 'Réunions d\'info', value: stats.reunionsInfo, icon: '📋' },
          { label: 'Conversion Brochure', value: stats.conversionBrochure, icon: '📈' },
          { label: 'Leads chauds', value: stats.leadsChauds, icon: '🔥' },
        ].map(s => (
          <div key={s.label} className="bg-[hsl(220,20%,14%)] border border-[hsl(220,20%,20%)] rounded-lg p-4">
            <div className="flex items-center gap-2">
              <span className="text-lg">{s.icon}</span>
              <p className="text-xs text-muted-foreground">{s.label}</p>
            </div>
            <p className="text-2xl font-bold text-foreground mt-1">{s.value}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2 items-center">
        <div className="relative flex-1 min-w-[180px] max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Rechercher..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-10 bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]" />
        </div>

        <Select value={filterType} onValueChange={setFilterType}>
          <SelectTrigger className="w-[130px] bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]"><SelectValue placeholder="Type" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous types</SelectItem>
            {TYPE_OPTIONS.map(t => <SelectItem key={t} value={t}>{t}</SelectItem>)}
          </SelectContent>
        </Select>

        <div className="flex gap-1.5 items-center">
          {[
            { value: 'Je suis un élève', label: '🔵 Je suis un élève', color: 'bg-blue-600 hover:bg-blue-700 text-white' },
            { value: 'Je suis un prof', label: '🟢 Je suis un prof', color: 'bg-emerald-600 hover:bg-emerald-700 text-white' },
            { value: 'Je suis une entreprise', label: '🟠 Je suis une entreprise', color: 'bg-orange-600 hover:bg-orange-700 text-white' },
            { value: 'Autre', label: '⚪ Autre', color: 'bg-gray-500 hover:bg-gray-600 text-white' },
          ].map(opt => (
            <button
              key={opt.value}
              onClick={() => setFilterNature(filterNature === opt.value ? 'all' : opt.value)}
              className={cn(
                'px-3 py-1.5 rounded-md text-xs font-medium transition-all border',
                filterNature === opt.value
                  ? `${opt.color} border-transparent ring-2 ring-white/30`
                  : 'bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)] text-muted-foreground hover:text-foreground'
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <Select value={filterQualif} onValueChange={setFilterQualif}>
          <SelectTrigger className="w-[170px] bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]"><SelectValue placeholder="Qualification" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Toutes qualif.</SelectItem>
            {QUALIFICATION_OPTIONS.map(q => <SelectItem key={q} value={q}>{q}</SelectItem>)}
          </SelectContent>
        </Select>

        <Select value={filterNiveau} onValueChange={setFilterNiveau}>
          <SelectTrigger className="w-[130px] bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]"><SelectValue placeholder="Niveau" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous niveaux</SelectItem>
            {NIVEAU_OPTIONS.map(n => <SelectItem key={n} value={n}>{n}</SelectItem>)}
          </SelectContent>
        </Select>

        <Button variant="outline" size="sm" onClick={() => refetch()} className="border-[hsl(220,20%,20%)]">
          <RefreshCw className="h-4 w-4" />
        </Button>
        <Button variant="outline" size="sm" onClick={exportCSV} className="border-[hsl(220,20%,20%)]">
          <Download className="h-4 w-4 mr-1" /> CSV
        </Button>
        <label>
          <Button variant="outline" size="sm" className="border-[hsl(220,20%,20%)] cursor-pointer" asChild>
            <span><Upload className="h-4 w-4 mr-1" /> Import</span>
          </Button>
          <input type="file" accept=".csv" className="hidden" onChange={handleCSVImport} />
        </label>

        <span className="text-sm text-muted-foreground ml-auto">
          {filteredContacts.length} contact{filteredContacts.length > 1 ? 's' : ''}
        </span>
      </div>

      {/* Tabs: Table / Kanban / Tasks */}
      <Tabs defaultValue="table" className="w-full">
        <TabsList className="bg-[hsl(220,20%,14%)] border border-[hsl(220,20%,20%)]">
          <TabsTrigger value="table" className="gap-1.5"><TableIcon className="h-4 w-4" /> Tableau</TabsTrigger>
          <TabsTrigger value="kanban" className="gap-1.5"><Kanban className="h-4 w-4" /> Kanban</TabsTrigger>
          <TabsTrigger value="tasks" className="gap-1.5"><ListTodo className="h-4 w-4" /> Tâches</TabsTrigger>
        </TabsList>

        {/* TABLE VIEW */}
        <TabsContent value="table" className="mt-4">
          <div className="border border-[hsl(220,20%,20%)] rounded-lg overflow-hidden">
           <div className="overflow-x-auto max-h-[calc(100vh-380px)]">
              <Table className="min-w-[1800px]">
                <TableHeader>
                  <TableRow className="border-[hsl(220,20%,20%)] hover:bg-transparent">
                    <TableHead className="text-muted-foreground whitespace-nowrap">Date</TableHead>
                    <TableHead className="text-muted-foreground">Nom</TableHead>
                    <TableHead className="text-muted-foreground">Prénom</TableHead>
                    <TableHead className="text-muted-foreground whitespace-nowrap">Type</TableHead>
                    <TableHead className="text-muted-foreground whitespace-nowrap">Nature du lead</TableHead>
                    <TableHead className="text-muted-foreground">Discipline</TableHead>
                    <TableHead className="text-muted-foreground">Niveau</TableHead>
                    <TableHead className="text-muted-foreground whitespace-nowrap">Statut Contact</TableHead>
                    <TableHead className="text-muted-foreground">Qualification</TableHead>
                    <TableHead className="text-muted-foreground">Source</TableHead>
                    <TableHead className="text-muted-foreground">Priorité</TableHead>
                    <TableHead className="text-muted-foreground whitespace-nowrap">Next Step</TableHead>
                    <TableHead className="text-muted-foreground">Email</TableHead>
                    <TableHead className="text-muted-foreground">Téléphone</TableHead>
                    <TableHead className="text-muted-foreground">Commentaires</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableRow><TableCell colSpan={15} className="text-center py-8 text-muted-foreground">Chargement...</TableCell></TableRow>
                  ) : filteredContacts.length === 0 ? (
                    <TableRow><TableCell colSpan={15} className="text-center py-8 text-muted-foreground">Aucun contact trouvé</TableCell></TableRow>
                  ) : (
                    filteredContacts.map((contact) => (
                      <TableRow key={contact.id} className="border-[hsl(220,20%,20%)] hover:bg-[hsl(220,20%,14%)] cursor-pointer" onClick={() => openContactProfile(contact as any)}>
                        <TableCell className="whitespace-nowrap text-sm">{format(new Date(contact.created_at), 'dd/MM/yy', { locale: fr })}</TableCell>
                        <TableCell className="font-medium">{contact.last_name}</TableCell>
                        <TableCell>{contact.first_name}</TableCell>
                        <TableCell onClick={(e) => e.stopPropagation()}>
                          <InlineSelect contact={contact} prefix="type_talent" options={TYPE_OPTIONS} width="w-[100px]" />
                        </TableCell>
                        <TableCell onClick={(e) => e.stopPropagation()}>
                          <InlineSelect contact={contact} prefix="nature" options={NATURE_OPTIONS} width="w-[140px]" />
                        </TableCell>
                        <TableCell className="text-sm max-w-[120px] truncate">{contact.discipline_artistique || '—'}</TableCell>
                        <TableCell>
                          {contact.classe ? (
                            <Badge variant="outline" className={cn("text-[10px] border-0",
                              contact.classe === 'Terminale' ? 'bg-purple-500/20 text-purple-400' :
                              contact.classe === 'Post-Bac' ? 'bg-red-500/20 text-red-400' :
                              'bg-gray-500/20 text-gray-400'
                            )}>{contact.classe}</Badge>
                          ) : '—'}
                        </TableCell>
                        <TableCell onClick={(e) => e.stopPropagation()}>
                          <InlineSelect contact={contact} prefix="statut_talents" options={STATUT_OPTIONS} width="w-[160px]" />
                        </TableCell>
                        <TableCell onClick={(e) => e.stopPropagation()}>
                          <InlineSelect contact={contact} prefix="qualification" options={QUALIFICATION_OPTIONS} width="w-[170px]" />
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground max-w-[120px] truncate">{contact.source || '—'}</TableCell>
                        <TableCell onClick={(e) => e.stopPropagation()}>
                          <InlineSelect contact={contact} prefix="priorite" options={PRIORITE_OPTIONS} width="w-[140px]" />
                        </TableCell>
                        <TableCell className="text-xs max-w-[120px] truncate">{getTagValue(contact.tags, 'next_step') || '—'}</TableCell>
                        <TableCell className="text-xs max-w-[160px] truncate">{contact.email}</TableCell>
                        <TableCell className="text-xs">{contact.phone || '—'}</TableCell>
                        <TableCell className="text-xs max-w-[200px] truncate text-muted-foreground">
                          {interactionMap[contact.id]?.comments || contact.notes || '—'}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
        </TabsContent>

        {/* KANBAN VIEW */}
        <TabsContent value="kanban" className="mt-4">
          <TalentsKanbanView
            contacts={filteredContacts}
            onContactClick={(c) => openContactProfile(c as any)}
            onQualificationChange={handleQualificationChange}
            getTagValue={getTagValue}
          />
        </TabsContent>

        {/* TASKS VIEW */}
        <TabsContent value="tasks" className="mt-4">
          <TalentsTasksView contactIds={contactIds} contacts={contacts} />
        </TabsContent>
      </Tabs>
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
