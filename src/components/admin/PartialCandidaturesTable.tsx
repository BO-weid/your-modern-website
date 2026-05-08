import { format, formatDistanceToNow } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Mail, Phone, User, Clock, AlertCircle, ExternalLink, CalendarIcon, RotateCcw, FileText, Send, CheckCircle2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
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
  current_step: number | null;
  created_at: string;
  bulletins_urls: string[] | null;
  copies_bac_urls: string[] | null;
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

interface PartialCandidaturesTableProps {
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
}

const presetLabels: Record<DatePreset, string> = {
  '7days': '7 derniers jours',
  '30days': '30 derniers jours',
  'thisMonth': 'Ce mois-ci',
  'all': 'Toutes les dates',
};

const PartialCandidaturesTable = ({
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
}: PartialCandidaturesTableProps) => {
  // Filter candidatures by date range
  const filteredCandidatures = candidatures.filter((c) => {
    const createdAt = new Date(c.created_at);
    return createdAt >= dateFrom && createdAt <= dateTo;
  });

  const getStepLabel = (step: number | null) => {
    const currentStep = step || 1;
    return `${currentStep}/4`;
  };

  const getStepColor = (step: number | null) => {
    const currentStep = step || 1;
    if (currentStep === 1) return 'bg-red-500/20 text-red-400';
    if (currentStep === 2) return 'bg-orange-500/20 text-orange-400';
    if (currentStep === 3) return 'bg-yellow-500/20 text-yellow-400';
    return 'bg-green-500/20 text-green-400';
  };

  const getProgramLabel = (program: string): string => {
    const p = (program || '').toLowerCase();
    if (p.includes('ecg')) return 'classe préparatoire ECG';
    if (p.includes('mpsi') || p.includes('pcsi') || p.includes('mp2i') || p.includes('scientifique'))
      return 'classe préparatoire scientifique';
    if (p.includes('talents')) return 'School Talents';
    return 'classe préparatoire';
  };

  const handleEmailClick = (e: React.MouseEvent, c: PartialCandidature) => {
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

  const handlePhoneClick = (e: React.MouseEvent, phone: string) => {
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
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-amber-400" />
              Candidatures partielles ({filteredCandidatures.length})
            </CardTitle>
          </div>
          <p className="text-sm text-muted-foreground">
            Candidats ayant commencé une candidature sans la finaliser
          </p>
          
          {/* Date filters */}
          <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-[hsl(220,20%,20%)]">
            <span className="text-sm text-muted-foreground">Période :</span>
            
            {/* Preset dropdown */}
            <Select value={datePreset} onValueChange={(value) => onDatePresetChange(value as DatePreset)}>
              <SelectTrigger className="w-[180px] h-9 bg-[hsl(220,20%,18%)] border-[hsl(220,20%,25%)]">
                <SelectValue placeholder="Sélectionner une période" />
              </SelectTrigger>
              <SelectContent className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
                <SelectItem value="7days">{presetLabels['7days']}</SelectItem>
                <SelectItem value="30days">{presetLabels['30days']}</SelectItem>
                <SelectItem value="thisMonth">{presetLabels['thisMonth']}</SelectItem>
                <SelectItem value="all">{presetLabels['all']}</SelectItem>
              </SelectContent>
            </Select>

            <span className="text-sm text-muted-foreground">Du :</span>
            
            {/* Date from picker */}
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className={cn(
                    "h-9 justify-start text-left font-normal bg-[hsl(220,20%,18%)] border-[hsl(220,20%,25%)]",
                    !dateFrom && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {dateFrom ? format(dateFrom, 'd MMM yyyy', { locale: fr }) : <span>Choisir</span>}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0 bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]" align="start">
                <Calendar
                  mode="single"
                  selected={dateFrom}
                  onSelect={onDateFromChange}
                  initialFocus
                  className="pointer-events-auto"
                />
              </PopoverContent>
            </Popover>

            <span className="text-sm text-muted-foreground">Au :</span>
            
            {/* Date to picker */}
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className={cn(
                    "h-9 justify-start text-left font-normal bg-[hsl(220,20%,18%)] border-[hsl(220,20%,25%)]",
                    !dateTo && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {dateTo ? format(dateTo, 'd MMM yyyy', { locale: fr }) : <span>Choisir</span>}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0 bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]" align="start">
                <Calendar
                  mode="single"
                  selected={dateTo}
                  onSelect={onDateToChange}
                  initialFocus
                  className="pointer-events-auto"
                />
              </PopoverContent>
            </Popover>

            {/* Reset button */}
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
        {filteredCandidatures.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12">
            <AlertCircle className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-muted-foreground text-center">
              Aucune candidature partielle trouvée pour cette période
            </p>
          </div>
        ) : (
          <div className="rounded-md border border-[hsl(220,20%,20%)]">
            <Table>
              <TableHeader>
                <TableRow className="border-[hsl(220,20%,20%)] hover:bg-transparent">
                  <TableHead className="text-muted-foreground">Candidat</TableHead>
                  <TableHead className="text-muted-foreground">Contact</TableHead>
                  <TableHead className="text-muted-foreground">Programme</TableHead>
                  <TableHead className="text-muted-foreground text-center">Étape</TableHead>
                  <TableHead className="text-muted-foreground">Date</TableHead>
                  <TableHead className="text-muted-foreground">Relance</TableHead>
                  <TableHead className="text-muted-foreground text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredCandidatures.map((candidature) => (
                  <TableRow
                    key={candidature.id}
                    className="border-[hsl(220,20%,20%)] cursor-pointer hover:bg-[hsl(220,20%,18%)]"
                    onClick={() => onCandidatureClick(candidature)}
                  >
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                          <User className="h-4 w-4 text-primary" />
                        </div>
                        <div>
                          <p className="font-medium text-foreground">
                            {candidature.contacts?.first_name} {candidature.contacts?.last_name}
                          </p>
                          <p className="text-xs text-muted-foreground truncate max-w-[180px]">
                            {candidature.contacts?.email}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        {candidature.contacts?.email && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 w-7 p-0"
                            onClick={(e) => handleEmailClick(e, candidature)}
                            title="Envoyer un email"
                          >
                            <Mail className="h-4 w-4 text-muted-foreground hover:text-primary" />
                          </Button>
                        )}
                        {candidature.contacts?.phone && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 w-7 p-0"
                            onClick={(e) => handlePhoneClick(e, candidature.contacts!.phone!)}
                            title="Appeler"
                          >
                            <Phone className="h-4 w-4 text-muted-foreground hover:text-primary" />
                          </Button>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-xs">
                        {programLabels[candidature.program] || candidature.program}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-center">
                      <Badge className={`text-xs ${getStepColor(candidature.current_step)}`}>
                        {getStepLabel(candidature.current_step)}
                      </Badge>
                      {/* Document counts - clickable */}
                      {(candidature.bulletins_urls?.length || candidature.copies_bac_urls?.length) ? (
                        <button
                          className="text-xs text-primary hover:underline mt-1 cursor-pointer"
                          onClick={(e) => {
                            e.stopPropagation();
                            onViewDocuments(candidature);
                          }}
                        >
                          {candidature.bulletins_urls?.length || 0}/5 bulletins
                          {candidature.copies_bac_urls?.length ? `, ${candidature.copies_bac_urls.length}/2 copies` : ''}
                        </button>
                      ) : null}
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="text-sm">
                          {format(new Date(candidature.created_at), 'dd MMM yyyy', { locale: fr })}
                        </span>
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {formatDistanceToNow(new Date(candidature.created_at), { 
                            addSuffix: true, 
                            locale: fr 
                          })}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      {candidature.relance_envoyee_at ? (
                        <div className="flex flex-col gap-1">
                          <Badge className="bg-green-500/20 text-green-400 gap-1 w-fit">
                            <CheckCircle2 className="h-3 w-3" />
                            Relancé{(candidature.relance_count || 0) > 1 ? ` ×${candidature.relance_count}` : ''}
                          </Badge>
                          <span className="text-xs text-muted-foreground">
                            {formatDistanceToNow(new Date(candidature.relance_envoyee_at), { addSuffix: true, locale: fr })}
                          </span>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-6 px-2 text-xs gap-1 w-fit text-muted-foreground hover:text-foreground"
                            onClick={(e) => markRelance(e, candidature)}
                            title="Marquer une nouvelle relance"
                          >
                            <Send className="h-3 w-3" />
                            Relancer à nouveau
                          </Button>
                        </div>
                      ) : (
                        <Button
                          variant="outline"
                          size="sm"
                          className="gap-1 h-8"
                          onClick={(e) => markRelance(e, candidature)}
                          title="Marquer comme relancé"
                        >
                          <Send className="h-3 w-3" />
                          Marquer relancé
                        </Button>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        {(candidature.bulletins_urls?.length || candidature.copies_bac_urls?.length) ? (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 w-7 p-0"
                            onClick={(e) => {
                              e.stopPropagation();
                              onViewDocuments(candidature);
                            }}
                            title="Voir les documents"
                          >
                            <FileText className="h-4 w-4 text-primary" />
                          </Button>
                        ) : null}
                        <Button
                          variant="outline"
                          size="sm"
                          className="gap-1"
                          onClick={(e) => {
                            e.stopPropagation();
                            onCandidatureClick(candidature);
                          }}
                        >
                          <ExternalLink className="h-3 w-3" />
                          Détails
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default PartialCandidaturesTable;
