import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Badge } from '@/components/ui/badge';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { invalidateAllContactQueries } from '@/lib/contactQueryKeys';
import {
  NIVEAU_BUCKETS,
  NIVEAU_MAP,
  NIVEAU_CANONICAL_VALUE,
  normalizeNiveau,
  type NiveauBucket,
} from '@/lib/niveau';
import { promoteNiveauBucket } from '@/lib/niveauActuel';
import { Sparkles, Pencil } from 'lucide-react';

interface NiveauBadgeProps {
  contactId: string;
  classe?: string | null;
  /**
   * Année scolaire de déclaration (`contacts.classe_annee`, ex. 2025 = 2025/2026,
   * estampillée par trigger en base). Permet d'afficher le niveau à l'INSTANT T :
   * une « Première » déclarée en 2025/2026 s'affiche « Terminale ✨ » dès la
   * rentrée 2026. Absente → niveau déclaré brut, aucune promotion.
   */
  classeAnnee?: number | null;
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
  classeAnnee,
  inferenceTexts,
  editable = true,
  size = 'xs',
  className,
}: NiveauBadgeProps) {
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();

  // Source unique : contacts.classe (pas d'inférence silencieuse pour garantir
  // la cohérence avec le champ "Niveau / Classe" de la modale), PROMUE à
  // l'instant T via l'ancre classe_annee : chaque rentrée écoulée depuis la
  // déclaration avance d'un cran (Seconde → Première → Terminale → Post-Bac).
  const fromClasse = normalizeNiveau(classe);
  const promotion = promoteNiveauBucket(fromClasse, classeAnnee ?? null);
  const bucket: NiveauBucket = promotion.bucket;
  const isPromu = promotion.promu;

  const cfg = NIVEAU_MAP[bucket];
  const declaredCfg = NIVEAU_MAP[fromClasse];
  const declaredYearLabel =
    classeAnnee != null ? `${classeAnnee}/${classeAnnee + 1}` : null;

  const updateMutation = useMutation({
    mutationFn: async (newBucket: NiveauBucket) => {
      const newClasse = NIVEAU_CANONICAL_VALUE[newBucket];
      // NB : classe_annee est ré-estampillée automatiquement par le trigger
      // `stamp_classe_annee` en base — rien d'autre à écrire ici.
      const { error } = await supabase
        .from('contacts')
        .update({ classe: newClasse })
        .eq('id', contactId);
      if (error) throw error;
    },
    onSuccess: () => {
      invalidateAllContactQueries(queryClient);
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
        isPromu && 'border-dashed',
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
      {isPromu && <Sparkles className="h-2.5 w-2.5 ml-1" />}
    </Badge>
  );

  const wrapped = isPromu ? (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <span>{badge}</span>
        </TooltipTrigger>
        <TooltipContent side="top" className="max-w-xs">
          <p className="text-xs">
            Promu automatiquement : déclaré «&nbsp;{declaredCfg.short}&nbsp;»
            {declaredYearLabel ? ` en ${declaredYearLabel}` : ''} —{' '}
            {promotion.annees} rentrée{promotion.annees > 1 ? 's' : ''} écoulée{promotion.annees > 1 ? 's' : ''}.
          </p>
          <p className="text-xs text-muted-foreground mt-1">Cliquer pour corriger si besoin.</p>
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
        {isPromu && (
          <p className="text-[10px] text-muted-foreground/80 px-2 pb-1 leading-tight">
            Affiché «&nbsp;{cfg.short}&nbsp;» (promotion auto depuis «&nbsp;{declaredCfg.short}&nbsp;»
            {declaredYearLabel ? ` ${declaredYearLabel}` : ''}). Choisir un niveau ré-ancre à cette année.
          </p>
        )}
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
