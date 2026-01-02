import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useAdminCheck } from '@/hooks/useAdminCheck';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Lock, AlertCircle } from 'lucide-react';

const AdminLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showAccessDenied, setShowAccessDenied] = useState(false);
  
  const { signIn, signOut, user, loading: authLoading } = useAuth();
  const { isAdmin, loading: adminLoading } = useAdminCheck();
  const navigate = useNavigate();
  const { toast } = useToast();

  const loading = authLoading || adminLoading;

  useEffect(() => {
    if (!loading && user) {
      if (isAdmin) {
        navigate('/admin');
      } else {
        // User is logged in but not admin
        setShowAccessDenied(true);
      }
    }
  }, [user, isAdmin, loading, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setShowAccessDenied(false);

    try {
      const { error } = await signIn(email, password);
      if (error) {
        toast({
          variant: 'destructive',
          title: 'Erreur de connexion',
          description: error.message === 'Invalid login credentials' 
            ? 'Email ou mot de passe incorrect' 
            : error.message,
        });
      }
      // After successful login, useEffect will handle redirect or show access denied
    } catch (err) {
      toast({
        variant: 'destructive',
        title: 'Erreur',
        description: 'Une erreur est survenue',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    setShowAccessDenied(false);
    setEmail('');
    setPassword('');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[hsl(220,20%,10%)]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  // Show access denied message if user is logged in but not admin
  if (showAccessDenied && user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[hsl(220,20%,10%)] p-4">
        <Card className="w-full max-w-md bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 h-12 w-12 rounded-full bg-destructive/10 flex items-center justify-center">
              <AlertCircle className="h-6 w-6 text-destructive" />
            </div>
            <CardTitle className="text-2xl text-foreground font-serif">
              Accès refusé
            </CardTitle>
            <CardDescription className="text-muted-foreground">
              Le compte <span className="font-medium text-foreground">{user.email}</span> n'a pas les droits d'accès à l'espace d'administration.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground text-center">
              Si vous pensez qu'il s'agit d'une erreur, contactez un administrateur.
            </p>
            <div className="space-y-2">
              <Button 
                onClick={handleSignOut} 
                variant="outline" 
                className="w-full border-[hsl(220,20%,25%)] text-foreground hover:bg-[hsl(220,20%,18%)]"
              >
                Se connecter avec un autre compte
              </Button>
              <Link to="/" className="block">
                <Button variant="ghost" className="w-full text-muted-foreground hover:text-foreground">
                  Retour au site
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[hsl(220,20%,10%)] p-4">
      <Card className="w-full max-w-md bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
            <Lock className="h-6 w-6 text-primary" />
          </div>
          <CardTitle className="text-2xl text-foreground font-serif">
            Administration WeiD
          </CardTitle>
          <CardDescription className="text-muted-foreground">
            Connectez-vous pour accéder au back-office
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-foreground">Email</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="bg-[hsl(220,20%,18%)] border-[hsl(220,20%,25%)] text-foreground"
                placeholder="admin@weid.fr"
              />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password" className="text-foreground">Mot de passe</Label>
                <Link 
                  to="/admin/reset-password" 
                  className="text-xs text-muted-foreground hover:text-primary transition-colors"
                >
                  Mot de passe oublié ?
                </Link>
              </div>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                className="bg-[hsl(220,20%,18%)] border-[hsl(220,20%,25%)] text-foreground"
                placeholder="••••••••"
              />
            </div>
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Se connecter
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdminLogin;
