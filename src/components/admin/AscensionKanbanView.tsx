import { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Mail, Phone, Sparkles, Users } from 'lucide-react';
import { formatDistanceToNowStrict } from 'date-fns';
import { fr } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { DragDropContext, Droppable, Draggable, type DropResult } from '@hello-pangea/dnd';
import {
  ASCENSION_STAGE_CONFIG,
  ASCENSION_SOURCE_LABELS,
  ASCENSION_PROFIL_LABELS,
  type AscensionStage,
} from '@/lib/ascensionPipeStatus';
import { useUpdateAscensionStage, type AscensionLead } from '@/hooks/useAscensionPipe';

interface Props {
  leads: AscensionLead[];
  onLeadClick: (lead: AscensionLead) => void;
}

export default function AscensionKanbanView({ leads, onLeadClick }: Props) {
  const updateStage = useUpdateAscensionStage();

  const grouped = useMemo(() => {
    const map: Record<string, AscensionLead[]> = {};
    ASCENSION_STAGE_CONFIG.forEach((s) => (map[s.id] = []));
    leads.forEach((l) => {
      (map[l.stage] ?? (map[l.stage] = [])).push(l);
    });
    return map;
  }, [leads]);

  const handleDragEnd = (result: DropResult) => {
    const { destination, source, draggableId } = result;
    if (!destination || destination.droppableId === source.droppableId) return;
    const lead = leads.find((l) => l.contact.id === draggableId);
    if (!lead) return;
    updateStage.mutate({ lead, stage: destination.droppableId as AscensionStage });
  };

  return (
    <DragDropContext onDragEnd={handleDragEnd}>
      <div className="flex gap-3 overflow-x-auto pb-4">
        {ASCENSION_STAGE_CONFIG.map((col) => (
          <Droppable key={col.id} droppableId={col.id}>
            {(provided, snapshot) => (
              <div className="flex-shrink-0 w-64">
                <Card
                  className={cn(
                    'bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)] h-full transition-colors',
                    snapshot.isDraggingOver && 'border-primary/50 bg-[hsl(220,20%,16%)]',
                  )}
                >
                  <CardHeader className="py-3 px-4">
                    <CardTitle className="text-sm font-medium flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className={cn('w-2 h-2 rounded-full', col.dotClass)} />
                        {col.label}
                      </div>
                      <Badge variant="secondary" className="text-xs">
                        {grouped[col.id]?.length || 0}
                      </Badge>
                    </CardTitle>
                    {col.hint && (
                      <p className="text-[10px] leading-snug text-muted-foreground">{col.hint}</p>
                    )}
                  </CardHeader>
                  <CardContent
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    className="px-2 pb-2 space-y-2 max-h-[calc(100vh-360px)] overflow-y-auto min-h-[100px]"
                  >
                    {grouped[col.id]?.map((lead, index) => (
                      <Draggable key={lead.contact.id} draggableId={lead.contact.id} index={index}>
                        {(prov, snap) => (
                          <div
                            ref={prov.innerRef}
                            {...prov.draggableProps}
                            {...prov.dragHandleProps}
                          >
                            <LeadCard
                              lead={lead}
                              onClick={() => onLeadClick(lead)}
                              isDragging={snap.isDragging}
                            />
                          </div>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                    {grouped[col.id]?.length === 0 && (
                      <div className="text-center py-6 text-[11px] text-muted-foreground">
                        Aucun lead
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
  );
}

function LeadCard({
  lead,
  onClick,
  isDragging,
}: {
  lead: AscensionLead;
  onClick: () => void;
  isDragging?: boolean;
}) {
  const { contact, profil, sourceEntry, lastSignal, virtual, parents } = lead;
  const parent = parents?.[0] ?? null;
  const parentName = parent
    ? [parent.civilite, parent.prenom, parent.nom].filter(Boolean).join(' ').trim()
    : '';
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick();
        }
      }}
      className={cn(
        'w-full cursor-pointer text-left p-3 bg-[hsl(220,20%,12%)] border border-[hsl(220,20%,20%)] rounded-lg hover:border-primary/50 transition-all select-none',
        isDragging && 'opacity-80 ring-2 ring-primary shadow-lg',
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <h4 className="font-medium text-sm text-foreground truncate">
          {contact.first_name} {contact.last_name}
        </h4>
        {profil && (
          <Badge variant="outline" className="text-[10px] px-1.5 py-0 border-primary/30 text-primary shrink-0">
            {ASCENSION_PROFIL_LABELS[profil]}
          </Badge>
        )}
      </div>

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

      {parent && (parent.email || parent.telephone) && (
        <div className="mt-1.5 pt-1.5 border-t border-[hsl(220,20%,18%)]">
          <p className="text-[10px] uppercase tracking-wide text-muted-foreground/60 flex items-center gap-1">
            <Users className="h-2.5 w-2.5" /> Parent{parentName ? ` · ${parentName}` : ''}
          </p>
          {parent.email && (
            <p className="text-[11px] text-muted-foreground truncate flex items-center gap-1 mt-0.5">
              <Mail className="h-3 w-3" /> {parent.email}
            </p>
          )}
          {parent.telephone && (
            <p className="text-[11px] text-muted-foreground truncate flex items-center gap-1 mt-0.5">
              <Phone className="h-3 w-3" /> {parent.telephone}
            </p>
          )}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-1 mt-2">
        {sourceEntry && (
          <Badge variant="outline" className="text-[10px] px-1.5 py-0 border-[hsl(220,20%,26%)] text-muted-foreground">
            {ASCENSION_SOURCE_LABELS[sourceEntry]}
          </Badge>
        )}
        {virtual && (
          <Badge variant="outline" className="text-[10px] px-1.5 py-0 border-amber-500/30 text-amber-400 flex items-center gap-1">
            <Sparkles className="h-2.5 w-2.5" /> à traiter
          </Badge>
        )}
        {lastSignal && (
          <span className="text-[10px] text-muted-foreground/80 ml-auto">
            {formatDistanceToNowStrict(lastSignal, { locale: fr, addSuffix: true })}
          </span>
        )}
      </div>
    </div>
  );
}
