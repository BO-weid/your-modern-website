import { Sheet, SheetContent } from '@/components/ui/sheet';
import { useToggleAscensionFlag } from '@/hooks/useAscensionPipe';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Save, GraduationCap, CalendarCheck, DoorOpen, Users,
  Flame, Thermometer, Snowflake, Phone, Mail, MapPin, School,
  ChevronDown, ChevronUp, BookOpen, Clock, Bell, ListTodo, X
} from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { useState, useEffect, useMemo } from 'react';
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import { invalidateAllContactQueries } from '@/lib/contactQueryKeys';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import ContactActivityTimeline from './ContactActivityTimeline';
import ContactFamilySection from './ContactFamilySection';
import ContactTasksTab from './ContactTasksTab';
import ContactRemindersTab from './ContactRemindersTab';
import ContactScheduledTab from './ContactScheduledTab';
import ContactEmailHistory from './ContactEmailHistory';
import SendRecapEmailDialog from './SendRecapEmailDialog';
import SendBrochureReminderButton from './SendBrochureReminderButton';
import { STATUS_CONFIG, getStatusConfig as getStatusConfigFromLib } from '@/lib/contactStatus';
import { cn } from '@/lib/utils';
import { NiveauBadge } from './NiveauBadge';
import { normalizeNiveau, NIVEAU_CANONICAL_VALUE } from '@/lib/niveau';
import ContactJPOManager from './ContactJPOManager';
import ContactRelatedNames from './ContactRelatedNames';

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
  status?: string;
  notes?: string | null;
  tags?: string[] | null;
  programs_interested?: string[] | null;
  created_at?: string;
  profil?: string | null;
  date_naissance?: string | null;
  specialites?: string[] | null;
  lv1?: string | null;
  lv2?: string | null;
  source?: string | null;
  updated_at?: string;
  first_interaction_at?: string | null;
  utm_source?: string | null;
  utm_medium?: string | null;
  utm_campaign?: string | null;
  utm_content?: string | null;
  fbclid?: string | null;
  meta_campaign_id?: string | null;
  civilite?: string | null;
  company?: string | null;
  discipline_artistique?: string | null;
}

