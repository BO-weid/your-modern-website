import { useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Mail, Phone, GraduationCap, Flame, Thermometer, Snowflake } from 'lucide-react';
import { cn } from '@/lib/utils';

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
  onStatusChange: (contactId: string, newStatus: string) => void;
}

const kanbanColumns = [
  { id: 'nouveau', label: 'Nouveau', color: 'bg-green-500' },
  { id: 'a_contacter', label: 'À contacter', color: 'bg-blue-500' },
  { id: 'contacte', label: 'Contacté', color: 'bg-purple-500' },
  { id: 'tiede', label: 'Tiède', color: 'bg-yellow-500' },
  { id: 'candidature', label: 'Candidature', color: 'bg-orange-500' },
  { id: 'inscription', label: 'Inscrit', color: 'bg-emerald-500' },
];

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
  isDragging
}: { 
  contact: ContactWithDetails; 
  onClick: () => void;
  isDragging?: boolean;
}) => (
  <div
    className={cn(
      "p-3 bg-[hsl(220,20%,12%)] border border-[hsl(220,20%,20%)] rounded-lg cursor-grab active:cursor-grabbing hover:border-primary/50 transition-all select-none",
      isDragging && "opacity-50 ring-2 ring-primary"
    )}
    onClick={onClick}
  >
    <h4 className="font-medium text-sm text-foreground truncate">
      {contact.first_name} {contact.last_name !== contact.first_name ? contact.last_name : ''}
    </h4>
    <p className="text-xs text-muted-foreground truncate mt-1">
      {contact.email}
    </p>
    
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
            {contact.stageInterests.length} stage{contact.stageInterests.length > 1 ? 's' : ''}
          </span>
        )}
      </div>
    )}

    {contact.classe && (
      <p className="text-[10px] text-muted-foreground mt-1">{contact.classe}</p>
    )}
  </div>
);

const CRMKanbanView = ({ contacts, onContactClick, onStatusChange }: CRMKanbanViewProps) => {
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragOverColumn, setDragOverColumn] = useState<string | null>(null);

  const contactsByStatus = useMemo(() => {
    const grouped: Record<string, ContactWithDetails[]> = {};
    kanbanColumns.forEach(col => {
      grouped[col.id] = [];
    });
    
    contacts.forEach(contact => {
      const status = contact.status || 'nouveau';
      if (grouped[status]) {
        grouped[status].push(contact);
      } else {
        // Put unknown statuses in 'nouveau'
        grouped['nouveau'].push(contact);
      }
    });
    
    return grouped;
  }, [contacts]);

  const handleDragStart = (e: React.DragEvent, contactId: string) => {
    e.dataTransfer.setData('text/plain', contactId);
    e.dataTransfer.effectAllowed = 'move';
    setDraggingId(contactId);
  };

  const handleDragEnd = () => {
    setDraggingId(null);
    setDragOverColumn(null);
  };

  const handleDragOver = (e: React.DragEvent, columnId: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOverColumn(columnId);
  };

  const handleDragLeave = () => {
    setDragOverColumn(null);
  };

  const handleDrop = (e: React.DragEvent, newStatus: string) => {
    e.preventDefault();
    const contactId = e.dataTransfer.getData('text/plain');
    if (contactId) {
      onStatusChange(contactId, newStatus);
    }
    setDraggingId(null);
    setDragOverColumn(null);
  };

  return (
    <div className="flex gap-4 overflow-x-auto pb-4">
      {kanbanColumns.map(column => (
        <div 
          key={column.id}
          className="flex-shrink-0 w-64"
          onDragOver={(e) => handleDragOver(e, column.id)}
          onDragLeave={handleDragLeave}
          onDrop={(e) => handleDrop(e, column.id)}
        >
          <Card className={cn(
            "bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)] h-full transition-colors",
            dragOverColumn === column.id && "border-primary/50 bg-[hsl(220,20%,16%)]"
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
            <CardContent className="px-2 pb-2 space-y-2 max-h-[calc(100vh-320px)] overflow-y-auto">
              {contactsByStatus[column.id]?.map(contact => (
                <div
                  key={contact.id}
                  draggable
                  onDragStart={(e) => handleDragStart(e, contact.id)}
                  onDragEnd={handleDragEnd}
                >
                  <KanbanCard 
                    contact={contact} 
                    onClick={() => onContactClick(contact)}
                    isDragging={draggingId === contact.id}
                  />
                </div>
              ))}
              {contactsByStatus[column.id]?.length === 0 && (
                <div className="text-center py-8 text-xs text-muted-foreground">
                  Aucun contact
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      ))}
    </div>
  );
};

export default CRMKanbanView;
