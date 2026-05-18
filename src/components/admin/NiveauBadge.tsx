import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Badge } from '@/components/ui/badge';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import {
  NIVEAU_BUCKETS,
  NIVEAU_MAP,
  NIVEAU_CANONICAL_VALUE,
  normalizeNiveau,
  inferNiveauFromText,
  type NiveauBucket,
} from '@/lib/niveau';
import { Sparkles, Pencil } from 'lucide-react';

interface NiveauBadgeProps {
  contactId: string;
  classe?: string | null;
  /** Texte additionnel (notes, call notes…) pour tenter l'inférence si `classe` est vide. */
  inferenceTexts?: Array<string | null | undefined>;
  /** false = pas de popover d'édition (vue purement lecture). */
  editable?: boolean;
  size?: 'xs' | 'sm';
  className?: string;
}

export function NiveauBadge({
  contactId,
  classe,
  inferenceTexts,
  editable = true,
  size = 'xs',
  className,
}: NiveauBadgeProps) {
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();

  const fromClasse = normalizeNiveau(classe);
  let bucket: NiveauBucket = fromClasse;
  let inferredFrom: string | null = null;
  if (fromClasse === 'inconnu' && inferenceTexts?.length) {
    for (const t of inferenceTexts) {
      const guess = inferNiveauFromText(t);
      if (guess) {
        bucket = guess;
        inferredFrom = (t || '').slice(0, 80);
        break;
      }
    }
  }

  const cfg = NIVEAU_MAP[bucket];
  const isInferred = bucket !== 'inconnu' && fromClasse === 'inconnu';

  const updateMutation = useMutation({
    mutationFn: async (newBucket: NiveauBucket) => {
      const newClasse = NIVEAU_CANONICAL_VALUE[newBucket];
      const { error } = await supabase
        .from('contacts')
        .update({ classe: newClasse })
        .eq('id', contactId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['crm-contacts'] });
      queryClient.invalidateQueries({ queryKey: ['contacts'] });
      toast.success('Niveau mis à jour');
      setOpen(false);
    },
    onError: (e: any) => toast.error(`Erreur : ${e?.message || 'inconnue'}`),
  });

  const sizeClass = size === 'sm' ? 'text-[11px] px-2 py-0.5' : 'text-[10px] px-1.5 py-0';

  const badge = (
    <Badge
      variant="outline"
      className={cn(
        sizeClass,
        cfg.badgeClass,
        isInferred && 'border-dashed opacity-90',
        editable && 'cursor-pointer hover:brightness-110',
        className,
      )}
      onClick={(e) => {
        if (!editable) return;
        e.stopPropagation();
      }}
    >
      <span className={cn('w-1.5 h-1.5 rounded-full mr-1.5', cfg.dotClass)} />
      {cfg.short}
      {isInferred && <Sparkles className="h-2.5 w-2.5 ml-1" />}
    </Badge>
  );

  const wrapped = isInferred ? (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <span>{badge}</span>
        </TooltipTrigger>
        <TooltipContent side="top" className="max-w-xs">
          <p className="text-xs">Détecté automatiquement{inferredFrom ? ` depuis : « ${inferredFrom}… »` : ''}.</p>
          <p className="text-xs text-muted-foreground mt-1">Cliquer pour confirmer ou modifier.</p>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  ) : (
    badge
  );

  if (!editable) return wrapped;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className="inline-flex"
          onClick={(e) => {
            e.stopPropagation();
            setOpen(true);
          }}
        >
          {wrapped}
        </button>
      </PopoverTrigger>
      <PopoverContent
        side="bottom"
        align="start"
        className="w-56 p-1"
        onClick={(e) => e.stopPropagation()}
      >
        <p className="text-[11px] text-muted-foreground px-2 py-1.5 flex items-center gap-1">
          <Pencil className="h-3 w-3" /> Définir le niveau
        </p>
        <div className="space-y-0.5">
          {NIVEAU_BUCKETS.map((b) => (
            <Button
              key={b.id}
              variant="ghost"
              size="sm"
              className={cn(
                'w-full justify-start text-xs h-8',
                b.id === bucket && 'bg-accent',
              )}
              disabled={updateMutation.isPending}
              onClick={() => updateMutation.mutate(b.id)}
            >
              <span className={cn('w-2 h-2 rounded-full mr-2', b.dotClass)} />
              {b.label}
            </Button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
}
