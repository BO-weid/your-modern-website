import { useQuery } from '@tanstack/react-query';
import { Node } from '@xyflow/react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Trash2, X, Zap, Mail, GitBranch, Clock } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

interface NodeEditorProps {
  node: Node | null;
  onUpdate: (nodeId: string, data: Record<string, unknown>) => void;
  onDelete: (nodeId: string) => void;
  onClose: () => void;
  onTriggerTypeChange?: (newType: string) => void;
  workflowTriggerType?: string;
  workflowTriggerJpoDateId?: string | null;
  onWorkflowTriggerJpoDateChange?: (jpoDateId: string | null) => void;
}

export const TRIGGER_TYPE_OPTIONS: { value: string; label: string }[] = [
  { value: 'brochure', label: 'Demande de brochure' },
  { value: 'jpo', label: 'Inscription JPO (toutes)' },
  { value: 'jpo_date', label: 'Inscrits à une JPO précise' },
  { value: 'contact', label: 'Formulaire de contact' },
];


export const triggerTypeLabel = (t: string) =>
  TRIGGER_TYPE_OPTIONS.find((o) => o.value === t)?.label ?? t;

interface EmailTemplate {
  id: string;
  name: string;
  subject: string;
  category: string;
}

const NodeEditor = ({ node, onUpdate, onDelete, onClose, onTriggerTypeChange, workflowTriggerType, workflowTriggerJpoDateId, onWorkflowTriggerJpoDateChange }: NodeEditorProps) => {
  const { data: templates } = useQuery({
    queryKey: ['email-templates-select'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('email_templates')
        .select('id, name, subject, category')
        .eq('status', 'active')
        .order('name');
      
      if (error) throw error;
      return data as EmailTemplate[];
    },
  });

  const { data: upcomingJpos } = useQuery({
    queryKey: ['workflow-jpo-options'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('jpo_dates')
        .select('id, date_evenement, heure_debut')
        .eq('event_type', 'jpo')
        .eq('is_active', true)
        .gte('date_evenement', new Date().toISOString().slice(0, 10))
        .order('date_evenement', { ascending: true });
      if (error) throw error;
      return data as { id: string; date_evenement: string; heure_debut: string | null }[];
    },
  });


  if (!node) {
    return (
      <Card className="bg-[hsl(220,20%,12%)] border-[hsl(220,20%,18%)] h-full">
        <CardContent className="flex flex-col items-center justify-center h-full py-12">
          <div className="h-16 w-16 rounded-full bg-muted/10 flex items-center justify-center mb-4">
            <GitBranch className="h-8 w-8 text-muted-foreground" />
          </div>
          <p className="text-muted-foreground text-center">
            Sélectionnez un nœud pour le configurer
          </p>
        </CardContent>
      </Card>
    );
  }

  const nodeData = node.data as Record<string, unknown>;
  const nodeType = node.type;

  const getNodeIcon = () => {
    switch (nodeType) {
      case 'trigger': return <Zap className="h-5 w-5 text-emerald-400" />;
      case 'action': return <Mail className="h-5 w-5 text-blue-400" />;
      case 'condition': return <GitBranch className="h-5 w-5 text-orange-400" />;
      case 'delay': return <Clock className="h-5 w-5 text-gray-400" />;
      default: return null;
    }
  };

  const getNodeTitle = () => {
    switch (nodeType) {
      case 'trigger': return 'Déclencheur';
      case 'action': return 'Action';
      case 'condition': return 'Condition';
      case 'delay': return 'Délai';
      default: return 'Nœud';
    }
  };

  return (
    <Card className="bg-[hsl(220,20%,12%)] border-[hsl(220,20%,18%)] h-full overflow-auto">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-muted/20 flex items-center justify-center">
            {getNodeIcon()}
          </div>
          <CardTitle className="text-lg">{getNodeTitle()}</CardTitle>
        </div>
        <Button variant="ghost" size="icon" onClick={onClose}>
          <X className="h-4 w-4" />
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Trigger Node */}
        {nodeType === 'trigger' && (
          <div className="space-y-2">
            <Label>Type de déclencheur</Label>
            <Select
              value={(nodeData.trigger_type as string) || ''}
              onValueChange={(value) => {
                if (value === nodeData.trigger_type) return;
                if (onTriggerTypeChange) onTriggerTypeChange(value);
                else onUpdate(node.id, { trigger_type: value, label: triggerTypeLabel(value) });
              }}
            >
              <SelectTrigger className="bg-[hsl(220,20%,16%)] border-[hsl(220,20%,25%)]">
                <SelectValue placeholder="Choisir un déclencheur…" />
              </SelectTrigger>
              <SelectContent>
                {TRIGGER_TYPE_OPTIONS.map((o) => (
                  <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">
              Modifier le déclencheur n'affecte pas les exécutions déjà en cours — seuls les futurs
              leads sont enrôlés selon le nouveau type.
            </p>

            {(nodeData.trigger_type as string) === 'jpo_date' && (
              <div className="space-y-2 pt-2">
                <Label>JPO ciblée</Label>
                <Select
                  value={workflowTriggerJpoDateId || ''}
                  onValueChange={(value) => onWorkflowTriggerJpoDateChange?.(value || null)}
                >
                  <SelectTrigger className="bg-[hsl(220,20%,16%)] border-[hsl(220,20%,25%)]">
                    <SelectValue placeholder="Choisir une JPO…" />
                  </SelectTrigger>
                  <SelectContent>
                    {(upcomingJpos || []).length === 0 && (
                      <SelectItem value="__none__" disabled>Aucune JPO à venir</SelectItem>
                    )}
                    {upcomingJpos?.map((j) => (
                      <SelectItem key={j.id} value={j.id}>
                        {format(new Date(j.date_evenement), "EEEE d MMMM yyyy", { locale: fr })}
                        {j.heure_debut ? ` — ${j.heure_debut}` : ''}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">
                  Seuls les inscrits à cette JPO précise recevront les emails. À l'activation, les inscrits actuels sont enrôlés rétroactivement.
                </p>
              </div>
            )}
          </div>
        )}


        {/* Action Node */}
        {nodeType === 'action' && (
          <>
            <div className="space-y-2">
              <Label>Type d'action</Label>
              <Select
                value={(nodeData.action_type as string) || 'send_email'}
                onValueChange={(value) => onUpdate(node.id, { action_type: value })}
              >
                <SelectTrigger className="bg-[hsl(220,20%,16%)] border-[hsl(220,20%,25%)]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="send_email">Envoyer un email</SelectItem>
                  <SelectItem value="add_tag">Ajouter un tag</SelectItem>
                  <SelectItem value="update_status">Modifier le statut</SelectItem>
                  <SelectItem value="notify_team">Notifier l'équipe</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {nodeData.action_type === 'send_email' && (
              <div className="space-y-2">
                <Label>Template d'email</Label>
                <Select
                  value={(nodeData.template_id as string) || ''}
                  onValueChange={(value) => {
                    const template = templates?.find(t => t.id === value);
                    onUpdate(node.id, { 
                      template_id: value,
                      label: template ? `Email: ${template.name}` : 'Envoyer un email'
                    });
                  }}
                >
                  <SelectTrigger className="bg-[hsl(220,20%,16%)] border-[hsl(220,20%,25%)]">
                    <SelectValue placeholder="Sélectionner un template" />
                  </SelectTrigger>
                  <SelectContent>
                    {templates?.map((template) => (
                      <SelectItem key={template.id} value={template.id}>
                        {template.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {nodeData.action_type === 'add_tag' && (
              <div className="space-y-2">
                <Label>Nom du tag</Label>
                <Input
                  value={(nodeData.tag_name as string) || ''}
                  onChange={(e) => onUpdate(node.id, { 
                    tag_name: e.target.value,
                    label: `Tag: ${e.target.value}`
                  })}
                  placeholder="Ex: relance-1"
                  className="bg-[hsl(220,20%,16%)] border-[hsl(220,20%,25%)]"
                />
              </div>
            )}

            {nodeData.action_type === 'update_status' && (
              <div className="space-y-2">
                <Label>Nouveau statut</Label>
                <Select
                  value={(nodeData.new_status as string) || ''}
                  onValueChange={(value) => onUpdate(node.id, { 
                    new_status: value,
                    label: `Statut: ${value}`
                  })}
                >
                  <SelectTrigger className="bg-[hsl(220,20%,16%)] border-[hsl(220,20%,25%)]">
                    <SelectValue placeholder="Sélectionner un statut" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="contacte">Contacté</SelectItem>
                    <SelectItem value="tiede">Tiède</SelectItem>
                    <SelectItem value="a_relancer">À relancer</SelectItem>
                    <SelectItem value="froid">Froid</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}

            {nodeData.action_type === 'notify_team' && (
              <div className="space-y-2">
                <Label>Message de notification</Label>
                <Input
                  value={(nodeData.notify_message as string) || ''}
                  onChange={(e) => onUpdate(node.id, { 
                    notify_message: e.target.value,
                    label: 'Notifier l\'équipe'
                  })}
                  placeholder="Ex: Nouveau lead chaud"
                  className="bg-[hsl(220,20%,16%)] border-[hsl(220,20%,25%)]"
                />
              </div>
            )}
          </>
        )}

        {/* Condition Node */}
        {nodeType === 'condition' && (
          <>
            <div className="space-y-2">
              <Label>Type de condition</Label>
              <Select
                value={(nodeData.condition_type as string) || 'email_opened'}
                onValueChange={(value) => {
                  const labels: Record<string, string> = {
                    email_opened: 'Email ouvert ?',
                    link_clicked: 'Lien cliqué ?',
                    has_tag: 'A le tag ?',
                    has_status: 'A le statut ?',
                  };
                  onUpdate(node.id, { 
                    condition_type: value,
                    label: labels[value] || value
                  });
                }}
              >
                <SelectTrigger className="bg-[hsl(220,20%,16%)] border-[hsl(220,20%,25%)]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="email_opened">Email ouvert</SelectItem>
                  <SelectItem value="link_clicked">Lien cliqué</SelectItem>
                  <SelectItem value="has_tag">A un tag spécifique</SelectItem>
                  <SelectItem value="has_status">A un statut spécifique</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {nodeData.condition_type === 'has_tag' && (
              <div className="space-y-2">
                <Label>Tag à vérifier</Label>
                <Input
                  value={(nodeData.check_tag as string) || ''}
                  onChange={(e) => onUpdate(node.id, { 
                    check_tag: e.target.value,
                    label: `Tag: ${e.target.value} ?`
                  })}
                  placeholder="Ex: vip"
                  className="bg-[hsl(220,20%,16%)] border-[hsl(220,20%,25%)]"
                />
              </div>
            )}

            {nodeData.condition_type === 'has_status' && (
              <div className="space-y-2">
                <Label>Statut à vérifier</Label>
                <Select
                  value={(nodeData.check_status as string) || ''}
                  onValueChange={(value) => onUpdate(node.id, { 
                    check_status: value,
                    label: `Statut = ${value} ?`
                  })}
                >
                  <SelectTrigger className="bg-[hsl(220,20%,16%)] border-[hsl(220,20%,25%)]">
                    <SelectValue placeholder="Sélectionner" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="nouveau">Nouveau</SelectItem>
                    <SelectItem value="contacte">Contacté</SelectItem>
                    <SelectItem value="tiede">Tiède</SelectItem>
                    <SelectItem value="froid">Froid</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}
          </>
        )}

        {/* Delay Node */}
        {nodeType === 'delay' && (
          <div className="space-y-4">
            {workflowTriggerType === 'jpo_date' && (
              <div className="space-y-2">
                <Label>Type de délai</Label>
                <Select
                  value={(nodeData.delay_mode as string) || 'relative'}
                  onValueChange={(value) => {
                    if (value === 'before_event') {
                      const days = (nodeData.days_before_event as number) ?? 10;
                      onUpdate(node.id, { delay_mode: 'before_event', days_before_event: days, days_after_event: undefined, label: `J-${days} avant JPO` });
                    } else if (value === 'after_event') {
                      const days = (nodeData.days_after_event as number) ?? 3;
                      onUpdate(node.id, { delay_mode: 'after_event', days_after_event: days, days_before_event: undefined, label: `J+${days} après JPO` });
                    } else {
                      const dv = (nodeData.delay_value as number) || 24;
                      const du = (nodeData.delay_unit as string) || 'hours';
                      const unitLabel = du === 'hours' ? 'h' : du === 'days' ? 'j' : 'min';
                      onUpdate(node.id, { delay_mode: 'relative', label: `Attendre ${dv}${unitLabel}` });
                    }
                  }}
                >
                  <SelectTrigger className="bg-[hsl(220,20%,16%)] border-[hsl(220,20%,25%)]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="relative">Délai relatif (après l'étape précédente)</SelectItem>
                    <SelectItem value="before_event">Avant la JPO (J-X)</SelectItem>
                    <SelectItem value="after_event">Après la JPO (J+X)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}

            {(nodeData.delay_mode as string) === 'before_event' ? (
              <div className="space-y-2">
                <Label>Jours avant la JPO</Label>
                <Input
                  type="number"
                  min={0}
                  value={(nodeData.days_before_event as number) ?? ''}
                  onChange={(e) => {
                    const raw = e.target.value;
                    if (raw === '') {
                      onUpdate(node.id, { days_before_event: undefined, label: `J-? avant JPO` });
                      return;
                    }
                    const value = parseInt(raw, 10);
                    if (Number.isNaN(value)) return;
                    onUpdate(node.id, { days_before_event: value, label: value === 0 ? 'Jour J' : `J-${value} avant JPO` });
                  }}
                  className="bg-[hsl(220,20%,16%)] border-[hsl(220,20%,25%)]"
                />
                <p className="text-xs text-muted-foreground">
                  L'étape suivante sera déclenchée à J-X jours (09h Paris) avant la date de la JPO. Si la date est déjà passée au moment de l'inscription, l'étape est sautée (pas de rattrapage).
                </p>
              </div>
            ) : (nodeData.delay_mode as string) === 'after_event' ? (
              <div className="space-y-2">
                <Label>Jours après la JPO</Label>
                <Input
                  type="number"
                  min={1}
                  value={(nodeData.days_after_event as number) ?? ''}
                  onChange={(e) => {
                    const raw = e.target.value;
                    if (raw === '') {
                      onUpdate(node.id, { days_after_event: undefined, label: `J+? après JPO` });
                      return;
                    }
                    const value = parseInt(raw, 10);
                    if (Number.isNaN(value)) return;
                    onUpdate(node.id, { days_after_event: value, label: `J+${value} après JPO` });
                  }}
                  className="bg-[hsl(220,20%,16%)] border-[hsl(220,20%,25%)]"
                />
                <p className="text-xs text-muted-foreground">
                  L'étape suivante sera déclenchée X jours (09h Paris) après la date de la JPO. Idéal pour un email de remerciement ou de suivi.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label>Durée</Label>
                  <Input
                    type="number"
                    min={1}
                    value={nodeData.delay_value as number ?? ''}
                    onChange={(e) => {
                      const raw = e.target.value;
                      const unit = (nodeData.delay_unit as string) || 'hours';
                      const unitLabel = unit === 'hours' ? 'h' : unit === 'days' ? 'j' : 'min';
                      if (raw === '') {
                        onUpdate(node.id, { delay_value: undefined, label: `Attendre ?${unitLabel}` });
                        return;
                      }
                      const value = parseInt(raw, 10);
                      if (Number.isNaN(value)) return;
                      onUpdate(node.id, {
                        delay_value: value,
                        label: `Attendre ${value}${unitLabel}`,
                      });
                    }}
                    className="bg-[hsl(220,20%,16%)] border-[hsl(220,20%,25%)]"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Unité</Label>
                  <Select
                    value={(nodeData.delay_unit as string) || 'hours'}
                    onValueChange={(value) => {
                      const delayValue = (nodeData.delay_value as number) || 24;
                      const unitLabel = value === 'hours' ? 'h' : value === 'days' ? 'j' : 'min';
                      onUpdate(node.id, { 
                        delay_unit: value,
                        label: `Attendre ${delayValue}${unitLabel}`
                      });
                    }}
                  >
                    <SelectTrigger className="bg-[hsl(220,20%,16%)] border-[hsl(220,20%,25%)]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="minutes">Minutes</SelectItem>
                      <SelectItem value="hours">Heures</SelectItem>
                      <SelectItem value="days">Jours</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}
          </div>

        )}

        {/* Delete button for non-trigger nodes */}
        {nodeType !== 'trigger' && (
          <div className="pt-4 border-t border-[hsl(220,20%,18%)]">
            <Button
              variant="destructive"
              size="sm"
              className="w-full"
              onClick={() => onDelete(node.id)}
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Supprimer ce nœud
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default NodeEditor;
