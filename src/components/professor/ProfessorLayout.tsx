import { ReactNode, useEffect } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useProfessorCheck } from '@/hooks/useProfessorCheck';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import {
  UserCheck,
  LogOut,
  Menu,
  X,
  ChevronRight,
  ShieldX,
  GraduationCap,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useState } from 'react';
import { cn } from '@/lib/utils';

interface ProfessorLayoutProps {
  children: ReactNode;
  title: string;
  description?: string;
}

const navigation = [
  { name: 'Candidatures', href: '/professeur', icon: UserCheck },
];

const ProfessorLayout = ({ children, title, description }: ProfessorLayoutProps) => {
  const { user, loading: authLoading, signOut } = useAuth();
  const { isProfessor, professorId, loading: profLoading } = useProfessorCheck();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Fetch professor name for display
  const { data: professorProfile } = useQuery({
    queryKey: ['professor-profile', professorId],
    queryFn: async () => {
      if (!professorId) return null;
      const { data } = await supabase
        .from('professors')
        .select('name, subject')
        .eq('id', professorId)
        .single();
      return data;
    },
    enabled: !!professorId,
    staleTime: 10 * 60 * 1000,
  });

  const loading = authLoading || profLoading;

  useEffect(() => {
    if (!loading && !user) {
      navigate('/professeur/login');
    }
  }, [user, loading, navigate]);

  const handleSignOut = async () => {
    await signOut();
    navigate('/professeur/login');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[hsl(220,20%,10%)]">
        <div className="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!user) return null;

  if (!isProfessor) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[hsl(220,20%,10%)] p-4">
        <div className="max-w-md w-full text-center">
          <div className="mx-auto mb-6 h-16 w-16 rounded-full bg-destructive/10 flex items-center justify-center">
            <ShieldX className="h-8 w-8 text-destructive" />
          </div>
          <h1 className="text-2xl font-bold text-foreground mb-2 font-serif">Accès refusé</h1>
          <p className="text-muted-foreground mb-6">
            Votre compte ({user.email}) n'a pas les droits d'accès à l'espace professeur.
          </p>
          <div className="space-y-3">
            <Button onClick={handleSignOut} variant="outline" className="w-full border-[hsl(220,20%,25%)]">
              <LogOut className="h-4 w-4 mr-2" />
              Se déconnecter
            </Button>
            <Link to="/">
              <Button variant="ghost" className="w-full text-muted-foreground hover:text-foreground">
                Retour au site
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[hsl(220,20%,10%)]">
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={cn(
        "fixed top-0 left-0 z-50 h-full w-64 bg-[hsl(220,20%,12%)] border-r border-[hsl(220,20%,18%)] transform transition-transform duration-300 lg:translate-x-0",
        sidebarOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="flex flex-col h-full">
          <div className="h-16 flex items-center justify-between px-4 border-b border-[hsl(220,20%,18%)]">
            <Link to="/professeur" className="flex items-center gap-2">
              <span className="text-xl font-serif font-bold text-foreground">WeiD</span>
              <span className="text-xs bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded">Prof</span>
            </Link>
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden text-muted-foreground hover:text-foreground"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
            {navigation.map((item) => {
              const isActive = location.pathname === item.href;
              return (
                <Link
                  key={item.name}
                  to={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200",
                    isActive
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:bg-[hsl(220,20%,16%)] hover:text-foreground"
                  )}
                >
                  <item.icon className="h-5 w-5" />
                  {item.name}
                  {isActive && <ChevronRight className="h-4 w-4 ml-auto" />}
                </Link>
              );
            })}
          </nav>

          <div className="p-4 border-t border-[hsl(220,20%,18%)]">
            <div className="flex items-center gap-3 mb-3">
              <div className="h-9 w-9 rounded-full bg-emerald-500/20 flex items-center justify-center">
                <GraduationCap className="h-5 w-5 text-emerald-400" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-foreground truncate">
                  {professorProfile?.name ?? user.email}
                </p>
                <p className="text-xs text-muted-foreground">
                  {professorProfile?.subject ?? 'Professeur'}
                </p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleSignOut}
              className="w-full justify-start text-muted-foreground hover:text-foreground hover:bg-[hsl(220,20%,16%)]"
            >
              <LogOut className="h-4 w-4 mr-2" />
              Déconnexion
            </Button>
          </div>
        </div>
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 h-16 backdrop-blur-lg border-b bg-[hsl(220,20%,10%)]/80 border-[hsl(220,20%,18%)]">
          <div className="flex items-center justify-between h-full px-4 lg:px-6">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setSidebarOpen(true)}
                className="lg:hidden text-muted-foreground hover:text-foreground"
              >
                <Menu className="h-6 w-6" />
              </button>
              <div>
                <h1 className="text-lg font-semibold text-foreground font-serif">{title}</h1>
                {description && (
                  <p className="text-sm text-muted-foreground">{description}</p>
                )}
              </div>
            </div>
          </div>
        </header>

        <main className="p-4 lg:p-6">
          {children}
        </main>
      </div>
    </div>
  );
};

export default ProfessorLayout;
