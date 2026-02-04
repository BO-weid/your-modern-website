import { useEffect } from "react";
import { Link } from "react-router-dom";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Home, GraduationCap, FlaskConical, Music, Mail, ArrowLeft } from "lucide-react";
import weidLogo from "@/assets/weid-logo-symbol.svg";
import { supabase } from "@/integrations/supabase/client";

const NotFound = () => {
  // Track 404 error for analytics
  useEffect(() => {
    const track404 = async () => {
      try {
        await supabase.from('analytics_events').insert({
          event_type: '404',
          page_path: window.location.pathname,
          referrer: document.referrer || null,
          user_agent: navigator.userAgent,
          metadata: {
            search: window.location.search,
            hash: window.location.hash,
            full_url: window.location.href
          }
        });
      } catch (error) {
        console.error('Failed to track 404:', error);
      }
    };
    
    track404();
  }, []);
  const formations = [
    {
      title: "Prépa ECG",
      description: "La voie royale vers les Grandes Écoles de commerce",
      href: "/formations/prepa-ecg",
      icon: GraduationCap,
    },
    {
      title: "Prépa MPSI",
      description: "L'excellence scientifique pour les écoles d'ingénieurs",
      href: "/formations/prepa-mpsi",
      icon: FlaskConical,
    },
    {
      title: "WeiD School Talents",
      description: "Le Bachelor pour les artistes et sportifs de haut niveau",
      href: "/formations/weid-school-talents",
      icon: Music,
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      
      <main className="flex-1 flex items-center justify-center px-4 py-20 mt-16">
        <div className="max-w-2xl mx-auto text-center">
          {/* Logo décoratif */}
          <div className="mb-8 flex justify-center">
            <img 
              src={weidLogo} 
              alt="WeiD" 
              className="w-24 h-24 opacity-30"
            />
          </div>

          {/* Titre principal */}
          <h1 className="font-serif text-6xl md:text-7xl font-bold text-foreground mb-4">
            404
          </h1>
          <h2 className="font-serif text-2xl md:text-3xl text-foreground/90 mb-4">
            Page introuvable
          </h2>
          <p className="text-lg text-muted-foreground mb-8 max-w-md mx-auto">
            Cette page n'existe pas ou a été déplacée vers une nouvelle adresse.
          </p>

          {/* Boutons principaux */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <Button asChild variant="default" size="lg" className="gap-2">
              <Link to="/">
                <Home className="w-4 h-4" />
                Retour à l'accueil
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="gap-2">
              <Link to="/contact">
                <Mail className="w-4 h-4" />
                Nous contacter
              </Link>
            </Button>
          </div>

          {/* Séparateur */}
          <div className="relative mb-10">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border"></div>
            </div>
            <div className="relative flex justify-center">
              <span className="bg-background px-4 text-sm text-muted-foreground">
                Nos formations
              </span>
            </div>
          </div>

          {/* Liens vers les formations */}
          <div className="grid gap-4">
            {formations.map((formation) => (
              <Link
                key={formation.href}
                to={formation.href}
                className="group flex items-center gap-4 p-4 rounded-lg border border-border bg-card/50 hover:bg-card hover:border-primary/30 transition-all duration-300"
              >
                <div className="flex-shrink-0 w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                  <formation.icon className="w-6 h-6 text-primary" />
                </div>
                <div className="text-left">
                  <h3 className="font-serif text-lg font-semibold text-foreground group-hover:text-primary transition-colors">
                    {formation.title}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {formation.description}
                  </p>
                </div>
                <ArrowLeft className="w-5 h-5 text-muted-foreground rotate-180 opacity-0 group-hover:opacity-100 transition-opacity ml-auto" />
              </Link>
            ))}
          </div>

          {/* Lien vers candidature */}
          <p className="mt-10 text-muted-foreground">
            Vous souhaitez nous rejoindre ?{" "}
            <Link 
              to="/candidature" 
              className="text-primary hover:underline font-medium"
            >
              Déposez votre candidature
            </Link>
          </p>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default NotFound;
