import { format, formatDistanceToNow, subDays, startOfMonth, startOfDay, endOfDay } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Mail, Phone, User, Clock, AlertCircle, ExternalLink, CalendarIcon, RotateCcw } from 'lucide-react';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { cn } from '@/lib/utils';
import { useContactProfile } from '@/hooks/useContactProfile';
import { useState } from 'react';

type DatePreset = '7days' | '30days' | 'thisMonth' | 'all';

interface PartialBrochure {
  id: string;
  program: string | null;
  created_at: string | null;
  form_source: string | null;
  contacts: {
    id: string;
    first_name: string;
    last_name: string;
    email: string;
    phone?: string | null;
  } | null;
}

interface PartialBrochuresTableProps {
  brochures: PartialBrochure[];
  programLabels: Record<string, string>;
}

const presetLabels: Record<DatePreset, string> = {
  '7days': '7 derniers jours',
  '30days': '30 derniers jours',
  'thisMonth': 'Ce mois-ci',
  'all': 'Toutes les dates',
};

const getPresetDates = (preset: DatePreset) => {
  const now = new Date();
  switch (preset) {
    case '7days': return { from: startOfDay(subDays(now, 7)), to: endOfDay(now) };
    case '30days': return { from: startOfDay(subDays(now, 30)), to: endOfDay(now) };
    case 'thisMonth': return { from: startOfDay(startOfMonth(now)), to: endOfDay(now) };
    case 'all': return { from: new Date(2020, 0, 1), to: endOfDay(now) };
  }
};

const PartialBrochuresTable = ({ brochures, programLabels }: PartialBrochuresTableProps) => {
  const { openContactProfile } = useContactProfile();
  const [datePreset, setDatePreset] = useState<DatePreset>('30days');
  const [dateFrom, setDateFrom] = useState<Date>(getPresetDates('30days').from);
  const [dateTo, setDateTo] = useState<Date>(getPresetDates('30days').to);

  const handlePresetChange = (preset: DatePreset) => {
    setDatePreset(preset);
    const dates = getPresetDates(preset);
    setDateFrom(dates.from);
    setDateTo(dates.to);
  };

  const resetFilters = () => handlePresetChange('30days');

  const filtered = brochures.filter((b) => {
    if (!b.created_at) return false;
    const d = new Date(b.created_at);
    return d >= dateFrom && d <= dateTo;
  });

  const handleEmailClick = (e: React.MouseEvent, email: string) => {
    e.stopPropagation();
    window.location.href = `mailto:${email}?subject=Votre demande de brochure WeiD&body=Bonjour,%0A%0ANous avons remarqué que vous avez commencé une demande de brochure sur notre site. Souhaitez-vous la finaliser ?%0A%0ACordialement,%0AL'équipe WeiD`;
  };

  const handlePhoneClick = (e: React.MouseEvent, phone: string) => {
    e.stopPropagation();
    window.location.href = `tel:${phone}`;
  };

  const handleRowClick = (b: PartialBrochure) => {
    if (b.contacts) {
      openContactProfile(b.contacts as any);
    }
  };

  return (
    <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
      <CardHeader className="pb-3">
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-amber-400" />
              Demandes partielles ({filtered.length})
            </CardTitle>
          </div>
          <p className="text-sm text-muted-foreground">
            Contacts ayant commencé une demande de brochure School Talents sans la finaliser
          </p>

          {/* Date filters */}
          <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-[hsl(220,20%,20%)]">
            <span className="text-sm text-muted-foreground">Période :</span>
            <Select value={datePreset} onValueChange={(v) => handlePresetChange(v as DatePreset)}>
              <SelectTrigger className="w-[180px] h-9 bg-[hsl(220,20%,18%)] border-[hsl(220,20%,25%)]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
                {Object.entries(presetLabels).map(([k, v]) => (
                  <SelectItem key={k} value={k}>{v}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <span className="text-sm text-muted-foreground">Du :</span>
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" size="sm" className={cn("h-9 justify-start text-left font-normal bg-[hsl(220,20%,18%)] border-[hsl(220,20%,25%)]")}>
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {format(dateFrom, 'd MMM yyyy', { locale: fr })}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0 bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]" align="start">
                <Calendar mode="single" selected={dateFrom} onSelect={(d) => d && setDateFrom(startOfDay(d))} initialFocus className="pointer-events-auto" />
              </PopoverContent>
            </Popover>

            <span className="text-sm text-muted-foreground">Au :</span>
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" size="sm" className={cn("h-9 justify-start text-left font-normal bg-[hsl(220,20%,18%)] border-[hsl(220,20%,25%)]")}>
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {format(dateTo, 'd MMM yyyy', { locale: fr })}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0 bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]" align="start">
                <Calendar mode="single" selected={dateTo} onSelect={(d) => d && setDateTo(endOfDay(d))} initialFocus className="pointer-events-auto" />
              </PopoverContent>
            </Popover>

            <Button variant="ghost" size="sm" onClick={resetFilters} className="h-9 gap-1 text-muted-foreground hover:text-foreground">
              <RotateCcw className="h-4 w-4" /> Réinitialiser
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12">
            <AlertCircle className="h-12 w-12 text-muted-foreground mb-4" />
            <p className="text-muted-foreground text-center">Aucune demande partielle pour cette période</p>
          </div>
        ) : (
          <div className="rounded-md border border-[hsl(220,20%,20%)]">
            <Table>
              <TableHeader>
                <TableRow className="border-[hsl(220,20%,20%)] hover:bg-transparent">
                  <TableHead className="text-muted-foreground">Contact</TableHead>
                  <TableHead className="text-muted-foreground">Actions</TableHead>
                  <TableHead className="text-muted-foreground">Programme</TableHead>
                  <TableHead className="text-muted-foreground">Date</TableHead>
                  <TableHead className="text-muted-foreground text-right">Détails</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((b) => (
                  <TableRow key={b.id} className="border-[hsl(220,20%,20%)] cursor-pointer hover:bg-[hsl(220,20%,18%)]" onClick={() => handleRowClick(b)}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                          <User className="h-4 w-4 text-primary" />
                        </div>
                        <div>
                          <p className="font-medium text-foreground">{b.contacts?.first_name} {b.contacts?.last_name}</p>
                          <p className="text-xs text-muted-foreground truncate max-w-[180px]">{b.contacts?.email}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        {b.contacts?.email && (
                          <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={(e) => handleEmailClick(e, b.contacts!.email)} title="Envoyer un email">
                            <Mail className="h-4 w-4 text-muted-foreground hover:text-primary" />
                          </Button>
                        )}
                        {b.contacts?.phone && (
                          <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={(e) => handlePhoneClick(e, b.contacts!.phone!)} title="Appeler">
                            <Phone className="h-4 w-4 text-muted-foreground hover:text-primary" />
                          </Button>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-xs">
                        {programLabels[b.program || ''] || b.program}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      {b.created_at && (
                        <div className="flex flex-col">
                          <span className="text-sm">{format(new Date(b.created_at), 'dd MMM yyyy', { locale: fr })}</span>
                          <span className="text-xs text-muted-foreground flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {formatDistanceToNow(new Date(b.created_at), { addSuffix: true, locale: fr })}
                          </span>
                        </div>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="outline" size="sm" className="gap-1" onClick={(e) => { e.stopPropagation(); handleRowClick(b); }}>
                        <ExternalLink className="h-3 w-3" /> Détails
                      </Button>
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

export default PartialBrochuresTable;
