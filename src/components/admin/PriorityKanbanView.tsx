import { useEffect, useMemo, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Mail, Phone, GripVertical, Layers, GraduationCap, Zap, Clock, Target } from 'lucide-react';
import { formatDistanceToNowStrict } from 'date-fns';
import { fr } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import {
  DragDropContext,
  Droppable,
  Draggable,
  DropResult,
  DraggableProvidedDragHandleProps,
} from '@hello-pangea/dnd';
import {
  NIVEAU_BUCKETS,
  NIVEAU_MAP,
  NIVEAU_CANONICAL_VALUE,
  normalizeNiveau,
  inferNiveauFromText,
  type NiveauBucket,
} from '@/lib/niveau';
import { NiveauBadge } from './NiveauBadge';
import {
  PRIORITY_ACTION_CONFIG,
  getPriorityAction,
  type PriorityAction,
  type PriorityFollowUp,
} from '@/lib/priorityAction';

type GroupBy = 'source' | 'niveau' | 'action';

interface PriorityContact {
  id: string;
  first_name?: string;
  last_name?: string;
  email?: string;
  phone?: string;
  classe?: string | null;
  classe_annee?: number | null;
  notes?: string | null;
  programs_interested?: string[] | null;
  is_priority?: boolean | null;
  created_at?: string | null;
}

interface SourceBadge {
  key: string;
  label: string;
  cls: string;
}

interface ContactSignal {
  badges: SourceBadge[];
  universe?: string;
  lastInteraction?: Date | null;
}

interface PriorityKanbanViewProps {
  contacts: PriorityContact[];
  signalsMap: Map<string, ContactSignal>;
  /** Map contact_id -> notes de call concaténées (pour inférence du niveau). */
  callNotesMap?: Map<string, string>;
  /** Map contact_id -> dernier follow-up brochure (pour le mode Action). */
  followUpsMap?: Map<string, PriorityFollowUp>;
  /** Contacts ayant un événement à venir (pour le mode Action). */
  upcomingEventContactIds?: Set<string>;
  /** Contacts brochure chaud/tiède (pour le mode Action). */
  hotWarmContactIds?: Set<string>;
  /** Contacts ayant déposé une candidature (exclus du bucket Événement). */
  candidateContactIds?: Set<string>;
  onContactClick: (contact: PriorityContact) => void;
  /** Mode de regroupement initial. */
  initialGroupBy?: GroupBy;
}


const SOURCE_COLUMNS: { id: string; label: string; color: string; match: (b: SourceBadge[]) => boolean }[] = [
  { id: 'jpo', label: 'JPO', color: 'bg-cyan-500', match: (b) => b.some((x) => x.key === 'jpo') },
  { id: 'brochure', label: 'Brochure', color: 'bg-blue-500', match: (b) => b.some((x) => x.key === 'brochure') },
  { id: 'pub', label: 'Publicité', color: 'bg-fuchsia-500', match: (b) => b.some((x) => x.key === 'pub') },
  { id: 'stage', label: 'Stage', color: 'bg-amber-500', match: (b) => b.some((x) => x.key === 'stage') },
  { id: 'autre', label: 'Autre', color: 'bg-gray-500', match: () => true },
];


