import { useState } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import { useInboxEmails, useUpdateInboxEmail, useDeleteInboxEmail, InboxEmail } from '@/hooks/useInboxEmails';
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
  Clock
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';

const statusConfig: Record<string, { label: string; color: string; icon: React.ElementType }> = {
  unread: { label: 'Non lu', color: 'bg-blue-500/20 text-blue-400', icon: Mail },
  read: { label: 'Lu', color: 'bg-muted text-muted-foreground', icon: MailOpen },
  replied: { label: 'Répondu', color: 'bg-green-500/20 text-green-400', icon: CheckCircle2 },
  pending: { label: 'En attente', color: 'bg-yellow-500/20 text-yellow-400', icon: Clock },
};

const AdminInbox = () => {
  const [selectedTab, setSelectedTab] = useState('inbox');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedEmail, setSelectedEmail] = useState<InboxEmail | null>(null);
  
  const isArchived = selectedTab === 'archived';
  const { data: emails, isLoading, refetch } = useInboxEmails({ isArchived });
  const updateEmail = useUpdateInboxEmail();
  const deleteEmail = useDeleteInboxEmail();

  const filteredEmails = emails?.filter(email => {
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
      description="Emails reçus via les alias @weid.education"
    >
      <div className="space-y-6">
        {/* Header actions */}
        <div className="flex flex-col sm:flex-row gap-4 justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Rechercher par expéditeur, objet..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-[hsl(220,20%,14%)] border-[hsl(220,20%,22%)]"
            />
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
            />
          </TabsContent>

          <TabsContent value="archived" className="mt-4">
            <EmailList 
              emails={filteredEmails}
              isLoading={isLoading}
              onSelect={openEmailDetail}
              onArchive={handleArchive}
              onDelete={handleDelete}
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
                      {selectedEmail.to_email}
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
}

const EmailList = ({ emails, isLoading, onSelect, onArchive, onDelete }: EmailListProps) => {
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
                  <div className="flex items-center gap-2 mb-1">
                    <span className={cn(
                      "font-medium truncate",
                      email.status === 'unread' ? "text-foreground" : "text-muted-foreground"
                    )}>
                      {email.from_name || email.from_email}
                    </span>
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
