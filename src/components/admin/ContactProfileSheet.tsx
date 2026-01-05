import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Calendar, GraduationCap, Save, ArrowRight, Flame, Users } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { useState, useEffect } from 'react';
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import ContactStageInterestManager from './ContactStageInterestManager';
import ContactJPOManager from './ContactJPOManager';
import ContactEmailHistory from './ContactEmailHistory';
import LeadTimeline from './LeadTimeline';
import ContactFamilySection from './ContactFamilySection';
import { STATUS_CONFIG, getStatusConfig as getStatusConfigFromLib } from '@/lib/contactStatus';

interface Contact {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  phone?: string | null;
  classe?: string | null;
  lycee_origine?: string | null;
  ville?: string | null;
  code_postal?: string | null;
  status: string;
  notes?: string | null;
  tags?: string[] | null;
  programs_interested?: string[] | null;
  created_at: string;
}

interface ContactProfileSheetProps {
  contact: Contact | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

// Use centralized status config

const ContactProfileSheet = ({ contact, open, onOpenChange }: ContactProfileSheetProps) => {
  const [formData, setFormData] = useState<Partial<Contact>>({});
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  useEffect(() => {
    if (contact) {
      setFormData(contact);
    }
  }, [contact]);
  
  // Fetch interactions
  const { data: interactions } = useQuery({
    queryKey: ['contact-interactions', contact?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('interactions')
        .select('*')
        .eq('contact_id', contact!.id)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!contact?.id,
  });
  
  // Fetch candidatures
  const { data: candidatures } = useQuery({
    queryKey: ['contact-candidatures', contact?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('candidatures')
        .select('*')
        .eq('contact_id', contact!.id)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!contact?.id,
  });
  
  // Fetch stage enrollments
  const { data: stageEnrollments } = useQuery({
    queryKey: ['contact-stage-enrollments', contact?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('stage_enrollments')
        .select(`
          *,
          stage:stages(id, title, slug)
        `)
        .eq('contact_id', contact!.id)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!contact?.id,
  });
  
  // Fetch activity logs
  const { data: activityLogs } = useQuery({
    queryKey: ['contact-activity-logs', contact?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('contact_activity_logs')
        .select('*')
        .eq('contact_id', contact!.id)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!contact?.id,
  });
  
  const updateMutation = useMutation({
    mutationFn: async (data: Partial<Contact>) => {
      const { error } = await supabase
        .from('contacts')
        .update(data)
        .eq('id', contact!.id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-contacts'] });
      queryClient.invalidateQueries({ queryKey: ['crm-contacts'] });
      toast({ title: 'Contact mis à jour' });
    },
  });
  
  const handleSave = () => {
    if (!contact) return;
    updateMutation.mutate({
      first_name: formData.first_name,
      last_name: formData.last_name,
      email: formData.email,
      phone: formData.phone,
      classe: formData.classe,
      lycee_origine: formData.lycee_origine,
      ville: formData.ville,
      code_postal: formData.code_postal,
      status: formData.status,
      notes: formData.notes,
    });
  };
  
  if (!contact) return null;
  
  const getStatusDisplay = (status: string) => getStatusConfigFromLib(status);
  
  const interactionTypeLabels: Record<string, string> = {
    jpo: 'JPO',
    candidature: 'Candidature',
    contact: 'Contact',
    brochure: 'Brochure',
    assister_cours: 'Assister cours',
  };
  
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-[500px] sm:max-w-[500px] bg-[hsl(220,20%,12%)] border-[hsl(220,20%,18%)] overflow-y-auto">
        <SheetHeader className="pb-4 border-b border-[hsl(220,20%,18%)]">
          <SheetTitle className="text-foreground font-serif flex items-center gap-3">
            <div className="h-10 w-10 rounded-full bg-primary/20 flex items-center justify-center">
              <span className="text-lg font-medium text-primary">
                {contact.first_name.charAt(0)}{contact.last_name.charAt(0)}
              </span>
            </div>
            <div>
              <div>{contact.first_name} {contact.last_name}</div>
              <div className="text-sm text-muted-foreground font-normal">{contact.email}</div>
            </div>
          </SheetTitle>
        </SheetHeader>
        
        <Tabs defaultValue="360" className="mt-4">
          <TabsList className="w-full bg-[hsl(220,20%,14%)] grid grid-cols-7">
            <TabsTrigger value="360" className="text-xs">
              <Flame className="h-3 w-3 mr-1" />
              360°
            </TabsTrigger>
            <TabsTrigger value="info" className="text-xs">Infos</TabsTrigger>
            <TabsTrigger value="famille" className="text-xs">
              <Users className="h-3 w-3 mr-1" />
              Famille
            </TabsTrigger>
            <TabsTrigger value="emails" className="text-xs">Emails</TabsTrigger>
            <TabsTrigger value="jpo" className="text-xs">JPO</TabsTrigger>
            <TabsTrigger value="stages" className="text-xs">Stages</TabsTrigger>
            <TabsTrigger value="historique" className="text-xs">Historique</TabsTrigger>
          </TabsList>
          
          {/* Lead 360 View */}
          <TabsContent value="360" className="mt-4">
            <LeadTimeline contactId={contact.id} contactEmail={contact.email} />
          </TabsContent>
          
          <TabsContent value="info" className="space-y-4 mt-4">
            {/* Status */}
            <div className="space-y-2">
              <Label>Statut</Label>
              <Select 
                value={formData.status || 'new'} 
                onValueChange={(v) => setFormData(prev => ({ ...prev, status: v }))}
              >
                <SelectTrigger className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {STATUS_CONFIG.map(s => (
                    <SelectItem key={s.id} value={s.id}>{s.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            {/* Basic info */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Prénom</Label>
                <Input 
                  value={formData.first_name || ''} 
                  onChange={(e) => setFormData(prev => ({ ...prev, first_name: e.target.value }))}
                  className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]"
                />
              </div>
              <div className="space-y-2">
                <Label>Nom</Label>
                <Input 
                  value={formData.last_name || ''} 
                  onChange={(e) => setFormData(prev => ({ ...prev, last_name: e.target.value }))}
                  className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]"
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label>Email</Label>
              <Input 
                value={formData.email || ''} 
                onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]"
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Téléphone</Label>
                <Input 
                  value={formData.phone || ''} 
                  onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                  className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]"
                />
              </div>
              <div className="space-y-2">
                <Label>Classe</Label>
                <Input 
                  value={formData.classe || ''} 
                  onChange={(e) => setFormData(prev => ({ ...prev, classe: e.target.value }))}
                  className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]"
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label>Lycée d'origine</Label>
              <Input 
                value={formData.lycee_origine || ''} 
                onChange={(e) => setFormData(prev => ({ ...prev, lycee_origine: e.target.value }))}
                className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]"
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Ville</Label>
                <Input 
                  value={formData.ville || ''} 
                  onChange={(e) => setFormData(prev => ({ ...prev, ville: e.target.value }))}
                  className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]"
                />
              </div>
              <div className="space-y-2">
                <Label>Code postal</Label>
                <Input 
                  value={formData.code_postal || ''} 
                  onChange={(e) => setFormData(prev => ({ ...prev, code_postal: e.target.value }))}
                  className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]"
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label>Notes</Label>
              <Textarea 
                value={formData.notes || ''} 
                onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]"
                rows={3}
              />
            </div>
            
            <Button onClick={handleSave} className="w-full">
              <Save className="h-4 w-4 mr-2" />
              Enregistrer
            </Button>
          </TabsContent>
          
          {/* Famille */}
          <TabsContent value="famille" className="space-y-4 mt-4">
            <ContactFamilySection contactId={contact.id} />
          </TabsContent>

          <TabsContent value="emails" className="space-y-4 mt-4">
            <ContactEmailHistory contactId={contact.id} />
          </TabsContent>
          
          <TabsContent value="jpo" className="space-y-4 mt-4">
            <ContactJPOManager contactId={contact.id} />
          </TabsContent>
          
          <TabsContent value="stages" className="space-y-4 mt-4">
            {/* Stage interests */}
            <ContactStageInterestManager contactId={contact.id} />
            
            {/* Stage enrollments */}
            {stageEnrollments && stageEnrollments.length > 0 && (
              <div className="space-y-2 pt-4 border-t border-[hsl(220,20%,18%)]">
                <h4 className="text-sm font-medium text-foreground">Inscriptions aux stages</h4>
                {stageEnrollments.map((enrollment: any) => (
                  <div key={enrollment.id} className="p-3 rounded-lg bg-[hsl(220,20%,14%)]">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-foreground">{enrollment.stage?.title}</span>
                      <Badge variant="outline" className={
                        enrollment.payment_status === 'paid' 
                          ? 'bg-green-500/10 text-green-400' 
                          : 'bg-yellow-500/10 text-yellow-400'
                      }>
                        {enrollment.payment_status === 'paid' ? 'Payé' : 'En attente'}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      {format(new Date(enrollment.created_at), "d MMM yyyy", { locale: fr })}
                      {enrollment.amount_paid_cents && ` - ${(enrollment.amount_paid_cents / 100).toFixed(0)}€`}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>
          
          <TabsContent value="historique" className="space-y-4 mt-4">
            {/* Activity logs (status changes) */}
            {activityLogs && activityLogs.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-sm font-medium text-foreground flex items-center gap-2">
                  <ArrowRight className="h-4 w-4" />
                  Journal d'activité
                </h4>
                {activityLogs.map((log: any) => {
                  const oldStatus = getStatusDisplay(log.old_value);
                  const newStatus = getStatusDisplay(log.new_value);
                  return (
                    <div key={log.id} className="p-3 rounded-lg bg-[hsl(220,20%,14%)]">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm text-muted-foreground">{log.action_type === 'status_change' ? 'Statut' : log.action_type}:</span>
                        {log.old_value && (
                          <>
                            <Badge variant="outline" className={oldStatus.badgeClass}>
                              {oldStatus.label}
                            </Badge>
                            <ArrowRight className="h-3 w-3 text-muted-foreground" />
                          </>
                        )}
                        <Badge variant="outline" className={newStatus.badgeClass}>
                          {newStatus.label}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        {format(new Date(log.created_at), "d MMM yyyy 'à' HH:mm", { locale: fr })}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
            
            {/* Candidatures */}
            {candidatures && candidatures.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-sm font-medium text-foreground flex items-center gap-2">
                  <GraduationCap className="h-4 w-4" />
                  Candidatures
                </h4>
                {candidatures.map((candidature: any) => (
                  <div key={candidature.id} className="p-3 rounded-lg bg-[hsl(220,20%,14%)]">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-foreground">{candidature.program}</span>
                      <Badge variant="outline">{candidature.status}</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      {format(new Date(candidature.created_at), "d MMM yyyy", { locale: fr })}
                    </p>
                  </div>
                ))}
              </div>
            )}
            
            {/* Interactions */}
            {interactions && interactions.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-sm font-medium text-foreground flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  Interactions
                </h4>
                {interactions.map((interaction: any) => (
                  <div key={interaction.id} className="p-3 rounded-lg bg-[hsl(220,20%,14%)]">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-foreground">
                        {interactionTypeLabels[interaction.interaction_type] || interaction.interaction_type}
                      </span>
                      {interaction.program && (
                        <Badge variant="outline" className="text-xs">{interaction.program}</Badge>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      {format(new Date(interaction.created_at), "d MMM yyyy 'à' HH:mm", { locale: fr })}
                    </p>
                  </div>
                ))}
              </div>
            )}
            
            {(!activityLogs || activityLogs.length === 0) && (!interactions || interactions.length === 0) && (!candidatures || candidatures.length === 0) && (
              <p className="text-muted-foreground text-center py-8">Aucun historique</p>
            )}
          </TabsContent>
        </Tabs>
      </SheetContent>
    </Sheet>
  );
};

export default ContactProfileSheet;
