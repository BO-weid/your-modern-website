import { Card } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { useCampaignSegment, type SegmentFilters } from '@/hooks/useCampaignSegment';
import { useState } from 'react';
import { AlertCircle, Info, Users } from 'lucide-react';
import NonTargetableSheet from './NonTargetableSheet';

interface Props {
  filters: SegmentFilters;
  setFilters: (f: SegmentFilters) => void;
  excludeRecentDays: number;
  setExcludeRecentDays: (n: number) => void;
}

const SOURCE_OPTIONS = ['crm_talents_backfill', 'website', 'meta_ads', 'manual', 'tally'];
const NATURE_OPTIONS = ['Je suis élève', 'Je suis parent', 'Je suis une entreprise', 'Autre'];
const ARTISTE_SPORTIF_OPTIONS = ['Sportif', 'Artiste', 'Autre'];
const CLASSE_OPTIONS = ['Seconde', 'Première', 'Terminale', 'Post-Bac', '2ème année ECG', 'Autre'];

function MultiToggle({ label, options, value, onChange }: {
  label: string; options: string[]; value: string[] | undefined; onChange: (v: string[]) => void;
}) {
  const active = value ?? [];
  return (
    <div>
      <Label className="text-sm">{label}</Label>
      <div className="flex flex-wrap gap-2 mt-2">
        {options.map((o) => {
          const isOn = active.includes(o);
          return (
            <Badge
              key={o}
              variant={isOn ? 'default' : 'outline'}
              className="cursor-pointer select-none"
              onClick={() => onChange(isOn ? active.filter((x) => x !== o) : [...active, o])}
            >
              {o}
            </Badge>
          );
        })}
        {active.length > 0 && (
          <Button size="sm" variant="ghost" className="h-6 text-xs" onClick={() => onChange([])}>
            Effacer
          </Button>
        )}
      </div>
    </div>
  );
}

export default function Step1Segment({ filters, setFilters, excludeRecentDays, setExcludeRecentDays }: Props) {
  const [showNonTargetable, setShowNonTargetable] = useState(false);
  const { data: summary, isLoading } = useCampaignSegment(filters, excludeRecentDays, null);

  const update = (patch: Partial<SegmentFilters>) => setFilters({ ...filters, ...patch });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold mb-1">Étape 1 — Segment</h2>
        <p className="text-sm text-muted-foreground">
          Définissez les filtres pour cibler les destinataires. Les exclusions automatiques garantissent la conformité légale.
        </p>
      </div>

      <Card className="p-5 space-y-5 bg-muted/20">
        <MultiToggle label="Source du contact" options={SOURCE_OPTIONS} value={filters.source_in}
          onChange={(v) => update({ source_in: v.length ? v : undefined })} />
        <MultiToggle label="Nature du lead" options={NATURE_OPTIONS} value={filters.nature_lead_in}
          onChange={(v) => update({ nature_lead_in: v.length ? v : undefined })} />
        <MultiToggle label="Profil" options={ARTISTE_SPORTIF_OPTIONS} value={filters.artiste_ou_sportif_in}
          onChange={(v) => update({ artiste_ou_sportif_in: v.length ? v : undefined })} />
        <MultiToggle label="Classe / niveau" options={CLASSE_OPTIONS} value={filters.classe_in}
          onChange={(v) => update({ classe_in: v.length ? v : undefined })} />
      </Card>

      <Card className="p-5 space-y-4 bg-muted/20">
        <h3 className="font-medium flex items-center gap-2">
          <AlertCircle className="h-4 w-4" /> Exclusions automatiques
        </h3>
        <div className="flex items-start gap-3">
          <Checkbox checked disabled />
          <div className="flex-1">
            <Label className="text-sm">Exclure les leads désabonnés</Label>
            <p className="text-xs text-muted-foreground">Obligatoire — exigence légale (RGPD).</p>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <Checkbox
            checked={excludeRecentDays > 0}
            onCheckedChange={(v) => setExcludeRecentDays(v ? 7 : 0)}
          />
          <div className="flex-1">
            <Label className="text-sm">
              Exclure les leads ayant reçu une campagne dans les{' '}
              <Input
                type="number"
                min={1}
                max={90}
                value={excludeRecentDays || 7}
                onChange={(e) => setExcludeRecentDays(parseInt(e.target.value) || 0)}
                disabled={excludeRecentDays === 0}
                className="inline-block w-16 mx-1 h-7"
              />
              {' '}derniers jours
            </Label>
            {excludeRecentDays === 0 && (
              <p className="text-xs text-amber-500 mt-1">
                ⚠️ Risque de saturation — vos leads pourraient recevoir plusieurs emails très rapprochés.
              </p>
            )}
          </div>
        </div>
        <div className="flex items-start gap-3">
          <Checkbox checked disabled />
          <div className="flex-1">
            <Label className="text-sm">Exclure les leads sans email valide</Label>
            <p className="text-xs text-muted-foreground">
              Obligatoire — emails invalides ou absents techniquement non envoyables.
            </p>
          </div>
        </div>
      </Card>

      <Alert className="border-primary/30 bg-primary/5">
        <Users className="h-4 w-4" />
        <AlertDescription className="space-y-2">
          {isLoading ? (
            <span>Calcul du segment…</span>
          ) : summary ? (
            <>
              <div className="text-lg font-semibold text-foreground">
                {summary.unique_recipients.toLocaleString('fr-FR')} destinataires uniques
              </div>
              <div className="text-xs text-muted-foreground space-x-2">
                <span>· {summary.duplicates_merged} talents-doublons fusionnés</span>
                <span>·</span>
                <button
                  type="button"
                  className="underline hover:text-foreground"
                  onClick={() => setShowNonTargetable(true)}
                >
                  {summary.non_targetable_talents} non ciblables (voir la liste)
                </button>
                {summary.excluded_internal_team > 0 && (
                  <span>· {summary.excluded_internal_team} membres d'équipe exclus</span>
                )}
                {summary.excluded_unsubscribed > 0 && (
                  <span>· {summary.excluded_unsubscribed} désabonnés exclus</span>
                )}
                {summary.excluded_recent > 0 && (
                  <span>· {summary.excluded_recent} récemment contactés exclus</span>
                )}
              </div>
              {summary.first_contact && (
                <div className="text-xs text-muted-foreground flex items-center gap-1 pt-1">
                  <Info className="h-3 w-3" /> Premier destinataire : {summary.first_contact.first_name} {summary.first_contact.last_name} ({summary.first_contact.email})
                </div>
              )}
            </>
          ) : (
            <span>Aucune donnée disponible</span>
          )}
        </AlertDescription>
      </Alert>

      <NonTargetableSheet open={showNonTargetable} onOpenChange={setShowNonTargetable} />
    </div>
  );
}
