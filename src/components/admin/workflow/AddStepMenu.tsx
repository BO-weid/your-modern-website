import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { NODE_OPTIONS } from './nodeOptions';
import type { NodeKind } from './editorContext';
import { Plus } from 'lucide-react';

interface AddStepMenuProps {
  onPick: (kind: NodeKind) => void;
  size?: 'sm' | 'md';
  variant?: 'primary' | 'subtle';
}

const AddStepMenu = ({ onPick, size = 'md', variant = 'primary' }: AddStepMenuProps) => {
  const dim = size === 'sm' ? 'h-6 w-6' : 'h-8 w-8';
  const iconSize = size === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4';
  const colorClass =
    variant === 'subtle'
      ? 'bg-[hsl(220,20%,16%)] hover:bg-[hsl(220,20%,22%)] border-[hsl(220,20%,30%)] text-muted-foreground hover:text-foreground'
      : 'bg-primary hover:bg-primary/90 border-primary/40 text-primary-foreground shadow-md';

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label="Ajouter une étape"
          className={`${dim} rounded-full border-2 flex items-center justify-center transition-all ${colorClass} hover:scale-110`}
          onClick={(e) => e.stopPropagation()}
        >
          <Plus className={iconSize} />
        </button>
      </PopoverTrigger>
      <PopoverContent
        className="w-72 p-2 bg-[hsl(220,20%,12%)] border-[hsl(220,20%,22%)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-2 py-1.5">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
            Ajouter une étape
          </p>
        </div>
        <div className="space-y-0.5">
          {NODE_OPTIONS.map(({ kind, label, description, Icon, color }) => (
            <button
              key={kind}
              type="button"
              className="w-full flex items-start gap-3 px-2 py-2 rounded-md hover:bg-[hsl(220,20%,18%)] text-left transition-colors"
              onClick={() => onPick(kind)}
            >
              <div className="h-8 w-8 rounded-md bg-[hsl(220,20%,18%)] flex items-center justify-center shrink-0">
                <Icon className={`h-4 w-4 ${color}`} />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-medium text-foreground">{label}</p>
                <p className="text-xs text-muted-foreground leading-tight">{description}</p>
              </div>
            </button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
};

export default AddStepMenu;
