import { useMemo, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { format, formatDistanceToNow } from 'date-fns';
import { fr } from 'date-fns/locale';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { Card } from '@/components/ui/card';
import {
  Phone, Mail, PhoneCall, PhoneOff, UserCheck, Clock, XCircle,
  MailOpen, MailX, CalendarIcon, MessageSquare, History, Eye, EyeOff,
  GraduationCap, Star, CalendarCheck, Send, CheckCircle2, AlertTriangle, Users,
} from 'lucide-react';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';

import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { UNIVERSE_LABELS, PREPA_TRACK_LABELS, CANDIDATURE_YEAR_LABELS, type Universe, type PrepaTrack, type CandidatureYear } from '@/lib/contactUniverse';
import { HEAT_SIGNAL_LABELS, type HeatResult } from '@/lib/heatScore';
import { NiveauBadge } from './NiveauBadge';

const callStatusConfig: Record<string, { label: string; color: string; icon: any }> = {
  pending: { label: 'À rappeler', color: 'bg-amber-500/10 text-amber-400 border-amber-500/30', icon: Phone },
  no_answer: { label: 'Pas de réponse', color: 'bg-orange-500/10 text-orange-400 border-orange-500/30', icon: PhoneOff },
  called: { label: 'Appelé', color: 'bg-blue-500/10 text-blue-400 border-blue-500/30', icon: PhoneCall },
  qualified: { label: 'Qualifié', color: 'bg-green-500/10 text-green-400 border-green-500/30', icon: UserCheck },
  follow_up: { label: 'À relancer', color: 'bg-fuchsia-500/10 text-fuchsia-400 border-fuchsia-500/30', icon: Clock },
  lost: { label: 'Perdu', color: 'bg-red-500/10 text-red-400 border-red-500/30', icon: XCircle },
};

// Libellés clarifiés, SPÉCIFIQUES à la liste Priorité Parcoursup (tooltips des 5 boutons).
// Lève l'ambiguïté « À rappeler » (jamais touché) vs « À relancer » (déjà eu, recontacter).
const parcoursupButtonLabels: Record<string, string> = {
  pending: 'À appeler — jamais contacté',
  no_answer: 'Pas de réponse — appelé, pas décroché',
  follow_up: 'Relancé · à rappeler — déjà eu au téléphone, recontacter (+ date)',
  qualified: 'Qualifié — intéressé / chaud',
  lost: 'Perdu — parti ailleurs',
};

// Issue « Gagné » (affichage automatique, non cliquable) : la personne ou un membre
// de son foyer a une candidature complète.
const wonActionConfig = {
  label: 'Gagné',
  color: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40',
  icon: CheckCircle2,
};

// Affichage uniquement (non persistant) pour les leads inscrits à un événement à venir.
const eventActionConfig = {
  label: 'Événement',
  color: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
  icon: CalendarCheck,
};

// Affichage uniquement (non persistant) pour les candidats (candidature soumise).
const candidateActionConfig = {
  label: 'Candidat',
  color: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
  icon: GraduationCap,
};


const qualificationConfig: Record<string, { label: string; color: string }> = {
  hot: { label: 'Chaud', color: 'bg-red-500/20 text-red-400' },
  warm: { label: 'Tiède', color: 'bg-amber-500/20 text-amber-400' },
  cold: { label: 'Froid', color: 'bg-blue-500/20 text-blue-400' },
};

const firstCallOptions: Record<string, { label: string; color: string }> = {
  no_response: { label: 'Pas de réponse', color: 'bg-orange-500/10 text-orange-400 border-orange-500/30' },
  done: { label: 'Effectué', color: 'bg-green-500/10 text-green-400 border-green-500/30' },
};

const secondCallOptions: Record<string, { label: string; color: string }> = {
  voicemail: { label: 'Message vocal', color: 'bg-amber-500/10 text-amber-400 border-amber-500/30' },
  done: { label: 'Effectué', color: 'bg-green-500/10 text-green-400 border-green-500/30' },
};

const universeColors: Record<Universe, string> = {
  prepa: 'bg-blue-500/10 text-blue-400 border-blue-500/30',
  ascension: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
  stage: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
  talents: 'bg-orange-500/10 text-orange-400 border-orange-500/30',
  autre: 'bg-gray-500/10 text-gray-400 border-gray-500/30',
};

// Badge filière prépa (ECG / Scientifique) affiché à côté de l'univers.
const prepaTrackColors: Record<PrepaTrack, string> = {
  ecg: 'bg-violet-500/10 text-violet-300 border-violet-500/30',
  scientifique: 'bg-teal-500/10 text-teal-300 border-teal-500/30',
};

// Badge année visée par la candidature (1ʳᵉ / 2ᵉ / Khûbe), lu dans le dossier de
// candidature (≠ contact.classe). Affiché sous le badge de niveau d'études.
const candidatureYearColors: Record<CandidatureYear, string> = {
  premiere: 'bg-sky-500/10 text-sky-300 border-sky-500/30',
  deuxieme: 'bg-indigo-500/10 text-indigo-300 border-indigo-500/30',
  khube: 'bg-rose-500/10 text-rose-300 border-rose-500/30',
};

const studentLevelLabels: Record<string, string> = {
  seconde: 'Seconde',
  premiere: 'Première',
  terminale: 'Terminale',
  superieur: 'Études supérieures',
  autre: 'Autre',
};

const userTypeLabels: Record<string, string> = {
  parent: 'Parent',
  etudiant: 'Étudiant',
  autre: 'Autre',
};

export interface PriorityLeadsTableProps {
  contacts: any[];
  /**
   * Liste utilisée UNIQUEMENT pour calculer les compteurs du résumé. Permet de
   * garder des compteurs complets quand `contacts` est déjà filtré (statut
   * d'appel, filière…). Si absent, le résumé est calculé sur `contacts`.
   */
  summaryContacts?: any[];
  signalsMap: Map<string, { badges: any[]; universe: Universe; prepaTrack?: PrepaTrack | null; candidatureYear?: CandidatureYear | null; lastInteraction: Date | null }>;
  followUpsByContact: Map<string, any>;
  brochureInteractionByContact: Map<string, { id: string; user_type?: string | null; student_level?: string | null }>;
  emailOpenedContactIds: Set<string>;
  /** Map contact_id -> score de chaleur (récence × intensité). Affiche les colonnes Chaleur / Dernier signal en mode Parcoursup. */
  heatScoreMap?: Map<string, HeatResult>;
  /** Map contact_id -> auto-priority result (isPriority + reasons). */
  priorityMap?: Map<string, { isPriority: boolean; reasons: string[] }>;
  /** Contacts inscrits à une JPO future (affichage « Événement » dans la colonne Statut appel). */
  upcomingEventContactIds?: Set<string>;
  /** Contacts ayant participé à une JPO passée (badge 🎓 JPO). */
  pastEventContactIds?: Set<string>;
  /** Contacts ayant une candidature non terminée (badge 📝). */
  partialCandidatureContactIds?: Set<string>;
  /** Contacts ayant déposé une candidature (exclus de l'override « Événement »). */
  candidateContactIds?: Set<string>;
  /** Contacts ayant une candidature COMPLÈTE (soumise) → issue ✅ Gagné. */
  completeCandidatureContactIds?: Set<string>;
  /**
   * contact_id -> membres de SON foyer ayant une candidature complète
   * (rapprochement nom+CP / téléphone, cf. src/lib/householdMatch.ts).
   * Sert à : (1) l'alerte « même foyer qu'un candidat », (2) le « Gagné famille ».
   */
  householdWinsByContact?: Map<string, Array<{
    contactId: string;
    name: string;
    confidence: 'high' | 'medium';
    via: 'phone' | 'name_zip';
    program?: string | null;
    candidatureDate?: Date | null;
  }>>;
  /** Afficher le résumé (Total · À rappeler · Sans réponse · Relancés · Qualifiés · Parti ailleurs). */
  showSummary?: boolean;
  /** Variante : 'parcoursup' remplace le select "Statut appel" par 5 boutons + ajoute "Mail relance". */
  variant?: 'default' | 'parcoursup';
  onContactClick: (contact: any) => void;
  onTogglePriority: (contactId: string, isPriority: boolean) => void;
}

const PriorityLeadsTable = ({
  contacts,
  summaryContacts,
  signalsMap,
  followUpsByContact,
  brochureInteractionByContact,
  emailOpenedContactIds,
  heatScoreMap,
  priorityMap,
  upcomingEventContactIds,
  pastEventContactIds,
  partialCandidatureContactIds,
  candidateContactIds,
  completeCandidatureContactIds,
  householdWinsByContact,
  showSummary,
  variant = 'default',
  onContactClick,
  onTogglePriority,
}: PriorityLeadsTableProps) => {
  const isParcoursup = variant === 'parcoursup';

  // Alertes « même foyer » que l'utilisatrice a choisi de GARDER (prospect distinct).
  // Session uniquement : masque l'alerte sans rien écrire en base.
  const [keptFamilyAlerts, setKeptFamilyAlerts] = useState<Set<string>>(() => new Set());

  const queryClient = useQueryClient();

  const invalidateAll = () => {
    queryClient.invalidateQueries({ queryKey: ['crm-contacts'] });
    queryClient.invalidateQueries({ queryKey: ['crm-brochure-followups-full'] });
    queryClient.invalidateQueries({ queryKey: ['brochure-leads'] });
  };

  // Update follow-up by contact_id (upsert).
  const updateFollowUpMutation = useMutation({
    mutationFn: async ({
      contactId,
      callStatus,
      callNotes,
      qualification,
      nextFollowUpDate,
      firstCallStatus,
      secondCallStatus,
      manualToFollow,
    }: {
      contactId: string;
      callStatus?: string;
      callNotes?: string;
      qualification?: string;
      nextFollowUpDate?: Date | null;
      firstCallStatus?: string | null;
      secondCallStatus?: string | null;
      manualToFollow?: boolean;
    }) => {
      const existing = followUpsByContact.get(contactId);
      const updateData: any = {};
      if (callStatus) updateData.call_status = callStatus;
      if (callNotes !== undefined) updateData.call_notes = callNotes;
      if (qualification) updateData.qualification = qualification;
      if (nextFollowUpDate !== undefined) {
        updateData.next_follow_up_date = nextFollowUpDate?.toISOString() || null;
      }
      if (firstCallStatus !== undefined) updateData.first_call_status = firstCallStatus;
      if (secondCallStatus !== undefined) updateData.second_call_status = secondCallStatus;
      if (manualToFollow !== undefined) updateData.manual_to_follow = manualToFollow;
      if (firstCallStatus !== undefined || secondCallStatus !== undefined) {
        updateData.call_date = new Date().toISOString();
      }

      if (existing?.id) {
        const { error } = await supabase
          .from('brochure_follow_ups')
          .update(updateData)
          .eq('id', existing.id);
        if (error) throw error;
      } else {
        const interactionId = brochureInteractionByContact.get(contactId)?.id ?? null;
        const { error } = await supabase
          .from('brochure_follow_ups')
          .insert({
            contact_id: contactId,
            interaction_id: interactionId,
            ...updateData,
          });
        if (error) throw error;
      }
    },
    onSuccess: () => {
      invalidateAll();
      toast.success('Suivi mis à jour');
    },
    onError: (error: any) => {
      console.error('Error updating follow-up:', error);
      toast.error('Erreur lors de la mise à jour');
    },
  });

  const dismissMutation = useMutation({
    mutationFn: async ({ contactId, dismiss }: { contactId: string; dismiss: boolean }) => {
      const { error } = await supabase
        .from('contacts')
        .update({ priority_dismissed_at: dismiss ? new Date().toISOString() : null } as any)
        .eq('id', contactId);
      if (error) throw error;
    },
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: ['crm-contacts'] });
      if (vars.dismiss) {
        toast.success('Retiré de la liste à prioriser', {
          action: {
            label: 'Annuler',
            onClick: () => dismissMutation.mutate({ contactId: vars.contactId, dismiss: false }),
          },
        });
      } else {
        toast.success('Remis dans la liste à prioriser');
      }
    },
    onError: (e: any) => toast.error(e?.message || 'Erreur'),
  });

  // Mail relance candidature (Parcoursup uniquement)
  const sendCandidatureReminderMutation = useMutation({
    mutationFn: async ({ contactId, template }: { contactId: string; template: 'jpo_no_app' | 'partial_app' }) => {
      const { data, error } = await supabase.functions.invoke('send-candidature-reminder', {
        body: { contactId, template },
      });
      if (error) throw error;
      if ((data as any)?.error) throw new Error((data as any).error);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['crm-contacts'] });
      toast.success('Mail de relance envoyé');
    },
    onError: (e: any) => toast.error(e?.message || "Erreur lors de l'envoi"),
  });

  // Compteurs pour le résumé — calculés sur la liste complète (summaryContacts)
  // si fournie, sinon sur `contacts`. Ainsi les compteurs restent globaux même
  // quand la table est filtrée (statut d'appel, filière).
  const summary = useMemo(() => {
    const source = summaryContacts ?? contacts;
    let toCall = 0, noAnswer = 0, followUp = 0, qualified = 0, lost = 0, won = 0;
    source.forEach((c) => {
      const cs = followUpsByContact.get(c.id)?.call_status || 'pending';
      // Le choix manuel « Perdu » prime sur l'issue auto « Gagné ».
      if (cs === 'lost') { lost++; return; }
      // Gagné = candidature complète (soi OU un membre du foyer).
      if (completeCandidatureContactIds?.has(c.id) || householdWinsByContact?.has(c.id)) {
        won++;
        return;
      }
      if (cs === 'pending') toCall++;
      else if (cs === 'no_answer') noAnswer++;
      else if (cs === 'follow_up') followUp++;
      else if (cs === 'qualified') qualified++;
    });
    return { total: source.length, toCall, noAnswer, followUp, qualified, lost, won };
  }, [summaryContacts, contacts, followUpsByContact, completeCandidatureContactIds, householdWinsByContact]);

  return (
    <>
      {showSummary && (
        <div className="flex flex-wrap items-center gap-2 mb-3 text-xs">
          <Badge variant="outline" className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)] text-foreground">
            Total · {summary.total}
          </Badge>
          <Badge variant="outline" className="bg-amber-500/10 text-amber-400 border-amber-500/30">
            À appeler · {summary.toCall}
          </Badge>
          <Badge variant="outline" className="bg-orange-500/10 text-orange-400 border-orange-500/30">
            Sans réponse · {summary.noAnswer}
          </Badge>
          <Badge variant="outline" className="bg-fuchsia-500/10 text-fuchsia-400 border-fuchsia-500/30">
            Relancés · à rappeler · {summary.followUp}
          </Badge>
          <Badge variant="outline" className="bg-green-500/10 text-green-400 border-green-500/30">
            Qualifiés · {summary.qualified}
          </Badge>
          <Badge variant="outline" className="bg-emerald-500/15 text-emerald-300 border-emerald-500/40">
            ✅ Gagné · {summary.won}
          </Badge>
          <Badge variant="outline" className="bg-red-500/10 text-red-400 border-red-500/30">
            Parti ailleurs · {summary.lost}
          </Badge>
        </div>
      )}
      <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)] overflow-hidden">
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="border-[hsl(220,20%,20%)] hover:bg-transparent">
              <TableHead className="text-muted-foreground">Contact</TableHead>
              {isParcoursup && <TableHead className="text-muted-foreground">Chaleur</TableHead>}
              {isParcoursup && <TableHead className="text-muted-foreground">Dernier signal</TableHead>}
              <TableHead className="text-muted-foreground">Univers</TableHead>
              <TableHead className="text-muted-foreground">Date demande</TableHead>
              <TableHead className="text-muted-foreground">Statut contact</TableHead>
              <TableHead className="text-muted-foreground">Niveau d'études</TableHead>
              <TableHead className="text-muted-foreground">Email</TableHead>
              <TableHead className="text-muted-foreground">1er appel</TableHead>
              <TableHead className="text-muted-foreground">2e appel</TableHead>
              <TableHead className="text-muted-foreground">Dernier appel</TableHead>
              <TableHead className="text-muted-foreground">{isParcoursup ? 'Statut' : 'Statut appel'}</TableHead>
              <TableHead className="text-muted-foreground">Qualification</TableHead>
              {isParcoursup && <TableHead className="text-muted-foreground">Mail relance</TableHead>}
              <TableHead className="text-muted-foreground">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {contacts.length === 0 ? (
              <TableRow>
                <TableCell colSpan={isParcoursup ? 15 : 12} className="text-center py-8 text-muted-foreground">
                  Aucun lead à prioriser
                </TableCell>
              </TableRow>
            ) : (
              contacts.map((contact) => {
                const followUp = followUpsByContact.get(contact.id);
                const interaction = brochureInteractionByContact.get(contact.id);
                const universe = signalsMap.get(contact.id)?.universe ?? 'autre';
                const prepaTrack = signalsMap.get(contact.id)?.prepaTrack ?? null;
                const candidatureYear = signalsMap.get(contact.id)?.candidatureYear ?? null;
                const callStatus = followUp?.call_status || 'pending';
                const qualification = followUp?.qualification;
                const userType = interaction?.user_type;
                // Tag de niveau = source unique contact.classe (synchronisé avec la modale)
                const emailOpened = emailOpenedContactIds.has(contact.id);
                const heat = heatScoreMap?.get(contact.id);
                const lastCallDate = followUp?.call_date;
                const requestDate = contact.first_interaction_at || contact.created_at;
                const auto = priorityMap?.get(contact.id);
                const isManualPriority = !!contact.is_priority;
                const isAutoPriority = !!auto?.isPriority && !isManualPriority;
                const priorityReasons = auto?.reasons || [];

                const statusConfig = callStatusConfig[callStatus] || callStatusConfig.pending;
                const isCandidate = !!candidateContactIds?.has(contact.id);
                // Issue « Gagné » : candidature complète, soi OU un membre du foyer.
                const isOwnComplete = !!completeCandidatureContactIds?.has(contact.id);
                const familyWins = householdWinsByContact?.get(contact.id) || [];
                const hasFamilyWin = familyWins.length > 0;
                const isWon = isOwnComplete || hasFamilyWin;
                // Alerte « même foyer qu'un candidat » : un membre du foyer a candidaté,
                // soi-même pas candidat, et l'utilisatrice n'a pas encore tranché « garder ».
                const showFamilyAlert =
                  hasFamilyWin && !isOwnComplete && !keptFamilyAlerts.has(contact.id);
                // Override « Candidat » : candidature soumise, pas d'override manuel du statut d'appel.
                const showCandidateAction = isCandidate && callStatus === 'pending';
                // Override « Événement » : JPO à venir, non candidat, pas d'override manuel.
                const showEventAction =
                  !!upcomingEventContactIds?.has(contact.id) &&
                  !isCandidate &&
                  callStatus === 'pending';
                const displayedStatusConfig = showCandidateAction
                  ? { label: candidateActionConfig.label, color: candidateActionConfig.color, icon: candidateActionConfig.icon }
                  : showEventAction
                  ? { label: eventActionConfig.label, color: eventActionConfig.color, icon: eventActionConfig.icon }
                  : statusConfig;
                const StatusIcon = displayedStatusConfig.icon;


                return (
                  <TableRow
                    key={contact.id}
                    className="border-[hsl(220,20%,20%)] hover:bg-[hsl(220,20%,16%)] cursor-pointer"
                    onClick={() => onContactClick(contact)}
                  >
                    <TableCell>
                      <div>
                        <p className="font-medium text-foreground flex items-center gap-1.5">
                          {contact.first_name} {contact.last_name}
                          {(isManualPriority || isAutoPriority) && (
                            <Star
                              className={cn(
                                'h-3 w-3',
                                isManualPriority
                                  ? 'fill-amber-400 text-amber-400'
                                  : 'fill-amber-400/40 text-amber-400/70',
                              )}
                            />
                          )}
                        </p>
                        <div className="flex flex-wrap items-center gap-1 mt-1">
                          {(pastEventContactIds?.has(contact.id) || upcomingEventContactIds?.has(contact.id)) && (
                            <Badge variant="outline" className="text-[10px] px-1.5 py-0 bg-cyan-500/10 text-cyan-400 border-cyan-500/30">
                              🎓 JPO
                            </Badge>
                          )}
                          {partialCandidatureContactIds?.has(contact.id) && (
                            <Badge variant="outline" className="text-[10px] px-1.5 py-0 bg-orange-500/10 text-orange-400 border-orange-500/30">
                              📝 Candidature partielle
                            </Badge>
                          )}
                        </div>
                        {showFamilyAlert && (
                          <div
                            className="mt-1.5 rounded-md border border-amber-500/40 bg-amber-500/10 px-2 py-1.5 text-[11px] leading-snug"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <div className="flex items-start gap-1.5 text-amber-300">
                              <Users className="h-3.5 w-3.5 mt-0.5 shrink-0" />
                              <div>
                                <span className="font-medium">Même foyer qu'un candidat ?</span>{' '}
                                {familyWins.map((w, i) => (
                                  <span key={w.contactId}>
                                    {i > 0 ? ', ' : ''}
                                    <span className="font-medium text-amber-200">{w.name}</span>
                                    {w.program ? ` — ${w.program}` : ''}
                                    {w.candidatureDate
                                      ? ` (candidature le ${format(w.candidatureDate, 'd MMM yyyy', { locale: fr })})`
                                      : ' (candidature complète)'}
                                  </span>
                                ))}
                                <span className="text-amber-300/70">
                                  {' · '}
                                  {familyWins.some((w) => w.via === 'phone')
                                    ? 'même téléphone'
                                    : 'même nom + code postal'}
                                </span>
                              </div>
                            </div>
                            <div className="flex gap-1.5 mt-1.5">
                              <Button
                                size="sm"
                                variant="outline"
                                className="h-6 px-2 text-[10px] border-amber-500/40 text-amber-200 hover:bg-amber-500/20"
                                onClick={() => dismissMutation.mutate({ contactId: contact.id, dismiss: true })}
                              >
                                Retirer des prioritaires
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                className="h-6 px-2 text-[10px] text-muted-foreground"
                                onClick={() =>
                                  setKeptFamilyAlerts((prev) => {
                                    const next = new Set(prev);
                                    next.add(contact.id);
                                    return next;
                                  })
                                }
                              >
                                Garder (prospect distinct)
                              </Button>
                            </div>
                          </div>
                        )}
                        <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                          <Mail className="h-3 w-3" />
                          <span className="truncate max-w-[200px]">{contact.email}</span>
                        </div>
                        {contact.phone && (
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <Phone className="h-3 w-3" />
                            <a
                              href={`tel:${contact.phone}`}
                              className="hover:text-primary"
                              onClick={(e) => e.stopPropagation()}
                            >
                              {contact.phone}
                            </a>
                          </div>
                        )}
                        {(contact.notes || followUp?.call_notes) && (
                          <p className="text-[11px] text-muted-foreground/60 italic mt-1 line-clamp-1 max-w-[250px]">
                            📝 {contact.notes || followUp?.call_notes}
                          </p>
                        )}
                      </div>
                    </TableCell>
                    {isParcoursup && (
                      <TableCell>
                        {heat ? (
                          <Badge
                            variant="outline"
                            title={`Score de chaleur : ${heat.score}`}
                            className={cn('text-xs whitespace-nowrap', heat.band.color)}
                          >
                            {heat.band.flames} {heat.band.label}
                          </Badge>
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </TableCell>
                    )}
                    {isParcoursup && (
                      <TableCell className="text-xs">
                        {heat?.lastSignal ? (
                          <div className="flex flex-col leading-tight">
                            <span className="text-foreground/80">{HEAT_SIGNAL_LABELS[heat.lastSignal.type]}</span>
                            <span
                              className="text-muted-foreground"
                              title={format(heat.lastSignal.at, 'dd MMM yyyy HH:mm', { locale: fr })}
                            >
                              {formatDistanceToNow(heat.lastSignal.at, { locale: fr, addSuffix: true })}
                            </span>
                          </div>
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </TableCell>
                    )}
                    <TableCell>
                      <div className="flex flex-wrap items-center gap-1">
                        <Badge variant="outline" className={cn('text-xs', universeColors[universe])}>
                          {UNIVERSE_LABELS[universe]}
                        </Badge>
                        {prepaTrack && (
                          <Badge variant="outline" className={cn('text-xs', prepaTrackColors[prepaTrack])}>
                            {PREPA_TRACK_LABELS[prepaTrack]}
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {requestDate ? format(new Date(requestDate), 'dd MMM yyyy', { locale: fr }) : '—'}
                    </TableCell>
                    <TableCell className="text-sm">
                      {userType ? (
                        <Badge variant="outline" className="text-xs">
                          {userTypeLabels[userType] || userType}
                        </Badge>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </TableCell>
                    <TableCell className="text-sm">
                      <div className="flex flex-col items-start gap-1">
                        <NiveauBadge
                          contactId={contact.id}
                          classe={contact.classe}
                          classeAnnee={contact.classe_annee}
                          size="sm"
                        />
                        {candidatureYear && (
                          <Badge
                            variant="outline"
                            className={cn('text-[10px] px-1.5 py-0', candidatureYearColors[candidatureYear])}
                            title="Année visée d'après le dossier de candidature"
                          >
                            🎯 {CANDIDATURE_YEAR_LABELS[candidatureYear]}
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      {emailOpened ? (
                        <Badge className="bg-green-500/10 text-green-400 border-green-500/30 text-xs">
                          <MailOpen className="h-3 w-3 mr-1" />
                          Ouvert
                        </Badge>
                      ) : (
                        <Badge className="bg-muted text-muted-foreground text-xs">
                          <MailX className="h-3 w-3 mr-1" />
                          Non ouvert
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell onClick={(e) => e.stopPropagation()}>
                      <Select
                        value={followUp?.first_call_status || 'none'}
                        onValueChange={(value) => {
                          updateFollowUpMutation.mutate({
                            contactId: contact.id,
                            firstCallStatus: value === 'none' ? null : value,
                          });
                        }}
                      >
                        <SelectTrigger className={cn(
                          'w-[140px] h-8 text-xs',
                          followUp?.first_call_status ? firstCallOptions[followUp.first_call_status]?.color : '',
                        )}>
                          <SelectValue placeholder="—" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="none">—</SelectItem>
                          {Object.entries(firstCallOptions).map(([value, config]) => (
                            <SelectItem key={value} value={value}>{config.label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell onClick={(e) => e.stopPropagation()}>
                      <Select
                        value={followUp?.second_call_status || 'none'}
                        onValueChange={(value) => {
                          updateFollowUpMutation.mutate({
                            contactId: contact.id,
                            secondCallStatus: value === 'none' ? null : value,
                          });
                        }}
                      >
                        <SelectTrigger className={cn(
                          'w-[140px] h-8 text-xs',
                          followUp?.second_call_status ? secondCallOptions[followUp.second_call_status]?.color : '',
                        )}>
                          <SelectValue placeholder="—" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="none">—</SelectItem>
                          {Object.entries(secondCallOptions).map(([value, config]) => (
                            <SelectItem key={value} value={value}>{config.label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell className="text-xs">
                      {lastCallDate ? (
                        <div className="flex items-center gap-1 text-muted-foreground">
                          <History className="h-3 w-3" />
                          <span title={format(new Date(lastCallDate), 'dd MMM yyyy HH:mm', { locale: fr })}>
                            {formatDistanceToNow(new Date(lastCallDate), { locale: fr, addSuffix: true })}
                          </span>
                        </div>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </TableCell>
                    <TableCell onClick={(e) => e.stopPropagation()}>
                      {isParcoursup && isWon && callStatus !== 'lost' ? (
                        // Issue « Gagné » : la personne (ou sa famille) a une candidature complète.
                        // On masque les 5 boutons d'appel — inutile de (re)l'appeler.
                        // Sauf si l'utilisatrice a explicitement marqué « Perdu » → on garde les boutons.
                        <Badge
                          variant="outline"
                          className={cn('gap-1', wonActionConfig.color)}
                          title={
                            isOwnComplete
                              ? 'Candidature complète déposée'
                              : `Gagné via la famille : ${familyWins.map((w) => w.name).join(', ')}`
                          }
                        >
                          <CheckCircle2 className="h-3 w-3" />
                          {wonActionConfig.label}{!isOwnComplete && ' (famille)'}
                        </Badge>
                      ) : isParcoursup ? (
                        <div className="flex items-center gap-1">
                          {(['pending', 'no_answer', 'follow_up', 'qualified', 'lost'] as const).map((status) => {
                            const cfg = callStatusConfig[status];
                            const Icon = cfg.icon;
                            const active = callStatus === status;
                            return (
                              <button
                                key={status}
                                type="button"
                                title={parcoursupButtonLabels[status] || cfg.label}
                                onClick={() => updateFollowUpMutation.mutate({
                                  contactId: contact.id,
                                  callStatus: status,
                                  manualToFollow: false,
                                })}
                                className={cn(
                                  'inline-flex items-center justify-center h-7 w-7 rounded-full border transition-all',
                                  active
                                    ? cfg.color + ' ring-2 ring-offset-1 ring-offset-[hsl(220,20%,14%)] ring-current scale-110'
                                    : 'bg-transparent text-muted-foreground/40 border-[hsl(220,20%,25%)] hover:text-foreground hover:border-foreground/40',
                                )}
                              >
                                <Icon className="h-3.5 w-3.5" />
                              </button>
                            );
                          })}
                        </div>
                      ) : (
                        <Select
                          value={callStatus}
                          onValueChange={(value) => {
                            updateFollowUpMutation.mutate({
                              contactId: contact.id,
                              callStatus: value,
                              manualToFollow: false,
                            });
                          }}
                        >
                          <SelectTrigger className={cn('w-[150px] h-8 text-xs', displayedStatusConfig.color)}>
                            <StatusIcon className="h-3 w-3 mr-1 shrink-0" />
                            <span className="truncate flex-1 text-left">{displayedStatusConfig.label}</span>
                          </SelectTrigger>
                          <SelectContent>
                            {Object.entries(callStatusConfig).map(([value, config]) => {
                              const Icon = config.icon;
                              return (
                                <SelectItem key={value} value={value}>
                                  <div className="flex items-center gap-2">
                                    <Icon className="h-3 w-3" />
                                    {config.label}
                                  </div>
                                </SelectItem>
                              );
                            })}
                          </SelectContent>
                        </Select>
                      )}
                    </TableCell>
                    <TableCell onClick={(e) => e.stopPropagation()}>
                      <Select
                        value={qualification || 'none'}
                        onValueChange={(value) => {
                          if (value !== 'none') {
                            updateFollowUpMutation.mutate({
                              contactId: contact.id,
                              qualification: value,
                            });
                          }
                        }}
                      >
                        <SelectTrigger className={cn(
                          'w-[100px] h-8 text-xs',
                          qualification ? qualificationConfig[qualification]?.color : '',
                        )}>
                          <SelectValue placeholder="—" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="none">—</SelectItem>
                          {Object.entries(qualificationConfig).map(([value, config]) => (
                            <SelectItem key={value} value={value}>{config.label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </TableCell>
                    {isParcoursup && (
                      <TableCell onClick={(e) => e.stopPropagation()}>
                        {(() => {
                          const hasEmail = !!contact.email;
                          const alreadySent = !!contact.candidature_reminder_sent_at;
                          const lastType = contact.candidature_reminder_type as 'jpo_no_app' | 'partial_app' | null;
                          const hasPartial = !!partialCandidatureContactIds?.has(contact.id);
                          const hasJpo = !!(pastEventContactIds?.has(contact.id) || upcomingEventContactIds?.has(contact.id));
                          const defaultTpl: 'jpo_no_app' | 'partial_app' =
                            hasPartial ? 'partial_app' : hasJpo ? 'jpo_no_app' : 'partial_app';
                          const disabled = !hasEmail || sendCandidatureReminderMutation.isPending;
                          return (
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  disabled={disabled}
                                  className={cn(
                                    'h-8 w-8',
                                    alreadySent ? 'text-amber-400 hover:text-amber-300' : 'text-muted-foreground hover:text-primary',
                                  )}
                                  title={
                                    !hasEmail
                                      ? "Pas d'email"
                                      : alreadySent
                                        ? `Relance déjà envoyée le ${format(new Date(contact.candidature_reminder_sent_at), 'dd MMM yyyy', { locale: fr })}`
                                        : 'Envoyer mail de relance candidature'
                                  }
                                >
                                  <Send className="h-4 w-4" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Envoyer un mail de relance ?</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    Email à <strong>{contact.first_name} {contact.last_name}</strong> ({contact.email}). Choisissez le template :
                                    {alreadySent && (
                                      <span className="block mt-2 text-amber-500 text-xs">
                                        ⚠️ Une relance {lastType === 'jpo_no_app' ? '« suite JPO »' : '« candidature partielle »'} a déjà été envoyée le {format(new Date(contact.candidature_reminder_sent_at), 'dd MMM yyyy à HH:mm', { locale: fr })}.
                                      </span>
                                    )}
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <div className="flex flex-col gap-2 my-2">
                                  <AlertDialogAction
                                    onClick={() => sendCandidatureReminderMutation.mutate({ contactId: contact.id, template: 'partial_app' })}
                                    className={cn(defaultTpl === 'partial_app' ? '' : 'bg-secondary text-secondary-foreground hover:bg-secondary/80')}
                                  >
                                    📝 Candidature partielle — « nos classes se remplissent, toujours intéressé ? »
                                  </AlertDialogAction>
                                  <AlertDialogAction
                                    onClick={() => sendCandidatureReminderMutation.mutate({ contactId: contact.id, template: 'jpo_no_app' })}
                                    className={cn(defaultTpl === 'jpo_no_app' ? '' : 'bg-secondary text-secondary-foreground hover:bg-secondary/80')}
                                  >
                                    🎓 Venu en JPO, non candidat — « candidatez maintenant, hors Parcoursup »
                                  </AlertDialogAction>
                                </div>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Annuler</AlertDialogCancel>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          );
                        })()}
                      </TableCell>
                    )}
                    <TableCell onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center gap-1">
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-8 w-8"
                          title={
                            isManualPriority
                              ? 'Retirer ⭐ priorité manuelle'
                              : isAutoPriority
                                ? `Auto-prioritaire : ${priorityReasons.join(', ')} — cliquer pour épingler manuellement`
                                : 'Marquer prioritaire ⭐'
                          }
                          onClick={() => onTogglePriority(contact.id, !isManualPriority)}
                        >
                          <Star className={cn(
                            'h-4 w-4',
                            isManualPriority
                              ? 'fill-amber-400 text-amber-400'
                              : isAutoPriority
                                ? 'fill-amber-400/40 text-amber-400/70'
                                : 'text-muted-foreground',
                          )} />
                        </Button>
                        <Popover>
                          <PopoverTrigger asChild>
                            <Button
                              size="icon"
                              variant="ghost"
                              className={cn('h-8 w-8', followUp?.call_notes && 'text-blue-400')}
                              title="Notes d'appel"
                            >
                              <MessageSquare className="h-4 w-4" />
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-80" align="end">
                            <div className="space-y-2">
                              <p className="text-sm font-medium">Notes d'appel</p>
                              <Textarea
                                placeholder="Ajouter des notes..."
                                defaultValue={followUp?.call_notes || ''}
                                className="min-h-[100px]"
                                onBlur={(e) => {
                                  if (e.target.value !== (followUp?.call_notes || '')) {
                                    updateFollowUpMutation.mutate({
                                      contactId: contact.id,
                                      callNotes: e.target.value,
                                    });
                                  }
                                }}
                              />
                            </div>
                          </PopoverContent>
                        </Popover>
                        <Popover>
                          <PopoverTrigger asChild>
                            <Button
                              size="icon"
                              variant="ghost"
                              className={cn('h-8 w-8', followUp?.next_follow_up_date && 'text-purple-400')}
                              title="Date de relance"
                            >
                              <CalendarIcon className="h-4 w-4" />
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-auto p-0" align="end">
                            <Calendar
                              mode="single"
                              selected={followUp?.next_follow_up_date ? new Date(followUp.next_follow_up_date) : undefined}
                              onSelect={(date) => {
                                updateFollowUpMutation.mutate({
                                  contactId: contact.id,
                                  nextFollowUpDate: date || null,
                                });
                              }}
                              locale={fr}
                            />
                          </PopoverContent>
                        </Popover>
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-8 w-8 text-muted-foreground hover:text-destructive"
                          title="Retirer de la liste à prioriser"
                          onClick={() => dismissMutation.mutate({ contactId: contact.id, dismiss: true })}
                        >
                          <EyeOff className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>
    </Card>
    </>
  );
};

export default PriorityLeadsTable;
