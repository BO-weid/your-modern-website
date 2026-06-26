import { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

import { Checkbox } from '@/components/ui/checkbox';
import { Search, Plus, Download, Type, AtSign, Phone, Calendar, ChevronDown, Eye, Undo2, FilterX } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import AddTalentDialog from './AddTalentDialog';
import EditTalentSheet from './EditTalentSheet';
import CRMTalentsDashboard from './CRMTalentsDashboard';
import CRMTalentsKanban from './CRMTalentsKanban';
import CRMTalentsWeeklyCalendar from './CRMTalentsWeeklyCalendar';
import GmailIntegrationsPanel from './GmailIntegrationsPanel';
import { exportTalentsCSV, exportTalentsXLSX } from './exportTalents';
import ColumnHeaderMenu from './ColumnHeaderMenu';
import { COLUMN_SELECT_OPTIONS, PRIORITE_OPTIONS, type ColumnKind } from './tableColumnConfig';
import { useTablePreferences, type FooterCalc, type TablePrefs } from './useTablePreferences';
import { useUndoHistory, undoHistory } from './useUndoHistory';
import { toast } from 'sonner';
import { getPrefsSnapshot, setPrefs } from './useTablePreferences';
import { computeNiveauActuel } from '@/lib/niveauActuel';
import { TrendingUp } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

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
  contact_id: string | null;
  created_at: string;
  updated_at: string;
  last_activity_at: string | null;
  reactivated_at: string | null;
  interactions_count: number | null;
};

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
  // Statut Contact
  'Eu au téléphone': 'bg-[#D9EFD9] text-[#2F6B2F]',
  'Message sur le répondeur': 'bg-[#FBE0CC] text-[#9C5A1B]',
  'SMS envoyé': 'bg-[#FBF0C8] text-[#8A6D1B]',
  'Appelé sans réponse': 'bg-[#FBDBC8] text-[#A8451B]',
  'Vu en direct': 'bg-[#CCE9E8] text-[#1F6F6B]',
  'Faux numéro': 'bg-[#FCE4E4] text-[#A8302D]',
  'Mail envoyé': 'bg-[#D0E8F5] text-[#1B6B9C]',
  // Qualification
  'Déchet': 'bg-[#FCE4E4] text-[#A8302D]',
  'Deal mort': 'bg-[#F8D7DB] text-[#9B2D4F]',
  'Candidature refusée': 'bg-[#FBE4D0] text-[#9C4A1B]',
  'Contact intéressant': 'bg-[#EFEFEF] text-[#3F3F3F]',
  'A qualifier': 'bg-[#F5EFE0] text-[#7A6027]',
  'MQL potentiel (dans 1 an min)': 'bg-[#FBF8C8] text-[#8A6D1B]',
  'MQL potentiel (dans 1 an)': 'bg-[#FBF8C8] text-[#8A6D1B]',
  'MQL potentiel (année pro)': 'bg-[#EADEF5] text-[#6B3FA0]',
  'MQL validé': 'bg-[#D6E4F5] text-[#1E4A8C]',
  'MQL validé +++': 'bg-[#CCE9E3] text-[#1F6F6B]',
  'Candidature en cours': 'bg-[#FBDBC8] text-[#A8451B]',
  'Candidature effectuée': 'bg-[#E8DAF5] text-[#4F3F8C]',
  'Entretien planifié': 'bg-[#F8D2E2] text-[#A03868]',
  'En attente de confirmation': 'bg-[#FBE8CC] text-[#9C5A1B]',
  'Confirmation - sans acompte': 'bg-[#D0E8F5] text-[#1B6B9C]',
  'Confirmation finale': 'bg-[#D9EFD9] text-[#2F6B2F]',
  'Prospect': 'bg-[#EADEF5] text-[#6B3FA0]',
  'Brochure WeiD School Talents': 'bg-[#FBE4D0] text-[#9C4A1B]',
  'Brochure WeiD Talents Site Web': 'bg-[#FBE4D0] text-[#9C4A1B]',
  'fb': 'bg-[#F0F0F0] text-[#4B4B4B]',
  'ig': 'bg-[#F0F0F0] text-[#4B4B4B]',
};

const getBadgeClass = (value: string | null) => {
  if (!value) return '';
  return BADGE_COLORS[value] || 'bg-[#F0F0F0] text-[#4B4B4B]';
};

type ColumnDef = {
  key: string;
  label: string;
  width: number;
  type?: 'badge' | 'date' | 'datetime';
  kind: ColumnKind;
  icon: React.ComponentType<{ className?: string }>;
  iconChar?: string;
  isCustom?: boolean;
};