interface ContactProfileSheetProps {
  contact: Contact | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const ContactProfileSheet = ({ contact, open, onOpenChange }: ContactProfileSheetProps) => {
  const ascensionToggle = useToggleAscensionFlag();
  const [formData, setFormData] = useState<Partial<Contact>>({});
  const [showAllProperties, setShowAllProperties] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  useEffect(() => {
    if (contact) {
      setFormData(contact);
    }
  }, [contact]);

  // Fetch interactions for heat score
  const { data: interactions } = useQuery({
    queryKey: ['contact-interactions', contact?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('interactions')
        .select('*')
        .eq('contact_id', contact!.id);
      if (error) throw error;
      return data;
    },
    enabled: !!contact?.id,
  });
  
  // Fiches au MÊME EMAIL = même personne éclatée en plusieurs contacts.
  // Cas réel : une fiche créée par le téléchargement de brochure ET une autre
  // créée par le formulaire de candidature, même email mais id différent → la
  // candidature « disparaît » de la fiche brochure (cf. Callixte Ménard). On
  // récupère donc tous les ids partageant l'email pour agréger le DOSSIER
  // (candidatures / JPO / stages) et afficher la personne entière, au même
  // endroit. La page Candidatures regroupe déjà par email — on s'aligne dessus.
  // 100 % LECTURE SEULE : aucune fusion, aucune écriture.
  const { data: sameEmailIds } = useQuery({
    queryKey: ['contact-same-email-ids', contact?.id, contact?.email],
    enabled: !!contact?.id,
    queryFn: async () => {
      const email = (contact?.email || '').trim();
      if (!email) return [contact!.id];
      // ilike (sans joker) = égalité insensible à la casse ; on refiltre côté
      // client en lowercase strict pour ignorer un éventuel motif LIKE (_ / %).
      const { data, error } = await supabase
        .from('contacts')
        .select('id, email')
        .ilike('email', email);
      if (error) throw error;
      const lower = email.toLowerCase();
      const ids = (data || [])
        .filter((c: any) => (c.email || '').trim().toLowerCase() === lower)
        .map((c: any) => c.id as string);
      if (!ids.includes(contact!.id)) ids.push(contact!.id);
      return ids;
    },
  });
  const relatedIds = useMemo(
    () => sameEmailIds ?? (contact?.id ? [contact.id] : []),
    [sameEmailIds, contact?.id],
  );
  const relatedKey = relatedIds.join(',');

  // Fetch candidatures (toutes les fiches au même email, pas seulement celle-ci)
  const { data: candidatures } = useQuery({
    queryKey: ['contact-candidatures', relatedKey],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('candidatures')
        .select('*')
        .in('contact_id', relatedIds)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: relatedIds.length > 0,
  });

  // Fetch stage enrollments (idem : agrégé par email)
  const { data: stageEnrollments } = useQuery({
    queryKey: ['contact-stage-enrollments', relatedKey],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('stage_enrollments')
        .select(`*, stage:stages(id, title, slug)`)
        .in('contact_id', relatedIds)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: relatedIds.length > 0,
  });

  // Fetch JPO interactions (idem : agrégé par email)
  const { data: jpoInteractions } = useQuery({
    queryKey: ['contact-jpo', relatedKey],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('interactions')
        .select('*')
        .in('contact_id', relatedIds)
        .or('interaction_type.eq.jpo,event_type.ilike.%jpo%')
        .order('event_date', { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: relatedIds.length > 0,
  });

  // Fetch email events for heat score
  const { data: emailEvents } = useQuery({
    queryKey: ['contact-emails-heat', contact?.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('email_events')
        .select('*')
        .eq('contact_id', contact!.id);
      if (error) throw error;
      return data;
    },
    enabled: !!contact?.id,
  });

  // Calculate heat score
  const heatScore = useMemo(() => {
    let score = 0;
    const brochureCount = interactions?.filter(i => i.interaction_type === 'brochure').length || 0;
    const jpoCount = interactions?.filter(i => 
      i.interaction_type === 'jpo' || i.event_type?.toLowerCase().includes('jpo')
    ).length || 0;
    const jpoAttended = interactions?.filter(i => i.attended).length || 0;
    const candidatureCount = candidatures?.length || 0;
    const stageCount = stageEnrollments?.length || 0;
    const paidStages = stageEnrollments?.filter(s => s.payment_status === 'paid').length || 0;
    const emailOpened = emailEvents?.filter(e => e.opened_at).length || 0;
    const emailClicked = emailEvents?.filter(e => e.clicked_at).length || 0;

    score += brochureCount * 5;
    score += jpoCount * 10;
    score += jpoAttended * 15;
    score += candidatureCount * 25;
    score += stageCount * 15;
    score += paidStages * 10;
    score += emailOpened * 2;
    score += emailClicked * 5;

    const hasAcceptedCandidature = candidatures?.some(c => 
      ['accepte', 'inscrit', 'acompte_verse', 'inscription_finalisee'].includes(c.status || '')
    );
    if (hasAcceptedCandidature) score += 20;

    return Math.min(100, score);
  }, [interactions, candidatures, stageEnrollments, emailEvents]);

  const heatLevel = useMemo(() => {
    if (heatScore >= 70) return { label: 'Chaud', icon: Flame, color: 'text-red-500', bgColor: 'bg-red-500/20', progressColor: 'bg-red-500' };
    if (heatScore >= 40) return { label: 'Tiède', icon: Thermometer, color: 'text-amber-500', bgColor: 'bg-amber-500/20', progressColor: 'bg-amber-500' };
    return { label: 'Froid', icon: Snowflake, color: 'text-blue-500', bgColor: 'bg-blue-500/20', progressColor: 'bg-blue-500' };
  }, [heatScore]);
  
  const updateMutation = useMutation({
    mutationFn: async (data: Partial<Contact>) => {
      const { error } = await supabase
        .from('contacts')
        .update(data)
        .eq('id', contact!.id);
      if (error) throw error;
    },
    onSuccess: () => {
      invalidateAllContactQueries(queryClient);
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
  
  const statusConfig = getStatusConfigFromLib(formData.status || 'nouveau');
  const HeatIcon = heatLevel.icon;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        className="w-[95vw] sm:max-w-[1200px] p-0 bg-background border-border overflow-hidden"
        hideClose
      >
        {/* Custom close button — replaces built-in Radix close to avoid double-click bug with nested Dialogs */}
        <button
          onClick={() => onOpenChange(false)}
          className="absolute right-4 top-4 z-50 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
        >
          <X className="h-4 w-4" />
          <span className="sr-only">Fermer</span>
        </button>
        <div className="flex h-full bg-[hsl(220,20%,8%)]">
          {/* LEFT COLUMN - Contact Info */}
          <div className="w-[280px] shrink-0 border-r-2 border-[hsl(220,20%,18%)] bg-[hsl(220,20%,10%)] flex flex-col shadow-[4px_0_12px_-6px_rgba(0,0,0,0.5)] z-10">
            <ScrollArea className="flex-1">
              <div className="p-4 space-y-4">
                {/* Avatar & Name */}
                <div className="text-center pb-4 border-b border-border">
                  <div className="h-16 w-16 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-3">
                    <span className="text-2xl font-medium text-primary">
                      {contact.first_name?.charAt(0)}{contact.last_name?.charAt(0)}
                    </span>
                  </div>
                  <h2 className="text-lg font-serif font-semibold text-foreground">
                    {contact.first_name} {contact.last_name}
                  </h2>
                  <div className="mt-2 flex items-center justify-center gap-2 flex-wrap">
                    <Badge className={cn(statusConfig.badgeClass)}>
                      {statusConfig.label}
                    </Badge>
                    <NiveauBadge
                      contactId={contact.id}
                      classe={formData.classe}
                      classeAnnee={(contact as any)?.classe_annee}
                      inferenceTexts={[formData.notes]}
                      size="sm"
                    />
                  </div>
                </div>

                {/* Alerte « nom de famille similaire » — proches au même nom ayant
                    déjà un dossier (candidature / JPO / stage). Lecture seule. */}
                <ContactRelatedNames
                  contactId={contact.id}
                  lastName={contact.last_name}
                  phone={contact.phone}
                  codePostal={contact.code_postal}
                  ville={contact.ville}
                />

                {/* Quick Actions */}
                <div className="flex justify-center gap-2 pb-4 border-b border-border">
                  {contact.email && (
                    <Button size="sm" variant="outline" className="h-9 w-9 p-0" asChild>
                      <a href={`mailto:${contact.email}`}><Mail className="h-4 w-4" /></a>
                    </Button>
                  )}
                  {contact.phone && (
                    <Button size="sm" variant="outline" className="h-9 w-9 p-0" asChild>
                      <a href={`tel:${contact.phone}`}><Phone className="h-4 w-4" /></a>
                    </Button>
                  )}
                  {contact.email && (
                    <SendRecapEmailDialog contact={contact} />
                  )}
                </div>

                {/* Basculer en Ascension */}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => ascensionToggle.mutate({ contactId: contact.id, on: true })}
                  disabled={ascensionToggle.isPending}
                  className="w-full gap-2 border-emerald-500/40 text-emerald-400 hover:bg-emerald-500/10"
                >
                  <GraduationCap className="h-4 w-4" /> Basculer en Ascension
                </Button>

                {/* Heat Score */}
                <Card className={cn("border", heatLevel.bgColor, "border-opacity-30")}>
                  <CardContent className="p-3">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <HeatIcon className={cn("h-4 w-4", heatLevel.color)} />
                        <span className={cn("text-sm font-medium", heatLevel.color)}>{heatLevel.label}</span>
                      </div>
                      <span className="text-lg font-bold text-foreground">{heatScore}</span>
                    </div>
                    <Progress value={heatScore} className="h-1.5" />
                  </CardContent>
                </Card>

                {/* About Contact */}
                <div>
                  <button 
                    onClick={() => setShowAllProperties(!showAllProperties)}
                    className="flex items-center justify-between w-full text-sm font-medium text-foreground mb-3"
                  >
                    <span>À propos</span>
                    {showAllProperties ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                  </button>

                  <div className="space-y-3 text-sm">
                    {/* Always visible */}
                    <div>
                      <Label className="text-xs text-muted-foreground">Email</Label>
                      <p className="text-foreground truncate">{contact.email}</p>
                    </div>
                    {contact.phone && (
                      <div>
                        <Label className="text-xs text-muted-foreground">Téléphone</Label>
                        <p className="text-foreground">{contact.phone}</p>
                      </div>
                    )}
                    <div>
                      <Label className="text-xs text-muted-foreground">Niveau / Classe</Label>
                      {(() => {
                        const bucket = normalizeNiveau(formData.classe);
                        const selectValue = NIVEAU_CANONICAL_VALUE[bucket] || '';
                        return (
                          <Select
                            value={selectValue}
                            onValueChange={(v) => {
                              setFormData((prev) => ({ ...prev, classe: v }));
                              updateMutation.mutate({ classe: v });
                            }}
                          >
                            <SelectTrigger className="h-8 mt-1">
                              <SelectValue placeholder="Sélectionner…" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Seconde">Seconde et avant</SelectItem>
                              <SelectItem value="Première">Première</SelectItem>
                              <SelectItem value="Terminale">Terminale</SelectItem>
                              <SelectItem value="Post-Bac">Post-Bac / CPGE</SelectItem>
                            </SelectContent>
                          </Select>
                        );
                      })()}
                    </div>
                    {contact.profil && (
                      <div>
                        <Label className="text-xs text-muted-foreground">Profil</Label>
                        <p className="text-foreground capitalize">{contact.profil}</p>
                      </div>
                    )}
                    {contact.discipline_artistique && (
                      <div>
                        <Label className="text-xs text-muted-foreground">Discipline</Label>
                        <p className="text-foreground">{contact.discipline_artistique}</p>
                      </div>
                    )}

                    {/* Expandable */}
                    {showAllProperties && (
                      <>
                        {contact.lycee_origine && (
                          <div>
                            <Label className="text-xs text-muted-foreground">Lycée</Label>
                            <p className="text-foreground">{contact.lycee_origine}</p>
                          </div>
                        )}
                        {(contact.ville || contact.code_postal) && (
                          <div>
                            <Label className="text-xs text-muted-foreground">Localisation</Label>
                            <p className="text-foreground">{contact.ville} {contact.code_postal}</p>
                          </div>
                        )}
                        <div>
                          <Label className="text-xs text-muted-foreground">Créé le</Label>
                          <p className="text-foreground">
                            {format(new Date(contact.created_at), "d MMM yyyy", { locale: fr })}
                          </p>
                        </div>

                        {/* Editable fields */}
                        <div className="pt-3 border-t border-border space-y-3">
                          <div>
                            <Label className="text-xs text-muted-foreground">Statut</Label>
                            <Select 
                              value={formData.status || 'nouveau'} 
                              onValueChange={(v) => setFormData(prev => ({ ...prev, status: v }))}
                            >
                              <SelectTrigger className="h-8 text-xs bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {STATUS_CONFIG.map(s => (
                                  <SelectItem key={s.id} value={s.id} className="text-xs">{s.label}</SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>

                          <div>
                            <Label className="text-xs text-muted-foreground">Notes</Label>
                            <Textarea 
                              value={formData.notes || ''} 
                              onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                              className="text-xs bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)] min-h-[60px]"
                              placeholder="Notes..."
                            />
                          </div>

                          <Button onClick={handleSave} size="sm" className="w-full">
                            <Save className="h-3 w-3 mr-1" />
                            Enregistrer
                          </Button>
                        </div>
                      </>
                    )}
                  </div>
                </div>

                {/* Family */}
                <div className="pt-4 border-t border-border">
                  <ContactFamilySection contactId={contact.id} />
                </div>
              </div>
            </ScrollArea>
          </div>

          {/* CENTER COLUMN - Activity Timeline with Tabs */}
          <div className="flex-1 flex flex-col min-w-0 bg-[hsl(220,20%,13%)]">
            <Tabs defaultValue="activity" className="flex-1 flex flex-col">
              <div className="p-4 border-b border-border bg-[hsl(220,20%,12%)]">
                <TabsList className="grid w-full grid-cols-5 bg-[hsl(220,20%,10%)]">
                  <TabsTrigger value="activity" className="text-xs gap-1">
                    <Clock className="h-3 w-3" />
                    Activité
                  </TabsTrigger>
                  <TabsTrigger value="emails" className="text-xs gap-1">
                    <Mail className="h-3 w-3" />
                    Emails
                  </TabsTrigger>
                  <TabsTrigger value="tasks" className="text-xs gap-1">
                    <ListTodo className="h-3 w-3" />
                    Tâches
                  </TabsTrigger>
                  <TabsTrigger value="reminders" className="text-xs gap-1">
                    <Bell className="h-3 w-3" />
                    Rappels
                  </TabsTrigger>
                  <TabsTrigger value="scheduled" className="text-xs gap-1">
                    <CalendarCheck className="h-3 w-3" />
                    Planifié
                  </TabsTrigger>
                </TabsList>
              </div>
              
              <TabsContent value="activity" className="flex-1 m-0 overflow-hidden">
                <ScrollArea className="h-full p-4">
                  <ContactActivityTimeline contactId={contact.id} contactEmail={contact.email} />
                </ScrollArea>
              </TabsContent>
              
              <TabsContent value="emails" className="flex-1 m-0 overflow-hidden">
                <ScrollArea className="h-full p-4">
                  <ContactEmailHistory contactId={contact.id} />
                </ScrollArea>
              </TabsContent>
              
              <TabsContent value="tasks" className="flex-1 m-0 overflow-hidden">
                <ScrollArea className="h-full p-4">
                  <ContactTasksTab contactId={contact.id} />
                </ScrollArea>
              </TabsContent>
              
              <TabsContent value="reminders" className="flex-1 m-0 overflow-hidden">
                <ScrollArea className="h-full p-4">
                  <ContactRemindersTab contactId={contact.id} />
                </ScrollArea>
              </TabsContent>
              
              <TabsContent value="scheduled" className="flex-1 m-0 overflow-hidden">
                <ScrollArea className="h-full p-4">
                  <ContactScheduledTab contactId={contact.id} />
                </ScrollArea>
              </TabsContent>
            </Tabs>
          </div>

          {/* RIGHT COLUMN - Related Records */}
          <div className="w-[280px] shrink-0 border-l-2 border-[hsl(220,20%,18%)] bg-[hsl(220,20%,10%)] flex flex-col shadow-[-4px_0_12px_-6px_rgba(0,0,0,0.5)] z-10">
            <ScrollArea className="flex-1">
              <div className="p-4 space-y-4">
                {/* Candidatures */}
                <div>
                  <h4 className="text-sm font-medium text-foreground mb-3 flex items-center gap-2">
                    <GraduationCap className="h-4 w-4" />
                    Candidatures ({candidatures?.length || 0})
                  </h4>
                  {candidatures && candidatures.length > 0 ? (
                    <div className="space-y-2">
                      {candidatures.map((c: any) => (
                        <Card key={c.id} className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
                          <CardContent className="p-3">
                            <div className="flex items-center justify-between">
                              <span className="text-sm font-medium text-foreground">{c.program}</span>
                              <Badge variant="outline" className="text-[10px]">{c.status}</Badge>
                            </div>
                            <p className="text-[10px] text-muted-foreground mt-1">
                              {format(new Date(c.created_at), "d MMM yyyy", { locale: fr })}
                            </p>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-muted-foreground">Aucune candidature</p>
                  )}
                </div>

                {/* JPO */}
                <div className="pt-4 border-t border-border">
                  <h4 className="text-sm font-medium text-foreground mb-3 flex items-center gap-2">
                    <DoorOpen className="h-4 w-4" />
                    JPO ({jpoInteractions?.length || 0})
                  </h4>
                  {jpoInteractions && jpoInteractions.length > 0 ? (
                    <div className="space-y-2 mb-3">
                      {jpoInteractions.map((jpo: any) => (
                        <Card key={jpo.id} className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
                          <CardContent className="p-3">
                            <div className="flex items-center justify-between">
                              <span className="text-sm text-foreground">
                                {jpo.event_date ? format(new Date(jpo.event_date), "d MMM yyyy", { locale: fr }) : 'JPO'}
                              </span>
                              {(() => {
                                // call_confirmed = Participera → Présent
                                // attended       = Ne participera pas → Absent (champ DB mal nommé, ne pas renommer ici)
                                // no_response    = Pas de réponse → Inconnu
                                // aucun coché    = Inconnu
                                const status = jpo.call_confirmed
                                  ? { label: 'Présent', cls: 'bg-green-500/10 text-green-400' }
                                  : jpo.attended
                                  ? { label: 'Absent', cls: 'bg-red-500/10 text-red-400' }
                                  : { label: 'Inconnu', cls: 'bg-gray-500/10 text-gray-400' };
                                return <Badge className={`text-[10px] ${status.cls}`}>{status.label}</Badge>;
                              })()}
                            </div>
                            {jpo.program && (
                              <p className="text-[10px] text-muted-foreground mt-1">{jpo.program}</p>
                            )}
                          </CardContent>

                        </Card>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-muted-foreground mb-3">Aucune inscription JPO</p>
                  )}
                  <ContactJPOManager contactId={contact.id} />
                </div>

                {/* Stages */}
                <div className="pt-4 border-t border-border">
                  <h4 className="text-sm font-medium text-foreground mb-3 flex items-center gap-2">
                    <CalendarCheck className="h-4 w-4" />
                    Stages ({stageEnrollments?.length || 0})
                  </h4>
                  {stageEnrollments && stageEnrollments.length > 0 ? (
                    <div className="space-y-2">
                      {stageEnrollments.map((enrollment: any) => (
                        <Card key={enrollment.id} className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
                          <CardContent className="p-3">
                            <div className="flex items-center justify-between">
                              <span className="text-sm font-medium text-foreground truncate">
                                {enrollment.stage?.title}
                              </span>
                              <Badge variant="outline" className={cn(
                                "text-[10px]",
                                enrollment.payment_status === 'paid' 
                                  ? 'bg-green-500/10 text-green-400' 
                                  : 'bg-yellow-500/10 text-yellow-400'
                              )}>
                                {enrollment.payment_status === 'paid' ? 'Payé' : 'En attente'}
                              </Badge>
                            </div>
                            <p className="text-[10px] text-muted-foreground mt-1">
                              {format(new Date(enrollment.created_at), "d MMM yyyy", { locale: fr })}
                              {enrollment.amount_paid_cents && ` - ${(enrollment.amount_paid_cents / 100).toFixed(0)}€`}
                            </p>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-muted-foreground">Aucune inscription stage</p>
                  )}
                </div>

                {/* Brochures */}
                <div className="pt-4 border-t border-border">
                  <h4 className="text-sm font-medium text-foreground mb-3 flex items-center gap-2">
                    <BookOpen className="h-4 w-4" />
                    Brochures demandées
                  </h4>
                  {interactions?.filter(i => i.interaction_type === 'brochure').length ? (
                    <div className="space-y-2">
                      {interactions.filter(i => i.interaction_type === 'brochure').map((brochure: any) => (
                        <Card key={brochure.id} className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
                          <CardContent className="p-3">
                            <span className="text-sm text-foreground">{brochure.program || 'Brochure'}</span>
                            <p className="text-[10px] text-muted-foreground mt-1">
                              {format(new Date(brochure.created_at), "d MMM yyyy", { locale: fr })}
                            </p>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-muted-foreground">Aucune brochure demandée</p>
                  )}
                </div>
              </div>
            </ScrollArea>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default ContactProfileSheet;