import { useMemo, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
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
  GraduationCap, Star, ArrowUpDown,
} from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { UNIVERSE_LABELS, type Universe } from '@/lib/contactUniverse';
import { NiveauBadge } from './NiveauBadge';

export type CandidatureSummary = { id: string; state: 'complete' | 'partial'; status: string };
const candidatureStateConfig = {
  complete: { label: 'Complète', dot: 'bg-green-500', cls: 'bg-green-500/10 text-green-400 border-green-500/30' },
  partial: { label: 'Partielle', dot: 'bg-amber-500', cls: 'bg-amber-500/10 text-amber-400 border-amber-500/30' },
  none: { label: 'Non candidaté', dot: 'bg-red-500', cls: 'bg-red-500/10 text-red-400 border-red-500/30' },
} as const;
type CandidatureSort = 'none' | 'partial-first' | 'complete-first';

const callStatusConfig: Record<string, { label: string; color: string; icon: any }> = {
  pending: { label: 'À rappeler', color: 'bg-amber-500/10 text-amber-400 border-amber-500/30', icon: Phone },
  no_answer: { label: 'Pas de réponse', color: 'bg-orange-500/10 text-orange-400 border-orange-500/30', icon: PhoneOff },
  called: { label: 'Appelé', color: 'bg-blue-500/10 text-blue-400 border-blue-500/30', icon: PhoneCall },
  qualified: { label: 'Qualifié', color: 'bg-green-500/10 text-green-400 border-green-500/30', icon: UserCheck },
  follow_up: { label: 'À relancer', color: 'bg-fuchsia-500/10 text-fuchsia-400 border-fuchsia-500/30', icon: Clock },
  lost: { label: 'Perdu', color: 'bg-red-500/10 text-red-400 border-red-500/30', icon: XCircle },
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
  stage: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
  talents: 'bg-orange-500/10 text-orange-400 border-orange-500/30',
  autre: 'bg-gray-500/10 text-gray-400 border-gray-500/30',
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
  signalsMap: Map<string, { badges: any[]; universe: Universe; lastInteraction: Date | null }>;
  followUpsByContact: Map<string, any>;
  brochureInteractionByContact: Map<string, { id: string; user_type?: string | null; student_level?: string | null }>;
  emailOpenedContactIds: Set<string>;
  candidatureByContact?: Map<string, CandidatureSummary>;
  onContactClick: (contact: any) => void;
  onTogglePriority: (contactId: string, isPriority: boolean) => void;
}

