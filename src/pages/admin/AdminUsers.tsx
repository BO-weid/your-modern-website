import { useState, useEffect } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Loader2, UserPlus, Trash2, Mail, Shield, Users, KeyRound } from 'lucide-react';

interface AdminUser {
  user_id: string;
  email: string;
  full_name: string | null;
  created_at: string;
}

const AdminUsers = () => {
  const [admins, setAdmins] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteFullName, setInviteFullName] = useState('');
  const [inviting, setInviting] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [resetDialogOpen, setResetDialogOpen] = useState(false);
  const [resettingPasswords, setResettingPasswords] = useState(false);
  const [resettingUserId, setResettingUserId] = useState<string | null>(null);
  const { user } = useAuth();
  const { toast } = useToast();

  const fetchAdmins = async () => {
    try {
      const { data, error } = await supabase
        .from('user_roles')
        .select('user_id, created_at')
        .eq('role', 'admin');

      if (error) throw error;

      // Fetch profile info for each admin
      const adminUsers: AdminUser[] = [];
      for (const role of data || []) {
        const { data: profile } = await supabase
          .from('profiles')
          .select('email, full_name')
          .eq('user_id', role.user_id)
          .single();

        adminUsers.push({
          user_id: role.user_id,
          email: profile?.email || 'Email inconnu',
          full_name: profile?.full_name || null,
          created_at: role.created_at,
        });
      }

      setAdmins(adminUsers);
    } catch (error) {
      console.error('Error fetching admins:', error);
      toast({
        variant: 'destructive',
        title: 'Erreur',
        description: 'Impossible de charger la liste des administrateurs',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdmins();
  }, []);

  const handleInviteAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setInviting(true);

    try {
      const { data, error } = await supabase.functions.invoke('invite-admin', {
        body: { email: inviteEmail, fullName: inviteFullName },
      });

      if (error) throw error;

      if (data?.error) {
        throw new Error(data.error);
      }

      toast({
        title: 'Invitation envoyée',
        description: `Un email d'invitation a été envoyé à ${inviteEmail}`,
      });

      setInviteEmail('');
      setInviteFullName('');
      setDialogOpen(false);
      fetchAdmins();
    } catch (error: any) {
      console.error('Error inviting admin:', error);
      toast({
        variant: 'destructive',
        title: 'Erreur',
        description: error.message || 'Impossible d\'envoyer l\'invitation',
      });
    } finally {
      setInviting(false);
    }
  };

  const handleDeleteAdmin = async (userId: string, email: string) => {
    if (userId === user?.id) {
      toast({
        variant: 'destructive',
        title: 'Action impossible',
        description: 'Vous ne pouvez pas supprimer votre propre compte',
      });
      return;
    }

    try {
      const { error } = await supabase.functions.invoke('delete-admin', {
        body: { userId },
      });

      if (error) throw error;

      toast({
        title: 'Administrateur supprimé',
        description: `${email} n'a plus accès à l'espace admin`,
      });

      fetchAdmins();
    } catch (error: any) {
      console.error('Error deleting admin:', error);
      toast({
        variant: 'destructive',
        title: 'Erreur',
        description: error.message || 'Impossible de supprimer l\'administrateur',
      });
    }
  };

  const handleResetAllPasswords = async () => {
    setResettingPasswords(true);

    try {
      const { data, error } = await supabase.functions.invoke('reset-all-admin-passwords');

      if (error) throw error;

      if (data?.error) {
        throw new Error(data.error);
      }

      toast({
        title: 'Emails envoyés',
        description: `${data.sent} email(s) de réinitialisation envoyé(s) sur ${data.total} administrateur(s)`,
      });

      setResetDialogOpen(false);
    } catch (error: any) {
      console.error('Error resetting passwords:', error);
      toast({
        variant: 'destructive',
        title: 'Erreur',
        description: error.message || 'Impossible d\'envoyer les emails de réinitialisation',
      });
    } finally {
      setResettingPasswords(false);
    }
  };

  const handleResetSinglePassword = async (admin: AdminUser) => {
    setResettingUserId(admin.user_id);

    try {
      const { data, error } = await supabase.functions.invoke('reset-admin-password', {
        body: { 
          userId: admin.user_id, 
          email: admin.email, 
          fullName: admin.full_name 
        },
      });

      if (error) throw error;

      if (data?.error) {
        throw new Error(data.error);
      }

      toast({
        title: 'Email envoyé',
        description: `Un email de réinitialisation a été envoyé à ${admin.email}`,
      });
    } catch (error: any) {
      console.error('Error resetting password:', error);
      toast({
        variant: 'destructive',
        title: 'Erreur',
        description: error.message || 'Impossible d\'envoyer l\'email de réinitialisation',
      });
    } finally {
      setResettingUserId(null);
    }
  };

  return (
    <AdminLayout title="Gestion des administrateurs" description="Inviter et gérer les accès administrateur">
      <div className="space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Administrateurs</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-foreground">{admins.length}</div>
            </CardContent>
          </Card>

          <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">Votre compte</CardTitle>
              <Shield className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-sm font-medium text-foreground truncate">{user?.email}</div>
            </CardContent>
          </Card>
        </div>

        {/* Admin list */}
        <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-foreground">Liste des administrateurs</CardTitle>
              <CardDescription>Tous les utilisateurs ayant accès à l'espace admin</CardDescription>
            </div>
            <div className="flex gap-2">
              <AlertDialog open={resetDialogOpen} onOpenChange={setResetDialogOpen}>
                <AlertDialogTrigger asChild>
                  <Button variant="outline">
                    <KeyRound className="h-4 w-4 mr-2" />
                    Réinitialiser tous les mots de passe
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
                  <AlertDialogHeader>
                    <AlertDialogTitle className="text-foreground">Réinitialiser tous les mots de passe ?</AlertDialogTitle>
                    <AlertDialogDescription>
                      Un email sera envoyé à tous les {admins.length} administrateur(s) leur demandant de créer un nouveau mot de passe. Cette action est recommandée pour des raisons de sécurité.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel className="bg-transparent border-[hsl(220,20%,25%)] text-foreground hover:bg-[hsl(220,20%,18%)]">
                      Annuler
                    </AlertDialogCancel>
                    <AlertDialogAction
                      onClick={handleResetAllPasswords}
                      disabled={resettingPasswords}
                      className="bg-primary hover:bg-primary/90"
                    >
                      {resettingPasswords && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                      <Mail className="h-4 w-4 mr-2" />
                      Envoyer les emails
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>

              <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <UserPlus className="h-4 w-4 mr-2" />
                    Inviter un admin
                  </Button>
                </DialogTrigger>
              <DialogContent className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
                <DialogHeader>
                  <DialogTitle className="text-foreground">Inviter un administrateur</DialogTitle>
                  <DialogDescription>
                    Un email d'invitation sera envoyé à cette adresse avec un lien pour créer un mot de passe.
                  </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleInviteAdmin} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="fullName" className="text-foreground">Nom complet</Label>
                    <Input
                      id="fullName"
                      value={inviteFullName}
                      onChange={(e) => setInviteFullName(e.target.value)}
                      placeholder="Jean Dupont"
                      className="bg-[hsl(220,20%,18%)] border-[hsl(220,20%,25%)] text-foreground"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-foreground">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      value={inviteEmail}
                      onChange={(e) => setInviteEmail(e.target.value)}
                      placeholder="admin@weid.fr"
                      className="bg-[hsl(220,20%,18%)] border-[hsl(220,20%,25%)] text-foreground"
                      required
                    />
                  </div>
                  <DialogFooter>
                    <Button type="submit" disabled={inviting}>
                      {inviting && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                      <Mail className="h-4 w-4 mr-2" />
                      Envoyer l'invitation
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
              </Dialog>
            </div>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : admins.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                Aucun administrateur trouvé
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow className="border-[hsl(220,20%,20%)]">
                    <TableHead className="text-muted-foreground">Nom</TableHead>
                    <TableHead className="text-muted-foreground">Email</TableHead>
                    <TableHead className="text-muted-foreground">Ajouté le</TableHead>
                    <TableHead className="text-muted-foreground text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {admins.map((admin) => (
                    <TableRow key={admin.user_id} className="border-[hsl(220,20%,20%)]">
                      <TableCell className="text-foreground font-medium">
                        {admin.full_name || '-'}
                        {admin.user_id === user?.id && (
                          <span className="ml-2 text-xs bg-primary/20 text-primary px-2 py-0.5 rounded">
                            Vous
                          </span>
                        )}
                      </TableCell>
                      <TableCell className="text-muted-foreground">{admin.email}</TableCell>
                      <TableCell className="text-muted-foreground">
                        {new Date(admin.created_at).toLocaleDateString('fr-FR')}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          {/* Reset password button */}
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button 
                                variant="ghost" 
                                size="sm" 
                                className="text-primary hover:text-primary hover:bg-primary/10"
                                onClick={() => handleResetSinglePassword(admin)}
                                disabled={resettingUserId === admin.user_id}
                              >
                                {resettingUserId === admin.user_id ? (
                                  <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                  <KeyRound className="h-4 w-4" />
                                )}
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>
                              <p>Réinitialiser le mot de passe</p>
                            </TooltipContent>
                          </Tooltip>

                          {/* Delete button - only for other admins */}
                          {admin.user_id !== user?.id && (
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive hover:bg-destructive/10">
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
                                <AlertDialogHeader>
                                  <AlertDialogTitle className="text-foreground">Supprimer cet administrateur ?</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    {admin.email} n'aura plus accès à l'espace d'administration. Cette action est irréversible.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel className="bg-transparent border-[hsl(220,20%,25%)] text-foreground hover:bg-[hsl(220,20%,18%)]">
                                    Annuler
                                  </AlertDialogCancel>
                                  <AlertDialogAction
                                    onClick={() => handleDeleteAdmin(admin.user_id, admin.email)}
                                    className="bg-destructive hover:bg-destructive/90"
                                  >
                                    Supprimer
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
};

export default AdminUsers;
