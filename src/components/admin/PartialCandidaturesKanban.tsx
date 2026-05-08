import { format, formatDistanceToNow } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Mail, Phone, Clock, AlertCircle, CalendarIcon, RotateCcw, FileText, Send, CheckCircle2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import type { DatePreset } from '@/pages/admin/AdminCandidatures';

interface PartialCandidature {
  id: string;
  program: string;
  status: string | null;
  current_step: number | null;
  created_at: string;
  bulletins_urls: string[] | null;
  copies_bac_urls: string[] | null;
  majeures: string[] | null;
  specialites: string[] | null;
  relance_envoyee_at?: string | null;
  relance_count?: number | null;
  contacts: {
    id: string;
    first_name: string;
    last_name: string;
    email: string;
    phone?: string;
  } | null;
}

interface StatusInfo {
  id: string;
  label: string;
  color: string;
}

interface Props {
  candidatures: PartialCandidature[];
  onCandidatureClick: (candidature: PartialCandidature) => void;
  onViewDocuments: (candidature: PartialCandidature) => void;
  programLabels: Record<string, string>;
  datePreset: DatePreset;
  dateFrom: Date;
  dateTo: Date;
  onDatePresetChange: (preset: DatePreset) => void;
  onDateFromChange: (date: Date | undefined) => void;
  onDateToChange: (date: Date | undefined) => void;
  onResetDateFilters: () => void;
  allStatuses: StatusInfo[];
  visibleStatuses: string[];
}

const presetLabels: Record<DatePreset, string> = {
  '7days': '7 derniers jours',
  '30days': '30 derniers jours',
  'thisMonth': 'Ce mois-ci',
  'all': 'Toutes les dates',
};

const getStepColor = (step: number | null) => {
  const s = step || 1;
  if (s === 1) return 'bg-red-500/20 text-red-400';
  if (s === 2) return 'bg-orange-500/20 text-orange-400';
  if (s === 3) return 'bg-yellow-500/20 text-yellow-400';
  return 'bg-green-500/20 text-green-400';
};

