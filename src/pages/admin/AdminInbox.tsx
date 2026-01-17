import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import AdminLayout from '@/components/admin/AdminLayout';
import { useInboxEmails, useUpdateInboxEmail, useDeleteInboxEmail, InboxEmail } from '@/hooks/useInboxEmails';
import { useGmailConnection } from '@/hooks/useGmailConnection';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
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
  Users
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

const statusConfig: Record<string, { label: string; color: string; icon: React.ElementType }> = {
  unread: { label: 'Non lu', color: 'bg-blue-500/20 text-blue-400', icon: Mail },
  read: { label: 'Lu', color: 'bg-muted text-muted-foreground', icon: MailOpen },
  replied: { label: 'Répondu', color: 'bg-green-500/20 text-green-400', icon: CheckCircle2 },
  pending: { label: 'En attente', color: 'bg-yellow-500/20 text-yellow-400', icon: Clock },
};

const AdminInbox = () => {
  const [searchParams] = useSearchParams();
  const [selectedTab, setSelectedTab] = useState('inbox');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedEmail, setSelectedEmail] = useState<InboxEmail | null>(null);
  const [recipientFilter, setRecipientFilter] = useState<string>('all');
  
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
          
          <Button
            variant="outline"
            onClick={() => refetch()}
            className="border-[hsl(220,20%,22%)]"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Actualiser
          </Button>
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

                  {/* Email body */}
                  <div className="prose prose-invert prose-sm max-w-none">
                    {selectedEmail.body_html ? (
                      <div 
                        dangerouslySetInnerHTML={{ __html: selectedEmail.body_html }}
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