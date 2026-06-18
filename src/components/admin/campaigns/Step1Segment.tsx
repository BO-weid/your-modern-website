import { Card } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { useCampaignSegment, type SegmentFilters } from '@/hooks/useCampaignSegment';
import { useCampaigns } from '@/hooks/useCampaigns';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useState, useMemo } from 'react';
import { AlertCircle, Info, Users, CalendarIcon, Mail, MailOpen, X } from 'lucide-react';
import { format, startOfWeek, startOfMonth, subDays } from 'date-fns';
import { fr } from 'date-fns/locale';
import NonTargetableSheet from './NonTargetableSheet';
import SampleRecipientsSheet from './SampleRecipientsSheet';
import { cn } from '@/lib/utils';

interface Props {
  filters: SegmentFilters;
  setFilters: (f: SegmentFilters) => void;
  excludeRecentDays: number;
  setExcludeRecentDays: (n: number) => void;
  manualEmails: string[];
  setManualEmails: (v: string[]) => void;
}


// Source buckets (normalisés depuis crm_talents.source via SQL normalize_talent_source())
const SOURCE_LABELS: Record<string, string> = {
  meta_ads: 'Publicité Meta (FB / Instagram)',
  site_web: 'Site web',
  tally: 'Formulaire Tally',
  evenement: 'Événements (Salons, JPO)',
  organique_manuel: 'Organique / Saisie manuelle',
  autre: 'Autre / Inconnu',
};
const labelFor = (v: string) => SOURCE_LABELS[v] ?? v;

const SOURCE_OPTIONS = ['meta_ads', 'site_web', 'tally', 'evenement', 'organique_manuel', 'autre'];
const NATURE_OPTIONS = ['Je suis élève', 'Je suis parent', 'Je suis une entreprise', 'Autre'];
const ARTISTE_SPORTIF_OPTIONS = ['Sportif', 'Artiste', 'Autre'];
const CLASSE_OPTIONS = ['Seconde', 'Première', 'Terminale', 'Post-Bac', 'Autre'];

const BLOCK_TOOLTIP = "Cocher plusieurs options dans ce bloc revient à les additionner (logique OU). Entre les blocs, c'est une logique ET.";

function MultiToggle({
  label,
  options,
  value,
  onChange,
  renderLabel,
}: {
  label: string;
  options: string[];
  value: string[] | undefined;
  onChange: (v: string[]) => void;
  renderLabel?: (v: string) => string;
}) {
  const active = value ?? [];
  const allOn = active.length === options.length;
  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-1.5">
          <Label className="text-sm">{label}</Label>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <button type="button" className="text-muted-foreground hover:text-foreground" aria-label="Aide">
                  <Info className="h-3.5 w-3.5" />
                </button>
              </TooltipTrigger>
              <TooltipContent className="max-w-xs">{BLOCK_TOOLTIP}</TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
        <button
          type="button"
          className="text-xs text-muted-foreground hover:text-foreground underline"
          onClick={() => onChange(allOn ? [] : [...options])}
        >
          {allOn ? 'Tout décocher' : 'Tout cocher'}
        </button>
      </div>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => {
          const isOn = active.includes(o);
          return (
            <Badge
              key={o}
              variant={isOn ? 'default' : 'outline'}
              className="cursor-pointer select-none"
              onClick={() => onChange(isOn ? active.filter((x) => x !== o) : [...active, o])}
            >
              {renderLabel ? renderLabel(o) : o}
            </Badge>
          );
        })}
      </div>
    </div>
  );
}

type DatePreset = 'all' | 'week' | 'month' | 'last30' | 'custom';

