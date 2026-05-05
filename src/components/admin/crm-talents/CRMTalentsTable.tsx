import { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Search, Plus, Download, ArrowUp, ArrowDown, ArrowUpDown } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import AddTalentDialog from './AddTalentDialog';
import EditTalentSheet from './EditTalentSheet';
import CRMTalentsFilters from './CRMTalentsFilters';
import CRMTalentsDashboard from './CRMTalentsDashboard';
import CRMTalentsKanban from './CRMTalentsKanban';
import CRMTalentsWeeklyCalendar from './CRMTalentsWeeklyCalendar';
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
  commentaire_francois: string | null;
  created_at: string;
  updated_at: string;
};

// Notion-style pastel tags (light bg + dark text)
const BADGE_COLORS: Record<string, string> = {
  'Je suis élève': 'bg-[#FCE4E4] text-[#A8302D]',
  'Je suis parent': 'bg-[#FBE4D0] text-[#9C4A1B]',
  'Autre': 'bg-[#F5EFE0] text-[#7A6027]',
  'Terminale': 'bg-[#FBE4C8] text-[#9C4A1B]',
  'Première': 'bg-[#D9EFD9] text-[#2F6B2F]',
  'Seconde': 'bg-[#E2E8F0] text-[#334155]',
  'Post-Bac': 'bg-[#EADEF5] text-[#6B3FA0]',
  'Artiste': 'bg-[#D9EFD9] text-[#2F6B2F]',
  'Sportif': 'bg-[#FCE4E4] text-[#A8302D]',
  'Bulldozer': 'bg-[#DCEBF7] text-[#1F4E7A]',
  'Téléc': 'bg-[#EADEF5] text-[#6B3FA0]',
  'Organique': 'bg-[#D9EFD9] text-[#2F6B2F]',
  'A qualifier': 'bg-[#FBF1C7] text-[#8A6A12]',
  'MQL validé': 'bg-[#D9EFD9] text-[#2F6B2F]',
  'Deal mort': 'bg-[#EDEDED] text-[#4B4B4B]',
  'Nouveau': 'bg-[#DCEBF7] text-[#1F4E7A]',
  'Prospect': 'bg-[#EADEF5] text-[#6B3FA0]',
  'Nouveau lead': 'bg-[#DCEBF7] text-[#1F4E7A]',
  'Eu au téléphone': 'bg-[#D9EFD9] text-[#2F6B2F]',
  'Brochure WeiD School Talents': 'bg-[#FBE4D0] text-[#9C4A1B]',
  'Brochure WeiD Talents Site Web': 'bg-[#FBE4D0] text-[#9C4A1B]',
  'fb': 'bg-[#F0F0F0] text-[#4B4B4B]',
  'ig': 'bg-[#F0F0F0] text-[#4B4B4B]',
};

const getBadgeClass = (value: string | null) => {
  if (!value) return '';
  return BADGE_COLORS[value] || 'bg-[#F0F0F0] text-[#4B4B4B]';
};

type SortConfig = { key: keyof CRMTalent; direction: 'asc' | 'desc' };

const columns: { key: keyof CRMTalent; label: string; width: number; type?: 'badge' | 'date' | 'datetime' }[] = [
  { key: 'date_contact', label: 'Date Contact', width: 140, type: 'datetime' },
  { key: 'nom', label: 'Nom', width: 120 },
  { key: 'prenom', label: 'Prénom', width: 100 },
  { key: 'commentaire', label: 'Commentaire / Discipline', width: 200 },
  { key: 'commentaire_francois', label: 'Commentaire de François', width: 220 },
  { key: 'nature_lead', label: 'Nature du lead', width: 130, type: 'badge' },
  { key: 'niveau_etudes', label: "Niveau d'études", width: 90, type: 'badge' },
  { key: 'statut_contact', label: 'Statut Contact', width: 120, type: 'badge' },
  { key: 'qualification', label: 'Qualification', width: 110, type: 'badge' },
  { key: 'source', label: 'Source', width: 130, type: 'badge' },
  
  { key: 'email', label: 'Adresse mail', width: 180 },
  { key: 'telephone', label: 'Téléphone', width: 120 },
  { key: 'date_next_step', label: 'Date Next Step', width: 130, type: 'date' },
  { key: 'artiste_ou_sportif', label: 'Artiste ou sportif', width: 110, type: 'badge' },
  { key: 'dernier_contact', label: 'Dernier contact', width: 130, type: 'date' },
  { key: 'next_step', label: 'Next Step', width: 120 },
  
  { key: 'boucle_mail', label: 'Boucle mail ?', width: 90 },
  { key: 'priorite', label: 'Priorité', width: 80 },
];

const TABS = [
  { key: 'table', label: '☰ Table' },
  { key: 'kanban', label: '☷ Tableau kanban' },
  { key: 'taches', label: '☑ Tâches' },
];

