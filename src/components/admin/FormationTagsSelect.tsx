import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';

const FORMATION_TAGS = [
  { value: 'prepa-ecg', label: 'Prépa ECG' },
  { value: 'prepa-ecg-cube', label: 'Prépa ECG Khûbe' },
  { value: 'prepa-mpsi', label: 'Prépa Scientifique' },
  { value: 'school-talents', label: 'School Talents' },
] as const;

interface FormationTagsSelectProps {
  value: string[];
  onChange: (tags: string[]) => void;
}

const FormationTagsSelect = ({ value, onChange }: FormationTagsSelectProps) => {
  const handleToggle = (tag: string) => {
    if (value.includes(tag)) {
      onChange(value.filter(t => t !== tag));
    } else {
      onChange([...value, tag]);
    }
  };

  return (
    <div className="space-y-3">
      <Label className="text-sm font-medium">Formations concernées (pour les CTAs)</Label>
      <div className="grid grid-cols-2 gap-3">
        {FORMATION_TAGS.map((tag) => (
          <label
            key={tag.value}
            className={`
              flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-colors
              ${value.includes(tag.value) 
                ? 'border-primary bg-primary/10' 
                : 'border-[hsl(220,20%,25%)] hover:border-primary/50'
              }
            `}
          >
            <Checkbox
              checked={value.includes(tag.value)}
              onCheckedChange={() => handleToggle(tag.value)}
            />
            <span className="text-sm">{tag.label}</span>
          </label>
        ))}
      </div>
      <p className="text-xs text-muted-foreground">
        Les articles avec ces tags afficheront des CTAs spécifiques vers les pages de candidature correspondantes.
      </p>
    </div>
  );
};

export default FormationTagsSelect;
export { FORMATION_TAGS };
