import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Trash2, Plus, Flame, Thermometer, Snowflake } from 'lucide-react';
import { useStages } from '@/hooks/useStages';
import { 
  useContactStageInterests, 
  useUpsertStageInterest, 
  useDeleteStageInterest,
  InterestLevel 
} from '@/hooks/useContactStageInterests';
import { useToast } from '@/hooks/use-toast';

interface ContactStageInterestManagerProps {
  contactId: string;
}

const interestLevelConfig: Record<InterestLevel, { label: string; icon: React.ReactNode; color: string }> = {
  froid: { label: 'Froid', icon: <Snowflake className="h-3 w-3" />, color: 'bg-blue-500/10 text-blue-400 border-blue-500/30' },
  tiede: { label: 'Tiède', icon: <Thermometer className="h-3 w-3" />, color: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/30' },
  chaud: { label: 'Chaud', icon: <Flame className="h-3 w-3" />, color: 'bg-red-500/10 text-red-400 border-red-500/30' },
};

const ContactStageInterestManager = ({ contactId }: ContactStageInterestManagerProps) => {
  const [selectedStage, setSelectedStage] = useState<string>('');
  const [selectedLevel, setSelectedLevel] = useState<InterestLevel>('tiede');
  const { toast } = useToast();
  
  const { data: stages } = useStages();
  const { data: interests, isLoading } = useContactStageInterests(contactId);
  const upsertMutation = useUpsertStageInterest();
  const deleteMutation = useDeleteStageInterest();
  
  const existingStageIds = interests?.map(i => i.stage_id) || [];
  const availableStages = stages?.filter(s => !existingStageIds.includes(s.id)) || [];
  
  const handleAdd = async () => {
    if (!selectedStage) return;
    
    try {
      await upsertMutation.mutateAsync({
        contact_id: contactId,
        stage_id: selectedStage,
        interest_level: selectedLevel,
      });
      toast({ title: 'Intérêt ajouté' });
      setSelectedStage('');
    } catch (error) {
      toast({ title: 'Erreur', variant: 'destructive' });
    }
  };
  
  const handleUpdateLevel = async (stageId: string, newLevel: InterestLevel) => {
    try {
      await upsertMutation.mutateAsync({
        contact_id: contactId,
        stage_id: stageId,
        interest_level: newLevel,
      });
      toast({ title: 'Niveau mis à jour' });
    } catch (error) {
      toast({ title: 'Erreur', variant: 'destructive' });
    }
  };
  
  const handleDelete = async (stageId: string) => {
    try {
      await deleteMutation.mutateAsync({
        contact_id: contactId,
        stage_id: stageId,
      });
      toast({ title: 'Intérêt supprimé' });
    } catch (error) {
      toast({ title: 'Erreur', variant: 'destructive' });
    }
  };
  
  if (isLoading) {
    return <div className="text-muted-foreground text-sm">Chargement...</div>;
  }
  
  return (
    <div className="space-y-4">
      <h4 className="text-sm font-medium text-foreground">Intérêts Stages</h4>
      
      {/* Existing interests */}
      {interests && interests.length > 0 && (
        <div className="space-y-2">
          {interests.map((interest) => (
            <div 
              key={interest.id} 
              className="flex items-center justify-between gap-2 p-2 rounded-lg bg-[hsl(220,20%,18%)]"
            >
              <span className="text-sm text-foreground truncate flex-1">
                {interest.stage?.title || 'Stage inconnu'}
              </span>
              <Select 
                value={interest.interest_level} 
                onValueChange={(value) => handleUpdateLevel(interest.stage_id, value as InterestLevel)}
              >
                <SelectTrigger className="w-28 h-8 bg-transparent border-[hsl(220,20%,25%)]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(interestLevelConfig).map(([key, config]) => (
                    <SelectItem key={key} value={key}>
                      <div className="flex items-center gap-2">
                        {config.icon}
                        {config.label}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button 
                size="icon" 
                variant="ghost" 
                className="h-8 w-8 text-destructive"
                onClick={() => handleDelete(interest.stage_id)}
              >
                <Trash2 className="h-3 w-3" />
              </Button>
            </div>
          ))}
        </div>
      )}
      
      {/* Add new interest */}
      {availableStages.length > 0 && (
        <div className="flex items-center gap-2">
          <Select value={selectedStage} onValueChange={setSelectedStage}>
            <SelectTrigger className="flex-1 bg-[hsl(220,20%,18%)] border-[hsl(220,20%,25%)]">
              <SelectValue placeholder="Sélectionner un stage..." />
            </SelectTrigger>
            <SelectContent>
              {availableStages.map((stage) => (
                <SelectItem key={stage.id} value={stage.id}>
                  {stage.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={selectedLevel} onValueChange={(v) => setSelectedLevel(v as InterestLevel)}>
            <SelectTrigger className="w-28 bg-[hsl(220,20%,18%)] border-[hsl(220,20%,25%)]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(interestLevelConfig).map(([key, config]) => (
                <SelectItem key={key} value={key}>
                  <div className="flex items-center gap-2">
                    {config.icon}
                    {config.label}
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button size="icon" onClick={handleAdd} disabled={!selectedStage}>
            <Plus className="h-4 w-4" />
          </Button>
        </div>
      )}
      
      {availableStages.length === 0 && interests && interests.length > 0 && (
        <p className="text-xs text-muted-foreground">Tous les stages sont déjà associés</p>
      )}
    </div>
  );
};

export const InterestLevelBadge = ({ level }: { level: InterestLevel }) => {
  const config = interestLevelConfig[level];
  return (
    <Badge variant="outline" className={`${config.color} gap-1`}>
      {config.icon}
      {config.label}
    </Badge>
  );
};

export default ContactStageInterestManager;
