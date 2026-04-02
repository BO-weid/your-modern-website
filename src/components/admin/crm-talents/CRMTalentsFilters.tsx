import { Badge } from '@/components/ui/badge';
import { X } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { CRMTalent } from './CRMTalentsTable';

const FILTER_FIELDS: { key: keyof CRMTalent; label: string }[] = [
  { key: 'nature_lead', label: 'Nature du lead' },
  { key: 'niveau_etudes', label: "Niveau d'études" },
  { key: 'statut_contact', label: 'Statut Contact' },
  { key: 'qualification', label: 'Qualification' },
  { key: 'source', label: 'Source' },
  { key: 'artiste_ou_sportif', label: 'Artiste ou sportif ?' },
  { key: 'quelle_classe', label: 'Quelle classe ?' },
];

interface Props {
  talents: CRMTalent[];
  filters: Record<string, string>;
  setFilters: (f: Record<string, string>) => void;
}

export default function CRMTalentsFilters({ talents, filters, setFilters }: Props) {
  const activeFilters = Object.entries(filters).filter(([, v]) => v);

  return (
    <div className="flex items-center gap-1 ml-2">
      {FILTER_FIELDS.map(field => {
        const values = [...new Set(talents.map(t => (t as any)[field.key]).filter(Boolean))].sort() as string[];
        if (values.length === 0) return null;
        const active = filters[field.key];
        return (
          <Select
            key={field.key}
            value={active || '__all__'}
            onValueChange={v => setFilters({ ...filters, [field.key]: v === '__all__' ? '' : v })}
          >
            <SelectTrigger
              className={`h-6 text-[10px] px-2 gap-1 rounded-sm border min-w-0 w-auto ${
                active
                  ? 'bg-blue-500/15 border-blue-500/40 text-blue-300'
                  : 'bg-transparent border-[hsl(220,20%,22%)] text-muted-foreground'
              }`}
            >
              <SelectValue placeholder={field.label} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="__all__">Tous – {field.label}</SelectItem>
              {values.map(v => (
                <SelectItem key={v} value={v}>{v}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        );
      })}
      {activeFilters.length > 0 && (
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
