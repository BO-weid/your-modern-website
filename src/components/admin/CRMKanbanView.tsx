import { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Flame, Thermometer, Snowflake, GripVertical } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  DragDropContext,
  Droppable,
  Draggable,
  DropResult,
  DraggableProvidedDragHandleProps,
} from '@hello-pangea/dnd';
import { STATUS_CONFIG, normalizeStatus, isValidStatus, type ContactStatus } from '@/lib/contactStatus';
import { useContactProfile } from '@/hooks/useContactProfile';

interface ContactWithDetails {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone?: string;
  status: string;
  classe?: string;
  programs_interested?: string[];
  stageInterests?: Array<{ stage_title: string; interest_level: string }>;
}

interface CRMKanbanViewProps {
  contacts: ContactWithDetails[];
  onContactClick: (contact: ContactWithDetails) => void;
  onStatusChange: (contactId: string, newStatus: ContactStatus, oldStatus?: string) => void;
}

const InterestIcon = ({ level }: { level: string }) => {
  switch (level) {
    case 'chaud':
      return <Flame className="h-3 w-3 text-red-400" />;
    case 'tiede':
      return <Thermometer className="h-3 w-3 text-yellow-400" />;
    case 'froid':
      return <Snowflake className="h-3 w-3 text-blue-400" />;
    default:
      return null;
  }
};

const KanbanCard = ({
  contact,
  onClick,
  isDragging,
  dragHandleProps,
}: {
  contact: ContactWithDetails;
  onClick: () => void;
  isDragging?: boolean;
  dragHandleProps?: DraggableProvidedDragHandleProps | null;
}) => (
  <div
    className={cn(
      "p-3 bg-[hsl(220,20%,12%)] border border-[hsl(220,20%,20%)] rounded-lg hover:border-primary/50 transition-all select-none",
      isDragging && "opacity-80 ring-2 ring-primary shadow-lg"
    )}
  >
    <div className="flex items-start gap-2">
      {/* Drag handle: évite l'ouverture du profil quand on tente de drag */}
      <button
        type="button"
        aria-label="Déplacer le contact"
        className="mt-0.5 text-muted-foreground/70 hover:text-muted-foreground cursor-grab active:cursor-grabbing"
        {...dragHandleProps}
        onClick={(e) => e.stopPropagation()}
      >
        <GripVertical className="h-4 w-4" />
      </button>

      <button
        type="button"
        className="flex-1 min-w-0 text-left cursor-pointer"
        onClick={onClick}
      >
        <h4 className="font-medium text-sm text-foreground truncate">
          {contact.first_name}{' '}
          {contact.last_name !== contact.first_name ? contact.last_name : ''}
        </h4>
        <p className="text-xs text-muted-foreground truncate mt-1">{contact.email}</p>

        {/* Programs interested */}
        {contact.programs_interested && contact.programs_interested.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2">
            {contact.programs_interested.slice(0, 2).map((program, idx) => (
              <Badge key={idx} variant="outline" className="text-[10px] px-1.5 py-0">
                {program}
              </Badge>
            ))}
            {contact.programs_interested.length > 2 && (
              <Badge variant="outline" className="text-[10px] px-1.5 py-0">
                +{contact.programs_interested.length - 2}
              </Badge>
            )}
          </div>
        )}

        {/* Stage interests */}
        {contact.stageInterests && contact.stageInterests.length > 0 && (
          <div className="flex items-center gap-1 mt-2">
            {contact.stageInterests.slice(0, 2).map((interest, idx) => (
              <div key={idx} className="flex items-center gap-0.5">
                <InterestIcon level={interest.interest_level} />
              </div>
            ))}
            {contact.stageInterests.length > 0 && (
              <span className="text-[10px] text-muted-foreground">
                {contact.stageInterests.length} stage
                {contact.stageInterests.length > 1 ? 's' : ''}
              </span>
            )}
          </div>
        )}

        {contact.classe && (
          <p className="text-[10px] text-muted-foreground mt-1">{contact.classe}</p>
        )}
      </button>
    </div>
  </div>
);

const CRMKanbanView = ({ contacts, onContactClick, onStatusChange }: CRMKanbanViewProps) => {
  const { openContactProfile } = useContactProfile();
  
  const handleContactClick = (contact: ContactWithDetails) => {
    openContactProfile(contact);
    onContactClick(contact);
  };
  const contactsByStatus = useMemo(() => {
    const grouped: Record<string, ContactWithDetails[]> = {};
    STATUS_CONFIG.forEach((col) => {
      grouped[col.id] = [];
    });

    contacts.forEach((contact) => {
      const status = normalizeStatus(contact.status);
      grouped[status].push(contact);
    });

    return grouped;
  }, [contacts]);

  const handleDragEnd = (result: DropResult) => {
    const { destination, source, draggableId } = result;

    // Dropped outside a droppable area
    if (!destination) return;

    // Dropped in the same position
    if (
      destination.droppableId === source.droppableId &&
      destination.index === source.index
    ) {
      return;
    }

    // Get the new status from the destination column
    const newStatus = destination.droppableId;
    const oldStatus = source.droppableId;

    // Validate before calling (should always be valid since columns come from STATUS_CONFIG)
    if (!isValidStatus(newStatus)) {
      console.error('[Kanban] Invalid status:', newStatus);
      return;
    }

    // Call the status change handler with old status for activity logging
    onStatusChange(draggableId, newStatus, oldStatus);
  };

  return (
    <DragDropContext onDragEnd={handleDragEnd}>
      <div className="flex gap-4 overflow-x-auto pb-4">
        {STATUS_CONFIG.map(column => (
          <Droppable key={column.id} droppableId={column.id}>
            {(provided, snapshot) => (
              <div className="flex-shrink-0 w-64">
                <Card className={cn(
                  "bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)] h-full transition-colors",
                  snapshot.isDraggingOver && "border-primary/50 bg-[hsl(220,20%,16%)]"
                )}>
                  <CardHeader className="py-3 px-4">
                    <CardTitle className="text-sm font-medium flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className={cn("w-2 h-2 rounded-full", column.color)} />
                        {column.label}
                      </div>
                      <Badge variant="secondary" className="text-xs">
                        {contactsByStatus[column.id]?.length || 0}
                      </Badge>
                    </CardTitle>
                  </CardHeader>
                  <CardContent 
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    className="px-2 pb-2 space-y-2 max-h-[calc(100vh-320px)] overflow-y-auto min-h-[100px]"
                  >
                    {contactsByStatus[column.id]?.map((contact, index) => (
                      <Draggable key={contact.id} draggableId={contact.id} index={index}>
                        {(provided, snapshot) => (
                          <div ref={provided.innerRef} {...provided.draggableProps}>
                            <KanbanCard
                              contact={contact}
                              onClick={() => handleContactClick(contact)}
                              isDragging={snapshot.isDragging}
                              dragHandleProps={provided.dragHandleProps}
                            />
                          </div>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                    {contactsByStatus[column.id]?.length === 0 && (
                      <div className="text-center py-8 text-xs text-muted-foreground">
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
  );
};

export default CRMKanbanView;
