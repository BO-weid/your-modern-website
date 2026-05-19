import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Send, Loader2, BookOpen, GraduationCap, Sparkles, Sun, CalendarDays, ChevronDown, ChevronUp } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useEventDates } from '@/hooks/useEventDates';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

interface SendRecapEmailDialogProps {
  contact: {
    id: string;
    first_name: string;
    last_name: string;
    email: string;
    civilite?: string | null;
    programs_interested?: string[] | null;
  };
}

interface BrochureOption {
  id: string;
  label: string;
  description: string;
  icon: typeof BookOpen;
  color: string;
}

const BROCHURE_OPTIONS: BrochureOption[] = [
  {
    id: 'prepa-ecg',
    label: 'Brochure Prépa ECG',
    description: 'Programme WeiD Prépa ECG',
    icon: GraduationCap,
    color: 'text-blue-400',
  },
  {
    id: 'prepa-scientifique',
    label: 'Brochure Prépa Scientifique',
    description: 'Programme WeiD Prépa MPSI/PCSI',
    icon: GraduationCap,
    color: 'text-purple-400',
  },
  {
    id: 'school-talents',
    label: 'Brochure School of Talents',
    description: 'Programme WeiD School Talents',
    icon: Sparkles,
    color: 'text-amber-400',
  },
  {
    id: 'summer-camp',
    label: 'Plaquette Summer Camp',
    description: 'Stages d\'été tennis & aventure',
    icon: Sun,
    color: 'text-orange-400',
  },
];

