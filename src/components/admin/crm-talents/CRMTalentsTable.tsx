import { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { Search, Plus, Download, ArrowUp, ArrowDown, ArrowUpDown } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import AddTalentDialog from './AddTalentDialog';
import EditTalentSheet from './EditTalentSheet';
import CRMTalentsFilters from './CRMTalentsFilters';
import { exportTalentsCSV, exportTalentsXLSX } from './exportTalents';

export type CRMTalent = {
  id: string;
  date_contact: string | null;
  prenom: string | null;
  nom: string | null;
  commentaire: string | null;
  nature_lead: string | null;
  discipline: string | null;
  niveau_etudes: string | null;
  statut_contact: string | null;
  qualification: string | null;
  source: string | null;
  artiste_sportif: string | null;
  email: string | null;
  telephone: string | null;
  commentaires: string | null;
  date_next_step: string | null;
  artiste_ou_sportif: string | null;
  dernier_contact: string | null;
  next_step: string | null;
  quelle_classe: string | null;
  boucle_mail: string | null;
  priorite: string | null;
  created_at: string;
  updated_at: string;
};

const BADGE_COLORS: Record<string, string> = {
  'Je suis parent': 'bg-orange-500/20 text-orange-400 border-orange-500/30',
  'Je suis élève': 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
  'Terminale': 'bg-red-500/20 text-red-400 border-red-500/30',
  'Première': 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  'Seconde': 'bg-violet-500/20 text-violet-400 border-violet-500/30',
  'Post-Bac': 'bg-amber-500/20 text-amber-400 border-amber-500/30',
  'Autre': 'bg-gray-500/20 text-gray-400 border-gray-500/30',
  'Artiste': 'bg-orange-500/20 text-orange-400 border-orange-500/30',
  'Sportif': 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
  'Bulldozer': 'bg-sky-500/20 text-sky-400 border-sky-500/30',
  'Téléc': 'bg-purple-500/20 text-purple-400 border-purple-500/30',
  'Organique': 'bg-green-500/20 text-green-400 border-green-500/30',
  'A qualifier': 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
};

const getBadgeClass = (value: string | null) => {
  if (!value) return '';
  return BADGE_COLORS[value] || 'bg-muted text-muted-foreground border-border';
};

type SortConfig = { key: keyof CRMTalent; direction: 'asc' | 'desc' };

const columns: { key: keyof CRMTalent; label: string; width: string; type?: 'badge' | 'date' | 'datetime' }[] = [
  { key: 'date_contact', label: 'Date Contact', width: '140px', type: 'datetime' },
  { key: 'prenom', label: 'Prénom', width: '120px' },
  { key: 'nom', label: 'Nom', width: '120px' },
  { key: 'nature_lead', label: 'Nature du lead', width: '150px', type: 'badge' },
  { key: 'discipline', label: 'Discipline', width: '130px' },
  { key: 'niveau_etudes', label: "Niveau d'études", width: '130px', type: 'badge' },
  { key: 'statut_contact', label: 'Statut Contact', width: '160px', type: 'badge' },
  { key: 'qualification', label: 'Qualification', width: '140px', type: 'badge' },
  { key: 'source', label: 'Source', width: '120px', type: 'badge' },
  { key: 'artiste_sportif', label: 'Artiste/Sportif', width: '130px', type: 'badge' },
  { key: 'email', label: 'Email', width: '200px' },
  { key: 'telephone', label: 'Téléphone', width: '140px' },
  { key: 'commentaire', label: 'Commentaire', width: '200px' },
  { key: 'commentaires', label: 'Commentaires', width: '200px' },
  { key: 'date_next_step', label: 'Date Next Step', width: '130px', type: 'date' },
  { key: 'artiste_ou_sportif', label: 'Artiste ou sportif ?', width: '150px' },
  { key: 'dernier_contact', label: 'Dernier contact', width: '130px', type: 'date' },
  { key: 'next_step', label: 'Next Step', width: '150px' },
  { key: 'quelle_classe', label: 'Quelle classe ?', width: '130px', type: 'badge' },
  { key: 'boucle_mail', label: 'Boucle mail ?', width: '120px' },
  { key: 'priorite', label: 'Priorité', width: '120px' },
];

export default function CRMTalentsTable() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<SortConfig>({ key: 'date_contact', direction: 'desc' });
  const [addOpen, setAddOpen] = useState(false);
  const [editTalent, setEditTalent] = useState<CRMTalent | null>(null);
  const [filters, setFilters] = useState<Record<string, string>>({});

  const { data: talents = [], isLoading } = useQuery({
    queryKey: ['crm-talents'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('crm_talents')
        .select('*')
        .order('date_contact', { ascending: false });
      if (error) throw error;
      return data as CRMTalent[];
    },
  });

  const filtered = useMemo(() => {
    let result = talents;

    if (search) {
      const s = search.toLowerCase();
      result = result.filter(t =>
        [t.prenom, t.nom, t.email, t.telephone].some(v => v?.toLowerCase().includes(s))
      );
    }

    Object.entries(filters).forEach(([key, value]) => {
      if (value) {
        result = result.filter(t => (t as any)[key] === value);
      }
    });

    result = [...result].sort((a, b) => {
      const aVal = (a as any)[sort.key] ?? '';
      const bVal = (b as any)[sort.key] ?? '';
      const cmp = String(aVal).localeCompare(String(bVal));
      return sort.direction === 'asc' ? cmp : -cmp;
    });

    return result;
  }, [talents, search, sort, filters]);

  const toggleSort = (key: keyof CRMTalent) => {
    setSort(prev =>
      prev.key === key
        ? { key, direction: prev.direction === 'asc' ? 'desc' : 'asc' }
        : { key, direction: 'asc' }
    );
  };

  const formatDate = (val: string | null) => {
    if (!val) return '';
    try { return format(new Date(val), 'dd/MM/yyyy', { locale: fr }); } catch { return val; }
  };

  const formatDateTime = (val: string | null) => {
    if (!val) return '';
    try { return format(new Date(val), 'dd/MM/yyyy HH:mm', { locale: fr }); } catch { return val; }
  };

  const renderCell = (talent: CRMTalent, col: typeof columns[number]) => {
    const val = (talent as any)[col.key];
    if (col.type === 'badge' && val) {
      return <Badge variant="outline" className={`text-xs whitespace-nowrap ${getBadgeClass(val)}`}>{val}</Badge>;
    }
    if (col.type === 'date') return formatDate(val);
    if (col.type === 'datetime') return formatDateTime(val);
    return val || '';
  };

  const SortIcon = ({ colKey }: { colKey: keyof CRMTalent }) => {
    if (sort.key !== colKey) return <ArrowUpDown className="h-3 w-3 ml-1 opacity-40" />;
    return sort.direction === 'asc'
      ? <ArrowUp className="h-3 w-3 ml-1 text-primary" />
      : <ArrowDown className="h-3 w-3 ml-1 text-primary" />;
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Rechercher par nom, prénom, email, téléphone..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-10 bg-[hsl(220,20%,14%)] border-[hsl(220,20%,22%)]"
          />
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" className="border-[hsl(220,20%,25%)]" onClick={() => exportTalentsCSV(filtered)}>
            <Download className="h-4 w-4 mr-1" /> CSV
          </Button>
          <Button variant="outline" size="sm" className="border-[hsl(220,20%,25%)]" onClick={() => exportTalentsXLSX(filtered)}>
            <Download className="h-4 w-4 mr-1" /> Excel
          </Button>
          <Button size="sm" variant="primary" onClick={() => setAddOpen(true)}>
            <Plus className="h-4 w-4 mr-1" /> Ajouter un talent
          </Button>
        </div>
      </div>

      <CRMTalentsFilters talents={talents} filters={filters} setFilters={setFilters} />

      <div className="rounded-lg border border-[hsl(220,20%,18%)] bg-[hsl(220,20%,12%)] overflow-hidden">
        <div className="overflow-auto" style={{ maxHeight: 'calc(100vh - 320px)' }}>
          <Table>
            <TableHeader>
              <TableRow className="border-[hsl(220,20%,18%)] hover:bg-transparent">
                {columns.map(col => (
                  <TableHead
                    key={col.key}
                    style={{ width: col.width, minWidth: col.width }}
                    className="cursor-pointer select-none whitespace-nowrap text-xs font-semibold text-muted-foreground hover:text-foreground"
                    onClick={() => toggleSort(col.key)}
                  >
                    <div className="flex items-center">
                      {col.label}
                      <SortIcon colKey={col.key} />
                    </div>
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow><TableCell colSpan={columns.length} className="text-center py-8 text-muted-foreground">Chargement...</TableCell></TableRow>
              ) : filtered.length === 0 ? (
                <TableRow><TableCell colSpan={columns.length} className="text-center py-8 text-muted-foreground">Aucun talent trouvé</TableCell></TableRow>
              ) : (
                filtered.map(talent => (
                  <TableRow
                    key={talent.id}
                    className="border-[hsl(220,20%,18%)] cursor-pointer hover:bg-[hsl(220,20%,16%)] text-sm"
                    onClick={() => setEditTalent(talent)}
                  >
                    {columns.map(col => (
                      <TableCell key={col.key} style={{ width: col.width, minWidth: col.width }} className="py-2 px-3 text-xs truncate max-w-[200px]">
                        {renderCell(talent, col)}
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
        <div className="px-4 py-2 border-t border-[hsl(220,20%,18%)] text-xs text-muted-foreground">
          {filtered.length} résultat{filtered.length !== 1 ? 's' : ''}
        </div>
      </div>

      <AddTalentDialog open={addOpen} onOpenChange={setAddOpen} />
      <EditTalentSheet talent={editTalent} onClose={() => setEditTalent(null)} />
    </div>
  );
}
