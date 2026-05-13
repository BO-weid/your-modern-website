import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useProfessorCheck } from '@/hooks/useProfessorCheck';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Loader2, GraduationCap, AlertCircle } from 'lucide-react';

const ProfessorLogin = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showAccessDenied, setShowAccessDenied] = useState(false);

  const { signIn, signOut, user, loading: authLoading } = useAuth();
  const { isProfessor, loading: profLoading } = useProfessorCheck();
  const navigate = useNavigate();
  const { toast } = useToast();

  const loading = authLoading || profLoading;

  useEffect(() => {
    if (!loading && user) {
      if (isProfessor) {
        navigate('/professeur');
      } else {
        setShowAccessDenied(true);
      }
    }
  }, [user, isProfessor, loading, navigate]);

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
    } catch {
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
              Le compte <span className="font-medium text-foreground">{user.email}</span> n'a pas d'accès professeur.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground text-center">
              Si vous pensez qu'il s'agit d'une erreur, contactez l'administration WeiD.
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
            <GraduationCap className="h-6 w-6 text-primary" />
          </div>
          <CardTitle className="text-2xl text-foreground font-serif">
            Espace Professeur
          </CardTitle>
          <CardDescription className="text-muted-foreground">
            Connectez-vous pour accéder aux candidatures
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
                placeholder="professeur@weid.fr"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password" className="text-foreground">Mot de passe</Label>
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

export default ProfessorLogin;
