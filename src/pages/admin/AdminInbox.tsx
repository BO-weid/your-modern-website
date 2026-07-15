import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import DOMPurify from 'dompurify';
import AdminLayout from '@/components/admin/AdminLayout';
import { useInboxEmails, useUpdateInboxEmail, useDeleteInboxEmail, InboxEmail } from '@/hooks/useInboxEmails';
import { useGmailConnection } from '@/hooks/useGmailConnection';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import {
  Mail,
  MailOpen,
  Archive,
  Trash2,
  Search,
  MoreVertical,
  User,
  ExternalLink,
  RefreshCw,
  Inbox as InboxIcon,
  CheckCircle2,
  Clock,
  Link2,
  Unlink,
  AlertCircle,
  Users,
  Reply,
  Send,
  Plus,
  Loader2,
  ArrowLeft,
  FileText,
  Paperclip,
  LinkIcon,
  X,
  Tag
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useQuery } from '@tanstack/react-query';
import { useGmailLabels, getDisplayName, isVisibleLabel, getLabelColorClass } from '@/hooks/useGmailLabels';

const statusConfig: Record<string, { label: string; color: string; icon: React.ElementType }> = {
  unread: { label: 'Non lu', color: 'bg-blue-500/20 text-blue-400', icon: Mail },
  read: { label: 'Lu', color: 'bg-muted text-muted-foreground', icon: MailOpen },
  replied: { label: 'Répondu', color: 'bg-green-500/20 text-green-400', icon: CheckCircle2 },
  pending: { label: 'En attente', color: 'bg-yellow-500/20 text-yellow-400', icon: Clock },
};

// ---- Compose Email Dialog ----
interface ComposeState {
  isOpen: boolean;
  mode: 'new' | 'reply';
  to: string;
  subject: string;
  body: string;
  replyToEmail?: InboxEmail;
}

