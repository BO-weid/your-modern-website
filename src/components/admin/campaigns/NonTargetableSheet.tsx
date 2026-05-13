import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet';
import { Badge } from '@/components/ui/badge';
import { useNonTargetableTalents } from '@/hooks/useCampaignSegment';
import { AlertCircle } from 'lucide-react';

interface Props { open: boolean; onOpenChange: (v: boolean) => void; }

const REASON_LABEL: Record<string, string> = {
  missing_email: 'Email manquant',
  invalid_email: 'Email invalide',
};

export default function NonTargetableSheet({ open, onOpenChange }: Props) {
  const { data, isLoading } = useNonTargetableTalents(open);
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full sm:max-w-md overflow-y-auto">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <AlertCircle className="h-5 w-5 text-amber-500" />
            Talents non ciblables
          </SheetTitle>
          <SheetDescription>
            Ces talents ne peuvent pas recevoir d'email à cause d'un problème de qualité de données.
            Corrigez leur email pour les inclure dans les prochaines campagnes.
          </SheetDescription>
        </SheetHeader>
        <div className="mt-6 space-y-2">
          {isLoading && <p className="text-sm text-muted-foreground">Chargement…</p>}
          {data?.length === 0 && <p className="text-sm text-muted-foreground">Aucun talent non ciblable. 🎉</p>}
          {data?.map((t) => (
            <div key={t.id} className="rounded-md border border-border/40 p-3 bg-muted/20">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-medium text-sm truncate">
                    {t.prenom || '—'} {t.nom || ''}
                  </p>
                  <p className="text-xs text-muted-foreground truncate">
                    {t.email || <em>aucun email</em>}
                  </p>
                </div>
                <Badge variant="outline" className="text-amber-500 border-amber-500/40 shrink-0">
                  {REASON_LABEL[t.data_quality_issue ?? ''] ?? t.data_quality_issue}
                </Badge>
              </div>
            </div>
          ))}
        </div>
      </SheetContent>
    </Sheet>
  );
}
