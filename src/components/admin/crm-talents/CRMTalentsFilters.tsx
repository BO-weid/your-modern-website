import { useState, useRef, useEffect } from 'react';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { X, ChevronDown } from 'lucide-react';
import type { CRMTalent } from './CRMTalentsTable';

const FILTER_FIELDS: { key: keyof CRMTalent; label: string }[] = [
  { key: 'nature_lead', label: 'Nature du lead' },
  { key: 'niveau_etudes', label: "Niveau d'études" },
  { key: 'statut_contact', label: 'Statut Contact' },
  { key: 'qualification', label: 'Qualification' },
  { key: 'source', label: 'Source' },
  { key: 'artiste_ou_sportif', label: 'Artiste ou sportif ?' },
  
];

/** Normalize near-duplicate values (e.g. "Post-bac" vs "Post-Bac") */
const normalizeValue = (v: string): string => {
  if (/^post[\s-]?bac$/i.test(v.trim())) return 'Post-Bac';
  return v.trim();
};

/** Filter out UUID-like values that shouldn't appear in filters */
const isValidFilterValue = (v: string): boolean => {
  return !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v.trim());
};

interface Props {
  talents: CRMTalent[];
  filters: Record<string, string[]>;
  setFilters: (f: Record<string, string[]>) => void;
}

function FilterDropdown({
  field,
  values,
  selected,
  onChange,
}: {
  field: { key: string; label: string };
  values: string[];
  selected: string[];
  onChange: (vals: string[]) => void;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const toggle = (val: string) => {
    if (selected.includes(val)) {
      onChange(selected.filter(s => s !== val));
    } else {
      onChange([...selected, val]);
    }
  };

  const isActive = selected.length > 0;

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className={`h-6 text-[10px] px-2 gap-1 rounded-sm border flex items-center min-w-0 w-auto whitespace-nowrap ${
          isActive
            ? 'bg-blue-500/15 border-blue-500/40 text-blue-300'
            : 'bg-transparent border-[hsl(220,20%,22%)] text-muted-foreground'
        }`}
      >
        {isActive ? `${field.label} (${selected.length})` : field.label}
        <ChevronDown className="h-3 w-3 shrink-0" />
      </button>
      {open && (
        <div className="absolute top-full left-0 mt-1 z-50 bg-popover border border-border rounded-md shadow-lg p-1 min-w-[180px] max-h-60 overflow-y-auto">
          {values.map(v => (
            <label
              key={v}
              className="flex items-center gap-2 px-2 py-1 text-[11px] text-foreground hover:bg-muted/50 rounded-sm cursor-pointer"
            >
              <Checkbox
                checked={selected.includes(v)}
                onCheckedChange={() => toggle(v)}
                className="h-3.5 w-3.5"
              />
              <span className="truncate">{v}</span>
            </label>
          ))}
          {values.length === 0 && (
            <div className="text-[10px] text-muted-foreground px-2 py-1">Aucune valeur</div>
          )}
        </div>
      )}
    </div>
  );
}

export default function CRMTalentsFilters({ talents, filters, setFilters }: Props) {
  const activeCount = Object.values(filters).filter(v => v.length > 0).length;

  const isBrochureSiteActive = (filters['source'] || []).includes('Brochure WeiD Talents Site Web');

  const toggleBrochureSite = () => {
    if (isBrochureSiteActive) {
      const newSourceFilters = (filters['source'] || []).filter(v => v !== 'Brochure WeiD Talents Site Web');
      setFilters({ ...filters, source: newSourceFilters });
    } else {
      setFilters({ ...filters, source: ['Brochure WeiD Talents Site Web'] });
    }
  };

  return (
    <div className="flex items-center gap-1 ml-2 flex-wrap">
      {/* Quick filter for brochure site leads */}
      <button
        type="button"
        onClick={toggleBrochureSite}
        className={`h-6 text-[10px] px-2 gap-1 rounded-sm border flex items-center whitespace-nowrap ${
          isBrochureSiteActive
            ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
            : 'bg-transparent border-[hsl(220,20%,22%)] text-muted-foreground hover:text-foreground'
        }`}
      >
        🆕 Brochure site
      </button>

      {FILTER_FIELDS.map(field => {
        const rawValues = (talents.map(t => (t as any)[field.key]).filter(Boolean) as string[]).filter(isValidFilterValue);
        const normalized = rawValues.map(normalizeValue);
        const values = [...new Set(normalized)].sort();
        if (values.length === 0) return null;
        const selected = filters[field.key] || [];
        return (
          <FilterDropdown
            key={field.key}
            field={field}
            values={values}
            selected={selected}
            onChange={vals => setFilters({ ...filters, [field.key]: vals })}
          />
        );
      })}
      {activeCount > 0 && (
        <button
          onClick={() => setFilters({})}
          className="text-[10px] text-muted-foreground hover:text-foreground ml-1 flex items-center gap-0.5"
        >
          <X className="h-3 w-3" /> Réinitialiser
        </button>
      )}
    </div>
  );
}