const PartialCandidaturesKanban = ({
  candidatures,
  onCandidatureClick,
  onViewDocuments,
  programLabels,
  datePreset,
  dateFrom,
  dateTo,
  onDatePresetChange,
  onDateFromChange,
  onDateToChange,
  onResetDateFilters,
  allStatuses,
  visibleStatuses,
}: Props) => {
  const filtered = candidatures.filter((c) => {
    const d = new Date(c.created_at);
    return d >= dateFrom && d <= dateTo;
  });

  const columns = allStatuses.filter((s) => visibleStatuses.includes(s.id));

  const grouped = columns.map((col) => ({
    ...col,
    items: filtered.filter((c) => (c.status || 'en_cours') === col.id),
  }));

  const getProgramLabel = (program: string): string => {
    const p = (program || '').toLowerCase();
    if (p.includes('ecg')) return 'classe préparatoire ECG';
    if (p.includes('mpsi') || p.includes('pcsi') || p.includes('mp2i') || p.includes('scientifique'))
      return 'classe préparatoire scientifique';
    if (p.includes('talents')) return 'School Talents';
    return 'classe préparatoire';
  };

  const handleEmail = (e: React.MouseEvent, c: PartialCandidature) => {
    e.stopPropagation();
    const email = c.contacts?.email;
    if (!email) return;
    const firstName = c.contacts?.first_name || '';
    const programLabel = getProgramLabel(c.program);
    const subject = 'Votre candidature WeiD';
    const body = `Bonjour ${firstName},

Vous avez commencé une candidature en ${programLabel} chez WeiD. Souhaitez-vous la continuer ?

👉 https://weid.education/candidature

En l'état, votre candidature ne peut être étudiée par la commission pédagogique.

Si vous souhaitez en discuter, vous pouvez prendre rendez-vous ici :
https://calendly.com/benedicte-ourbak-weid/30min

À très bientôt,
L'équipe WeiD
+33 7 56 84 67 57`;
    window.location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  const handlePhone = (e: React.MouseEvent, phone: string) => {
    e.stopPropagation();
    window.location.href = `tel:${phone}`;
  };

  const markRelance = async (e: React.MouseEvent, c: PartialCandidature) => {
    e.stopPropagation();
    const { data: userData } = await supabase.auth.getUser();
    const { error } = await supabase
      .from('candidatures')
      .update({
        relance_envoyee_at: new Date().toISOString(),
        relance_count: (c.relance_count || 0) + 1,
        relance_par: userData.user?.id ?? null,
      })
      .eq('id', c.id);
    if (error) {
      toast({ title: 'Erreur', description: error.message, variant: 'destructive' });
      return;
    }
    toast({ title: 'Relance enregistrée', description: `${c.contacts?.first_name || ''} marqué(e) comme relancé(e).` });
  };


  return (
    <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
      <CardHeader className="pb-3">
        <div className="flex flex-col gap-4">
          <CardTitle className="text-lg flex items-center gap-2">
            <AlertCircle className="h-5 w-5 text-amber-400" />
            Candidatures partielles ({filtered.length})
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Vue Kanban — regroupées par statut
          </p>

          {/* Date filters */}
          <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-[hsl(220,20%,20%)]">
            <span className="text-sm text-muted-foreground">Période :</span>
            <Select value={datePreset} onValueChange={(v) => onDatePresetChange(v as DatePreset)}>
              <SelectTrigger className="w-[180px] h-9 bg-[hsl(220,20%,18%)] border-[hsl(220,20%,25%)]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
                <SelectItem value="7days">{presetLabels['7days']}</SelectItem>
                <SelectItem value="30days">{presetLabels['30days']}</SelectItem>
                <SelectItem value="thisMonth">{presetLabels['thisMonth']}</SelectItem>
                <SelectItem value="all">{presetLabels['all']}</SelectItem>
              </SelectContent>
            </Select>

            <span className="text-sm text-muted-foreground">Du :</span>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className={cn(
                    'h-9 justify-start text-left font-normal bg-[hsl(220,20%,18%)] border-[hsl(220,20%,25%)]',
                    !dateFrom && 'text-muted-foreground',
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {dateFrom ? format(dateFrom, 'd MMM yyyy', { locale: fr }) : 'Choisir'}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0 bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]" align="start">
                <Calendar mode="single" selected={dateFrom} onSelect={onDateFromChange} initialFocus className="pointer-events-auto" />
              </PopoverContent>
            </Popover>

            <span className="text-sm text-muted-foreground">Au :</span>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className={cn(
                    'h-9 justify-start text-left font-normal bg-[hsl(220,20%,18%)] border-[hsl(220,20%,25%)]',
                    !dateTo && 'text-muted-foreground',
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {dateTo ? format(dateTo, 'd MMM yyyy', { locale: fr }) : 'Choisir'}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0 bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]" align="start">
                <Calendar mode="single" selected={dateTo} onSelect={onDateToChange} initialFocus className="pointer-events-auto" />
              </PopoverContent>
            </Popover>

            <Button
              variant="ghost"
              size="sm"
              onClick={onResetDateFilters}
              className="h-9 gap-1 text-muted-foreground hover:text-foreground"
            >
              <RotateCcw className="h-4 w-4" />
              Réinitialiser
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent>
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12">
            <AlertCircle className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-muted-foreground">Aucune candidature partielle trouvée pour cette période</p>
          </div>
        ) : columns.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12">
            <p className="text-muted-foreground">Aucune colonne visible — sélectionnez des statuts via « Colonnes visibles »</p>
          </div>
        ) : (
          <div className="flex gap-4 overflow-x-auto pb-2">
            {grouped.map((col) => (
              <div key={col.id} className="flex-shrink-0 w-[300px]">
                <div className="flex items-center justify-between mb-3 px-1">
                  <h3 className="font-semibold text-foreground text-sm">{col.label}</h3>
                  <Badge className={col.color}>{col.items.length}</Badge>
                </div>

                <div className="space-y-3 min-h-[200px] max-h-[calc(100vh-340px)] overflow-y-auto p-2 rounded-lg border bg-[hsl(220,20%,12%)] border-[hsl(220,20%,18%)]">
                  {col.items.map((c) => {
                    const specs = (c.majeures && c.majeures.length > 0)
                      ? c.majeures
                      : (c.specialites || []);
                    return (
                      <Card
                        key={c.id}
                        onClick={() => onCandidatureClick(c)}
                        className="bg-[hsl(220,20%,16%)] border-[hsl(220,20%,22%)] cursor-pointer hover:border-primary/50 transition-colors"
                      >
                        <CardContent className="p-3 space-y-2">
                          <div>
                            <p className="font-medium text-foreground text-sm truncate">
                              {c.contacts?.first_name} {c.contacts?.last_name}
                            </p>
                            <p className="text-xs text-muted-foreground truncate">
                              {c.contacts?.email}
                            </p>
                          </div>

                          <div className="flex items-center gap-1.5 flex-wrap">
                            <Badge variant="outline" className="text-xs">
                              {programLabels[c.program] || c.program}
                            </Badge>
                            <Badge className={`text-xs ${getStepColor(c.current_step)}`}>
                              {(c.current_step || 1)}/4
                            </Badge>
                          </div>

                          {specs.length > 0 && (
                            <div className="flex items-center gap-1 flex-wrap">
                              {specs.map((s, i) => (
                                <Badge
                                  key={`${c.id}-spec-${i}`}
                                  variant="outline"
                                  className="text-[10px] bg-primary/10 border-primary/30 text-primary"
                                >
                                  {s}
                                </Badge>
                              ))}
                            </div>
                          )}

                          {(c.bulletins_urls?.length || c.copies_bac_urls?.length) ? (
                            <button
                              className="flex items-center gap-1 text-xs text-primary hover:underline"
                              onClick={(e) => {
                                e.stopPropagation();
                                onViewDocuments(c);
                              }}
                            >
                              <FileText className="h-3 w-3" />
                              {(c.bulletins_urls?.length || 0) + (c.copies_bac_urls?.length || 0)} doc(s)
                            </button>
                          ) : null}

                          {c.relance_envoyee_at ? (
                            <button
                              onClick={(e) => markRelance(e, c)}
                              className="flex items-center gap-1 text-xs text-green-400 hover:underline w-fit"
                              title="Marquer une nouvelle relance"
                            >
                              <CheckCircle2 className="h-3 w-3" />
                              Relancé{(c.relance_count || 0) > 1 ? ` ×${c.relance_count}` : ''} · {formatDistanceToNow(new Date(c.relance_envoyee_at), { addSuffix: true, locale: fr })}
                            </button>
                          ) : (
                            <button
                              onClick={(e) => markRelance(e, c)}
                              className="flex items-center gap-1 text-xs text-muted-foreground hover:text-primary w-fit"
                              title="Marquer comme relancé"
                            >
                              <Send className="h-3 w-3" />
                              Marquer relancé
                            </button>
                          )}

                          <div className="flex items-center justify-between pt-1">
                            <span className="text-xs text-muted-foreground flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {formatDistanceToNow(new Date(c.created_at), { addSuffix: true, locale: fr })}
                            </span>
                            <div className="flex items-center gap-1">
                              {c.contacts?.email && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-7 w-7 p-0"
                                  onClick={(e) => handleEmail(e, c)}
                                  title="Envoyer un email"
                                >
                                  <Mail className="h-3.5 w-3.5 text-muted-foreground hover:text-primary" />
                                </Button>
                              )}
                              {c.contacts?.phone && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="h-7 w-7 p-0"
                                  onClick={(e) => handlePhone(e, c.contacts!.phone!)}
                                  title="Appeler"
                                >
                                  <Phone className="h-3.5 w-3.5 text-muted-foreground hover:text-primary" />
                                </Button>
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                  {col.items.length === 0 && (
                    <p className="text-xs text-muted-foreground text-center py-4">Aucune</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default PartialCandidaturesKanban;
