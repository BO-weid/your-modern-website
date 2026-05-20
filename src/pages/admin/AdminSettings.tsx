import { useState } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { User, Lock, Bell } from 'lucide-react';
import { MathTestBaremeAdminPage } from '@/components/math-test/MathTestBaremeAdmin';
import EmailWrapperSettings from '@/components/admin/settings/EmailWrapperSettings';

const AdminSettings = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isUpdating, setIsUpdating] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const handlePasswordUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (newPassword !== confirmPassword) {
      toast({
        variant: 'destructive',
        title: 'Erreur',
        description: 'Les mots de passe ne correspondent pas',
      });
      return;
    }

    if (newPassword.length < 6) {
      toast({
        variant: 'destructive',
        title: 'Erreur',
        description: 'Le mot de passe doit contenir au moins 6 caractères',
      });
      return;
    }

    setIsUpdating(true);
    try {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) throw error;
      
      toast({
        title: 'Mot de passe mis à jour',
        description: 'Votre mot de passe a été modifié avec succès',
      });
      setNewPassword('');
      setConfirmPassword('');
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Erreur',
        description: error.message,
      });
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <AdminLayout title="Paramètres" description="Gérez votre compte et vos préférences">
      <div className="max-w-2xl space-y-6">
        {/* Account info */}
        <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
          <CardHeader>
            <CardTitle className="text-foreground font-serif flex items-center gap-2">
              <User className="h-5 w-5 text-primary" />
              Informations du compte
            </CardTitle>
            <CardDescription>Vos informations de connexion</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label className="text-muted-foreground">Email</Label>
              <Input 
                value={user?.email || ''} 
                disabled 
                className="bg-[hsl(220,20%,18%)] border-[hsl(220,20%,25%)] text-foreground opacity-70"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-muted-foreground">ID utilisateur</Label>
              <Input 
                value={user?.id || ''} 
                disabled 
                className="bg-[hsl(220,20%,18%)] border-[hsl(220,20%,25%)] text-foreground opacity-70 font-mono text-sm"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-muted-foreground">Créé le</Label>
              <Input 
                value={user?.created_at ? new Date(user.created_at).toLocaleDateString('fr-FR', { 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                }) : ''} 
                disabled 
                className="bg-[hsl(220,20%,18%)] border-[hsl(220,20%,25%)] text-foreground opacity-70"
              />
            </div>
          </CardContent>
        </Card>

        {/* Change password */}
        <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
          <CardHeader>
            <CardTitle className="text-foreground font-serif flex items-center gap-2">
              <Lock className="h-5 w-5 text-primary" />
              Changer le mot de passe
            </CardTitle>
            <CardDescription>Mettez à jour votre mot de passe</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handlePasswordUpdate} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="newPassword">Nouveau mot de passe</Label>
                <Input 
                  id="newPassword"
                  type="password" 
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="••••••••"
                  className="bg-[hsl(220,20%,18%)] border-[hsl(220,20%,25%)]"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirmer le mot de passe</Label>
                <Input 
                  id="confirmPassword"
                  type="password" 
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  className="bg-[hsl(220,20%,18%)] border-[hsl(220,20%,25%)]"
                />
              </div>
              <Button type="submit" disabled={isUpdating || !newPassword || !confirmPassword}>
                {isUpdating ? 'Mise à jour...' : 'Mettre à jour'}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Notifications */}
        <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
          <CardHeader>
            <CardTitle className="text-foreground font-serif flex items-center gap-2">
              <Bell className="h-5 w-5 text-primary" />
              Notifications
            </CardTitle>
            <CardDescription>Gérez vos préférences de notification</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground text-sm">
              Les notifications par email pour les nouveaux contacts et inscriptions seront bientôt disponibles.
            </p>
          </CardContent>
        </Card>

        {/* Habillage emails */}
        <EmailWrapperSettings />

        {/* Barème test de maths */}
        <MathTestBaremeAdminPage />
      </div>
    </AdminLayout>
  );
};

export default AdminSettings;