function DateRangeBlock({
  filters,
  update,
}: {
  filters: SegmentFilters;
  update: (patch: Partial<SegmentFilters>) => void;
}) {
  const preset = useMemo<DatePreset>(() => {
    if (!filters.created_from && !filters.created_to) return 'all';
    const now = new Date();
    if (!filters.created_to) {
      const from = new Date(filters.created_from!);
      const isSame = (d: Date) => Math.abs(from.getTime() - d.getTime()) < 60_000;
      if (isSame(startOfWeek(now, { weekStartsOn: 1 }))) return 'week';
      if (isSame(startOfMonth(now))) return 'month';
      if (isSame(subDays(now, 30))) return 'last30';
    }
    return 'custom';
  }, [filters.created_from, filters.created_to]);

  const setPreset = (p: DatePreset) => {
    const now = new Date();
    if (p === 'all') return update({ created_from: undefined, created_to: undefined });
    if (p === 'week') return update({ created_from: startOfWeek(now, { weekStartsOn: 1 }).toISOString(), created_to: undefined });
    if (p === 'month') return update({ created_from: startOfMonth(now).toISOString(), created_to: undefined });
    if (p === 'last30') return update({ created_from: subDays(now, 30).toISOString(), created_to: undefined });
    // custom: keep current values
  };

  const presets: { id: DatePreset; label: string }[] = [
    { id: 'all', label: 'Tous' },
    { id: 'week', label: 'Cette semaine' },
    { id: 'month', label: 'Ce mois-ci' },
    { id: 'last30', label: '30 derniers jours' },
    { id: 'custom', label: 'Plage perso.' },
  ];

  return (
    <div>
      <div className="flex items-center gap-1.5 mb-2">
        <Label className="text-sm">Date d'arrivée du lead</Label>
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <button type="button" className="text-muted-foreground hover:text-foreground" aria-label="Aide">
                <Info className="h-3.5 w-3.5" />
              </button>
            </TooltipTrigger>
            <TooltipContent className="max-w-xs">
              Filtre sur la vraie date d'arrivée du lead dans le CRM Talents (crm_talents.created_at).
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>
      <div className="flex flex-wrap gap-2">
        {presets.map((p) => (
          <Badge
            key={p.id}
            variant={preset === p.id ? 'default' : 'outline'}
            className="cursor-pointer select-none"
            onClick={() => setPreset(p.id)}
          >
            {p.label}
          </Badge>
        ))}
      </div>

      {preset === 'custom' && (
        <div className="flex flex-wrap gap-2 mt-3">
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" size="sm" className={cn('justify-start text-left font-normal', !filters.created_from && 'text-muted-foreground')}>
                <CalendarIcon className="mr-2 h-3.5 w-3.5" />
                {filters.created_from ? format(new Date(filters.created_from), 'dd MMM yyyy', { locale: fr }) : 'Date de début'}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                selected={filters.created_from ? new Date(filters.created_from) : undefined}
                onSelect={(d) => update({ created_from: d ? d.toISOString() : undefined })}
                initialFocus
                className={cn('p-3 pointer-events-auto')}
              />
            </PopoverContent>
          </Popover>
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" size="sm" className={cn('justify-start text-left font-normal', !filters.created_to && 'text-muted-foreground')}>
                <CalendarIcon className="mr-2 h-3.5 w-3.5" />
                {filters.created_to ? format(new Date(filters.created_to), 'dd MMM yyyy', { locale: fr }) : 'Date de fin'}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <Calendar
                mode="single"
                selected={filters.created_to ? new Date(filters.created_to) : undefined}
                onSelect={(d) => update({ created_to: d ? d.toISOString() : undefined })}
                initialFocus
                className={cn('p-3 pointer-events-auto')}
              />
            </PopoverContent>
          </Popover>
        </div>
      )}
    </div>
  );
}

