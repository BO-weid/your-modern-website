import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import AdminLayout from '@/components/admin/AdminLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Plus, 
  GitBranch, 
  Play, 
  Edit, 
  Trash2, 
  Users,
  Mail,
  Calendar,
  TrendingUp,
  Clock,
  CheckCircle,
  AlertCircle,
  RefreshCw,
  MessageSquare,
  FileText,
  Eye,
  Settings,
  Save,
  X
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

interface Workflow {
  id: string;
  name: string;
  description: string | null;
  trigger_type: string;
  trigger_program: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

interface WorkflowExecution {
  id: string;
  workflow_id: string;
  contact_id: string;
  status: string;
  error_message: string | null;
  started_at: string;
  completed_at: string | null;
  current_node_id: string | null;
  contact?: {
    first_name: string;
    last_name: string;
    email: string;
  };
  workflow?: {
    name: string;
  };
}

interface SystemWorkflow {
  id: string;
  name: string;
  description: string;
  trigger_type: string;
  icon: typeof Mail;
  emailSubject: string;
  emailDescription: string;
  edgeFunctionName: string;
  isSystem: true;
  templateName: string; // Name in email_templates table
}

interface EmailTemplate {
  id: string;
  name: string;
  category: string;
  subject: string;
  html_content: string;
  status: string;
  variables: string[] | null;
  created_at: string;
  updated_at: string;
}

const triggerLabels: Record<string, string> = {
  brochure: 'Demande de brochure',
  jpo: 'Inscription JPO',
  jpo_date: 'Inscrits à une JPO précise',
  contact: 'Prise de contact',
};

const triggerIcons: Record<string, typeof Mail> = {
  brochure: Mail,
  jpo: Calendar,
  jpo_date: Calendar,
  contact: Users,
};


const programLabels: Record<string, string> = {
  'prepa-ecg': 'Prépa ECG',
  'prepa-mpsi': 'Prépa Scientifique',
  'school-talents': 'School Talents',
  'prepa-scientifique': 'Prépa Scientifique',
  'programme-officiel-mpsi': 'Programme Scientifique',
  'programme-officiel-ecg': 'Programme ECG',
};

// System workflows that are always available
const SYSTEM_WORKFLOWS: SystemWorkflow[] = [
  {
    id: 'system-brochure',
    name: 'Téléchargement brochure',
    description: 'Email envoyé automatiquement lors du téléchargement d\'une brochure',
    trigger_type: 'brochure',
    icon: FileText,
    emailSubject: 'Votre brochure WeiD - {programme}',
    emailDescription: 'Email de confirmation avec la brochure en pièce jointe',
    edgeFunctionName: 'send-brochure',
    isSystem: true,
    templateName: 'Téléchargement brochure',
  },
  {
    id: 'system-jpo',
    name: 'Inscription JPO',
    description: 'Confirmation d\'inscription aux Journées Portes Ouvertes',
    trigger_type: 'jpo',
    icon: Calendar,
    emailSubject: 'Confirmation d\'inscription - Journée Portes Ouvertes',
    emailDescription: 'Email de confirmation avec récapitulatif et informations pratiques',
    edgeFunctionName: 'send-jpo-confirmation',
    isSystem: true,
    templateName: 'Confirmation JPO',
  },
  {
    id: 'system-contact',
    name: 'Formulaire de contact',
    description: 'Accusé de réception du message de contact',
    trigger_type: 'contact',
    icon: MessageSquare,
    emailSubject: 'Nous avons bien reçu votre message - WeiD Education',
    emailDescription: 'Email de confirmation avec récapitulatif du message',
    edgeFunctionName: 'send-contact-confirmation',
    isSystem: true,
    templateName: 'Confirmation de contact',
  },
];

const WorkflowsContainer = ({ embedded, children }: { embedded: boolean; children: React.ReactNode }) =>
  embedded ? <>{children}</> : (
    <AdminLayout title="Workflows Email" description="Automatisez vos séquences d'emails">{children}</AdminLayout>
  );

const AdminWorkflows = ({ embedded = false }: { embedded?: boolean } = {}) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState('workflows');
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [jpoStdDialogOpen, setJpoStdDialogOpen] = useState(false);
  const [jpoStdDateId, setJpoStdDateId] = useState<string>('');
  const [jpoStdName, setJpoStdName] = useState<string>('');
  const [showExecutions, setShowExecutions] = useState(false);
  const [selectedSystemWorkflow, setSelectedSystemWorkflow] = useState<SystemWorkflow | null>(null);
  const [editingTemplateId, setEditingTemplateId] = useState<string | null>(null);
  const [editedSubject, setEditedSubject] = useState('');
  const [editedHtmlContent, setEditedHtmlContent] = useState('');
  const [newWorkflow, setNewWorkflow] = useState({
    name: '',
    description: '',
    trigger_type: 'brochure',
    trigger_program: '',
  });
  
  // Execution filters
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [workflowFilter, setWorkflowFilter] = useState<string>('all');
  const [dateFilter, setDateFilter] = useState<string>('all');

  // Fetch system email templates
  const { data: systemTemplates, isLoading: templatesLoading } = useQuery({
    queryKey: ['system-email-templates'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('email_templates')
        .select('*')
        .eq('category', 'system')
        .order('name');
      
      if (error) throw error;
      return data as EmailTemplate[];
    },
  });

  const { data: workflows, isLoading } = useQuery({
    queryKey: ['email-workflows'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('email_workflows')
        .select('*')
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return data as Workflow[];
    },
  });

  const { data: executionCounts } = useQuery({
    queryKey: ['workflow-execution-counts'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('email_workflow_executions')
        .select('workflow_id, status')
        .in('status', ['running', 'waiting']);
      
      if (error) throw error;
      
      const counts: Record<string, number> = {};
      data.forEach(exec => {
        counts[exec.workflow_id] = (counts[exec.workflow_id] || 0) + 1;
      });
      return counts;
    },
  });

