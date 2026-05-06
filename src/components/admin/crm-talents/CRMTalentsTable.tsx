import { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

import { Checkbox } from '@/components/ui/checkbox';
import { Search, Plus, Download, Type, AtSign, Phone, Calendar, ChevronDown } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import AddTalentDialog from './AddTalentDialog';
import EditTalentSheet from './EditTalentSheet';
import CRMTalentsDashboard from './CRMTalentsDashboard';
import CRMTalentsKanban from './CRMTalentsKanban';
import CRMTalentsWeeklyCalendar from './CRMTalentsWeeklyCalendar';
import { exportTalentsCSV, exportTalentsXLSX } from './exportTalents';
import ColumnHeaderMenu from './ColumnHeaderMenu';
import { COLUMN_SELECT_OPTIONS, PRIORITE_OPTIONS, type ColumnKind } from './tableColumnConfig';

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

type ColumnDef = {
  key: keyof CRMTalent;
  label: string;
  width: number;
  type?: 'badge' | 'date' | 'datetime';
  kind: ColumnKind;
  icon: React.ComponentType<{ className?: string }>;
  iconChar?: string;
};

const columns: ColumnDef[] = [
  { key: 'date_contact', label: 'Date', width: 140, type: 'datetime', kind: 'date', icon: Calendar, iconChar: '📅' },
  { key: 'nom', label: 'Nom', width: 120, kind: 'text', icon: Type },
  { key: 'prenom', label: 'Prénom', width: 100, kind: 'text', icon: Type },
  { key: 'discipline', label: 'Discipline / Commentaire', width: 200, kind: 'text', icon: Type },
  { key: 'commentaires', label: 'Message du candidat', width: 160, kind: 'text', icon: Type },
  { key: 'nature_lead', label: 'Nature du lead', width: 130, type: 'badge', kind: 'select', icon: ChevronDown, iconChar: '🔘' },
  { key: 'niveau_etudes', label: "Niveau d'études", width: 90, type: 'badge', kind: 'select', icon: ChevronDown, iconChar: '🔘' },
  { key: 'statut_contact', label: 'Statut Contact', width: 120, type: 'badge', kind: 'select', icon: ChevronDown, iconChar: '🔘' },
  { key: 'qualification', label: 'Qualification', width: 110, type: 'badge', kind: 'select', icon: ChevronDown, iconChar: '🔘' },
  { key: 'source', label: 'Source', width: 130, type: 'badge', kind: 'text', icon: Type },
  { key: 'artiste_ou_sportif', label: 'Artiste/Sportif', width: 110, type: 'badge', kind: 'select', icon: ChevronDown, iconChar: '🔘' },
  { key: 'email', label: 'Adresse mail', width: 180, kind: 'email', icon: AtSign, iconChar: '@' },
  { key: 'telephone', label: 'Téléphone', width: 120, kind: 'phone', icon: Phone, iconChar: '📞' },
  { key: 'commentaire_francois', label: 'Commentaire de François', width: 160, kind: 'text', icon: Type },
  { key: 'date_next_step', label: 'Date Next Step', width: 130, type: 'date', kind: 'date', icon: Calendar, iconChar: '📅' },
  { key: 'dernier_contact', label: 'Dernier contact', width: 130, type: 'date', kind: 'date', icon: Calendar, iconChar: '📅' },
  { key: 'priorite', label: 'Priorité', width: 150, type: 'badge', kind: 'select', icon: ChevronDown, iconChar: '🔘' },
  { key: 'next_step', label: 'Next Step', width: 120, kind: 'text', icon: Type },
  { key: 'boucle_mail', label: 'Boucle mail ?', width: 90, kind: 'text', icon: Type },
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
    if (col.key === 'prenom' || col.key === 'nom') {
      const showDot = isNewBrochureLead(talent);
      return (
        <span className="flex items-center gap-1.5 truncate">
          {showDot && <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 shrink-0 animate-pulse" />}
          {val || ''}
        </span>
      );
    }
    if (col.key === 'discipline') {
      const d = (talent.discipline || '').trim();
      const c = (talent.commentaire || '').trim();
      const merged = [d, c].filter(Boolean).join(' — ');
      return <span className="truncate text-[#1A1A1A]">{merged}</span>;
    }
    if (col.key === 'priorite' && val) {
      const opt = PRIORITE_OPTIONS.find(o => o.value === val);
      return (
        <span className={`inline-flex items-center text-[11px] px-1.5 py-0.5 rounded border font-medium whitespace-nowrap ${opt?.cls || ''}`}>
          {opt?.label || val}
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

  const totalWidth = columns.reduce((s, c) => s + c.width, 0) + 40;

  // Distinct values for non-select columns (used in filter menus)
  const distinctValuesByCol = useMemo(() => {
    const map: Record<string, string[]> = {};
    for (const col of columns) {
      if (col.kind === 'select' || col.kind === 'date' || COLUMN_SELECT_OPTIONS[col.key as string]) continue;
      const set = new Set<string>();
      for (const t of talents) {
        const v = (t as any)[col.key];
        if (v != null && String(v).trim() !== '') set.add(String(v));
      }
      map[col.key as string] = Array.from(set).sort();
    }
    return map;
  }, [talents]);

  return (
    <div className="space-y-0">
      {/* Dashboard KPIs */}
      <CRMTalentsDashboard talents={talents} onTalentClick={setEditTalent} />

      {/* Tabs row */}
      <div className="flex items-center gap-1 border-b border-[#EAEAEA] pb-0 mb-0">
        {TABS.map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-3 py-2 text-[13px] font-medium border-b-2 transition-colors -mb-px ${
              activeTab === tab.key
                ? 'border-[#1A1A1A] text-[#1A1A1A]'
                : 'border-transparent text-[#6B6B6B] hover:text-[#1A1A1A]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Toolbar */}
      <div className="flex items-center justify-between py-3 gap-2">
        <div className="relative w-72">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#6B6B6B]" />
          <Input
            placeholder="Rechercher..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="pl-8 h-8 text-[13px] bg-white border border-[#EAEAEA] text-[#1A1A1A] placeholder:text-[#6B6B6B] focus-visible:ring-1 focus-visible:ring-[#1A1A1A]/20 focus-visible:ring-offset-0"
          />
        </div>
        <div className="flex gap-1.5">
          <Button variant="ghost" size="sm" className="h-8 text-[13px] bg-white border border-[#EAEAEA] text-[#1A1A1A] hover:bg-[#F5F5F3]" onClick={() => exportTalentsCSV(filtered)}>
            <Download className="h-3.5 w-3.5 mr-1" /> CSV
          </Button>
          <Button variant="ghost" size="sm" className="h-8 text-[13px] bg-white border border-[#EAEAEA] text-[#1A1A1A] hover:bg-[#F5F5F3]" onClick={() => exportTalentsXLSX(filtered)}>
            <Download className="h-3.5 w-3.5 mr-1" /> Excel
          </Button>
          <Button size="sm" className="h-8 text-[13px] rounded-lg bg-[#1A1A1A] hover:bg-[#000] text-white" onClick={() => setAddOpen(true)}>
            <Plus className="h-3.5 w-3.5 mr-1" /> Nouveau
          </Button>
        </div>
      </div>

      {activeTab === 'kanban' ? (
        <CRMTalentsKanban talents={filtered} onTalentClick={setEditTalent} />
      ) : activeTab === 'table' ? (
        <>
          <div className="border border-[#EAEAEA] rounded-lg overflow-auto bg-white shadow-[0_1px_3px_rgba(0,0,0,0.04)]" style={{ maxHeight: 'calc(100vh - 320px)' }}>
            <table className="text-[13px] leading-none" style={{ tableLayout: 'fixed', minWidth: 'max-content', width: totalWidth }}>
              <thead className="sticky top-0 z-10 bg-white">
                <tr className="border-b border-[#EAEAEA]">
                  <th style={{ width: 40 }} className="px-2 py-2.5">
                    <Checkbox
                      checked={selected.size === filtered.length && filtered.length > 0}
                      onCheckedChange={toggleSelectAll}
                      className="h-3.5 w-3.5 border-[#D4D4D4]"
                    />
                  </th>
                  {columns.map(col => (
                    <th
                      key={col.key}
                      style={{ width: col.width }}
                      className="px-3 py-2.5 text-left font-medium text-[12px] uppercase tracking-wide text-[#6B6B6B] select-none whitespace-nowrap overflow-visible"
                    >
                      <ColumnHeaderMenu
                        colKey={col.key as string}
                        label={col.label}
                        kind={col.kind}
                        Icon={col.icon}
                        iconChar={col.iconChar}
                        sortDirection={sort.key === col.key ? sort.direction : null}
                        onSort={(dir) => setSort({ key: col.key, direction: dir })}
                        selected={filters[col.key as string] || []}
                        onChangeSelected={(vals) => setFilters({ ...filters, [col.key as string]: vals })}
                        distinctValues={distinctValuesByCol[col.key as string] || []}
                      />
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr><td colSpan={columns.length + 1} className="text-center py-12 text-[#6B6B6B]">Chargement...</td></tr>
                ) : filtered.length === 0 ? (
                  <tr><td colSpan={columns.length + 1} className="text-center py-12 text-[#6B6B6B]">Aucun talent trouvé</td></tr>
                ) : (
                  filtered.map((talent) => (
                    <tr
                      key={talent.id}
                      className={`border-b border-[#EAEAEA] cursor-pointer transition-colors hover:bg-[#F5F5F3] ${
                        selected.has(talent.id) ? 'bg-[#EFF4FB]' : 'bg-white'
                      }`}
                      onClick={() => setEditTalent(talent)}
                      style={{ height: 42 }}
                    >
                      <td style={{ width: 40 }} className="px-2">
                        <Checkbox
                          checked={selected.has(talent.id)}
                          onCheckedChange={() => {}}
                          onClick={(e) => toggleSelect(talent.id, e)}
                          className="h-3.5 w-3.5 border-[#D4D4D4]"
                        />
                      </td>
                      {columns.map(col => {
                        const rawVal = (talent as any)[col.key];
                        const titleAttr = col.key === 'discipline'
                          ? [(talent.discipline || '').trim(), (talent.commentaire || '').trim()].filter(Boolean).join(' — ')
                          : (col.key === 'commentaires' || col.key === 'commentaire_francois')
                          ? (rawVal || '')
                          : undefined;
                        return (
                        <td
                          key={col.key}
                          style={{ width: col.width }}
                          className="px-3 overflow-hidden text-ellipsis whitespace-nowrap text-[#1A1A1A]"
                          title={titleAttr || undefined}
                        >
                          {renderCell(talent, col)}
                        </td>
                      );})}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="text-[12px] text-[#6B6B6B] pt-2">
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