const PriorityLeadsTable = ({
  contacts,
  signalsMap,
  followUpsByContact,
  brochureInteractionByContact,
  emailOpenedContactIds,
  candidatureByContact,
  onContactClick,
  onTogglePriority,
}: PriorityLeadsTableProps) => {
  const queryClient = useQueryClient();
  const [candSort, setCandSort] = useState<CandidatureSort>('none');

  const sortedContacts = useMemo(() => {
    if (candSort === 'none' || !candidatureByContact) return contacts;
    const rank = (id: string) => {
      const s = candidatureByContact.get(id)?.state;
      if (candSort === 'partial-first') {
        return s === 'partial' ? 0 : s === 'complete' ? 2 : 1;
      }
      // complete-first
      return s === 'complete' ? 0 : s === 'partial' ? 1 : 2;
    };
    return [...contacts].sort((a, b) => rank(a.id) - rank(b.id));
  }, [contacts, candSort, candidatureByContact]);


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

  return (
    <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)] overflow-hidden">
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className="border-[hsl(220,20%,20%)] hover:bg-transparent">
              <TableHead className="text-muted-foreground">Contact</TableHead>
              <TableHead className="text-muted-foreground">Univers</TableHead>
              <TableHead className="text-muted-foreground">
                <button
                  type="button"
                  className="inline-flex items-center gap-1 hover:text-foreground transition-colors"
                  title={
                    candSort === 'none'
                      ? 'Trier — partielles en haut'
                      : candSort === 'partial-first'
                      ? 'Trier — complètes en haut'
                      : 'Tri par défaut'
                  }
                  onClick={() =>
                    setCandSort((s) =>
                      s === 'none' ? 'partial-first' : s === 'partial-first' ? 'complete-first' : 'none',
                    )
                  }
                >
                  Candidature
                  <ArrowUpDown className={cn('h-3 w-3', candSort !== 'none' && 'text-amber-400')} />
                </button>
              </TableHead>
              <TableHead className="text-muted-foreground">Date demande</TableHead>
              <TableHead className="text-muted-foreground">Statut contact</TableHead>
              <TableHead className="text-muted-foreground">Niveau d'études</TableHead>
              <TableHead className="text-muted-foreground">Email</TableHead>
              <TableHead className="text-muted-foreground">1er appel</TableHead>
              <TableHead className="text-muted-foreground">2e appel</TableHead>
              <TableHead className="text-muted-foreground">Dernier appel</TableHead>
              <TableHead className="text-muted-foreground">Statut appel</TableHead>
              <TableHead className="text-muted-foreground">Qualification</TableHead>
              <TableHead className="text-muted-foreground">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sortedContacts.length === 0 ? (
              <TableRow>
                <TableCell colSpan={13} className="text-center py-8 text-muted-foreground">
                  Aucun lead à prioriser
                </TableCell>
              </TableRow>
            ) : (
              sortedContacts.map((contact) => {
                const followUp = followUpsByContact.get(contact.id);
                const interaction = brochureInteractionByContact.get(contact.id);
                const universe = signalsMap.get(contact.id)?.universe ?? 'autre';
                const callStatus = followUp?.call_status || 'pending';
                const qualification = followUp?.qualification;
                const userType = interaction?.user_type;
                // Tag de niveau = source unique contact.classe (synchronisé avec la modale)
                const emailOpened = emailOpenedContactIds.has(contact.id);
                const lastCallDate = followUp?.call_date;
                const requestDate = contact.first_interaction_at || contact.created_at;

                const statusConfig = callStatusConfig[callStatus] || callStatusConfig.pending;
                const StatusIcon = statusConfig.icon;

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
                          {contact.is_priority && <Star className="h-3 w-3 fill-amber-400 text-amber-400" />}
                        </p>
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
                    <TableCell>
                      <Badge variant="outline" className={cn('text-xs', universeColors[universe])}>
                        {UNIVERSE_LABELS[universe]}
                      </Badge>
                    </TableCell>
                    <TableCell onClick={(e) => e.stopPropagation()}>
                      {(() => {
                        const cand = candidatureByContact?.get(contact.id);
                        const state = cand?.state ?? 'none';
                        const cfg = candidatureStateConfig[state];
                        const content = (
                          <span
                            className={cn(
                              'inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full border text-[11px] font-medium whitespace-nowrap',
                              cfg.cls,
                            )}
                            title={
                              cand
                                ? `Candidature ${cfg.label.toLowerCase()} (statut interne : ${cand.status})`
                                : 'Aucune candidature liée'
                            }
                          >
                            <span className={cn('w-2 h-2 rounded-full', cfg.dot)} />
                            {cfg.label}
                          </span>
                        );
                        return cand ? (
                          <Link to={`/admin/candidatures?id=${cand.id}`} className="hover:opacity-80">
                            {content}
                          </Link>
                        ) : (
                          content
                        );
                      })()}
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
                      <NiveauBadge
                        contactId={contact.id}
                        classe={contact.classe}
                        size="sm"
                      />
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
                        <SelectTrigger className={cn('w-[150px] h-8 text-xs', statusConfig.color)}>
                          <StatusIcon className="h-3 w-3 mr-1 shrink-0" />
                          <span className="truncate flex-1 text-left">{statusConfig.label}</span>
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
                    <TableCell onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center gap-1">
                        <Button
                          size="icon"
                          variant="ghost"
                          className="h-8 w-8"
                          title={contact.is_priority ? 'Retirer ⭐ priorité manuelle' : 'Marquer prioritaire ⭐'}
                          onClick={() => onTogglePriority(contact.id, !contact.is_priority)}
                        >
                          <Star className={cn(
                            'h-4 w-4',
                            contact.is_priority ? 'fill-amber-400 text-amber-400' : 'text-muted-foreground',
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
  );
};

export default PriorityLeadsTable;