export default function PriorityKanbanView({
  contacts,
  signalsMap,
  callNotesMap,
  followUpsMap,
  upcomingEventContactIds,
  hotWarmContactIds,
  candidateContactIds,
  onContactClick,
  initialGroupBy,
}: PriorityKanbanViewProps) {
  const [groupBy, setGroupBy] = useState<GroupBy>(initialGroupBy ?? 'source');


  // Keep internal state in sync when parent toggles the group from outside.
  useEffect(() => {
    if (initialGroupBy && initialGroupBy !== groupBy) {
      setGroupBy(initialGroupBy);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialGroupBy]);

  const queryClient = useQueryClient();


  const updateClasseMutation = useMutation({
    mutationFn: async ({ contactId, bucket }: { contactId: string; bucket: NiveauBucket }) => {
      const newClasse = NIVEAU_CANONICAL_VALUE[bucket];
      const { error } = await supabase
        .from('contacts')
        .update({ classe: newClasse })
        .eq('id', contactId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['crm-contacts'] });
      toast.success('Niveau mis à jour');
    },
    onError: (e: any) => toast.error(`Erreur : ${e?.message || 'inconnue'}`),
  });

  const resolveBucket = (c: PriorityContact): NiveauBucket => {
    const fromClasse = normalizeNiveau(c.classe);
    if (fromClasse !== 'inconnu') return fromClasse;
    const notes = callNotesMap?.get(c.id);
    return inferNiveauFromText(notes) || inferNiveauFromText(c.notes) || 'inconnu';
  };

  const grouped = useMemo(() => {
    const map: Record<string, PriorityContact[]> = {};
    if (groupBy === 'source') {
      SOURCE_COLUMNS.forEach((col) => (map[col.id] = []));
      contacts.forEach((c) => {
        const badges = signalsMap.get(c.id)?.badges || [];
        const col = SOURCE_COLUMNS.find((s) => s.id !== 'autre' && s.match(badges))?.id || 'autre';
        map[col].push(c);
      });
    } else if (groupBy === 'niveau') {
      NIVEAU_BUCKETS.forEach((b) => (map[b.id] = []));
      contacts.forEach((c) => {
        const bucket = resolveBucket(c);
        map[bucket].push(c);
      });
    } else {
      // action
      PRIORITY_ACTION_CONFIG.forEach((a) => (map[a.id] = []));
      contacts.forEach((c) => {
        const action = getPriorityAction({
          created_at: c.created_at,
          is_priority: c.is_priority,
          hasUpcomingEvent: !!upcomingEventContactIds?.has(c.id),
          hasHotOrWarmBrochure: !!hotWarmContactIds?.has(c.id),
          hasCandidature: !!candidateContactIds?.has(c.id),
          followUp: followUpsMap?.get(c.id) || null,
        });
        map[action].push(c);
      });
    }
    return map;
  }, [contacts, signalsMap, callNotesMap, groupBy, followUpsMap, upcomingEventContactIds, hotWarmContactIds, candidateContactIds]);


  const handleDragEnd = (result: DropResult) => {
    if (groupBy !== 'niveau') return;
    const { destination, source, draggableId } = result;
    if (!destination) return;
    if (destination.droppableId === source.droppableId) return;
    updateClasseMutation.mutate({
      contactId: draggableId,
      bucket: destination.droppableId as NiveauBucket,
    });
  };

  const columns =
    groupBy === 'source'
      ? SOURCE_COLUMNS.map((c) => ({ id: c.id, label: c.label, color: c.color, description: undefined as string | undefined }))
      : groupBy === 'niveau'
      ? NIVEAU_BUCKETS.map((b) => ({ id: b.id, label: b.short, color: b.dotClass, description: undefined as string | undefined }))
      : PRIORITY_ACTION_CONFIG.map((a) => ({ id: a.id, label: a.short, color: a.color, description: a.description }));


  return (
    <div className="space-y-3">
      {/* Toggle Grouper par */}
      <div className="flex items-center gap-2">
        <span className="text-xs text-muted-foreground">Grouper par :</span>
        <div className="inline-flex rounded-md border border-[hsl(220,20%,20%)] bg-[hsl(220,20%,14%)] p-0.5">
          <Button
            variant={groupBy === 'source' ? 'secondary' : 'ghost'}
            size="sm"
            className="h-7 px-3 text-xs"
            onClick={() => setGroupBy('source')}
          >
            <Layers className="h-3 w-3 mr-1.5" /> Source
          </Button>
          <Button
            variant={groupBy === 'niveau' ? 'secondary' : 'ghost'}
            size="sm"
            className="h-7 px-3 text-xs"
            onClick={() => setGroupBy('niveau')}
          >
            <GraduationCap className="h-3 w-3 mr-1.5" /> Niveau
          </Button>
          <Button
            variant={groupBy === 'action' ? 'secondary' : 'ghost'}
            size="sm"
            className="h-7 px-3 text-xs"
            onClick={() => setGroupBy('action')}
          >
            <Target className="h-3 w-3 mr-1.5" /> Action
          </Button>
        </div>
        {groupBy === 'niveau' && (
          <span className="text-[11px] text-muted-foreground italic">
            Glisser-déposer pour reclasser le niveau du contact.
          </span>
        )}
        {groupBy === 'action' && (
          <span className="text-[11px] text-muted-foreground italic">
            Action prioritaire calculée (appel, relance, événement…).
          </span>
        )}
      </div>

      <DragDropContext onDragEnd={handleDragEnd}>
        <div className="flex gap-3 overflow-x-auto pb-4">
          {columns.map((col) => (
            <Droppable
              key={col.id}
              droppableId={col.id}
              isDropDisabled={groupBy !== 'niveau'}
            >
              {(provided, snapshot) => (
                <div className="flex-shrink-0 w-72">
                  <Card
                    className={cn(
                      'bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)] h-full transition-colors',
                      snapshot.isDraggingOver && 'border-primary/50 bg-[hsl(220,20%,16%)]',
                    )}
                  >
                    <CardHeader className="py-3 px-4">
                      <CardTitle className="text-sm font-medium flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className={cn('w-2 h-2 rounded-full', col.color)} />
                          {col.label}
                        </div>
                        <Badge variant="secondary" className="text-xs">
                          {grouped[col.id]?.length || 0}
                        </Badge>
                      </CardTitle>
                    </CardHeader>
                    <CardContent
                      ref={provided.innerRef}
                      {...provided.droppableProps}
                      className="px-2 pb-2 space-y-2 max-h-[calc(100vh-360px)] overflow-y-auto min-h-[100px]"
                    >
                      {grouped[col.id]?.map((contact, index) => (
                        <Draggable
                          key={contact.id}
                          draggableId={contact.id}
                          index={index}
                          isDragDisabled={groupBy !== 'niveau'}
                        >
                          {(prov, snap) => (
                            <div ref={prov.innerRef} {...prov.draggableProps}>
                              <KanbanCard
                                contact={contact}
                                signal={signalsMap.get(contact.id)}
                                callNotes={callNotesMap?.get(contact.id)}
                                onClick={() => onContactClick(contact)}
                                isDragging={snap.isDragging}
                                dragHandleProps={prov.dragHandleProps}
                                showDragHandle={groupBy === 'niveau'}
                                showNiveauBadge={groupBy === 'source' || groupBy === 'action'}
                                showSourceBadges={groupBy === 'niveau' || groupBy === 'action'}
                              />
                            </div>
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}
                      {grouped[col.id]?.length === 0 && (
                        <div className="text-center py-6 text-[11px] text-muted-foreground">
                          Aucun contact
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </div>
              )}
            </Droppable>
          ))}
        </div>
      </DragDropContext>
    </div>
  );
}

function KanbanCard({
  contact,
  signal,
  callNotes,
  onClick,
  isDragging,
  dragHandleProps,
  showDragHandle,
  showNiveauBadge,
  showSourceBadges,
}: {
  contact: PriorityContact;
  signal?: ContactSignal;
  callNotes?: string;
  onClick: () => void;
  isDragging?: boolean;
  dragHandleProps?: DraggableProvidedDragHandleProps | null;
  showDragHandle: boolean;
  showNiveauBadge: boolean;
  showSourceBadges: boolean;
}) {
  return (
    <div
      className={cn(
        'p-3 bg-[hsl(220,20%,12%)] border border-[hsl(220,20%,20%)] rounded-lg hover:border-primary/50 transition-all select-none',
        isDragging && 'opacity-80 ring-2 ring-primary shadow-lg',
      )}
    >
      <div className="flex items-start gap-2">
        {showDragHandle && (
          <button
            type="button"
            aria-label="Déplacer"
            className="mt-0.5 text-muted-foreground/70 hover:text-muted-foreground cursor-grab active:cursor-grabbing"
            {...dragHandleProps}
            onClick={(e) => e.stopPropagation()}
          >
            <GripVertical className="h-4 w-4" />
          </button>
        )}
        <button type="button" className="flex-1 min-w-0 text-left" onClick={onClick}>
          <h4 className="font-medium text-sm text-foreground truncate">
            {contact.first_name} {contact.last_name}
          </h4>
          {contact.email && (
            <p className="text-[11px] text-muted-foreground truncate flex items-center gap-1 mt-0.5">
              <Mail className="h-3 w-3" /> {contact.email}
            </p>
          )}
          {contact.phone && (
            <p className="text-[11px] text-muted-foreground truncate flex items-center gap-1 mt-0.5">
              <Phone className="h-3 w-3" /> {contact.phone}
            </p>
          )}

          {showNiveauBadge && (
            <div className="mt-2 flex" onClick={(e) => e.stopPropagation()}>
              <NiveauBadge
                contactId={contact.id}
                classe={contact.classe}
                classeAnnee={contact.classe_annee}
                inferenceTexts={[callNotes, contact.notes]}
                size="xs"
              />
            </div>
          )}

          {showSourceBadges && signal?.badges && signal.badges.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2">
              {signal.badges.slice(0, 3).map((b) => (
                <Badge key={b.key} variant="outline" className={`text-[10px] px-1.5 py-0 ${b.cls}`}>
                  {b.label}
                </Badge>
              ))}
            </div>
          )}

          {contact.programs_interested && contact.programs_interested.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-1.5">
              {contact.programs_interested.slice(0, 2).map((p, i) => (
                <Badge
                  key={i}
                  variant="outline"
                  className="text-[10px] px-1.5 py-0 border-purple-500/30 text-purple-400"
                >
                  {p}
                </Badge>
              ))}
            </div>
          )}
        </button>
      </div>
    </div>
  );
}
