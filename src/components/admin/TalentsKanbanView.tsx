import { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { GripVertical } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  DragDropContext,
  Droppable,
  Draggable,
  DropResult,
} from '@hello-pangea/dnd';

interface TalentsContact {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string | null;
  discipline_artistique: string | null;
  classe: string | null;
  tags: string[] | null;
}

interface TalentsKanbanViewProps {
  contacts: TalentsContact[];
  onContactClick: (contact: TalentsContact) => void;
  onQualificationChange: (contact: TalentsContact, newQualif: string) => void;
  getTagValue: (tags: string[] | null, prefix: string) => string;
}

const KANBAN_COLUMNS = [
  { id: 'A qualifier', label: 'À qualifier', color: 'bg-gray-500' },
  { id: 'Contact intéressant', label: 'Contact intéressant', color: 'bg-blue-500' },
  { id: 'MQL potentiel (année pro)', label: 'MQL potentiel (année pro)', color: 'bg-cyan-500' },
  { id: 'MQL potentiel (dans 1 an min)', label: 'MQL potentiel (1 an+)', color: 'bg-teal-500' },
  { id: 'MQL validé', label: 'MQL validé', color: 'bg-yellow-500' },
  { id: 'MQL validé +++', label: 'MQL validé +++', color: 'bg-orange-500' },
  { id: 'Entretien planifié', label: 'Entretien planifié', color: 'bg-purple-500' },
  { id: 'Candidature en cours', label: 'Candidature en cours', color: 'bg-indigo-500' },
  { id: 'Candidature effectuée', label: 'Candidature effectuée', color: 'bg-emerald-500' },
  { id: 'Confirmation finale', label: 'Confirmation finale', color: 'bg-green-500' },
  { id: 'Deal mort', label: 'Deal mort', color: 'bg-red-500' },
  { id: 'Déchet', label: 'Déchet', color: 'bg-zinc-500' },
];

const KanbanCard = ({
  contact,
  onClick,
  isDragging,
  dragHandleProps,
  getTagValue,
}: {
  contact: TalentsContact;
  onClick: () => void;
  isDragging?: boolean;
  dragHandleProps?: any;
  getTagValue: (tags: string[] | null, prefix: string) => string;
}) => {
  const type = getTagValue(contact.tags, 'type_talent');
  const statut = getTagValue(contact.tags, 'statut_talents');

  return (
    <div
      className={cn(
        "p-3 bg-[hsl(220,20%,12%)] border border-[hsl(220,20%,20%)] rounded-lg hover:border-primary/50 transition-all select-none",
        isDragging && "opacity-80 ring-2 ring-primary shadow-lg"
      )}
    >
      <div className="flex items-start gap-2">
        <button
          type="button"
          className="mt-0.5 text-muted-foreground/70 hover:text-muted-foreground cursor-grab active:cursor-grabbing"
          {...dragHandleProps}
          onClick={(e) => e.stopPropagation()}
        >
          <GripVertical className="h-4 w-4" />
        </button>

        <button type="button" className="flex-1 min-w-0 text-left cursor-pointer" onClick={onClick}>
          <h4 className="font-medium text-sm text-foreground truncate">
            {contact.first_name} {contact.last_name}
          </h4>
          <p className="text-xs text-muted-foreground truncate mt-0.5">{contact.email}</p>
          <div className="flex flex-wrap gap-1 mt-2">
            {type && (
              <Badge className={cn("text-[10px] px-1.5 py-0 border-0",
                type === 'Artiste' ? 'bg-pink-500/20 text-pink-400' : 
                type === 'Sportif' ? 'bg-sky-500/20 text-sky-400' : 'bg-gray-500/20 text-gray-400'
              )}>
                {type}
              </Badge>
            )}
            {contact.discipline_artistique && (
              <Badge variant="outline" className="text-[10px] px-1.5 py-0">
                {contact.discipline_artistique}
              </Badge>
            )}
          </div>
          {statut && (
            <p className="text-[10px] text-muted-foreground mt-1">{statut}</p>
          )}
        </button>
      </div>
    </div>
  );
};

const TalentsKanbanView = ({ contacts, onContactClick, onQualificationChange, getTagValue }: TalentsKanbanViewProps) => {
  const contactsByQualif = useMemo(() => {
    const grouped: Record<string, TalentsContact[]> = {};
    KANBAN_COLUMNS.forEach(col => { grouped[col.id] = []; });

    contacts.forEach(contact => {
      const qualif = getTagValue(contact.tags, 'qualification') || 'A qualifier';
      if (grouped[qualif]) {
        grouped[qualif].push(contact);
      } else {
        grouped['A qualifier'].push(contact);
      }
    });

    return grouped;
  }, [contacts, getTagValue]);

  const handleDragEnd = (result: DropResult) => {
    const { destination, source, draggableId } = result;
    if (!destination || (destination.droppableId === source.droppableId && destination.index === source.index)) return;
    
    const contact = contacts.find(c => c.id === draggableId);
    if (contact) {
      onQualificationChange(contact, destination.droppableId);
    }
  };

  return (
    <DragDropContext onDragEnd={handleDragEnd}>
      <div className="flex gap-3 overflow-x-auto pb-4">
        {KANBAN_COLUMNS.map(column => (
          <Droppable key={column.id} droppableId={column.id}>
            {(provided, snapshot) => (
              <div className="flex-shrink-0 w-60">
                <Card className={cn(
                  "bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)] h-full transition-colors",
                  snapshot.isDraggingOver && "border-primary/50 bg-[hsl(220,20%,16%)]"
                )}>
                  <CardHeader className="py-2 px-3">
                    <CardTitle className="text-xs font-medium flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className={cn("w-2 h-2 rounded-full", column.color)} />
                        <span className="truncate">{column.label}</span>
                      </div>
                      <Badge variant="secondary" className="text-[10px] ml-1">
                        {contactsByQualif[column.id]?.length || 0}
                      </Badge>
                    </CardTitle>
                  </CardHeader>
                  <CardContent
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    className="px-2 pb-2 space-y-2 max-h-[calc(100vh-320px)] overflow-y-auto min-h-[60px]"
                  >
                    {contactsByQualif[column.id]?.map((contact, index) => (
                      <Draggable key={contact.id} draggableId={contact.id} index={index}>
                        {(provided, snapshot) => (
                          <div ref={provided.innerRef} {...provided.draggableProps}>
                            <KanbanCard
                              contact={contact}
                              onClick={() => onContactClick(contact)}
                              isDragging={snapshot.isDragging}
                              dragHandleProps={provided.dragHandleProps}
                              getTagValue={getTagValue}
                            />
                          </div>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                    {(contactsByQualif[column.id]?.length || 0) === 0 && (
                      <div className="text-center py-6 text-[10px] text-muted-foreground">Aucun</div>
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

export default TalentsKanbanView;