const baseColumns: ColumnDef[] = [
  { key: 'last_activity_at', label: 'Date', width: 140, type: 'datetime', kind: 'date', icon: Calendar, iconChar: '📅' },
  { key: 'nom', label: 'Nom', width: 120, kind: 'text', icon: Type },
  { key: 'prenom', label: 'Prénom', width: 100, kind: 'text', icon: Type },
  { key: 'discipline', label: 'Discipline / Commentaire', width: 140, kind: 'text', icon: Type },
  { key: 'commentaires', label: 'Message du candidat', width: 120, kind: 'text', icon: Type },
  { key: 'nature_lead', label: 'Nature du lead', width: 130, type: 'badge', kind: 'select', icon: ChevronDown, iconChar: '🔘' },
  { key: 'niveau_etudes', label: "Niveau d'études", width: 90, type: 'badge', kind: 'select', icon: ChevronDown, iconChar: '🔘' },
  { key: 'statut_contact', label: 'Statut Contact', width: 120, type: 'badge', kind: 'select', icon: ChevronDown, iconChar: '🔘' },
  { key: 'qualification', label: 'Qualification', width: 110, type: 'badge', kind: 'select', icon: ChevronDown, iconChar: '🔘' },
  { key: 'source', label: 'Source', width: 130, type: 'badge', kind: 'text', icon: Type },
  { key: 'artiste_ou_sportif', label: 'Artiste/Sportif', width: 110, type: 'badge', kind: 'select', icon: ChevronDown, iconChar: '🔘' },
  { key: 'email', label: 'Adresse mail', width: 180, kind: 'email', icon: AtSign, iconChar: '@' },
  { key: 'telephone', label: 'Téléphone', width: 120, kind: 'phone', icon: Phone, iconChar: '📞' },
  { key: 'commentaire_francois', label: 'Commentaire de François', width: 120, kind: 'text', icon: Type },
  { key: 'date_next_step', label: 'Date Next Step', width: 100, type: 'date', kind: 'date', icon: Calendar, iconChar: '📅' },
  { key: 'dernier_contact', label: 'Dernier contact', width: 100, type: 'date', kind: 'date', icon: Calendar, iconChar: '📅' },
  { key: 'priorite', label: 'Priorité', width: 110, type: 'badge', kind: 'select', icon: ChevronDown, iconChar: '🔘' },
  { key: 'next_step', label: 'Next Step', width: 90, kind: 'text', icon: Type },
  { key: 'boucle_mail', label: 'Boucle mail ?', width: 90, kind: 'text', icon: Type },
];

const TABS = [
  { key: 'table', label: '☰ Table' },
  { key: 'kanban', label: '☷ Tableau kanban' },
  { key: 'taches', label: '☑ Tâches' },
  { key: 'integrations', label: '✉ Intégrations email' },
];

