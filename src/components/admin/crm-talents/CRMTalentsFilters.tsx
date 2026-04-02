import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { CRMTalent } from './CRMTalentsTable';

const FILTER_FIELDS: { key: keyof CRMTalent; label: string }[] = [
  { key: 'nature_lead', label: 'Nature du lead' },
  { key: 'niveau_etudes', label: "Niveau d'études" },
  { key: 'statut_contact', label: 'Statut Contact' },
  { key: 'qualification', label: 'Qualification' },
  { key: 'source', label: 'Source' },
  { key: 'artiste_sportif', label: 'Artiste/Sportif' },
  { key: 'quelle_classe', label: 'Quelle classe ?' },
];

interface Props {
  talents: CRMTalent[];
  filters: Record<string, string>;
  setFilters: (f: Record<string, string>) => void;
}

export default function CRMTalentsFilters({ talents, filters, setFilters }: Props) {
  const getUniqueValues = (key: keyof CRMTalent) => {
    const values = new Set<string>();
    talents.forEach(t => { const v = t[key]; if (v) values.add(String(v)); });
    return Array.from(values).sort();
  };

  return (
    <div className="flex flex-wrap gap-2">
      {FILTER_FIELDS.map(field => {
        const values = getUniqueValues(field.key);
        if (values.length === 0) return null;
        return (
          <Select
            key={field.key}
            value={filters[field.key] || 'all'}
            onValueChange={v => setFilters({ ...filters, [field.key]: v === 'all' ? '' : v })}
          >
            <SelectTrigger className="w-auto min-w-[140px] h-8 text-xs bg-[hsl(220,20%,14%)] border-[hsl(220,20%,22%)]">
              <SelectValue placeholder={field.label} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tous – {field.label}</SelectItem>
              {values.map(v => (
                <SelectItem key={v} value={v}>{v}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        );
      })}
    </div>
  );
}