const SendRecapEmailDialog = ({ contact }: SendRecapEmailDialogProps) => {
  const [open, setOpen] = useState(false);
  const [tone, setTone] = useState<'followup' | 'cold'>('followup');
  const [selectedBrochures, setSelectedBrochures] = useState<string[]>([]);
  const [includeJPODates, setIncludeJPODates] = useState(true);
  const [includeEventsLink, setIncludeEventsLink] = useState(true);
  const [customMessage, setCustomMessage] = useState('');
  const [showCustomMessage, setShowCustomMessage] = useState(false);
  const [sending, setSending] = useState(false);
  const { toast } = useToast();
  const { data: eventDates } = useEventDates();

  // Pre-select brochures based on contact's interested programs
  const handleOpen = (isOpen: boolean) => {
    if (isOpen && contact.programs_interested?.length) {
      const preselected: string[] = [];
      for (const prog of contact.programs_interested) {
        const normalized = prog.toLowerCase();
        if (normalized.includes('ecg')) preselected.push('prepa-ecg');
        if (normalized.includes('mpsi') || normalized.includes('pcsi') || normalized.includes('scientif')) preselected.push('prepa-scientifique');
        if (normalized.includes('talent')) preselected.push('school-talents');
        if (normalized.includes('summer') || normalized.includes('camp') || normalized.includes('stage')) preselected.push('summer-camp');
      }
      setSelectedBrochures([...new Set(preselected)]);
    }
    setOpen(isOpen);
  };

  const toggleBrochure = (id: string) => {
    setSelectedBrochures(prev =>
      prev.includes(id) ? prev.filter(b => b !== id) : [...prev, id]
    );
  };

  // Get upcoming JPO dates (future only)
  const upcomingJPO = eventDates?.jpo?.filter(
    (d) => new Date(d.date_evenement) > new Date()
  ) || [];

  const handleSend = async () => {
    if (selectedBrochures.length === 0 && !includeJPODates && !includeEventsLink && !customMessage.trim()) {
      toast({
        title: 'Rien à envoyer',
        description: 'Sélectionnez au moins une brochure ou une option.',
        variant: 'destructive',
      });
      return;
    }

    setSending(true);
    try {
      const { data, error } = await supabase.functions.invoke('send-recap-email', {
        body: {
          contactId: contact.id,
          contactEmail: contact.email,
          contactFirstName: contact.first_name,
          contactLastName: contact.last_name,
          contactCivilite: contact.civilite || null,
          brochures: selectedBrochures,
          includeJPODates,
          includeEventsLink,
          customMessage: customMessage.trim() || null,
          tone,
        },
      });

      if (error) throw error;

      toast({
        title: 'Email envoyé !',
        description: `L'email récapitulatif a été envoyé à ${contact.email}`,
      });
      setOpen(false);
      // Reset state
      setSelectedBrochures([]);
      setCustomMessage('');
      setShowCustomMessage(false);
    } catch (err: any) {
      console.error('Error sending recap email:', err);
      toast({
        title: 'Erreur',
        description: err.message || 'Impossible d\'envoyer l\'email.',
        variant: 'destructive',
      });
    } finally {
      setSending(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline" className="h-9 w-9 p-0" title="Envoyer un email récap">
          <Send className="h-4 w-4" />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[480px] bg-[hsl(220,20%,12%)] border-[hsl(220,20%,20%)]">
        <DialogHeader>
          <DialogTitle className="font-serif">Envoyer un email récapitulatif</DialogTitle>
          <DialogDescription>
            Sélectionnez les documents et informations à envoyer à{' '}
            <span className="text-foreground font-medium">
              {contact.first_name} {contact.last_name}
            </span>
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          {/* Tone selector */}
          <div className="space-y-2">
            <Label className="text-sm font-medium text-foreground">Ton de l'email</Label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setTone('followup')}
                className={`text-left p-3 rounded-lg border transition-all ${
                  tone === 'followup'
                    ? 'bg-primary/10 border-primary/40'
                    : 'bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)] hover:border-[hsl(220,20%,25%)]'
                }`}
              >
                <p className="text-sm font-medium text-foreground">Suite à notre échange</p>
                <p className="text-xs text-muted-foreground mt-0.5">Référence à un contact précédent</p>
              </button>
              <button
                type="button"
                onClick={() => setTone('cold')}
                className={`text-left p-3 rounded-lg border transition-all ${
                  tone === 'cold'
                    ? 'bg-primary/10 border-primary/40'
                    : 'bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)] hover:border-[hsl(220,20%,25%)]'
                }`}
              >
                <p className="text-sm font-medium text-foreground">Réactivation</p>
                <p className="text-xs text-muted-foreground mt-0.5">Sans mention d'échange précédent</p>
              </button>
            </div>
            {tone === 'cold' && (
              <p className="text-xs text-muted-foreground italic">
                Chaque date JPO sera cliquable pour inscription directe en 1 clic.
              </p>
            )}
          </div>

          {/* Brochures */}
          <div className="space-y-3">
            <Label className="text-sm font-medium text-foreground">Brochures à joindre</Label>
            <div className="space-y-2">
              {BROCHURE_OPTIONS.map((option) => {
                const Icon = option.icon;
                const isChecked = selectedBrochures.includes(option.id);
                return (
                  <label
                    key={option.id}
                    className={`flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-all ${
                      isChecked
                        ? 'bg-primary/10 border-primary/30'
                        : 'bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)] hover:border-[hsl(220,20%,25%)]'
                    }`}
                  >
                    <Checkbox
                      checked={isChecked}
                      onCheckedChange={() => toggleBrochure(option.id)}
                    />
                    <Icon className={`h-4 w-4 ${option.color}`} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground">{option.label}</p>
                      <p className="text-xs text-muted-foreground">{option.description}</p>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          {/* JPO Dates */}
          <div className="space-y-2 pt-2 border-t border-[hsl(220,20%,20%)]">
            <label className="flex items-center gap-3 p-3 rounded-lg border bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)] cursor-pointer hover:border-[hsl(220,20%,25%)] transition-all">
              <Checkbox
                checked={includeJPODates}
                onCheckedChange={(checked) => setIncludeJPODates(!!checked)}
              />
              <CalendarDays className="h-4 w-4 text-green-400" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground">Prochaines dates JPO</p>
                <p className="text-xs text-muted-foreground">
                  {upcomingJPO.length > 0
                    ? upcomingJPO.slice(0, 2).map(d =>
                        format(new Date(d.date_evenement), "d MMM yyyy", { locale: fr })
                      ).join(', ') + (upcomingJPO.length > 2 ? '…' : '')
                    : 'Pas de date à venir'}
                </p>
              </div>
            </label>

            <label className="flex items-center gap-3 p-3 rounded-lg border bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)] cursor-pointer hover:border-[hsl(220,20%,25%)] transition-all">
              <Checkbox
                checked={includeEventsLink}
                onCheckedChange={(checked) => setIncludeEventsLink(!!checked)}
              />
              <CalendarDays className="h-4 w-4 text-cyan-400" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground">Lien vers nos événements</p>
                <p className="text-xs text-muted-foreground">Inclure le lien vers la page événements</p>
              </div>
            </label>
          </div>

          {/* Custom message */}
          <div className="pt-2 border-t border-[hsl(220,20%,20%)]">
            <button
              onClick={() => setShowCustomMessage(!showCustomMessage)}
              className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors w-full"
            >
              {showCustomMessage ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
              <span>Message personnalisé (optionnel)</span>
            </button>
            {showCustomMessage && (
              <Textarea
                value={customMessage}
                onChange={(e) => setCustomMessage(e.target.value)}
                placeholder="Ajoutez un message personnalisé en début d'email..."
                className="mt-2 text-sm bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)] min-h-[80px]"
              />
            )}
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button variant="ghost" onClick={() => setOpen(false)} disabled={sending}>
            Annuler
          </Button>
          <Button onClick={handleSend} disabled={sending}>
            {sending ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Envoi...
              </>
            ) : (
              <>
                <Send className="h-4 w-4 mr-2" />
                Envoyer
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default SendRecapEmailDialog;
