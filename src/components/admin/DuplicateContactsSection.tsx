import { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { AlertTriangle, Mail, Phone, Users, ChevronDown, ChevronUp, Merge } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import MergeContactsDialog from './MergeContactsDialog';
import { useContactProfile } from '@/hooks/useContactProfile';

interface DuplicateGroup {
  key: string;
  type: 'email' | 'phone';
  value: string;
  contacts: any[];
}

interface DuplicateContactsSectionProps {
  onContactClick?: (contact: any) => void;
}

const DuplicateContactsSection = ({ onContactClick }: DuplicateContactsSectionProps) => {
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(new Set());
  const [mergeDialogOpen, setMergeDialogOpen] = useState(false);
  const [selectedGroup, setSelectedGroup] = useState<DuplicateGroup | null>(null);
  const { openContactProfile } = useContactProfile();

  const handleContactClick = (contact: any) => {
    openContactProfile(contact);
    onContactClick?.(contact);
  };

  const { data: contacts, isLoading } = useQuery({
    queryKey: ['crm-contacts-duplicates'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('contacts_prepa' as any)
        .select('*')
        .order('created_at', { ascending: true });
      if (error) throw error;
      return data as any[];
    },
  });

  // Detect duplicates by email and phone
  const duplicateGroups = useMemo(() => {
    if (!contacts) return [];

    const emailMap = new Map<string, any[]>();
    const phoneMap = new Map<string, any[]>();

    contacts.forEach(contact => {
      // Group by email (case insensitive, trimmed)
      if (contact.email) {
        const normalizedEmail = contact.email.toLowerCase().trim();
        if (!emailMap.has(normalizedEmail)) {
          emailMap.set(normalizedEmail, []);
        }
        emailMap.get(normalizedEmail)!.push(contact);
      }

      // Group by phone (normalized - remove spaces, dashes, dots)
      if (contact.phone) {
        const normalizedPhone = contact.phone.replace(/[\s\-\.()]/g, '').replace(/^(\+33|0033)/, '0');
        if (normalizedPhone.length >= 10) {
          if (!phoneMap.has(normalizedPhone)) {
            phoneMap.set(normalizedPhone, []);
          }
          phoneMap.get(normalizedPhone)!.push(contact);
        }
      }
    });

    const groups: DuplicateGroup[] = [];

    // Add email duplicates
    emailMap.forEach((contactList, email) => {
      if (contactList.length > 1) {
        groups.push({
          key: `email-${email}`,
          type: 'email',
          value: email,
          contacts: contactList,
        });
      }
    });

    // Add phone duplicates (only if not already grouped by email)
    phoneMap.forEach((contactList, phone) => {
      if (contactList.length > 1) {
        // Check if these contacts are already grouped by email
        const emails = new Set(contactList.map(c => c.email?.toLowerCase().trim()).filter(Boolean));
        const alreadyGrouped = groups.some(g => 
          g.type === 'email' && 
          g.contacts.some(c => emails.has(c.email?.toLowerCase().trim()))
        );
        
        if (!alreadyGrouped) {
          groups.push({
            key: `phone-${phone}`,
            type: 'phone',
            value: contactList[0].phone, // Use original formatting
            contacts: contactList,
          });
        }
      }
    });

    return groups.sort((a, b) => b.contacts.length - a.contacts.length);
  }, [contacts]);

  const toggleGroup = (key: string) => {
    setExpandedGroups(prev => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  };

  const handleMerge = (group: DuplicateGroup) => {
    setSelectedGroup(group);
    setMergeDialogOpen(true);
  };

  if (isLoading) {
    return (
      <Card className="bg-[hsl(220,20%,12%)] border-[hsl(220,20%,18%)]">
        <CardContent className="py-8 text-center text-muted-foreground">
          Analyse des doublons...
        </CardContent>
      </Card>
    );
  }

  if (duplicateGroups.length === 0) {
    return (
      <Card className="bg-[hsl(220,20%,12%)] border-[hsl(220,20%,18%)]">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <Users className="h-5 w-5 text-green-400" />
            Aucun doublon détecté
          </CardTitle>
        </CardHeader>
        <CardContent className="text-muted-foreground">
          Tous vos contacts ont des emails et téléphones uniques.
        </CardContent>
      </Card>
    );
  }

  const totalDuplicates = duplicateGroups.reduce((sum, g) => sum + g.contacts.length, 0);

  return (
    <>
      <Card className="bg-[hsl(220,20%,12%)] border-[hsl(220,20%,18%)]">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <AlertTriangle className="h-5 w-5 text-amber-400" />
            {duplicateGroups.length} groupe{duplicateGroups.length > 1 ? 's' : ''} de doublons détecté{duplicateGroups.length > 1 ? 's' : ''}
            <Badge variant="outline" className="ml-2 bg-amber-500/10 text-amber-400 border-amber-500/30">
              {totalDuplicates} contacts concernés
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ScrollArea className="max-h-[500px]">
            <div className="space-y-3">
              {duplicateGroups.map(group => (
                <div
                  key={group.key}
                  className="border border-[hsl(220,20%,20%)] rounded-lg overflow-hidden"
                >
                  {/* Group header */}
                  <div
                    className="flex items-center justify-between p-3 bg-[hsl(220,20%,14%)] cursor-pointer hover:bg-[hsl(220,20%,16%)]"
                    onClick={() => toggleGroup(group.key)}
                  >
                    <div className="flex items-center gap-3">
                      {group.type === 'email' ? (
                        <Mail className="h-4 w-4 text-blue-400" />
                      ) : (
                        <Phone className="h-4 w-4 text-green-400" />
                      )}
                      <span className="font-medium">{group.value}</span>
                      <Badge variant="outline" className="text-xs">
                        {group.contacts.length} contacts
                      </Badge>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-7 text-xs border-primary/50 text-primary hover:bg-primary/10"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleMerge(group);
                        }}
                      >
                        <Merge className="h-3 w-3 mr-1" />
                        Fusionner
                      </Button>
                      {expandedGroups.has(group.key) ? (
                        <ChevronUp className="h-4 w-4 text-muted-foreground" />
                      ) : (
                        <ChevronDown className="h-4 w-4 text-muted-foreground" />
                      )}
                    </div>
                  </div>

                  {/* Expanded contacts list */}
                  {expandedGroups.has(group.key) && (
                    <div className="divide-y divide-[hsl(220,20%,18%)]">
                      {group.contacts.map((contact, idx) => (
                        <div
                          key={contact.id}
                          className="p-3 hover:bg-[hsl(220,20%,15%)] cursor-pointer flex items-center justify-between"
                          onClick={() => handleContactClick(contact)}
                        >
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-medium">
                                {contact.first_name} {contact.last_name}
                              </span>
                              {idx === 0 && (
                                <Badge className="text-[10px] bg-green-500/20 text-green-400 border-green-500/30">
                                  Plus ancien
                                </Badge>
                              )}
                              {contact.profil && (
                                <Badge variant="outline" className="text-[10px]">
                                  {contact.profil}
                                </Badge>
                              )}
                            </div>
                            <div className="text-sm text-muted-foreground mt-1">
                              {contact.email}
                              {contact.phone && ` • ${contact.phone}`}
                            </div>
                            <div className="text-xs text-muted-foreground mt-0.5">
                              Créé le {format(new Date(contact.created_at), 'dd MMM yyyy', { locale: fr })}
                              {contact.source && ` • Source: ${contact.source}`}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>

      <MergeContactsDialog
        open={mergeDialogOpen}
        onOpenChange={setMergeDialogOpen}
        duplicateGroup={selectedGroup}
      />
    </>
  );
};

export default DuplicateContactsSection;
