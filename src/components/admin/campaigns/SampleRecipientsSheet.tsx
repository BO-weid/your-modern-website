import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet';
import { Badge } from '@/components/ui/badge';
import { useCampaignSegmentSample, type SegmentFilters } from '@/hooks/useCampaignSegment';
import { Eye } from 'lucide-react';

interface Props {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  filters: SegmentFilters;
  excludeRecentDays: number;
}

export default function SampleRecipientsSheet({ open, onOpenChange, filters, excludeRecentDays }: Props) {
  const { data, isLoading } = useCampaignSegmentSample(filters, excludeRecentDays, open, 10);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full sm:max-w-2xl overflow-y-auto">
        <SheetHeader>
          <SheetTitle className="flex items-center gap-2">
            <Eye className="h-5 w-5 text-primary" />
            Échantillon de 10 destinataires
          </SheetTitle>
          <SheetDescription>
            Échantillon aléatoire pour vérifier que le segment correspond à votre cible.
          </SheetDescription>
        </SheetHeader>
        <div className="mt-6 overflow-x-auto">
          {isLoading && <p className="text-sm text-muted-foreground">Chargement…</p>}
          {!isLoading && data && data.length === 0 && (
            <p className="text-sm text-muted-foreground">Aucun destinataire avec ces filtres.</p>
          )}
          {!isLoading && data && data.length > 0 && (
            <table className="w-full text-xs border-collapse">
              <thead>
                <tr className="text-left border-b border-border/40">
                  <th className="py-2 pr-2 font-medium">Nom</th>
                  <th className="py-2 pr-2 font-medium">Email</th>
                  <th className="py-2 pr-2 font-medium">Niveau</th>
                  <th className="py-2 pr-2 font-medium">Discipline</th>
                  <th className="py-2 pr-2 font-medium">Source</th>
                </tr>
              </thead>
              <tbody>
                {data.map((r) => (
                  <tr key={r.id} className="border-b border-border/20">
                    <td className="py-2 pr-2">{[r.first_name, r.last_name].filter(Boolean).join(' ') || '—'}</td>
                    <td className="py-2 pr-2 text-muted-foreground truncate max-w-[180px]">{r.email}</td>
                    <td className="py-2 pr-2">{r.niveau_etudes || r.classe || '—'}</td>
                    <td className="py-2 pr-2">{r.discipline || '—'}</td>
                    <td className="py-2 pr-2">
                      {r.talent_source || r.source ? (
                        <Badge variant="outline" className="text-[10px]">{r.talent_source || r.source}</Badge>
                      ) : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