function OpenedCampaignBlock({
  filters,
  update,
}: {
  filters: SegmentFilters;
  update: (patch: Partial<SegmentFilters>) => void;
}) {
  const { data: campaigns } = useCampaigns();
  // Campagnes pertinentes : déjà envoyées (sent / sending) avec au moins 1 destinataire
  const eligible = useMemo(
    () => (campaigns ?? []).filter((c) => ['sent', 'sending'].includes(c.status ?? '')),
    [campaigns],
  );
  const selectedId = filters.opened_campaign_id ?? '';
  const minCount = filters.opened_min_count ?? 1;

  const clear = () =>
    update({ opened_campaign_id: undefined, opened_min_count: undefined });

  return (
    <div>
      <div className="flex items-center gap-1.5 mb-2">
        <MailOpen className="h-3.5 w-3.5 text-muted-foreground" />
        <Label className="text-sm">A ouvert une campagne précédente</Label>
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <button type="button" className="text-muted-foreground hover:text-foreground" aria-label="Aide">
                <Info className="h-3.5 w-3.5" />
              </button>
            </TooltipTrigger>
            <TooltipContent className="max-w-xs">
              Ne garde que les leads qui ont ouvert la campagne sélectionnée au moins N fois.
              Utile pour recibler les engagés / chauds.
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
        {selectedId && (
          <button
            type="button"
            onClick={clear}
            className="ml-auto text-xs text-muted-foreground hover:text-foreground underline inline-flex items-center gap-1"
          >
            <X className="h-3 w-3" /> Retirer
          </button>
        )}
      </div>
      <div className="flex flex-wrap gap-2 items-center">
        <Select
          value={selectedId || 'none'}
          onValueChange={(v) =>
            update({
              opened_campaign_id: v === 'none' ? undefined : v,
              opened_min_count: v === 'none' ? undefined : minCount,
            })
          }
        >
          <SelectTrigger className="w-[320px] h-9 text-sm">
            <SelectValue placeholder="Sélectionner une campagne envoyée…" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="none">— Aucun filtre —</SelectItem>
            {eligible.map((c) => (
              <SelectItem key={c.id} value={c.id}>
                {c.name} {c.sent_at ? `· ${format(new Date(c.sent_at), 'dd MMM yyyy', { locale: fr })}` : ''}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {selectedId && (
          <div className="flex items-center gap-1.5 text-sm">
            <span className="text-muted-foreground">Ouvert au moins</span>
            <Input
              type="number"
              min={1}
              max={50}
              value={minCount}
              onChange={(e) =>
                update({ opened_min_count: Math.max(1, parseInt(e.target.value) || 1) })
              }
              className="w-16 h-9"
            />
            <span className="text-muted-foreground">fois</span>
          </div>
        )}
      </div>
      {eligible.length === 0 && (
        <p className="text-xs text-muted-foreground mt-2">
          Aucune campagne envoyée disponible pour filtrer.
        </p>
      )}
    </div>
  );
}

export default function Step1Segment({ filters, setFilters, excludeRecentDays, setExcludeRecentDays, manualEmails, setManualEmails }: Props) {
  const [showNonTargetable, setShowNonTargetable] = useState(false);
  const [showSample, setShowSample] = useState(false);
  const [rawEmailsInput, setRawEmailsInput] = useState<string>(manualEmails.join('\n'));
  const [rawExcludedInput, setRawExcludedInput] = useState<string>((filters.excluded_emails ?? []).join('\n'));
  const manualMode = manualEmails.length > 0;
  const { data: summary, isLoading } = useCampaignSegment(filters, excludeRecentDays, null, !manualMode);

  const update = (patch: Partial<SegmentFilters>) => setFilters({ ...filters, ...patch });

  const parseEmails = (raw: string): string[] => {
    const list = raw
      .split(/[\s,;]+/)
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean);
    return Array.from(new Set(list));
  };
  const emailRegex = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
  const parsedEmails = useMemo(() => parseEmails(rawEmailsInput), [rawEmailsInput]);
  const validEmails = useMemo(() => parsedEmails.filter((e) => emailRegex.test(e)), [parsedEmails]);
  const invalidCount = parsedEmails.length - validEmails.length;

  const applyManualEmails = () => {
    setManualEmails(validEmails);
  };
  const clearManualEmails = () => {
    setRawEmailsInput('');
    setManualEmails([]);
  };



  const parsedExcluded = useMemo(() => parseEmails(rawExcludedInput), [rawExcludedInput]);
  const validExcluded = useMemo(() => parsedExcluded.filter((e) => emailRegex.test(e)), [parsedExcluded]);
  const invalidExcludedCount = parsedExcluded.length - validExcluded.length;
  const currentExcluded = filters.excluded_emails ?? [];
  const excludedDirty = validExcluded.length !== currentExcluded.length || validExcluded.some((e, i) => e !== currentExcluded[i]);

  const applyExcludedEmails = () => {
    update({ excluded_emails: validExcluded.length ? validExcluded : undefined });
  };
  const clearExcludedEmails = () => {
    setRawExcludedInput('');
    update({ excluded_emails: undefined });
  };


  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold mb-1">Étape 1 — Segment</h2>
        <p className="text-sm text-muted-foreground">
          Définissez les filtres pour cibler les destinataires, ou collez directement une liste d'emails.
        </p>
      </div>

      <Card className="p-5 space-y-3 bg-muted/20 border-primary/20">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            <Mail className="h-4 w-4" />
            <Label className="text-sm font-medium">Liste d'emails directe (optionnel)</Label>
          </div>
          {manualMode && (
            <Badge variant="default" className="bg-primary/90">
              Mode liste manuelle actif — {manualEmails.length} email{manualEmails.length > 1 ? 's' : ''}
            </Badge>
          )}
        </div>
        <p className="text-xs text-muted-foreground">
          Collez une liste d'emails (un par ligne, ou séparés par virgule/point-virgule).
          Si renseignée, elle <strong>remplace</strong> les filtres ci-dessous. Les désabonnés et l'équipe interne restent exclus automatiquement.
        </p>
        <Textarea
          value={rawEmailsInput}
          onChange={(e) => setRawEmailsInput(e.target.value)}
          placeholder="ex.&#10;jean.dupont@example.com&#10;marie.martin@example.com"
          rows={5}
          className="font-mono text-xs"
        />
        <div className="flex items-center justify-between gap-2 flex-wrap text-xs">
          <div className="text-muted-foreground">
            {parsedEmails.length === 0 ? (
              <span>Aucun email saisi</span>
            ) : (
              <span>
                <strong className="text-foreground">{validEmails.length}</strong> email{validEmails.length > 1 ? 's' : ''} valide{validEmails.length > 1 ? 's' : ''}
                {invalidCount > 0 && <span className="text-amber-500"> · {invalidCount} invalide{invalidCount > 1 ? 's' : ''} ignoré{invalidCount > 1 ? 's' : ''}</span>}
              </span>
            )}
          </div>
          <div className="flex gap-2">
            {manualMode && (
              <Button type="button" variant="outline" size="sm" onClick={clearManualEmails}>
                Effacer la liste
              </Button>
            )}
            <Button
              type="button"
              size="sm"
              onClick={applyManualEmails}
              disabled={validEmails.length === 0 || (manualEmails.length === validEmails.length && manualEmails.every((e, i) => e === validEmails[i]))}
            >
              Utiliser cette liste
            </Button>
          </div>
        </div>
      </Card>

      <div className={cn('space-y-6', manualMode && 'opacity-50 pointer-events-none')}>


      <Card className="p-5 space-y-5 bg-muted/20">
        <MultiToggle
          label="Source du lead"
          options={SOURCE_OPTIONS}
          value={filters.source_in}
          onChange={(v) => update({ source_in: v.length ? v : undefined })}
          renderLabel={labelFor}
        />
        <MultiToggle
          label="Nature du lead"
          options={NATURE_OPTIONS}
          value={filters.nature_lead_in}
          onChange={(v) => update({ nature_lead_in: v.length ? v : undefined })}
        />
        <MultiToggle
          label="Profil"
          options={ARTISTE_SPORTIF_OPTIONS}
          value={filters.artiste_ou_sportif_in}
          onChange={(v) => update({ artiste_ou_sportif_in: v.length ? v : undefined })}
        />
        <MultiToggle
          label="Classe / niveau"
          options={CLASSE_OPTIONS}
          value={filters.classe_in}
          onChange={(v) => update({ classe_in: v.length ? v : undefined })}
        />
        <DateRangeBlock filters={filters} update={update} />
        <OpenedCampaignBlock filters={filters} update={update} />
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
      </div>

      <Card className="p-5 space-y-3 bg-muted/20 border-amber-500/30">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            <X className="h-4 w-4 text-amber-500" />
            <Label className="text-sm font-medium">Exclure des emails spécifiques (optionnel)</Label>
          </div>
          {currentExcluded.length > 0 && (
            <Badge variant="outline" className="border-amber-500/40 text-amber-600">
              {currentExcluded.length} email{currentExcluded.length > 1 ? 's' : ''} exclu{currentExcluded.length > 1 ? 's' : ''}
            </Badge>
          )}
        </div>
        <p className="text-xs text-muted-foreground">
          Collez les emails à retirer de cette campagne (un par ligne, ou séparés par virgule/point-virgule).
          S'applique aussi bien à la liste filtrée qu'à une liste manuelle.
        </p>
        <Textarea
          value={rawExcludedInput}
          onChange={(e) => setRawExcludedInput(e.target.value)}
          placeholder="ex.&#10;personne.a.retirer@example.com"
          rows={4}
          className="font-mono text-xs"
        />
        <div className="flex items-center justify-between gap-2 flex-wrap text-xs">
          <div className="text-muted-foreground">
            {parsedExcluded.length === 0 ? (
              <span>Aucun email à exclure</span>
            ) : (
              <span>
                <strong className="text-foreground">{validExcluded.length}</strong> email{validExcluded.length > 1 ? 's' : ''} valide{validExcluded.length > 1 ? 's' : ''}
                {invalidExcludedCount > 0 && <span className="text-amber-500"> · {invalidExcludedCount} invalide{invalidExcludedCount > 1 ? 's' : ''} ignoré{invalidExcludedCount > 1 ? 's' : ''}</span>}
              </span>
            )}
          </div>
          <div className="flex gap-2">
            {currentExcluded.length > 0 && (
              <Button type="button" variant="outline" size="sm" onClick={clearExcludedEmails}>
                Tout réintégrer
              </Button>
            )}
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={applyExcludedEmails}
              disabled={!excludedDirty}
            >
              Appliquer l'exclusion
            </Button>
          </div>
        </div>
      </Card>



      {manualMode ? (
        <Alert className="border-primary/30 bg-primary/5">
          <Users className="h-4 w-4" />
          <AlertDescription>
            <div className="space-y-1">
              <div className="text-lg font-semibold text-foreground">
                {manualEmails.length.toLocaleString('fr-FR')} destinataire{manualEmails.length > 1 ? 's' : ''} (liste manuelle)
              </div>
              <p className="text-xs text-muted-foreground">
                Les filtres de segment sont ignorés. Les désabonnés et l'équipe interne (@weid) restent exclus automatiquement à l'envoi.
              </p>
            </div>
          </AlertDescription>
        </Alert>
      ) : (
        <Alert className="border-primary/30 bg-primary/5">
          <Users className="h-4 w-4" />
          <AlertDescription>
            {isLoading ? (
              <span>Calcul du segment…</span>
            ) : summary ? (
              <div className="space-y-2">
                <div className="text-lg font-semibold text-foreground">
                  {summary.unique_recipients.toLocaleString('fr-FR')} destinataires uniques sélectionnés
                </div>
                <ul className="text-xs text-muted-foreground space-y-1 list-none">
                  <li>• {summary.duplicates_merged} talents fusionnés (même email → 1 destinataire)</li>
                  <li>
                    •{' '}
                    <button
                      type="button"
                      className="underline hover:text-foreground"
                      onClick={() => setShowNonTargetable(true)}
                    >
                      {summary.non_targetable_talents} non ciblables → voir la liste
                    </button>
                  </li>
                  <li>
                    • {summary.excluded_internal_team} membre{summary.excluded_internal_team > 1 ? 's' : ''} de l'équipe exclu{summary.excluded_internal_team > 1 ? 's' : ''} automatiquement (@weid.one/.education/.fr)
                  </li>
                  {summary.excluded_unsubscribed > 0 && (
                    <li>• {summary.excluded_unsubscribed} désabonnés exclus (RGPD)</li>
                  )}
                  {summary.excluded_recent > 0 && (
                    <li>• {summary.excluded_recent} récemment contactés exclus</li>
                  )}
                  {(summary.excluded_manual ?? 0) > 0 && (
                    <li>• {summary.excluded_manual} email{(summary.excluded_manual ?? 0) > 1 ? 's' : ''} exclu{(summary.excluded_manual ?? 0) > 1 ? 's' : ''} manuellement</li>
                  )}
                </ul>
                {summary.first_contact && (
                  <div className="text-xs text-muted-foreground flex items-center gap-1 pt-1">
                    <Info className="h-3 w-3" /> Premier destinataire : {summary.first_contact.first_name} {summary.first_contact.last_name} ({summary.first_contact.email})
                  </div>
                )}
                <div className="pt-1">
                  <button
                    type="button"
                    className="text-xs text-primary hover:underline"
                    onClick={() => setShowSample(true)}
                  >
                    Voir un échantillon de 10 destinataires →
                  </button>
                </div>
              </div>
            ) : (
              <span>Aucune donnée disponible</span>
            )}
          </AlertDescription>
        </Alert>
      )}


      <NonTargetableSheet open={showNonTargetable} onOpenChange={setShowNonTargetable} />
      <SampleRecipientsSheet
        open={showSample}
        onOpenChange={setShowSample}
        filters={filters}
        excludeRecentDays={excludeRecentDays}
      />
    </div>
  );
}