const ComposeEmailDialog = ({
  compose,
  setCompose,
  isConnected,
  connectedEmail,
  onSent,
}: {
  compose: ComposeState;
  setCompose: (c: ComposeState | ((prev: ComposeState) => ComposeState)) => void;
  isConnected: boolean;
  connectedEmail?: string;
  onSent: () => void;
}) => {
  const [isSending, setIsSending] = useState(false);

  const handleSend = async () => {
    if (!compose.to || !compose.subject || !compose.body) {
      toast.error('Veuillez remplir tous les champs');
      return;
    }
    if (!isConnected) {
      toast.error('Connectez votre Gmail pour envoyer des emails');
      return;
    }

    setIsSending(true);
    try {
      const bodyHtml = compose.body.replace(/\n/g, '<br/>');
      const payload: any = {
        to: compose.to,
        subject: compose.subject,
        body_html: `<div style="font-family: sans-serif; font-size: 14px;">${bodyHtml}</div>`,
        body_text: compose.body,
      };

      if (compose.mode === 'reply' && compose.replyToEmail) {
        payload.in_reply_to = compose.replyToEmail.gmail_message_id;
        payload.thread_id = (compose.replyToEmail as any).thread_id;
        payload.contact_id = compose.replyToEmail.contact_id;
      }

      const { data, error } = await supabase.functions.invoke('gmail-send-email', {
        body: payload,
      });

      if (error) {
        console.error('Send error:', error);
        toast.error('Erreur lors de l\'envoi: ' + (error.message || 'Erreur inconnue'));
        return;
      }
      if (data?.error) {
        toast.error('Erreur: ' + data.error);
        return;
      }

      toast.success('Email envoyé avec succès');
      setCompose({ isOpen: false, mode: 'new', to: '', subject: '', body: '' });
      onSent();
    } catch (err: any) {
      console.error('Send error:', err);
      toast.error('Erreur: ' + (err?.message || 'Impossible d\'envoyer l\'email'));
    } finally {
      setIsSending(false);
    }
  };

  return (
    <Dialog open={compose.isOpen} onOpenChange={(open) => {
      if (!open) setCompose({ isOpen: false, mode: 'new', to: '', subject: '', body: '' });
    }}>
      <DialogContent className="max-w-2xl bg-[hsl(220,20%,12%)] border-[hsl(220,20%,22%)]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {compose.mode === 'reply' ? (
              <><Reply className="h-5 w-5" /> Répondre</>
            ) : (
              <><Send className="h-5 w-5" /> Nouveau message</>
            )}
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div className="text-xs text-muted-foreground">
            De : {connectedEmail || 'Gmail non connecté'}
          </div>
          <div>
            <Label htmlFor="compose-to">À</Label>
            <Input
              id="compose-to"
              value={compose.to}
              onChange={(e) => setCompose(prev => ({ ...prev, to: e.target.value }))}
              placeholder="destinataire@email.com"
              className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,22%)]"
            />
          </div>
          <div>
            <Label htmlFor="compose-subject">Objet</Label>
            <Input
              id="compose-subject"
              value={compose.subject}
              onChange={(e) => setCompose(prev => ({ ...prev, subject: e.target.value }))}
              placeholder="Objet de l'email"
              className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,22%)]"
            />
          </div>
          <div>
            <Label htmlFor="compose-body">Message</Label>
            <Textarea
              id="compose-body"
              value={compose.body}
              onChange={(e) => setCompose(prev => ({ ...prev, body: e.target.value }))}
              placeholder="Votre message..."
              rows={12}
              className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,22%)] resize-none"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button
              variant="outline"
              onClick={() => setCompose({ isOpen: false, mode: 'new', to: '', subject: '', body: '' })}
              className="border-[hsl(220,20%,22%)]"
            >
              Annuler
            </Button>
            <Button
              onClick={handleSend}
              disabled={isSending || !compose.to || !compose.subject || !compose.body}
              className="bg-primary hover:bg-primary/90 gap-2"
            >
              {isSending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              Envoyer
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

// ---- Candidature Link Section ----
const programLabels: Record<string, string> = {
  'prepa-ecg': 'Prépa ECG',
  'prepa-mpsi': 'Prépa MPSI',
  'school-talents': 'École des Talents',
  'bachelor': 'Bachelor',
};

const CandidatureLinkSection = ({
  email,
  onUpdate,
}: {
  email: InboxEmail;
  onUpdate: () => void;
}) => {
  const [isLinking, setIsLinking] = useState(false);
  const [showPicker, setShowPicker] = useState(false);

  // Fetch candidatures for the linked contact (for manual linking)
  const { data: contactCandidatures } = useQuery({
    queryKey: ['contact-candidatures', email.contact_id],
    queryFn: async () => {
      if (!email.contact_id) return [];
      const { data, error } = await supabase
        .from('candidatures')
        .select('id, program, status, created_at')
        .eq('contact_id', email.contact_id)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data || [];
    },
    enabled: !!email.contact_id && showPicker,
  });

  const handleLink = async (candidatureId: string | null) => {
    setIsLinking(true);
    try {
      const { error } = await supabase
        .from('inbox_emails')
        .update({ candidature_id: candidatureId })
        .eq('id', email.id);
      if (error) throw error;
      toast.success(candidatureId ? 'Candidature liée' : 'Liaison supprimée');
      setShowPicker(false);
      onUpdate();
    } catch (err: any) {
      toast.error('Erreur: ' + err.message);
    } finally {
      setIsLinking(false);
    }
  };

  const linkedCandidature = email.candidature;

  return (
    <div className="flex items-center gap-2 p-3 rounded-lg bg-[hsl(220,20%,16%)]">
      <FileText className="h-4 w-4 text-orange-400" />
      <span className="text-sm">Candidature :</span>
      {linkedCandidature ? (
        <div className="flex items-center gap-2">
          <Link
            to={`/admin/candidatures?id=${linkedCandidature.id}`}
            className="text-orange-400 hover:underline flex items-center gap-1 text-sm"
          >
            {programLabels[linkedCandidature.program] || linkedCandidature.program}
            {linkedCandidature.status && (
              <Badge variant="outline" className="text-xs ml-1">
                {linkedCandidature.status}
              </Badge>
            )}
            <ExternalLink className="h-3 w-3" />
          </Link>
          <Button
            variant="ghost"
            size="icon"
            className="h-6 w-6"
            onClick={() => handleLink(null)}
            disabled={isLinking}
          >
            <X className="h-3 w-3" />
          </Button>
        </div>
      ) : (
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Non liée</span>
          {email.contact_id && (
            <div className="relative">
              <Button
                variant="outline"
                size="sm"
                className="text-xs border-[hsl(220,20%,25%)] gap-1"
                onClick={() => setShowPicker(!showPicker)}
              >
                <LinkIcon className="h-3 w-3" />
                Lier
              </Button>
              {showPicker && contactCandidatures && contactCandidatures.length > 0 && (
                <div className="absolute top-full left-0 mt-1 z-50 bg-[hsl(220,20%,14%)] border border-[hsl(220,20%,25%)] rounded-md shadow-lg p-2 min-w-[250px]">
                  {contactCandidatures.map((c) => (
                    <button
                      key={c.id}
                      className="w-full text-left px-3 py-2 text-sm hover:bg-[hsl(220,20%,20%)] rounded flex items-center justify-between"
                      onClick={() => handleLink(c.id)}
                      disabled={isLinking}
                    >
                      <span>{programLabels[c.program] || c.program}</span>
                      <Badge variant="outline" className="text-xs">
                        {c.status || 'N/A'}
                      </Badge>
                    </button>
                  ))}
                </div>
              )}
              {showPicker && contactCandidatures && contactCandidatures.length === 0 && (
                <div className="absolute top-full left-0 mt-1 z-50 bg-[hsl(220,20%,14%)] border border-[hsl(220,20%,25%)] rounded-md shadow-lg p-3 text-sm text-muted-foreground">
                  Aucune candidature pour ce contact
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// ---- Gmail Labels Section ----
const GmailLabelsSection = ({
  email,
  onUpdate,
}: {
  email: InboxEmail;
  onUpdate: () => void;
}) => {
  const [showLabelPicker, setShowLabelPicker] = useState(false);
  const { labels: availableLabels, modifyLabels } = useGmailLabels(email.recipient_email);

  const currentLabels = (() => {
    const raw = (email as any).gmail_labels;
    const parsed = typeof raw === 'string' ? JSON.parse(raw || '[]') : (raw || []);
    return parsed.filter((l: any) => isVisibleLabel(l.id));
  })();

  const currentLabelIds = new Set(currentLabels.map((l: any) => l.id));

  const handleToggleLabel = async (labelId: string) => {
    if (!email.gmail_message_id) return;
    const isAdding = !currentLabelIds.has(labelId);
    try {
      await modifyLabels.mutateAsync({
        messageId: email.gmail_message_id,
        addLabelIds: isAdding ? [labelId] : undefined,
        removeLabelIds: !isAdding ? [labelId] : undefined,
        emailId: email.id,
        recipientEmail: email.recipient_email || '',
      });
      onUpdate();
      setShowLabelPicker(false);
    } catch {
      // error handled in hook
    }
  };

  if (!email.gmail_message_id) return null;

  return (
    <div className="p-3 rounded-lg bg-[hsl(220,20%,16%)]">
      <div className="flex items-center gap-2 flex-wrap">
        <Tag className="h-4 w-4 text-purple-400 shrink-0" />
        <span className="text-sm shrink-0">Labels :</span>
        {currentLabels.length > 0 ? (
          currentLabels.map((label: any) => (
            <Badge
              key={label.id}
              variant="outline"
              className={cn("text-xs", getLabelColorClass(label.id))}
            >
              {getDisplayName(label)}
            </Badge>
          ))
        ) : (
          <span className="text-sm text-muted-foreground">Aucun label</span>
        )}
        <div className="relative ml-auto">
          <Button
            variant="outline"
            size="sm"
            className="text-xs border-[hsl(220,20%,25%)] gap-1"
            onClick={() => setShowLabelPicker(!showLabelPicker)}
          >
            <Tag className="h-3 w-3" />
            Gérer
          </Button>
          {showLabelPicker && (
            <div className="absolute right-0 top-full mt-1 z-50 bg-[hsl(220,20%,14%)] border border-[hsl(220,20%,25%)] rounded-md shadow-lg p-2 min-w-[220px] max-h-[300px] overflow-y-auto">
              <p className="text-xs text-muted-foreground px-2 py-1 mb-1">Cliquez pour ajouter/retirer</p>
              {availableLabels.map((label) => {
                const isActive = currentLabelIds.has(label.id);
                return (
                  <button
                    key={label.id}
                    className={cn(
                      "w-full text-left px-3 py-1.5 text-sm rounded flex items-center justify-between gap-2",
                      isActive
                        ? "bg-purple-500/15 text-purple-300"
                        : "hover:bg-[hsl(220,20%,20%)]"
                    )}
                    onClick={() => handleToggleLabel(label.id)}
                    disabled={modifyLabels.isPending}
                  >
                    <span className="truncate">{getDisplayName(label)}</span>
                    {isActive && <CheckCircle2 className="h-3 w-3 text-purple-400 shrink-0" />}
                  </button>
                );
              })}
              {availableLabels.length === 0 && (
                <p className="text-sm text-muted-foreground px-2 py-2">Aucun label disponible</p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ---- Main page ----
const AdminInbox = () => {
  const [searchParams] = useSearchParams();
  const [selectedTab, setSelectedTab] = useState('inbox');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedEmail, setSelectedEmail] = useState<InboxEmail | null>(null);
  const [recipientFilter, setRecipientFilter] = useState<string>('all');
  const [compose, setCompose] = useState<ComposeState>({
    isOpen: false, mode: 'new', to: '', subject: '', body: '',
  });
  
  const isArchived = selectedTab === 'archived';
  const { data: emails, isLoading, refetch } = useInboxEmails({ isArchived });
  const updateEmail = useUpdateInboxEmail();
  const deleteEmail = useDeleteInboxEmail();
  
  // Gmail connection
  const { 
    isConnected, 
    connectedEmail, 
    allConnections,
    connectGmail, 
    disconnectGmail, 
    isDisconnecting,
    isLoading: isConnectionLoading 
  } = useGmailConnection();

  // Handle OAuth callback
  useEffect(() => {
    const connected = searchParams.get('connected');
    const email = searchParams.get('email');
    const error = searchParams.get('error');

    if (connected === 'true' && email) {
      toast.success(`Gmail connecté : ${email}`);
      // Clean URL
      window.history.replaceState({}, '', '/admin/inbox');
    } else if (error) {
      toast.error(`Erreur de connexion : ${error}`);
      window.history.replaceState({}, '', '/admin/inbox');
    }
  }, [searchParams]);

  // Get unique recipient emails for filter
  const recipientEmails = [...new Set(emails?.map(e => e.recipient_email).filter(Boolean) || [])];

  const filteredEmails = emails?.filter(email => {
    // Recipient filter
    if (recipientFilter !== 'all' && email.recipient_email !== recipientFilter) {
      return false;
    }

    // Search filter
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      email.from_email.toLowerCase().includes(query) ||
      email.from_name?.toLowerCase().includes(query) ||
      email.subject?.toLowerCase().includes(query) ||
      email.contact?.first_name?.toLowerCase().includes(query) ||
      email.contact?.last_name?.toLowerCase().includes(query)
    );
  });

  const unreadCount = emails?.filter(e => e.status === 'unread').length || 0;

  const handleReply = (email: InboxEmail) => {
    setCompose({
      isOpen: true,
      mode: 'reply',
      to: email.from_email,
      subject: email.subject?.startsWith('Re:') ? email.subject : `Re: ${email.subject || ''}`,
      body: `\n\n\n---\nLe ${format(new Date(email.received_at), 'PPP à HH:mm', { locale: fr })}, ${email.from_name || email.from_email} a écrit :\n\n${email.body_text || ''}`,
      replyToEmail: email,
    });
    setSelectedEmail(null);
  };

  const handleCompose = () => {
    setCompose({
      isOpen: true, mode: 'new', to: '', subject: '', body: '',
    });
  };

  const handleMarkAsRead = async (email: InboxEmail) => {
    if (email.status === 'unread') {
      await updateEmail.mutateAsync({ id: email.id, updates: { status: 'read' } });
    }
  };

  const handleArchive = async (email: InboxEmail) => {
    await updateEmail.mutateAsync({ id: email.id, updates: { is_archived: !email.is_archived } });
  };

  const handleDelete = async (email: InboxEmail) => {
    if (confirm('Voulez-vous vraiment supprimer cet email ?')) {
      await deleteEmail.mutateAsync(email.id);
      setSelectedEmail(null);
    }
  };

  const openEmailDetail = async (email: InboxEmail) => {
    setSelectedEmail(email);
    await handleMarkAsRead(email);
  };

  return (
    <AdminLayout 
      title="Boîte de réception" 
      description="Emails reçus via Gmail - Vue partagée de l'équipe"
    >
      <div className="space-y-6">
        {/* Gmail Connection Status */}
        <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,22%)]">
          <CardContent className="p-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className={cn(
                  "p-2 rounded-lg",
                  isConnected ? "bg-green-500/20" : "bg-yellow-500/20"
                )}>
                  {isConnected ? (
                    <CheckCircle2 className="h-5 w-5 text-green-400" />
                  ) : (
                    <AlertCircle className="h-5 w-5 text-yellow-400" />
                  )}
                </div>
                <div>
                  <p className="font-medium">
                    {isConnected ? 'Gmail connecté' : 'Gmail non connecté'}
                  </p>
                  {isConnected && connectedEmail && (
                    <p className="text-sm text-muted-foreground">{connectedEmail}</p>
                  )}
                  {!isConnected && (
                    <p className="text-sm text-muted-foreground">
                      Connectez votre compte Gmail pour synchroniser vos emails
                    </p>
                  )}
                </div>
              </div>
              
              <div className="flex gap-2">
                {isConnected ? (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => disconnectGmail()}
                    disabled={isDisconnecting}
                    className="border-destructive/50 text-destructive hover:bg-destructive/10"
                  >
                    <Unlink className="h-4 w-4 mr-2" />
                    Déconnecter
                  </Button>
                ) : (
                  <Button
                    onClick={connectGmail}
                    disabled={isConnectionLoading}
                    className="bg-primary hover:bg-primary/90"
                  >
                    <Link2 className="h-4 w-4 mr-2" />
                    Connecter Gmail
                  </Button>
                )}
              </div>
            </div>

            {/* Team connections */}
            {allConnections && allConnections.length > 0 && (
              <div className="mt-4 pt-4 border-t border-[hsl(220,20%,22%)]">
                <div className="flex items-center gap-2 mb-2">
                  <Users className="h-4 w-4 text-muted-foreground" />
                  <span className="text-sm text-muted-foreground">Comptes Gmail de l'équipe :</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {allConnections.map((conn) => (
                    <Badge 
                      key={conn.id} 
                      variant="outline" 
                      className="bg-[hsl(220,20%,16%)] border-[hsl(220,20%,25%)]"
                    >
                      <Mail className="h-3 w-3 mr-1" />
                      {conn.email}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Header actions */}
        <div className="flex flex-col sm:flex-row gap-4 justify-between">
          <div className="flex flex-1 gap-4 max-w-2xl">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Rechercher par expéditeur, objet..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 bg-[hsl(220,20%,14%)] border-[hsl(220,20%,22%)]"
              />
            </div>
            
            {recipientEmails.length > 1 && (
              <Select value={recipientFilter} onValueChange={setRecipientFilter}>
                <SelectTrigger className="w-[200px] bg-[hsl(220,20%,14%)] border-[hsl(220,20%,22%)]">
                  <SelectValue placeholder="Tous les destinataires" />
                </SelectTrigger>
                <SelectContent className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,22%)]">
                  <SelectItem value="all">Tous les destinataires</SelectItem>
                  {recipientEmails.map((email) => (
                    <SelectItem key={email} value={email!}>
                      {email}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>
          
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => refetch()}
              className="border-[hsl(220,20%,22%)]"
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              Actualiser
            </Button>
            {isConnected && (
              <Button
                onClick={handleCompose}
                className="bg-primary hover:bg-primary/90 gap-2"
              >
                <Plus className="h-4 w-4" />
                Nouveau message
              </Button>
            )}
          </div>
        </div>

        {/* Tabs */}
        <Tabs value={selectedTab} onValueChange={setSelectedTab}>
          <TabsList className="bg-[hsl(220,20%,14%)]">
            <TabsTrigger value="inbox" className="gap-2">
              <InboxIcon className="h-4 w-4" />
              Boîte de réception
              {unreadCount > 0 && (
                <Badge variant="secondary" className="ml-1 bg-blue-500/20 text-blue-400">
                  {unreadCount}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="archived" className="gap-2">
              <Archive className="h-4 w-4" />
              Archivés
            </TabsTrigger>
          </TabsList>

          <TabsContent value="inbox" className="mt-4">
            <EmailList 
              emails={filteredEmails}
              isLoading={isLoading}
              onSelect={openEmailDetail}
              onArchive={handleArchive}
              onDelete={handleDelete}
              showRecipient={recipientEmails.length > 1}
            />
          </TabsContent>

          <TabsContent value="archived" className="mt-4">
            <EmailList 
              emails={filteredEmails}
              isLoading={isLoading}
              onSelect={openEmailDetail}
              onArchive={handleArchive}
              onDelete={handleDelete}
              showRecipient={recipientEmails.length > 1}
            />
          </TabsContent>
        </Tabs>

        {/* Compose dialog */}
        <ComposeEmailDialog
          compose={compose}
          setCompose={setCompose}
          isConnected={isConnected}
          connectedEmail={connectedEmail}
          onSent={() => refetch()}
        />

        {/* Email detail dialog */}
        <Dialog open={!!selectedEmail} onOpenChange={() => setSelectedEmail(null)}>
          <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto bg-[hsl(220,20%,12%)] border-[hsl(220,20%,22%)]">
            {selectedEmail && (
              <>
                <DialogHeader>
                  <DialogTitle className="text-xl font-serif">
                    {selectedEmail.subject || '(Sans objet)'}
                  </DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  {/* Email metadata */}
                  <div className="flex flex-wrap gap-4 text-sm text-muted-foreground border-b border-[hsl(220,20%,22%)] pb-4">
                    <div>
                      <span className="text-foreground font-medium">De :</span>{' '}
                      {selectedEmail.from_name ? (
                        <>
                          {selectedEmail.from_name} &lt;{selectedEmail.from_email}&gt;
                        </>
                      ) : (
                        selectedEmail.from_email
                      )}
                    </div>
                    <div>
                      <span className="text-foreground font-medium">À :</span>{' '}
                      {selectedEmail.recipient_email || selectedEmail.to_email}
                    </div>
                    <div>
                      <span className="text-foreground font-medium">Reçu :</span>{' '}
                      {format(new Date(selectedEmail.received_at), 'PPP à HH:mm', { locale: fr })}
                    </div>
                  </div>

                  {/* Contact link */}
                  {selectedEmail.contact && (
                    <div className="flex items-center gap-2 p-3 rounded-lg bg-[hsl(220,20%,16%)]">
                      <User className="h-4 w-4 text-primary" />
                      <span className="text-sm">Contact associé :</span>
                      <Link 
                        to={`/admin/crm?contact=${selectedEmail.contact.id}`}
                        className="text-primary hover:underline flex items-center gap-1"
                      >
                        {selectedEmail.contact.first_name} {selectedEmail.contact.last_name}
                        <ExternalLink className="h-3 w-3" />
                      </Link>
                    </div>
                  )}

                  {/* Candidature link */}
                  <CandidatureLinkSection
                    email={selectedEmail}
                    onUpdate={() => refetch()}
                  />

                  {/* Attachments */}
                  {(() => {
                    const attachments = (selectedEmail as any).attachments;
                    const parsed = typeof attachments === 'string' ? JSON.parse(attachments || '[]') : (attachments || []);
                    if (parsed.length > 0) {
                      return (
                        <div className="p-3 rounded-lg bg-[hsl(220,20%,16%)] space-y-2">
                          <p className="text-sm font-medium">{parsed.length} pièce(s) jointe(s)</p>
                          <div className="flex flex-wrap gap-2">
                            {parsed.map((att: any, idx: number) => (
                              <Button
                                key={idx}
                                variant="outline"
                                size="sm"
                                className="border-[hsl(220,20%,25%)] text-xs gap-1"
                                onClick={async () => {
                                  try {
                                    toast.info('Téléchargement en cours...');
                                    const { data, error } = await supabase.functions.invoke('gmail-get-attachment', {
                                      body: {
                                        messageId: selectedEmail.gmail_message_id,
                                        attachmentId: att.attachmentId,
                                        recipientEmail: selectedEmail.recipient_email,
                                      },
                                    });
                                    if (error || data?.error) {
                                      toast.error('Erreur: ' + (data?.error || error?.message));
                                      return;
                                    }
                                    // Convert base64url to base64 and download
                                    const b64 = data.data.replace(/-/g, '+').replace(/_/g, '/');
                                    const byteCharacters = atob(b64);
                                    const byteNumbers = new Array(byteCharacters.length);
                                    for (let i = 0; i < byteCharacters.length; i++) {
                                      byteNumbers[i] = byteCharacters.charCodeAt(i);
                                    }
                                    const blob = new Blob([new Uint8Array(byteNumbers)], { type: att.mimeType });
                                    const url = URL.createObjectURL(blob);
                                    const a = document.createElement('a');
                                    a.href = url;
                                    a.download = att.filename;
                                    a.click();
                                    URL.revokeObjectURL(url);
                                    toast.success('Téléchargé: ' + att.filename);
                                  } catch (err: any) {
                                    toast.error('Erreur: ' + err.message);
                                  }
                                }}
                              >
                                📎 {att.filename} ({Math.round(att.size / 1024)}Ko)
                              </Button>
                            ))}
                          </div>
                        </div>
                      );
                    }
                    return null;
                  })()}

                  {/* Gmail Labels */}
                  <GmailLabelsSection
                    email={selectedEmail}
                    onUpdate={() => refetch()}
                  />

                  {/* Email body */}
                  <div className="prose prose-invert prose-sm max-w-none">
                    {selectedEmail.body_html ? (
                      <div
                        dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(selectedEmail.body_html, { FORBID_TAGS: ['script', 'iframe', 'object', 'embed', 'form'], FORBID_ATTR: ['onerror', 'onload', 'onclick', 'onmouseover'] }) }}
                        className="bg-white text-black p-4 rounded-lg"
                      />
                    ) : (
                      <pre className="whitespace-pre-wrap font-sans text-foreground bg-[hsl(220,20%,16%)] p-4 rounded-lg">
                        {selectedEmail.body_text || '(Aucun contenu)'}
                      </pre>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2 pt-4 border-t border-[hsl(220,20%,22%)]">
                    {isConnected && (
                      <Button
                        onClick={() => handleReply(selectedEmail)}
                        className="bg-primary hover:bg-primary/90 gap-2"
                      >
                        <Reply className="h-4 w-4" />
                        Répondre
                      </Button>
                    )}
                    <Button
                      variant="outline"
                      onClick={() => handleArchive(selectedEmail)}
                      className="border-[hsl(220,20%,22%)]"
                    >
                      <Archive className="h-4 w-4 mr-2" />
                      {selectedEmail.is_archived ? 'Désarchiver' : 'Archiver'}
                    </Button>
                    <Button
                      variant="destructive"
                      onClick={() => handleDelete(selectedEmail)}
                    >
                      <Trash2 className="h-4 w-4 mr-2" />
                      Supprimer
                    </Button>
                  </div>
                </div>
              </>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </AdminLayout>
  );
};

interface EmailListProps {
  emails: InboxEmail[] | undefined;
  isLoading: boolean;
  onSelect: (email: InboxEmail) => void;
  onArchive: (email: InboxEmail) => void;
  onDelete: (email: InboxEmail) => void;
  showRecipient?: boolean;
}

const EmailList = ({ emails, isLoading, onSelect, onArchive, onDelete, showRecipient }: EmailListProps) => {
  if (isLoading) {
    return (
      <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,22%)]">
        <CardContent className="p-8 text-center text-muted-foreground">
          <RefreshCw className="h-8 w-8 mx-auto mb-2 animate-spin" />
          Chargement...
        </CardContent>
      </Card>
    );
  }

  if (!emails?.length) {
    return (
      <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,22%)]">
        <CardContent className="p-8 text-center text-muted-foreground">
          <InboxIcon className="h-12 w-12 mx-auto mb-3 opacity-50" />
          <p>Aucun email</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,22%)]">
      <CardContent className="p-0">
        <div className="divide-y divide-[hsl(220,20%,22%)]">
          {emails.map((email) => {
            const config = statusConfig[email.status] || statusConfig.read;
            const StatusIcon = config.icon;
            
            return (
              <div
                key={email.id}
                className={cn(
                  "flex items-start gap-4 p-4 hover:bg-[hsl(220,20%,16%)] cursor-pointer transition-colors",
                  email.status === 'unread' && "bg-[hsl(220,20%,15%)]"
                )}
                onClick={() => onSelect(email)}
              >
                <div className="mt-1">
                  <StatusIcon className={cn(
                    "h-5 w-5",
                    email.status === 'unread' ? "text-blue-400" : "text-muted-foreground"
                  )} />
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <span className={cn(
                      "font-medium truncate",
                      email.status === 'unread' ? "text-foreground" : "text-muted-foreground"
                    )}>
                      {email.from_name || email.from_email}
                    </span>
                    {showRecipient && email.recipient_email && (
                      <Badge variant="outline" className="text-xs border-[hsl(220,20%,30%)] text-muted-foreground">
                        → {email.recipient_email.split('@')[0]}
                      </Badge>
                    )}
                    {email.contact && (
                      <Badge variant="outline" className="text-xs border-primary/30 text-primary">
                        <User className="h-3 w-3 mr-1" />
                        CRM
                      </Badge>
                    )}
                    {email.candidature && (
                      <Badge variant="outline" className="text-xs border-orange-400/30 text-orange-400">
                        <FileText className="h-3 w-3 mr-1" />
                        {programLabels[email.candidature.program] || email.candidature.program}
                      </Badge>
                    )}
                    {email.attachments && email.attachments.length > 0 && (
                      <Paperclip className="h-3 w-3 text-muted-foreground" />
                    )}
                    {(() => {
                      const raw = (email as any).gmail_labels;
                      const parsed = typeof raw === 'string' ? JSON.parse(raw || '[]') : (raw || []);
                      const visible = parsed.filter((l: any) => isVisibleLabel(l.id) && l.id !== 'INBOX');
                      if (visible.length === 0) return null;
                      return visible.slice(0, 3).map((l: any) => (
                        <Badge key={l.id} variant="outline" className={cn("text-[10px] px-1.5 py-0", getLabelColorClass(l.id))}>
                          {getDisplayName(l)}
                        </Badge>
                      ));
                    })()}
                  </div>
                  <p className={cn(
                    "text-sm truncate mb-1",
                    email.status === 'unread' ? "text-foreground font-medium" : "text-muted-foreground"
                  )}>
                    {email.subject || '(Sans objet)'}
                  </p>
                  <p className="text-xs text-muted-foreground truncate">
                    {email.body_text?.substring(0, 100)}...
                  </p>
                </div>

                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span className="whitespace-nowrap">
                    {format(new Date(email.received_at), 'dd/MM HH:mm', { locale: fr })}
                  </span>
                  
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="bg-[hsl(220,20%,16%)] border-[hsl(220,20%,25%)]">
                      <DropdownMenuItem onClick={(e) => { e.stopPropagation(); onArchive(email); }}>
                        <Archive className="h-4 w-4 mr-2" />
                        {email.is_archived ? 'Désarchiver' : 'Archiver'}
                      </DropdownMenuItem>
                      <DropdownMenuItem 
                        onClick={(e) => { e.stopPropagation(); onDelete(email); }}
                        className="text-destructive focus:text-destructive"
                      >
                        <Trash2 className="h-4 w-4 mr-2" />
                        Supprimer
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
};

export default AdminInbox;