  const { data: executions, isLoading: executionsLoading } = useQuery({
    queryKey: ['workflow-executions', statusFilter, workflowFilter, dateFilter],
    enabled: showExecutions,
    queryFn: async () => {
      let query = supabase
        .from('email_workflow_executions')
        .select(`
          *,
          contact:contacts(first_name, last_name, email),
          workflow:email_workflows(name)
        `)
        .order('started_at', { ascending: false })
        .limit(100);
      
      // Status filter
      if (statusFilter !== 'all') {
        query = query.eq('status', statusFilter);
      }
      
      // Workflow filter
      if (workflowFilter !== 'all') {
        query = query.eq('workflow_id', workflowFilter);
      }
      
      // Date filter
      if (dateFilter !== 'all') {
        const now = new Date();
        let fromDate: Date;
        
        switch (dateFilter) {
          case 'today':
            fromDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
            break;
          case 'week':
            fromDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
            break;
          case 'month':
            fromDate = new Date(now.getFullYear(), now.getMonth(), 1);
            break;
          default:
            fromDate = new Date(0);
        }
        query = query.gte('started_at', fromDate.toISOString());
      }
      
      const { data, error } = await query;
      if (error) throw error;
      return data as unknown as WorkflowExecution[];
    },
  });

  const { data: errorCount } = useQuery({
    queryKey: ['workflow-error-count'],
    queryFn: async () => {
      const { count, error } = await supabase
        .from('email_workflow_executions')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'error');
      
      if (error) throw error;
      return count || 0;
    },
  });

  // Statistics query
  const { data: stats } = useQuery({
    queryKey: ['workflow-execution-stats'],
    enabled: showExecutions,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('email_workflow_executions')
        .select('status, started_at, completed_at');
      
      if (error) throw error;
      
      const total = data.length;
      const completed = data.filter(e => e.status === 'completed').length;
      const errors = data.filter(e => e.status === 'error').length;
      const running = data.filter(e => e.status === 'running').length;
      const waiting = data.filter(e => e.status === 'waiting').length;
      
      // Calculate average completion time
      const completedWithTime = data.filter(e => e.completed_at && e.started_at);
      let avgTimeMs = 0;
      if (completedWithTime.length > 0) {
        const totalTime = completedWithTime.reduce((acc, e) => {
          return acc + (new Date(e.completed_at!).getTime() - new Date(e.started_at).getTime());
        }, 0);
        avgTimeMs = totalTime / completedWithTime.length;
      }
      
      // Format average time
      let avgTimeStr = '-';
      if (avgTimeMs > 0) {
        const hours = Math.floor(avgTimeMs / (1000 * 60 * 60));
        const minutes = Math.floor((avgTimeMs % (1000 * 60 * 60)) / (1000 * 60));
        if (hours > 0) {
          avgTimeStr = `${hours}h ${minutes}min`;
        } else if (minutes > 0) {
          avgTimeStr = `${minutes}min`;
        } else {
          avgTimeStr = '< 1min';
        }
      }
      
      const successRate = total > 0 ? Math.round((completed / total) * 100) : 0;
      const errorRate = total > 0 ? Math.round((errors / total) * 100) : 0;
      
      return {
        total,
        completed,
        errors,
        running,
        waiting,
        successRate,
        errorRate,
        avgTimeStr,
      };
    },
  });

  // Email stats for system workflows
  const { data: emailStats } = useQuery({
    queryKey: ['email-stats-by-type'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('email_events')
        .select('email_type, status')
        .in('email_type', ['brochure', 'jpo', 'contact_confirmation']);
      
      if (error) throw error;
      
      const stats: Record<string, { sent: number; total: number }> = {};
      data.forEach(event => {
        const type = event.email_type === 'contact_confirmation' ? 'contact' : event.email_type;
        if (!stats[type]) {
          stats[type] = { sent: 0, total: 0 };
        }
        stats[type].total++;
        if (event.status === 'sent' || event.status === 'delivered') {
          stats[type].sent++;
        }
      });
      
      return stats;
    },
  });

  const toggleActiveMutation = useMutation({
    mutationFn: async ({ id, is_active }: { id: string; is_active: boolean }) => {
      const { error } = await supabase
        .from('email_workflows')
        .update({ is_active })
        .eq('id', id);
      
      if (error) throw error;

      // Si on active un workflow ciblant une JPO précise, on enrôle les inscrits actuels
      if (is_active) {
        const wf = workflows?.find((w) => w.id === id);
        if (wf?.trigger_type === 'jpo_date') {
          const { data, error: invokeError } = await supabase.functions.invoke('start-jpo-date-workflow', {
            body: { workflow_id: id },
          });
          if (invokeError) {
            toast.error(`Workflow activé, mais enrôlement échoué : ${invokeError.message}`);
          } else if (data?.created != null) {
            toast.success(`${data.created} inscrits enrôlés (${data.skipped || 0} déjà présents)`);
          }
        }
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['email-workflows'] });

      toast.success('Workflow mis à jour');
    },
    onError: () => {
      toast.error('Erreur lors de la mise à jour');
    },
  });

  const createMutation = useMutation({
    mutationFn: async (workflow: typeof newWorkflow) => {
      const { data, error } = await supabase
        .from('email_workflows')
        .insert([{
          name: workflow.name,
          description: workflow.description || null,
          trigger_type: workflow.trigger_type,
          trigger_program: workflow.trigger_program && workflow.trigger_program !== 'all' ? workflow.trigger_program : null,
        }])
        .select()
        .single();
      
      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['email-workflows'] });
      toast.success('Workflow créé');
      setCreateDialogOpen(false);
      setNewWorkflow({ name: '', description: '', trigger_type: 'brochure', trigger_program: '' });
      navigate(`/admin/workflows/${data.id}`);
    },
    onError: () => {
      toast.error('Erreur lors de la création');
    },
  });

  // Active future JPO dates (for the "standard JPO workflow" shortcut)
  const { data: jpoDates } = useQuery({
    queryKey: ['jpo-dates-for-workflow-shortcut'],
    queryFn: async () => {
      const today = new Date().toISOString().slice(0, 10);
      const { data, error } = await supabase
        .from('jpo_dates')
        .select('id, date_evenement, event_type')
        .eq('is_active', true)
        .eq('event_type', 'jpo')
        .gte('date_evenement', today)
        .order('date_evenement', { ascending: true });
      if (error) throw error;
      return data as Array<{ id: string; date_evenement: string; event_type: string }>;
    },
  });

  const createJpoStandardMutation = useMutation({
    mutationFn: async ({ jpoDateId, name }: { jpoDateId: string; name: string }) => {
      const jpo = jpoDates?.find((j) => j.id === jpoDateId);
      const dateLabel = jpo
        ? new Date(jpo.date_evenement).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })
        : '';
      const finalName = name?.trim() || `Séquence JPO ${dateLabel}`;

      // 1. Create workflow
      const { data: wf, error: wfErr } = await supabase
        .from('email_workflows')
        .insert([{
          name: finalName,
          description: `Séquence automatique J-10 / J-1 / J+3 pour la JPO du ${dateLabel}`,
          trigger_type: 'jpo_date',
          trigger_jpo_date_id: jpoDateId,
        }])
        .select()
        .single();
      if (wfErr) throw wfErr;

      // 2. Build nodes (trigger → delay J-10 → email → delay J-1 → email → delay J+3 → email)
      const steps: Array<{ node_type: string; node_data: Record<string, unknown> }> = [
        { node_type: 'trigger', node_data: { trigger_type: 'jpo_date', trigger_jpo_date_id: jpoDateId, label: 'Inscrits à la JPO' } },
        { node_type: 'delay', node_data: { delay_mode: 'before_event', days_before_event: 10, label: 'J-10 avant JPO' } },
        { node_type: 'action', node_data: { action_type: 'send_email', label: 'Email infos pratiques (J-10)' } },
        { node_type: 'delay', node_data: { delay_mode: 'before_event', days_before_event: 1, label: 'J-1 avant JPO' } },
        { node_type: 'action', node_data: { action_type: 'send_email', label: 'Email rappel (J-1)' } },
        { node_type: 'delay', node_data: { delay_mode: 'after_event', days_after_event: 3, label: 'J+3 après JPO' } },
        { node_type: 'action', node_data: { action_type: 'send_email', label: 'Email remerciement (J+3)' } },
      ];

      // Insert sequentially to chain parent_node_id
      let parentId: string | null = null;
      for (let i = 0; i < steps.length; i++) {
        const s = steps[i];
        const { data: node, error: nErr } = await supabase
          .from('email_workflow_nodes')
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          .insert([{
            workflow_id: wf.id,
            node_type: s.node_type,
            node_data: s.node_data,
            position_x: 250,
            position_y: 80 + i * 140,
            parent_node_id: parentId,
            branch_type: null,
            sort_order: i,
          } as any])
          .select()
          .single();
        if (nErr) throw nErr;
        parentId = node.id;
      }

      return wf;
    },
    onSuccess: (wf) => {
      queryClient.invalidateQueries({ queryKey: ['email-workflows'] });
      toast.success('Workflow JPO standard créé');
      setJpoStdDialogOpen(false);
      setJpoStdDateId('');
      setJpoStdName('');
      navigate(`/admin/workflows/${wf.id}`);
    },
    onError: (e) => {
      const msg = e instanceof Error ? e.message : String(e);
      toast.error(`Erreur création : ${msg}`);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('email_workflows')
        .delete()
        .eq('id', id);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['email-workflows'] });
      toast.success('Workflow supprimé');
    },
    onError: () => {
      toast.error('Erreur lors de la suppression');
    },
  });

  const retryExecutionMutation = useMutation({
    mutationFn: async (executionId: string) => {
      // Reset the execution status to running
      const { data: execution, error: fetchError } = await supabase
        .from('email_workflow_executions')
        .select('workflow_id, contact_id, current_node_id')
        .eq('id', executionId)
        .single();
      
      if (fetchError) throw fetchError;

      // Get the first node of the workflow to restart from beginning
      const { data: firstNode, error: nodeError } = await supabase
        .from('email_workflow_nodes')
        .select('id')
        .eq('workflow_id', execution.workflow_id)
        .is('parent_node_id', null)
        .order('sort_order', { ascending: true })
        .limit(1)
        .single();

      if (nodeError) throw nodeError;

      // Update execution to restart
      const { error: updateError } = await supabase
        .from('email_workflow_executions')
        .update({
          status: 'running',
          error_message: null,
          current_node_id: firstNode.id,
          next_execution_at: new Date().toISOString(),
        })
        .eq('id', executionId);

      if (updateError) throw updateError;

      // Call the edge function to process immediately
      await supabase.functions.invoke('execute-workflow-step', {
        body: { executionId },
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workflow-executions'] });
      queryClient.invalidateQueries({ queryKey: ['workflow-execution-stats'] });
      toast.success('Exécution relancée');
    },
    onError: (error) => {
      console.error('Retry error:', error);
      toast.error('Erreur lors de la relance');
    },
  });

  const retryAllErrorsMutation = useMutation({
    mutationFn: async () => {
      // Get all executions in error state
      const { data: errorExecutions, error: fetchError } = await supabase
        .from('email_workflow_executions')
        .select('id, workflow_id')
        .eq('status', 'error');

      if (fetchError) throw fetchError;
      if (!errorExecutions || errorExecutions.length === 0) {
        throw new Error('Aucune exécution en erreur');
      }

      let successCount = 0;
      let failCount = 0;

      for (const exec of errorExecutions) {
        try {
          // Get the first node of the workflow
          const { data: firstNode, error: nodeError } = await supabase
            .from('email_workflow_nodes')
            .select('id')
            .eq('workflow_id', exec.workflow_id)
            .is('parent_node_id', null)
            .order('sort_order', { ascending: true })
            .limit(1)
            .single();

          if (nodeError) {
            failCount++;
            continue;
          }

          // Update execution to restart
          const { error: updateError } = await supabase
            .from('email_workflow_executions')
            .update({
              status: 'running',
              error_message: null,
              current_node_id: firstNode.id,
              next_execution_at: new Date().toISOString(),
            })
            .eq('id', exec.id);

          if (updateError) {
            failCount++;
            continue;
          }

          // Call the edge function
          await supabase.functions.invoke('execute-workflow-step', {
            body: { executionId: exec.id },
          });

          successCount++;
        } catch {
          failCount++;
        }
      }

      return { successCount, failCount, total: errorExecutions.length };
    },
    onSuccess: ({ successCount, failCount }) => {
      queryClient.invalidateQueries({ queryKey: ['workflow-executions'] });
      queryClient.invalidateQueries({ queryKey: ['workflow-execution-stats'] });
      if (failCount === 0) {
        toast.success(`${successCount} exécution${successCount > 1 ? 's' : ''} relancée${successCount > 1 ? 's' : ''}`);
      } else {
        toast.warning(`${successCount} relancée${successCount > 1 ? 's' : ''}, ${failCount} échouée${failCount > 1 ? 's' : ''}`);
      }
    },
    onError: (error: Error) => {
      console.error('Retry all error:', error);
      toast.error(error.message || 'Erreur lors de la relance');
    },
  });

  // Mutation to save email template
  const saveTemplateMutation = useMutation({
    mutationFn: async ({ id, subject, html_content }: { id: string; subject: string; html_content: string }) => {
      const { error } = await supabase
        .from('email_templates')
        .update({ subject, html_content, updated_at: new Date().toISOString() })
        .eq('id', id);
      
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['system-email-templates'] });
      toast.success('Template sauvegardé');
      setEditingTemplateId(null);
    },
    onError: () => {
      toast.error('Erreur lors de la sauvegarde');
    },
  });

  const startEditingTemplate = (template: EmailTemplate) => {
    setEditingTemplateId(template.id);
    setEditedSubject(template.subject);
    setEditedHtmlContent(template.html_content);
  };

  const cancelEditingTemplate = () => {
    setEditingTemplateId(null);
    setEditedSubject('');
    setEditedHtmlContent('');
  };

  const handleSaveTemplate = () => {
    if (!editingTemplateId) return;
    saveTemplateMutation.mutate({
      id: editingTemplateId,
      subject: editedSubject,
      html_content: editedHtmlContent,
    });
  };

  const handleCreate = () => {
    if (!newWorkflow.name.trim()) {
      toast.error('Le nom est requis');
      return;
    }
    createMutation.mutate(newWorkflow);
  };

  return (
    <WorkflowsContainer embedded={embedded}>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-auto">
            <TabsList className="bg-[hsl(220,20%,16%)]">
              <TabsTrigger value="workflows" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                <GitBranch className="h-4 w-4 mr-2" />
                Workflows
              </TabsTrigger>
              <TabsTrigger value="executions" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                <Play className="h-4 w-4 mr-2" />
                Exécutions
                {(errorCount ?? 0) > 0 && (
                  <Badge variant="destructive" className="ml-2">{errorCount}</Badge>
                )}
              </TabsTrigger>
              <TabsTrigger value="templates" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground">
                <Mail className="h-4 w-4 mr-2" />
                Templates
              </TabsTrigger>
            </TabsList>
          </Tabs>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setJpoStdDialogOpen(true)}>
              <Calendar className="h-4 w-4 mr-2" />
              Workflow JPO standard
            </Button>
            <Button onClick={() => setCreateDialogOpen(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Créer un workflow
            </Button>
          </div>
        </div>

        {/* Workflows Tab */}
        {activeTab === 'workflows' && (
          <div className="space-y-8">
            {/* System Workflows Section */}
            <div>
              <div className="flex items-center gap-2 mb-4">
                <Settings className="h-5 w-5 text-primary" />
                <h2 className="text-lg font-semibold text-foreground">Workflows système</h2>
                <Badge variant="outline" className="ml-2">Automatiques</Badge>
              </div>
              <p className="text-sm text-muted-foreground mb-4">
                Ces workflows sont déclenchés automatiquement par les actions utilisateurs sur le site.
              </p>
              <div className="grid gap-4 md:grid-cols-3">
                {SYSTEM_WORKFLOWS.map((sysWorkflow) => {
                  const Icon = sysWorkflow.icon;
                  const stats = emailStats?.[sysWorkflow.trigger_type];
                  
                  return (
                    <Card 
                      key={sysWorkflow.id}
                      className="bg-[hsl(220,20%,12%)] border-[hsl(220,20%,18%)] hover:border-primary/50 transition-colors cursor-pointer"
                      onClick={() => setSelectedSystemWorkflow(sysWorkflow)}
                    >
                      <CardContent className="p-5">
                        <div className="flex items-start justify-between mb-4">
                          <div className="h-12 w-12 rounded-xl bg-primary/20 flex items-center justify-center">
                            <Icon className="h-6 w-6 text-primary" />
                          </div>
                          <Badge variant="default" className="bg-green-500/20 text-green-400 border-green-500/30">
                            Actif
                          </Badge>
                        </div>
                        <h3 className="font-semibold text-foreground mb-1">{sysWorkflow.name}</h3>
                        <p className="text-sm text-muted-foreground mb-3">{sysWorkflow.description}</p>
                        
                        <div className="pt-3 border-t border-[hsl(220,20%,20%)]">
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-muted-foreground">Emails envoyés</span>
                            <span className="font-medium text-foreground">{stats?.sent || 0}</span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </div>

            {/* Custom Workflows Section */}
            <div>
              <div className="flex items-center gap-2 mb-4">
                <GitBranch className="h-5 w-5 text-primary" />
                <h2 className="text-lg font-semibold text-foreground">Workflows personnalisés</h2>
              </div>
              <p className="text-sm text-muted-foreground mb-4">
                Créez des séquences d'emails automatisées avec des délais et conditions.
              </p>
              
              {isLoading ? (
                <div className="flex justify-center py-12">
                  <div className="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full" />
                </div>
              ) : workflows?.length === 0 ? (
                <Card className="bg-[hsl(220,20%,12%)] border-[hsl(220,20%,18%)]">
                  <CardContent className="flex flex-col items-center justify-center py-12">
                    <GitBranch className="h-12 w-12 text-muted-foreground mb-4" />
                    <h3 className="text-lg font-medium text-foreground mb-2">Aucun workflow personnalisé</h3>
                    <p className="text-muted-foreground text-center mb-4">
                      Créez des séquences de relance automatisées
                    </p>
                    <Button onClick={() => setCreateDialogOpen(true)}>
                      <Plus className="h-4 w-4 mr-2" />
                      Créer un workflow
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                <div className="grid gap-4">
                  {workflows?.map((workflow) => {
                    const TriggerIcon = triggerIcons[workflow.trigger_type] || Mail;
                    const activeContacts = executionCounts?.[workflow.id] || 0;
                    
                    return (
                      <Card 
                        key={workflow.id} 
                        className="bg-[hsl(220,20%,12%)] border-[hsl(220,20%,18%)] hover:border-[hsl(220,20%,25%)] transition-colors"
                      >
                        <CardContent className="p-6">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                              <div className={`h-12 w-12 rounded-xl flex items-center justify-center ${
                                workflow.is_active 
                                  ? 'bg-primary/20 text-primary' 
                                  : 'bg-muted/20 text-muted-foreground'
                              }`}>
                                <GitBranch className="h-6 w-6" />
                              </div>
                              <div>
                                <div className="flex items-center gap-3">
                                  <h3 className="text-lg font-semibold text-foreground">
                                    {workflow.name}
                                  </h3>
                                  <Badge variant={workflow.is_active ? 'default' : 'secondary'}>
                                    {workflow.is_active ? 'Actif' : 'Inactif'}
                                  </Badge>
                                </div>
                                {workflow.description && (
                                  <p className="text-sm text-muted-foreground mt-1">
                                    {workflow.description}
                                  </p>
                                )}
                                <div className="flex items-center gap-4 mt-2">
                                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                    <TriggerIcon className="h-3.5 w-3.5" />
                                    {triggerLabels[workflow.trigger_type] || workflow.trigger_type}
                                    {workflow.trigger_program && (
                                      <span className="text-primary ml-1">
                                        ({programLabels[workflow.trigger_program] || workflow.trigger_program})
                                      </span>
                                    )}
                                  </div>
                                  {activeContacts > 0 && (
                                    <div className="flex items-center gap-1.5 text-xs text-primary">
                                      <Users className="h-3.5 w-3.5" />
                                      {activeContacts} contact{activeContacts > 1 ? 's' : ''} en cours
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                            
                            <div className="flex items-center gap-3">
                              <Switch
                                checked={workflow.is_active}
                                onCheckedChange={(checked) => 
                                  toggleActiveMutation.mutate({ id: workflow.id, is_active: checked })
                                }
                              />
                              <Link to={`/admin/workflows/${workflow.id}`}>
                                <Button variant="outline" size="sm" className="border-[hsl(220,20%,25%)]">
                                  <Edit className="h-4 w-4 mr-2" />
                                  Éditer
                                </Button>
                              </Link>
                              <Button 
                                variant="ghost" 
                                size="icon"
                                className="text-muted-foreground hover:text-destructive"
                                onClick={() => {
                                  if (confirm('Supprimer ce workflow ?')) {
                                    deleteMutation.mutate(workflow.id);
                                  }
                                }}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Executions Tab */}
        {activeTab === 'executions' && (
          <Card className="bg-[hsl(220,20%,12%)] border-[hsl(220,20%,18%)]">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="flex items-center gap-2">
                  <Play className="h-5 w-5" />
                  Suivi des exécutions
                </CardTitle>
                <CardDescription>
                  {executions?.length || 0} exécution{(executions?.length || 0) > 1 ? 's' : ''} trouvée{(executions?.length || 0) > 1 ? 's' : ''}
                </CardDescription>
              </div>
              {stats && stats.errors > 0 && (
                <Button
                  variant="outline"
                  size="sm"
                  className="border-destructive/50 text-destructive hover:bg-destructive/10"
                  onClick={() => retryAllErrorsMutation.mutate()}
                  disabled={retryAllErrorsMutation.isPending}
                >
                  <RefreshCw className={`h-4 w-4 mr-2 ${retryAllErrorsMutation.isPending ? 'animate-spin' : ''}`} />
                  {retryAllErrorsMutation.isPending ? 'Relance en cours...' : `Relancer les ${stats.errors} erreur${stats.errors > 1 ? 's' : ''}`}
                </Button>
              )}
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Stats */}
              {stats && (
                <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                  <div className="p-3 bg-[hsl(220,20%,16%)] rounded-lg border border-[hsl(220,20%,25%)]">
                    <div className="flex items-center gap-2 text-muted-foreground text-xs mb-1">
                      <TrendingUp className="h-3.5 w-3.5" />
                      Total
                    </div>
                    <div className="text-xl font-semibold">{stats.total}</div>
                  </div>
                  <div className="p-3 bg-green-500/10 rounded-lg border border-green-500/30">
                    <div className="flex items-center gap-2 text-green-400 text-xs mb-1">
                      <CheckCircle className="h-3.5 w-3.5" />
                      Taux de réussite
                    </div>
                    <div className="text-xl font-semibold text-green-400">{stats.successRate}%</div>
                    <div className="text-xs text-muted-foreground">{stats.completed} terminé{stats.completed > 1 ? 's' : ''}</div>
                  </div>
                  <div className="p-3 bg-destructive/10 rounded-lg border border-destructive/30">
                    <div className="flex items-center gap-2 text-destructive text-xs mb-1">
                      <AlertCircle className="h-3.5 w-3.5" />
                      Taux d'erreur
                    </div>
                    <div className="text-xl font-semibold text-destructive">{stats.errorRate}%</div>
                    <div className="text-xs text-muted-foreground">{stats.errors} erreur{stats.errors > 1 ? 's' : ''}</div>
                  </div>
                  <div className="p-3 bg-primary/10 rounded-lg border border-primary/30">
                    <div className="flex items-center gap-2 text-primary text-xs mb-1">
                      <Play className="h-3.5 w-3.5" />
                      En cours
                    </div>
                    <div className="text-xl font-semibold text-primary">{stats.running + stats.waiting}</div>
                    <div className="text-xs text-muted-foreground">{stats.running} actif, {stats.waiting} en attente</div>
                  </div>
                  <div className="p-3 bg-[hsl(220,20%,16%)] rounded-lg border border-[hsl(220,20%,25%)]">
                    <div className="flex items-center gap-2 text-muted-foreground text-xs mb-1">
                      <Clock className="h-3.5 w-3.5" />
                      Temps moyen
                    </div>
                    <div className="text-xl font-semibold">{stats.avgTimeStr}</div>
                  </div>
                </div>
              )}

              {/* Filters */}
              <div className="flex flex-wrap gap-3 p-3 bg-[hsl(220,20%,16%)] rounded-lg border border-[hsl(220,20%,25%)]">
                <div className="flex items-center gap-2">
                  <Label className="text-xs text-muted-foreground whitespace-nowrap">Statut</Label>
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-[130px] h-8 text-sm bg-[hsl(220,20%,12%)] border-[hsl(220,20%,25%)]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Tous</SelectItem>
                      <SelectItem value="running">En cours</SelectItem>
                      <SelectItem value="waiting">En attente</SelectItem>
                      <SelectItem value="completed">Terminé</SelectItem>
                      <SelectItem value="error">Erreur</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="flex items-center gap-2">
                  <Label className="text-xs text-muted-foreground whitespace-nowrap">Workflow</Label>
                  <Select value={workflowFilter} onValueChange={setWorkflowFilter}>
                    <SelectTrigger className="w-[180px] h-8 text-sm bg-[hsl(220,20%,12%)] border-[hsl(220,20%,25%)]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Tous les workflows</SelectItem>
                      {workflows?.map((w) => (
                        <SelectItem key={w.id} value={w.id}>{w.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="flex items-center gap-2">
                  <Label className="text-xs text-muted-foreground whitespace-nowrap">Période</Label>
                  <Select value={dateFilter} onValueChange={setDateFilter}>
                    <SelectTrigger className="w-[130px] h-8 text-sm bg-[hsl(220,20%,12%)] border-[hsl(220,20%,25%)]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">Toutes</SelectItem>
                      <SelectItem value="today">Aujourd'hui</SelectItem>
                      <SelectItem value="week">7 derniers jours</SelectItem>
                      <SelectItem value="month">Ce mois</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                {(statusFilter !== 'all' || workflowFilter !== 'all' || dateFilter !== 'all') && (
                  <Button 
                    variant="ghost" 
                    size="sm"
                    className="h-8 text-xs"
                    onClick={() => {
                      setStatusFilter('all');
                      setWorkflowFilter('all');
                      setDateFilter('all');
                    }}
                  >
                    Réinitialiser
                  </Button>
                )}
              </div>

              {executionsLoading || !executions ? (
                <div className="flex justify-center py-8">
                  <div className="animate-spin h-6 w-6 border-2 border-primary border-t-transparent rounded-full" />
                </div>
              ) : executions?.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">Aucune exécution trouvée</p>
              ) : (
                <div className="space-y-2">
                  {executions?.map((exec) => (
                    <div 
                      key={exec.id} 
                      className={`p-4 rounded-lg border ${
                        exec.status === 'error' 
                          ? 'bg-destructive/10 border-destructive/30' 
                          : exec.status === 'completed'
                          ? 'bg-green-500/10 border-green-500/30'
                          : 'bg-[hsl(220,20%,16%)] border-[hsl(220,20%,25%)]'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <Badge variant={
                            exec.status === 'error' ? 'destructive' :
                            exec.status === 'completed' ? 'default' :
                            exec.status === 'running' ? 'secondary' : 'outline'
                          }>
                            {exec.status === 'running' ? 'En cours' :
                             exec.status === 'waiting' ? 'En attente' :
                             exec.status === 'completed' ? 'Terminé' :
                             exec.status === 'error' ? 'Erreur' : exec.status}
                          </Badge>
                          <span className="font-medium text-foreground">
                            {exec.workflow?.name || 'Workflow supprimé'}
                          </span>
                        </div>
                        <div className="flex items-center gap-3">
                          {exec.status === 'error' && (
                            <Button
                              variant="outline"
                              size="sm"
                              className="border-destructive/50 text-destructive hover:bg-destructive/10"
                              onClick={() => retryExecutionMutation.mutate(exec.id)}
                              disabled={retryExecutionMutation.isPending}
                            >
                              <RefreshCw className={`h-3.5 w-3.5 mr-1.5 ${retryExecutionMutation.isPending ? 'animate-spin' : ''}`} />
                              Relancer
                            </Button>
                          )}
                          <span className="text-xs text-muted-foreground">
                            {new Date(exec.started_at).toLocaleString('fr-FR')}
                          </span>
                        </div>
                      </div>
                      <div className="mt-2 flex items-center gap-4">
                        <span className="text-sm text-muted-foreground">
                          {exec.contact?.first_name} {exec.contact?.last_name}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {exec.contact?.email}
                        </span>
                      </div>
                      {exec.error_message && (
                        <div className="mt-2 p-2 bg-destructive/20 rounded text-sm text-destructive">
                          {exec.error_message}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Templates Tab */}
        {activeTab === 'templates' && (
          <div className="space-y-6">
            <Card className="bg-[hsl(220,20%,12%)] border-[hsl(220,20%,18%)]">
              <CardContent className="p-4">
                <p className="text-sm text-muted-foreground">
                  <strong className="text-foreground">Variables disponibles :</strong>{' '}
                  <code className="px-1 py-0.5 bg-muted/30 rounded text-xs">{'{{firstName}}'}</code>,{' '}
                  <code className="px-1 py-0.5 bg-muted/30 rounded text-xs">{'{{lastName}}'}</code>,{' '}
                  <code className="px-1 py-0.5 bg-muted/30 rounded text-xs">{'{{email}}'}</code>,{' '}
                  <code className="px-1 py-0.5 bg-muted/30 rounded text-xs">{'{{program}}'}</code>,{' '}
                  <code className="px-1 py-0.5 bg-muted/30 rounded text-xs">{'{{eventDate}}'}</code>,{' '}
                  <code className="px-1 py-0.5 bg-muted/30 rounded text-xs">{'{{civilite}}'}</code>,{' '}
                  <code className="px-1 py-0.5 bg-muted/30 rounded text-xs">{'{{message}}'}</code>
                </p>
              </CardContent>
            </Card>

            <div className="space-y-4">
              <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
                <Mail className="h-5 w-5 text-primary" />
                Templates des workflows système
              </h2>
              
              {templatesLoading ? (
                <div className="flex justify-center py-8">
                  <div className="animate-spin h-6 w-6 border-2 border-primary border-t-transparent rounded-full" />
                </div>
              ) : (
                <div className="space-y-4">
                  {systemTemplates?.map((template) => {
                    const sysWorkflow = SYSTEM_WORKFLOWS.find(sw => sw.templateName === template.name);
                    const Icon = sysWorkflow?.icon || Mail;
                    const isEditing = editingTemplateId === template.id;
                    
                    return (
                      <Card 
                        key={template.id}
                        className="bg-[hsl(220,20%,12%)] border-[hsl(220,20%,18%)]"
                      >
                        <CardHeader className="pb-3">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className="h-10 w-10 rounded-lg bg-primary/20 flex items-center justify-center">
                                <Icon className="h-5 w-5 text-primary" />
                              </div>
                              <div>
                                <CardTitle className="text-base">{template.name}</CardTitle>
                                <CardDescription className="text-xs">
                                  Dernière modification : {new Date(template.updated_at).toLocaleDateString('fr-FR')}
                                </CardDescription>
                              </div>
                            </div>
                            {!isEditing ? (
                              <Button 
                                variant="outline" 
                                size="sm" 
                                className="border-[hsl(220,20%,25%)]"
                                onClick={() => startEditingTemplate(template)}
                              >
                                <Edit className="h-4 w-4 mr-2" />
                                Modifier
                              </Button>
                            ) : (
                              <div className="flex gap-2">
                                <Button 
                                  variant="ghost" 
                                  size="sm"
                                  onClick={cancelEditingTemplate}
                                >
                                  <X className="h-4 w-4 mr-1" />
                                  Annuler
                                </Button>
                                <Button 
                                  size="sm"
                                  onClick={handleSaveTemplate}
                                  disabled={saveTemplateMutation.isPending}
                                >
                                  <Save className="h-4 w-4 mr-2" />
                                  {saveTemplateMutation.isPending ? 'Sauvegarde...' : 'Sauvegarder'}
                                </Button>
                              </div>
                            )}
                          </div>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          {isEditing ? (
                            <>
                              <div className="space-y-2">
                                <Label className="text-sm font-medium">Sujet de l'email</Label>
                                <Input
                                  value={editedSubject}
                                  onChange={(e) => setEditedSubject(e.target.value)}
                                  className="bg-[hsl(220,20%,16%)] border-[hsl(220,20%,25%)]"
                                />
                              </div>
                              <div className="space-y-2">
                                <Label className="text-sm font-medium">Contenu HTML</Label>
                                <Textarea
                                  value={editedHtmlContent}
                                  onChange={(e) => setEditedHtmlContent(e.target.value)}
                                  className="bg-[hsl(220,20%,16%)] border-[hsl(220,20%,25%)] min-h-[300px] font-mono text-xs"
                                />
                              </div>
                            </>
                          ) : (
                            <>
                              <div className="p-3 bg-[hsl(220,20%,16%)] rounded-lg border border-[hsl(220,20%,25%)]">
                                <Label className="text-xs text-muted-foreground">Sujet</Label>
                                <p className="text-sm font-medium mt-1">{template.subject}</p>
                              </div>
                              <div className="space-y-2">
                                <Label className="text-xs text-muted-foreground">Aperçu du contenu</Label>
                                <div className="p-4 bg-white rounded-lg border border-[hsl(220,20%,25%)] max-h-[200px] overflow-auto">
                                  <div 
                                    className="text-sm text-gray-800"
                                    dangerouslySetInnerHTML={{ __html: template.html_content }}
                                  />
                                </div>
                              </div>
                            </>
                          )}
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="pt-4">
              <Link to="/admin/email-templates">
                <Button variant="outline" className="border-[hsl(220,20%,25%)]">
                  <Mail className="h-4 w-4 mr-2" />
                  Gérer les templates personnalisés
                </Button>
              </Link>
            </div>
          </div>
        )}
      </div>

      {/* System Workflow Detail Sheet */}
      <Sheet open={!!selectedSystemWorkflow} onOpenChange={() => setSelectedSystemWorkflow(null)}>
        <SheetContent className="bg-[hsl(220,20%,12%)] border-l-[hsl(220,20%,18%)] w-full sm:max-w-xl">
          {selectedSystemWorkflow && (
            <>
              <SheetHeader>
                <SheetTitle className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-lg bg-primary/20 flex items-center justify-center">
                    <selectedSystemWorkflow.icon className="h-5 w-5 text-primary" />
                  </div>
                  {selectedSystemWorkflow.name}
                </SheetTitle>
                <SheetDescription>
                  {selectedSystemWorkflow.description}
                </SheetDescription>
              </SheetHeader>
              
              <div className="space-y-6 py-6">
                <div className="space-y-4">
                  <h3 className="font-medium text-foreground">Détails du workflow</h3>
                  
                  <div className="space-y-3">
                    <div className="flex justify-between p-3 bg-[hsl(220,20%,16%)] rounded-lg">
                      <span className="text-sm text-muted-foreground">Déclencheur</span>
                      <span className="text-sm font-medium">{triggerLabels[selectedSystemWorkflow.trigger_type]}</span>
                    </div>
                    <div className="flex justify-between p-3 bg-[hsl(220,20%,16%)] rounded-lg">
                      <span className="text-sm text-muted-foreground">Statut</span>
                      <Badge variant="default" className="bg-green-500/20 text-green-400 border-green-500/30">
                        Toujours actif
                      </Badge>
                    </div>
                    <div className="flex justify-between p-3 bg-[hsl(220,20%,16%)] rounded-lg">
                      <span className="text-sm text-muted-foreground">Emails envoyés</span>
                      <span className="text-sm font-medium">{emailStats?.[selectedSystemWorkflow.trigger_type]?.sent || 0}</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <h3 className="font-medium text-foreground">Email envoyé</h3>
                  <div className="p-4 bg-[hsl(220,20%,16%)] rounded-lg border border-[hsl(220,20%,25%)] space-y-3">
                    <div>
                      <Label className="text-xs text-muted-foreground">Sujet</Label>
                      <p className="text-sm font-medium">{selectedSystemWorkflow.emailSubject}</p>
                    </div>
                    <div>
                      <Label className="text-xs text-muted-foreground">Description</Label>
                      <p className="text-sm">{selectedSystemWorkflow.emailDescription}</p>
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-amber-500/10 border border-amber-500/30 rounded-lg">
                  <p className="text-sm text-amber-400">
                    <strong>Note :</strong> Ce workflow système ne peut pas être désactivé. 
                    Pour modifier le template de l'email, contactez l'équipe technique.
                  </p>
                </div>
              </div>

              <SheetFooter>
                <Button variant="outline" onClick={() => setSelectedSystemWorkflow(null)} className="border-[hsl(220,20%,25%)]">
                  Fermer
                </Button>
              </SheetFooter>
            </>
          )}
        </SheetContent>
      </Sheet>

      {/* JPO Standard Workflow Dialog */}
      <Dialog open={jpoStdDialogOpen} onOpenChange={setJpoStdDialogOpen}>
        <DialogContent className="bg-[hsl(220,20%,12%)] border-[hsl(220,20%,18%)] text-foreground">
          <DialogHeader>
            <DialogTitle className="text-foreground">Workflow JPO standard</DialogTitle>
            <DialogDescription className="text-muted-foreground">
              Crée automatiquement une séquence J-10 / J-1 / J+3 pour les inscrits d'une JPO précise. Tu pourras ensuite choisir les templates d'email.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label className="text-foreground">JPO ciblée</Label>
              <Select value={jpoStdDateId} onValueChange={setJpoStdDateId}>
                <SelectTrigger className="bg-[hsl(220,20%,16%)] border-[hsl(220,20%,25%)]">
                  <SelectValue placeholder="Sélectionner une JPO active à venir" />
                </SelectTrigger>
                <SelectContent>
                  {(jpoDates ?? []).map((j) => (
                    <SelectItem key={j.id} value={j.id}>
                      {new Date(j.date_evenement).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                    </SelectItem>
                  ))}
                  {(jpoDates ?? []).length === 0 && (
                    <SelectItem value="__none__" disabled>Aucune JPO active à venir</SelectItem>
                  )}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label className="text-foreground">Nom du workflow (optionnel)</Label>
              <Input
                value={jpoStdName}
                onChange={(e) => setJpoStdName(e.target.value)}
                placeholder="Ex: Séquence JPO 15 mars 2026"
                className="bg-[hsl(220,20%,16%)] border-[hsl(220,20%,25%)]"
              />
            </div>
            <div className="rounded-md border border-[hsl(220,20%,25%)] bg-[hsl(220,20%,14%)] p-3 text-xs text-muted-foreground space-y-1">
              <div>1. <strong className="text-foreground">J-10</strong> — Email infos pratiques</div>
              <div>2. <strong className="text-foreground">J-1</strong> — Email rappel</div>
              <div>3. <strong className="text-foreground">J+3</strong> — Email remerciement</div>
              <div className="pt-1">Pas de rétro-envoi : si un jalon est déjà passé au moment de l'inscription, il est sauté.</div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setJpoStdDialogOpen(false)} className="border-[hsl(220,20%,25%)]">
              Annuler
            </Button>
            <Button
              onClick={() => createJpoStandardMutation.mutate({ jpoDateId: jpoStdDateId, name: jpoStdName })}
              disabled={!jpoStdDateId || createJpoStandardMutation.isPending}
            >
              {createJpoStandardMutation.isPending ? 'Création...' : 'Créer la séquence'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Create Dialog */}
      <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
        <DialogContent className="bg-[hsl(220,20%,12%)] border-[hsl(220,20%,18%)] text-foreground">
          <DialogHeader>
            <DialogTitle className="text-foreground">Créer un workflow</DialogTitle>
            <DialogDescription className="text-muted-foreground">
              Configurez les paramètres de base de votre workflow
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-foreground">Nom du workflow</Label>
              <Input
                id="name"
                value={newWorkflow.name}
                onChange={(e) => setNewWorkflow({ ...newWorkflow, name: e.target.value })}
                placeholder="Ex: Séquence brochure ECG"
                className="bg-[hsl(220,20%,16%)] border-[hsl(220,20%,25%)]"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="trigger" className="text-foreground">Déclencheur</Label>
              <Select
                value={`${newWorkflow.trigger_type}${newWorkflow.trigger_program && newWorkflow.trigger_program !== 'all' ? `:${newWorkflow.trigger_program}` : ''}`}
                onValueChange={(value) => {
                  const [type, program] = value.split(':');
                  setNewWorkflow({ ...newWorkflow, trigger_type: type, trigger_program: program || '' });
                }}
              >
                <SelectTrigger className="bg-[hsl(220,20%,16%)] border-[hsl(220,20%,25%)]">
                  <SelectValue placeholder="Sélectionner un déclencheur" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectLabel>Demande de brochure</SelectLabel>
                    <SelectItem value="brochure">Toute brochure</SelectItem>
                    <SelectItem value="brochure:prepa-ecg">Brochure Prépa ECG</SelectItem>
                    <SelectItem value="brochure:prepa-mpsi">Brochure Prépa MPSI</SelectItem>
                    <SelectItem value="brochure:school-talents">Brochure School Talents</SelectItem>
                  </SelectGroup>
                  <SelectGroup>
                    <SelectLabel>Inscription JPO</SelectLabel>
                    <SelectItem value="jpo">Toute JPO</SelectItem>
                    <SelectItem value="jpo_date">Inscrits à une JPO précise (J-X)</SelectItem>
                  </SelectGroup>

                  <SelectGroup>
                    <SelectLabel>Prise de contact</SelectLabel>
                    <SelectItem value="contact">Tout contact</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="description" className="text-foreground">Description (optionnel)</Label>
              <Textarea
                id="description"
                value={newWorkflow.description}
                onChange={(e) => setNewWorkflow({ ...newWorkflow, description: e.target.value })}
                placeholder="Décrivez l'objectif de ce workflow..."
                className="bg-[hsl(220,20%,16%)] border-[hsl(220,20%,25%)]"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateDialogOpen(false)} className="border-[hsl(220,20%,25%)]">
              Annuler
            </Button>
            <Button onClick={handleCreate} disabled={createMutation.isPending}>
              {createMutation.isPending ? 'Création...' : 'Créer et configurer'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </WorkflowsContainer>
  );
};

export default AdminWorkflows;