export default function CRMTalentsTable() {
  const [search, setSearch] = useState('');
  const [addOpen, setAddOpen] = useState(false);
  const [editTalent, setEditTalent] = useState<CRMTalent | null>(null);
  const [activeTab, setActiveTab] = useState('table');
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [showHidden, setShowHidden] = useState(false);
  const [dateRanges, setDateRanges] = useState<Record<string, { from: string; to: string }>>({});

  const { prefs, update, setColumn: setColumnRaw } = useTablePreferences();
  const queryClient = useQueryClient();
  const { canUndo, last, undo } = useUndoHistory();

  // Wrap pref mutations with undo snapshots
  const pushPrefsUndo = (label: string) => {
    const before = getPrefsSnapshot();
    undoHistory.push({ label, undo: () => setPrefs(before) });
  };
  const setColumn: typeof setColumnRaw = (key, patch) => {
    let label = 'la modification de colonne';
    if ('hidden' in patch) label = patch.hidden ? `le masquage de la colonne` : `l'affichage de la colonne`;
    else if ('label' in patch) label = `le renommage de colonne`;
    else if ('frozen' in patch) label = patch.frozen ? `le figeage de colonne` : `le défigeage de colonne`;
    else if ('wrap' in patch) label = `le retour à la ligne de colonne`;
    else if ('footerCalc' in patch) label = `le calcul de pied de colonne`;
    pushPrefsUndo(label);
    setColumnRaw(key, patch);
  };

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
          .order('last_activity_at', { ascending: false, nullsFirst: false })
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

  // Build columns from base + custom, apply order + per-column prefs
  const allColumns: ColumnDef[] = useMemo(() => {
    const customs: ColumnDef[] = (prefs.customColumns || []).map(c => ({
      key: c.key,
      label: c.label,
      width: 140,
      kind: 'text' as ColumnKind,
      icon: Type,
      isCustom: true,
    }));
    let merged: ColumnDef[] = [...baseColumns, ...customs];
    // Apply custom order
    if (prefs.order && prefs.order.length) {
      const map = new Map(merged.map(c => [c.key, c]));
      const ordered: ColumnDef[] = [];
      for (const k of prefs.order) {
        const c = map.get(k);
        if (c) { ordered.push(c); map.delete(k); }
      }
      ordered.push(...map.values());
      merged = ordered;
    }
    // Apply per-column prefs (label + width)
    return merged.map(c => {
      const p = prefs.columns?.[c.key];
      return {
        ...c,
        label: p?.label ?? c.label,
        width: p?.width ?? c.width,
      };
    });
  }, [prefs]);

  const columns = useMemo(() => allColumns.filter(c => !prefs.columns?.[c.key]?.hidden), [allColumns, prefs.columns]);
  const hiddenColumns = useMemo(() => allColumns.filter(c => !!prefs.columns?.[c.key]?.hidden), [allColumns, prefs.columns]);
  const frozenColumns = useMemo(() => columns.filter(c => prefs.columns?.[c.key]?.frozen), [columns, prefs.columns]);
  const unfrozenColumns = useMemo(() => columns.filter(c => !prefs.columns?.[c.key]?.frozen), [columns, prefs.columns]);
  const orderedColumns = useMemo(() => [...frozenColumns, ...unfrozenColumns], [frozenColumns, unfrozenColumns]);

  const sort = prefs.sort || null;
  const filters = prefs.filters || {};

  // Group talents by lower(email). Entries without email stay as their own group.
  const groups = useMemo(() => {
    const map = new Map<string, CRMTalent[]>();
    for (const t of talents) {
      const key = t.email && t.email.trim()
        ? `e:${t.email.trim().toLowerCase()}`
        : `id:${t.id}`;
      const arr = map.get(key);
      if (arr) arr.push(t); else map.set(key, [t]);
    }
    // Sort each group by date_contact desc so primary = most recent
    for (const arr of map.values()) {
      arr.sort((a, b) => {
        const da = a.date_contact ? new Date(a.date_contact).getTime() : 0;
        const db = b.date_contact ? new Date(b.date_contact).getTime() : 0;
        return db - da;
      });
    }
    return map;
  }, [talents]);

  // Map from primary id -> full entries list (for the sheet)
  const siblingsByPrimaryId = useMemo(() => {
    const m = new Map<string, CRMTalent[]>();
    for (const arr of groups.values()) {
      if (arr.length > 0) m.set(arr[0].id, arr);
    }
    return m;
  }, [groups]);

  const totalEntries = talents.length;
  const uniqueGroups = groups.size;
  const duplicatesMerged = totalEntries - uniqueGroups;

  const filtered = useMemo(() => {
    // Build list of [primary, entries] then filter groups (match if ANY entry matches)
    const primaries: CRMTalent[] = [];
    const matchEntry = (t: CRMTalent) => {
      if (search) {
        const s = search.toLowerCase().trim();
        const prenom = (t.prenom || '').toLowerCase();
        const nom = (t.nom || '').toLowerCase();
        const ok =
          `${prenom} ${nom}`.includes(s) ||
          `${nom} ${prenom}`.includes(s) ||
          (t.email || '').toLowerCase().includes(s) ||
          (t.telephone || '').toLowerCase().includes(s);
        if (!ok) return false;
      }
      for (const [key, values] of Object.entries(filters)) {
        if (!values || values.length === 0) continue;
        let raw = (t as any)[key];
        if (key === 'niveau_etudes') {
          // Filtre sur le niveau ACTUEL (post-promotion), pas le niveau initial.
          raw = computeNiveauActuel(t.niveau_etudes, t.date_contact || t.created_at).actuel;
        }
        if (!raw) return false;
        const normalized = /^post[\s-]?bac$/i.test(String(raw).trim()) ? 'Post-Bac' : String(raw).trim();
        if (!values.includes(normalized)) return false;
      }
      for (const [key, range] of Object.entries(dateRanges)) {
        if (!range.from && !range.to) continue;
        const v = (t as any)[key];
        if (!v) return false;
        const d = new Date(v).getTime();
        if (range.from && d < new Date(range.from).getTime()) return false;
        if (range.to && d > new Date(range.to).getTime() + 86399999) return false;
      }
      return true;
    };
    for (const arr of groups.values()) {
      if (arr.some(matchEntry)) primaries.push(arr[0]);
    }
    let result = primaries;
    const dateValue = (t: CRMTalent, key: string): number => {
      if (key === 'last_activity_at') {
        const v = t.last_activity_at || t.date_contact;
        return v ? new Date(v).getTime() : 0;
      }
      const v = (t as any)[key];
      return v ? new Date(v).getTime() : 0;
    };
    const dateKeys = new Set(['last_activity_at', 'date_contact', 'date_next_step', 'dernier_contact', 'created_at', 'updated_at']);
    if (sort) {
      result = [...result].sort((a, b) => {
        if (dateKeys.has(sort.key)) {
          const cmp = dateValue(a, sort.key) - dateValue(b, sort.key);
          return sort.direction === 'asc' ? cmp : -cmp;
        }
        const aVal = (a as any)[sort.key] ?? '';
        const bVal = (b as any)[sort.key] ?? '';
        const cmp = String(aVal).localeCompare(String(bVal));
        return sort.direction === 'asc' ? cmp : -cmp;
      });
    } else {
      result = [...result].sort((a, b) => dateValue(b, 'last_activity_at') - dateValue(a, 'last_activity_at'));
    }
    return result;
  }, [groups, search, sort, filters, dateRanges]);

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

  const isNewBrochureLead = (talent: CRMTalent) => {
    const today = new Date().toISOString().slice(0, 10);
    return today <= '2026-04-04' && talent.source === 'Brochure WeiD Talents Site Web';
  };

  const renderCell = (talent: CRMTalent, col: ColumnDef) => {
    if (col.isCustom) return <span className="truncate text-[#9CA3AF] italic"></span>;
    let val = (talent as any)[col.key];
    if (col.key === 'last_activity_at') {
      const v = talent.last_activity_at || talent.date_contact;
      return <span className="text-[#6B6B6B]">{fmtDateTime(v)}</span>;
    }
    if (col.key === 'date_contact') {
      // True first contact = oldest date_contact across siblings (real historical first)
      const siblings = siblingsByPrimaryId.get(talent.id) || [talent];
      const min = siblings
        .map(s => s.date_contact ? new Date(s.date_contact).getTime() : null)
        .filter((n): n is number => n !== null && !isNaN(n));
      const oldest = min.length ? new Date(Math.min(...min)).toISOString() : talent.date_contact;
      return <span className="text-[#6B6B6B]">{fmtDateTime(oldest)}</span>;
    }
    if (col.key === 'nom') {
      const showDot = isNewBrochureLead(talent);
      const siblings = siblingsByPrimaryId.get(talent.id) || [talent];
      const isInternalSrc = (s?: string | null) => !s || !s.trim() || /manual|crm/i.test(s);
      const externalDemands = siblings.filter(e => !isInternalSrc(e.source)).length;
      const isReturning = !!talent.reactivated_at || externalDemands > 1;
      const tooltipTitle = talent.reactivated_at
        ? `Lead réactivé le ${format(new Date(talent.reactivated_at), 'd MMM yyyy', { locale: fr })} — ${externalDemands} demandes`
        : `${externalDemands} demandes externes — signal d'intérêt fort`;
      return (
        <span className="flex items-center gap-1.5 truncate">
          {showDot && <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 shrink-0 animate-pulse" />}
          <span className="truncate">{val || ''}</span>
          {isReturning && (
            <span
              className="inline-flex items-center text-[10px] px-1.5 py-0.5 rounded-full font-medium bg-[#FFE4CC] text-[#9C4A1B] border border-[#F4C49B] shrink-0"
              title={tooltipTitle}
            >
              ↻ Revient
            </span>
          )}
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
      const norm = String(val).toLowerCase();
      let cls = 'bg-gray-200 text-gray-800 border-gray-300';
      let label = val;
      if (norm.includes('p1')) {
        cls = 'bg-green-100 text-green-800 border-green-200';
        label = 'P1 (MQL)';
      } else if (norm.includes('p2')) {
        cls = 'bg-blue-100 text-blue-800 border-blue-200';
        label = 'P2 (MQL potentiel)';
      } else if (norm.includes('p3')) {
        cls = 'bg-purple-100 text-purple-800 border-purple-200';
        label = "P3 (don't know)";
      }
      return (
        <span className={`inline-flex items-center text-[11px] px-1.5 py-0.5 rounded border font-medium whitespace-nowrap ${cls}`}>
          {label}
        </span>
      );
    }
    if (col.key === 'prenom') {
      const entries = siblingsByPrimaryId.get(talent.id);
      // Only count external demands (lead's own action), not internal manual entries.
      // An entry with no source is treated as manual (legacy manual creations).
      const isInternal = (s?: string | null) => !s || !s.trim() || /manual|crm/i.test(s);
      const externalEntries = entries ? entries.filter(e => !isInternal(e.source)) : [];
      const dupCount = externalEntries.length;
      const showDot = isNewBrochureLead(talent);
      return (
        <span className="flex items-center gap-1.5 truncate">
          {showDot && <span className="inline-block w-2 h-2 rounded-full bg-emerald-400 shrink-0 animate-pulse" />}
          <span className="truncate">{val || ''}</span>
          {dupCount > 1 && (
            <span
              className="inline-flex items-center text-[10px] px-1.5 py-0.5 rounded-full font-medium bg-[#FBE8CC] text-[#9C5A1B] border border-[#F4D6AB] shrink-0"
              title={`${dupCount} demandes externes avec ce même email (les fiches créées manuellement ne sont pas comptées)`}
            >
              {dupCount} entrées
            </span>
          )}
        </span>
      );
    }
    if (col.key === 'niveau_etudes') {
      const niv = computeNiveauActuel(talent.niveau_etudes, talent.date_contact || talent.created_at);
      const display = niv.actuel || '';
      if (!display) return <span className="truncate text-[#1A1A1A]"></span>;
      const badge = (
        <span className={`inline-flex items-center gap-1 text-[11px] px-1.5 py-0.5 rounded font-medium whitespace-nowrap ${getBadgeClass(display)}`}>
          {display}
          {niv.promu && <TrendingUp className="h-3 w-3 text-emerald-600" />}
        </span>
      );
      if (!niv.promu) return badge;
      return (
        <TooltipProvider delayDuration={200}>
          <Tooltip>
            <TooltipTrigger asChild><span className="inline-flex">{badge}</span></TooltipTrigger>
            <TooltipContent side="top" className="text-xs">
              Niveau mis à jour : {niv.initial} → {niv.actuel}
              <div className="text-[10px] text-muted-foreground mt-0.5">+{niv.annees} année{niv.annees > 1 ? 's' : ''} scolaire{niv.annees > 1 ? 's' : ''} écoulée{niv.annees > 1 ? 's' : ''}</div>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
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

  const totalWidth = orderedColumns.reduce((s, c) => s + c.width, 0) + 40;

  const distinctValuesByCol = useMemo(() => {
    const map: Record<string, string[]> = {};
    for (const col of orderedColumns) {
      if (col.kind === 'select' || col.kind === 'date' || COLUMN_SELECT_OPTIONS[col.key]) continue;
      const set = new Set<string>();
      for (const t of talents) {
        const v = (t as any)[col.key];
        if (v != null && String(v).trim() !== '') set.add(String(v));
      }
      map[col.key] = Array.from(set).sort();
    }
    return map;
  }, [talents, orderedColumns]);

  // Footer row computations
  const hasFooter = useMemo(
    () => orderedColumns.some(c => (prefs.columns?.[c.key]?.footerCalc || 'none') !== 'none'),
    [orderedColumns, prefs.columns],
  );

  const footerValue = (col: ColumnDef): string => {
    const calc = prefs.columns?.[col.key]?.footerCalc || 'none';
    if (calc === 'none') return '';
    if (col.isCustom) return calc === 'count' ? '0' : '';
    if (calc === 'count') {
      const n = filtered.reduce((acc, t) => {
        const v = (t as any)[col.key];
        return v != null && String(v).trim() !== '' ? acc + 1 : acc;
      }, 0);
      return `${n}`;
    }
    if (calc === 'min' || calc === 'max') {
      const dates = filtered
        .map(t => (t as any)[col.key])
        .filter(Boolean)
        .map(v => new Date(v).getTime())
        .filter(n => !isNaN(n));
      if (!dates.length) return '—';
      const t = calc === 'min' ? Math.min(...dates) : Math.max(...dates);
      return fmtDate(new Date(t).toISOString());
    }
    return '';
  };

  // Column actions
  const setSort = (key: string, direction: 'asc' | 'desc' | null) => {
    pushPrefsUndo(direction ? `le tri sur ${key}` : `la suppression du tri`);
    update(p => ({ ...p, sort: direction ? { key, direction } : null }));
  };
  const setFilter = (key: string, vals: string[]) => {
    pushPrefsUndo(`le filtre sur ${key}`);
    update(p => ({ ...p, filters: { ...(p.filters || {}), [key]: vals } }));
  };
  const insertColumn = (refKey: string, side: 'left' | 'right') => {
    const id = `custom_${Date.now()}`;
    const newLabel = 'Nouvelle colonne';
    pushPrefsUndo(`l'insertion de colonne`);
    update(p => {
      const baseOrder = p.order && p.order.length ? p.order : allColumns.map(c => c.key);
      const idx = baseOrder.indexOf(refKey);
      const insertAt = side === 'left' ? idx : idx + 1;
      const order = [...baseOrder];
      order.splice(insertAt, 0, id);
      const customColumns = [...(p.customColumns || []), { key: id, label: newLabel, insertedAfter: refKey }];
      return { ...p, order, customColumns };
    });
  };
  const deleteCustomColumn = (key: string) => {
    pushPrefsUndo(`la suppression de colonne`);
    update(p => ({
      ...p,
      customColumns: (p.customColumns || []).filter(c => c.key !== key),
      order: (p.order || []).filter(k => k !== key),
      columns: Object.fromEntries(Object.entries(p.columns || {}).filter(([k]) => k !== key)),
    }));
  };

  // Keyboard shortcut Cmd/Ctrl+Z
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && !e.shiftKey && (e.key === 'z' || e.key === 'Z')) {
        const target = e.target as HTMLElement | null;
        const tag = target?.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || (target as any)?.isContentEditable) return;
        if (undoHistory.size() === 0) return;
        e.preventDefault();
        handleUndo();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleUndo = async () => {
    const a = undoHistory.peek();
    if (!a) return;
    try {
      await undoHistory.undo();
      queryClient.invalidateQueries({ queryKey: ['crm-talents'] });
      toast.success(`Annulé : ${a.label}`);
    } catch {
      toast.error("Impossible d'annuler l'action");
    }
  };


  // ===== Column drag & drop =====
  const [dragKey, setDragKey] = useState<string | null>(null);
  const [dropTarget, setDropTarget] = useState<{ key: string; side: 'left' | 'right' } | null>(null);
  const dragStateRef = useRef<{
    key: string;
    startX: number;
    startY: number;
    started: boolean;
  } | null>(null);
  const headerRowRef = useRef<HTMLTableRowElement>(null);

  const reorderColumn = useCallback((sourceKey: string, targetKey: string, side: 'left' | 'right') => {
    if (sourceKey === targetKey) return;
    pushPrefsUndo(`le déplacement de colonne`);
    update(p => {
      const baseOrder = p.order && p.order.length ? p.order : allColumns.map(c => c.key);
      const order = baseOrder.filter(k => k !== sourceKey);
      const tIdx = order.indexOf(targetKey);
      if (tIdx === -1) {
        order.push(sourceKey);
      } else {
        const insertAt = side === 'left' ? tIdx : tIdx + 1;
        order.splice(insertAt, 0, sourceKey);
      }
      return { ...p, order };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allColumns, update]);

  const findColAtPoint = (clientX: number): { key: string; side: 'left' | 'right' } | null => {
    const row = headerRowRef.current;
    if (!row) return null;
    const ths = Array.from(row.querySelectorAll<HTMLTableCellElement>('th[data-col-key]'));
    for (const th of ths) {
      const r = th.getBoundingClientRect();
      if (clientX >= r.left && clientX <= r.right) {
        const side: 'left' | 'right' = clientX < r.left + r.width / 2 ? 'left' : 'right';
        return { key: th.dataset.colKey!, side };
      }
    }
    return null;
  };

  const onHeaderPointerDown = (e: React.PointerEvent<HTMLTableCellElement>, colKey: string) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    dragStateRef.current = {
      key: colKey,
      startX: e.clientX,
      startY: e.clientY,
      started: false,
    };

    const onMove = (ev: PointerEvent) => {
      const st = dragStateRef.current;
      if (!st) return;
      const dx = ev.clientX - st.startX;
      const dy = ev.clientY - st.startY;
      if (!st.started) {
        if (Math.abs(dx) < 5 || Math.abs(dx) < Math.abs(dy)) return;
        st.started = true;
        setDragKey(st.key);
        document.body.style.cursor = 'grabbing';
        document.body.style.userSelect = 'none';
      }
      const tgt = findColAtPoint(ev.clientX);
      setDropTarget(tgt && tgt.key !== st.key ? tgt : null);
    };
    const onUp = (ev: PointerEvent) => {
      const st = dragStateRef.current;
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
      if (st?.started) {
        const tgt = findColAtPoint(ev.clientX);
        if (tgt && tgt.key !== st.key) reorderColumn(st.key, tgt.key, tgt.side);
        // Suppress the click that follows pointerup
        const clickBlocker = (cev: MouseEvent) => {
          cev.stopPropagation();
          cev.preventDefault();
          window.removeEventListener('click', clickBlocker, true);
        };
        window.addEventListener('click', clickBlocker, true);
      }
      setDragKey(null);
      setDropTarget(null);
      dragStateRef.current = null;
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  return (
    <div className="space-y-0">
      <CRMTalentsDashboard talents={talents} onTalentClick={setEditTalent} />

      <div className="mt-2 mb-6 h-px bg-[#EAEAEA]" />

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

      {activeTab === 'integrations' ? (
        <GmailIntegrationsPanel />
      ) : (<>
      <div className="flex items-center justify-between py-3 gap-2">
        <div className="flex items-center gap-3">
          <div className="relative w-72">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-[#6B6B6B]" />
            <Input
              placeholder="Rechercher..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="pl-8 h-8 text-[13px] bg-white border border-[#EAEAEA] text-[#1A1A1A] placeholder:text-[#6B6B6B] focus-visible:ring-1 focus-visible:ring-[#1A1A1A]/20 focus-visible:ring-offset-0"
            />
          </div>
          <span
            className="text-[12px] text-[#6B6B6B] cursor-help"
            title={`${uniqueGroups.toLocaleString('fr-FR')} candidats uniques · ${totalEntries.toLocaleString('fr-FR')} entrées · ${duplicatesMerged.toLocaleString('fr-FR')} doublons regroupés`}
          >
            <span className="font-medium text-[#1A1A1A]">{uniqueGroups.toLocaleString('fr-FR')}</span> uniques
            {duplicatesMerged > 0 && (
              <span className="text-[#9CA3AF]"> · {duplicatesMerged.toLocaleString('fr-FR')} doublons regroupés</span>
            )}
          </span>
        </div>
        <div className="flex gap-1.5 items-center">
          {(() => {
            const activeFilterCount =
              Object.values(filters).filter(v => v && v.length > 0).length +
              Object.values(dateRanges).filter(r => r && (r.from || r.to)).length;
            if (activeFilterCount === 0) return null;
            return (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  pushPrefsUndo('la réinitialisation des filtres');
                  update(p => ({ ...p, filters: {} }));
                  setDateRanges({});
                }}
                className="h-8 text-[13px] bg-white border border-[#1F4E7A]/30 text-[#1F4E7A] hover:bg-[#EFF4FB] rounded-lg"
                title="Réinitialiser tous les filtres"
              >
                <FilterX className="h-3.5 w-3.5 mr-1" /> Réinitialiser ({activeFilterCount})
              </Button>
            );
          })()}
          <Button
            variant="ghost"
            size="sm"
            disabled={!canUndo}
            onClick={handleUndo}
            title={canUndo && last ? `Annuler ${last.label}` : 'Aucune action à annuler'}
            className="h-8 text-[13px] bg-white border border-[#EAEAEA] text-[#1A1A1A] hover:bg-[#F5F5F3] disabled:opacity-50 disabled:cursor-not-allowed rounded-lg"
          >
            <Undo2 className="h-3.5 w-3.5 mr-1 text-[#6B6B6B]" /> Annuler
          </Button>
          {hiddenColumns.length > 0 && (
            <div className="relative">
              <Button
                variant="ghost"
                size="sm"
                className="h-8 text-[13px] bg-white border border-[#EAEAEA] text-[#1A1A1A] hover:bg-[#F5F5F3]"
                onClick={() => setShowHidden(s => !s)}
              >
                <Eye className="h-3.5 w-3.5 mr-1" /> Colonnes masquées ({hiddenColumns.length})
              </Button>
              {showHidden && (
                <div className="absolute right-0 mt-1 z-50 bg-white border border-[#EAEAEA] rounded-lg shadow-[0_4px_20px_rgba(0,0,0,0.12)] w-[240px] p-1">
                  {hiddenColumns.map(c => (
                    <button
                      key={c.key}
                      onClick={() => setColumn(c.key, { hidden: false })}
                      className="w-full flex items-center gap-2 px-2 py-1.5 text-[12px] hover:bg-[#F5F5F3] rounded-sm text-[#1A1A1A]"
                    >
                      <Eye className="h-3.5 w-3.5 text-[#9CA3AF]" />
                      <span className="truncate text-left flex-1">{c.label}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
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
                <tr ref={headerRowRef} className="border-b border-[#EAEAEA]">
                  <th style={{ width: 40 }} className="px-2 py-2.5 bg-white">
                    <Checkbox
                      checked={selected.size === filtered.length && filtered.length > 0}
                      onCheckedChange={toggleSelectAll}
                      className="h-3.5 w-3.5 border-[#D4D4D4]"
                    />
                  </th>
                  {orderedColumns.map(col => {
                    const cp = prefs.columns?.[col.key] || {};
                    const isDragging = dragKey === col.key;
                    const showLeftIndicator = dropTarget?.key === col.key && dropTarget.side === 'left';
                    const showRightIndicator = dropTarget?.key === col.key && dropTarget.side === 'right';
                    return (
                      <th
                        key={col.key}
                        data-col-key={col.key}
                        onPointerDown={(e) => onHeaderPointerDown(e, col.key)}
                        style={{
                          width: col.width,
                          cursor: dragKey ? 'grabbing' : 'grab',
                          touchAction: 'none',
                          opacity: isDragging ? 0.5 : 1,
                          boxShadow: isDragging ? '0 4px 12px rgba(0,0,0,0.12)' : undefined,
                          ...(cp.frozen ? { position: 'sticky', left: 40, zIndex: 11, background: 'white' } : {}),
                        }}
                        className={`relative px-3 py-2.5 text-left font-medium text-[12px] uppercase tracking-wide text-[#6B6B6B] select-none whitespace-nowrap overflow-visible ${cp.frozen ? 'border-r border-[#EAEAEA]' : ''}`}
                      >
                        {showLeftIndicator && (
                          <span className="pointer-events-none absolute top-0 bottom-0 left-0 w-0.5 bg-[#1F4E7A] z-20" />
                        )}
                        {showRightIndicator && (
                          <span className="pointer-events-none absolute top-0 bottom-0 right-0 w-0.5 bg-[#1F4E7A] z-20" />
                        )}
                        <ColumnHeaderMenu
                          colKey={col.key}
                          label={col.label}
                          kind={col.kind}
                          Icon={col.icon}
                          iconChar={col.iconChar}
                          prefs={cp}
                          isCustom={col.isCustom}
                          sortDirection={sort?.key === col.key ? sort.direction : null}
                          onSort={(dir) => setSort(col.key, dir)}
                          selected={filters[col.key] || []}
                          onChangeSelected={(vals) => setFilter(col.key, vals)}
                          distinctValues={distinctValuesByCol[col.key] || []}
                          dateRange={dateRanges[col.key]}
                          onChangeDateRange={(r) => setDateRanges(prev => ({ ...prev, [col.key]: r }))}
                          onRename={(label) => setColumn(col.key, { label })}
                          onToggleFreeze={() => setColumn(col.key, { frozen: !cp.frozen })}
                          onHide={() => setColumn(col.key, { hidden: true })}
                          onToggleWrap={() => setColumn(col.key, { wrap: !cp.wrap })}
                          onInsertLeft={() => insertColumn(col.key, 'left')}
                          onInsertRight={() => insertColumn(col.key, 'right')}
                          onSetFooterCalc={(calc: FooterCalc) => setColumn(col.key, { footerCalc: calc })}
                          onDelete={() => col.isCustom && deleteCustomColumn(col.key)}
                        />
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {isLoading ? (
                  <tr><td colSpan={orderedColumns.length + 1} className="text-center py-12 text-[#6B6B6B]">Chargement...</td></tr>
                ) : filtered.length === 0 ? (
                  <tr><td colSpan={orderedColumns.length + 1} className="text-center py-12 text-[#6B6B6B]">Aucun talent trouvé</td></tr>
                ) : (
                  filtered.map((talent) => (
                    <tr
                      key={talent.id}
                      className={`border-b border-[#EAEAEA] cursor-pointer transition-colors hover:bg-[#F5F5F3] ${
                        selected.has(talent.id) ? 'bg-[#EFF4FB]' : 'bg-white'
                      }`}
                      onClick={() => setEditTalent(talent)}
                    >
                      <td style={{ width: 40 }} className="px-2 bg-inherit">
                        <Checkbox
                          checked={selected.has(talent.id)}
                          onCheckedChange={() => {}}
                          onClick={(e) => toggleSelect(talent.id, e)}
                          className="h-3.5 w-3.5 border-[#D4D4D4]"
                        />
                      </td>
                      {orderedColumns.map(col => {
                        const cp = prefs.columns?.[col.key] || {};
                        const rawVal = (talent as any)[col.key];
                        const titleAttr = col.key === 'discipline'
                          ? [(talent.discipline || '').trim(), (talent.commentaire || '').trim()].filter(Boolean).join(' — ')
                          : (col.key === 'commentaires' || col.key === 'commentaire_francois')
                          ? (rawVal || '')
                          : undefined;
                        const wrapStyle: React.CSSProperties = cp.wrap
                          ? { whiteSpace: 'normal', wordBreak: 'break-word', verticalAlign: 'top', paddingTop: 10, paddingBottom: 10 }
                          : { whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', height: 44 };
                        return (
                          <td
                            key={col.key}
                            style={{
                              width: col.width,
                              ...wrapStyle,
                              ...(cp.frozen ? { position: 'sticky', left: 40, zIndex: 1, background: selected.has(talent.id) ? '#EFF4FB' : 'white' } : {}),
                            }}
                            className={`px-3 text-[#1A1A1A] ${cp.frozen ? 'border-r border-[#EAEAEA]' : ''}`}
                            title={titleAttr || undefined}
                          >
                            {renderCell(talent, col)}
                          </td>
                        );
                      })}
                    </tr>
                  ))
                )}
              </tbody>
              {hasFooter && (
                <tfoot className="sticky bottom-0 bg-[#FAFAF9] border-t-2 border-[#EAEAEA]">
                  <tr>
                    <td style={{ width: 40 }} className="px-2 py-2" />
                    {orderedColumns.map(col => {
                      const cp = prefs.columns?.[col.key] || {};
                      const calc = cp.footerCalc || 'none';
                      const v = footerValue(col);
                      return (
                        <td
                          key={col.key}
                          style={{
                            width: col.width,
                            ...(cp.frozen ? { position: 'sticky', left: 40, zIndex: 1, background: '#FAFAF9' } : {}),
                          }}
                          className="px-3 py-2 text-[12px] text-[#6B6B6B] whitespace-nowrap overflow-hidden text-ellipsis"
                        >
                          {calc !== 'none' && (
                            <span>
                              <span className="text-[10px] uppercase tracking-wide mr-1">
                                {calc === 'count' ? 'Total' : calc === 'min' ? 'Min' : 'Max'}
                              </span>
                              <span className="text-[#1A1A1A] font-medium">{v}</span>
                            </span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                </tfoot>
              )}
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
      </>)}

      <AddTalentDialog open={addOpen} onOpenChange={setAddOpen} />
      <EditTalentSheet
        talent={editTalent}
        onClose={() => setEditTalent(null)}
        siblings={editTalent ? (siblingsByPrimaryId.get(editTalent.id) || talents.filter(t => editTalent.email && t.email && t.email.trim().toLowerCase() === editTalent.email.trim().toLowerCase())) : undefined}
        onSwitch={(t) => setEditTalent(t)}
      />
    </div>
  );
}