export default function CRMTalentsTable() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<SortConfig>({ key: 'date_contact', direction: 'desc' });
  const [addOpen, setAddOpen] = useState(false);
  const [editTalent, setEditTalent] = useState<CRMTalent | null>(null);
  const [filters, setFilters] = useState<Record<string, string[]>>({});
  const [activeTab, setActiveTab] = useState('table');
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const { data: talents = [], isLoading } = useQuery({
    queryKey: ['crm-talents'],
    queryFn: async () => {
      const allData: CRMTalent[] = [];
      let from = 0;
      const pageSize = 1000;
      while (true) {
        const { data, error } = await supabase
          .from('crm_talents')
          .select('*')
          .order('date_contact', { ascending: false })
          .range(from, from + pageSize - 1);
        if (error) throw error;
        if (!data || data.length === 0) break;
        allData.push(...(data as CRMTalent[]));
        if (data.length < pageSize) break;
        from += pageSize;
      }
      return allData;
    },
  });

  const filtered = useMemo(() => {
    let result = talents;
    if (search) {
      const s = search.toLowerCase().trim();
      result = result.filter(t => {
        const prenom = (t.prenom || '').toLowerCase();
        const nom = (t.nom || '').toLowerCase();
        const combined1 = `${prenom} ${nom}`.trim();
        const combined2 = `${nom} ${prenom}`.trim();
        return (
          combined1.includes(s) ||
          combined2.includes(s) ||
          t.email?.toLowerCase().includes(s) ||
          t.telephone?.toLowerCase().includes(s)
        );
      });
    }
    Object.entries(filters).forEach(([key, values]) => {
      if (values && values.length > 0) {
        result = result.filter(t => {
          const raw = (t as any)[key];
          if (!raw) return false;
          const normalized = /^post[\s-]?bac$/i.test(raw.trim()) ? 'Post-Bac' : raw.trim();
          return values.includes(normalized);
        });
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

  const toggleSelectAll = () => {
    if (selected.size === filtered.length) setSelected(new Set());
    else setSelected(new Set(filtered.map(t => t.id)));
  };

  const toggleSelect = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSelected(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const fmtDate = (val: string | null) => {
    if (!val) return '';
    try { return format(new Date(val), 'dd/MM/yyyy', { locale: fr }); } catch { return val; }
  };

  const fmtDateTime = (val: string | null) => {
    if (!val) return '';
    try { return format(new Date(val), 'd MMM yyyy HH:mm', { locale: fr }); } catch { return val; }
  };

  // Temporary highlight: show a colored dot for brochure site leads (today only — remove after 2026-04-04)
  const isNewBrochureLead = (talent: CRMTalent) => {
    const today = new Date().toISOString().slice(0, 10);
    return today <= '2026-04-04' && talent.source === 'Brochure WeiD Talents Site Web';
  };

  const renderCell = (talent: CRMTalent, col: typeof columns[number]) => {
    let val = (talent as any)[col.key];
    if (col.key === 'commentaire') {
      const c = talent.commentaire?.trim();
      const d = talent.discipline?.trim();
      val = [c, d].filter(Boolean).join(' / ');
    }
    if (col.key === 'prenom' || col.key === 'nom') {
      const showDot = isNewBrochureLead(talent);
      return (
        <span className="flex items-center gap-1.5 truncate">
          {showDot && <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 shrink-0 animate-pulse" />}
          {val || ''}
        </span>
      );
    }
    if (col.type === 'badge' && val) {
      return (
        <span className={`inline-flex items-center text-[11px] px-1.5 py-0.5 rounded font-medium whitespace-nowrap ${getBadgeClass(val)}`}>
          {val}
        </span>
      );
    }
    if (col.type === 'date') return <span className="text-[#6B6B6B]">{fmtDate(val)}</span>;
    if (col.type === 'datetime') return <span className="text-[#6B6B6B]">{fmtDateTime(val)}</span>;
    return <span className="truncate text-[#1A1A1A]">{val || ''}</span>;
  };

  const SortIcon = ({ colKey }: { colKey: keyof CRMTalent }) => {
    if (sort.key !== colKey) return <ArrowUpDown className="h-3 w-3 ml-0.5 opacity-30 shrink-0" />;
    return sort.direction === 'asc'
      ? <ArrowUp className="h-3 w-3 ml-0.5 text-primary shrink-0" />
      : <ArrowDown className="h-3 w-3 ml-0.5 text-primary shrink-0" />;
  };

  const totalWidth = columns.reduce((s, c) => s + c.width, 0) + 40; // +40 for checkbox col

  return (
    <div className="space-y-0">
      {/* Dashboard KPIs */}
      <CRMTalentsDashboard talents={talents} onTalentClick={setEditTalent} />

      {/* Tabs row */}
      <div className="flex items-center gap-1 border-b border-[hsl(220,20%,18%)] pb-0 mb-0">
        {TABS.map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-3 py-2 text-xs font-medium border-b-2 transition-colors ${
              activeTab === tab.key
                ? 'border-foreground text-foreground'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
          >
            {tab.label}
          </button>
        ))}
        {/* Quick filters as pills */}
        <CRMTalentsFilters talents={talents} filters={filters} setFilters={setFilters} />
      </div>

      {/* Toolbar */}
      <div className="flex items-center justify-between py-2 gap-2">
        <div className="relative w-64">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <Input
            placeholder="Rechercher..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-8 h-7 text-xs bg-transparent border-[hsl(220,20%,22%)]"
          />
        </div>
        <div className="flex gap-1.5">
          <Button variant="ghost" size="sm" className="h-7 text-xs text-muted-foreground" onClick={() => exportTalentsCSV(filtered)}>
            <Download className="h-3 w-3 mr-1" /> CSV
          </Button>
          <Button variant="ghost" size="sm" className="h-7 text-xs text-muted-foreground" onClick={() => exportTalentsXLSX(filtered)}>
            <Download className="h-3 w-3 mr-1" /> Excel
          </Button>
          <Button size="sm" className="h-7 text-xs bg-blue-600 hover:bg-blue-700 text-white" onClick={() => setAddOpen(true)}>
            <Plus className="h-3 w-3 mr-1" /> Nouveau
          </Button>
        </div>
      </div>

      {activeTab === 'kanban' ? (
        <CRMTalentsKanban talents={filtered} onTalentClick={setEditTalent} />
      ) : activeTab === 'table' ? (
        <>
          {/* Table — Excel-like: fixed viewport height, horizontal + vertical scroll */}
          <div className="border border-[hsl(220,20%,18%)] rounded-sm overflow-auto" style={{ maxHeight: 'calc(100vh - 280px)' }}>
              <table className="text-[11px] leading-none" style={{ tableLayout: 'fixed', minWidth: 'max-content', width: totalWidth }}>
              <thead className="sticky top-0 z-10 bg-[hsl(220,20%,13%)]">
                <tr className="border-b border-[hsl(220,20%,20%)]">
                  <th style={{ width: 40 }} className="px-2 py-1">
                    <Checkbox
                      checked={selected.size === filtered.length && filtered.length > 0}
                      onCheckedChange={toggleSelectAll}
                      className="h-3.5 w-3.5"
                    />
                  </th>
                  {columns.map(col => (
                    <th
                      key={col.key}
                      style={{ width: col.width }}
                      className="px-2 py-1 text-left font-medium text-muted-foreground cursor-pointer select-none hover:text-foreground whitespace-nowrap overflow-hidden text-ellipsis"
                      onClick={() => toggleSort(col.key)}
                    >
                      <div className="flex items-center gap-0.5">
                        <span className="truncate">{col.label}</span>
                        <SortIcon colKey={col.key} />
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr><td colSpan={columns.length + 1} className="text-center py-12 text-muted-foreground">Chargement...</td></tr>
                ) : filtered.length === 0 ? (
                  <tr><td colSpan={columns.length + 1} className="text-center py-12 text-muted-foreground">Aucun talent trouvé</td></tr>
                ) : (
                  filtered.map((talent, i) => (
                    <tr
                      key={talent.id}
                      className={`border-b border-[hsl(220,20%,16%)] cursor-pointer transition-colors hover:bg-[hsl(220,20%,15%)] ${
                        selected.has(talent.id) ? 'bg-blue-500/10' : i % 2 === 0 ? 'bg-[hsl(220,20%,11%)]' : 'bg-[hsl(220,20%,12%)]'
                      }`}
                      onClick={() => setEditTalent(talent)}
                    >
                      <td style={{ width: 40 }} className="px-2 py-[4px]">
                        <Checkbox
                          checked={selected.has(talent.id)}
                          onCheckedChange={() => {}}
                          onClick={(e) => toggleSelect(talent.id, e)}
                          className="h-3.5 w-3.5"
                        />
                      </td>
                      {columns.map(col => (
                        <td
                          key={col.key}
                          style={{ width: col.width }}
                          className="px-2 py-[6px] overflow-hidden text-ellipsis whitespace-nowrap"
                        >
                          {renderCell(talent, col)}
                        </td>
                      ))}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="text-[10px] text-muted-foreground pt-1">
            {filtered.length} enregistrement{filtered.length !== 1 ? 's' : ''}
            {selected.size > 0 && ` · ${selected.size} sélectionné${selected.size !== 1 ? 's' : ''}`}
          </div>
        </>
      ) : (
        <CRMTalentsWeeklyCalendar talents={filtered} onTalentClick={setEditTalent} />
      )}

      <AddTalentDialog open={addOpen} onOpenChange={setAddOpen} />
      <EditTalentSheet talent={editTalent} onClose={() => setEditTalent(null)} />
    </div>
  );
}
