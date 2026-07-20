import { useSearchParams, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { GraduationCap, PartyPopper, CalendarDays, AlertTriangle, Heart } from "lucide-react";
import { SEOHead } from "@/components/SEOHead";

// Page de remerciement affichée après un clic sur un bouton du mail Parcoursup.
// La mise à jour de la fiche est déjà faite par l'edge function parcoursup-response,
// qui redirige ici avec ?reponse=premiere|perdu|invalide|erreur (+ &prenom=...).
// Cette page est purement informative (le site sert le HTML correctement, alors
// que le domaine des edge functions force text/plain).

type Reponse = "premiere" | "perdu" | "abandon" | "invalide" | "erreur";

const MerciParcoursup = () => {
  const [params] = useSearchParams();
  const reponse = (params.get("reponse") || "") as Reponse;
  const prenom = params.get("prenom") || "";

  const titles: Record<string, string> = {
    premiere: "Merci !",
    perdu: "Bravo et bonne route !",
    abandon: "C'est noté, merci",
    invalide: "Lien invalide",
    erreur: "Une erreur est survenue",
  };

  return (
    <>
      <SEOHead
        title={`${titles[reponse] || "Merci"} · WeiD, prépa privée`}
        description="Merci pour votre réponse. L'équipe WeiD revient vers vous."
      />
      <main className="min-h-[70vh] flex items-center justify-center px-4 py-20">
        <div className="max-w-xl w-full bg-card border border-border rounded-2xl shadow-sm p-10 text-center">
          {reponse === "premiere" && (
            <>
              <GraduationCap className="w-14 h-14 mx-auto mb-4 text-primary" />
              <h1 className="font-serif text-3xl mb-3">
                {prenom ? `Merci ${prenom} !` : "Merci !"}
              </h1>
              <p className="text-foreground/80 mb-2">
                C'est noté : vous êtes en <strong>première</strong>. Nous reprendrons
                contact l'an prochain, au bon moment pour vous.
              </p>
              <div className="mt-6 mb-6 text-left bg-muted/50 border-l-4 border-primary rounded-md px-5 py-4">
                <div className="flex items-start gap-3">
                  <CalendarDays className="w-5 h-5 mt-0.5 text-primary shrink-0" />
                  <p className="text-foreground/90 m-0">
                    En attendant, nous organisons une{" "}
                    <strong>Journée Portes Ouvertes spéciale Première</strong> le{" "}
                    <strong>mercredi 8 juillet 2026, de 18h à 20h30</strong>. L'occasion
                    idéale de découvrir WeiD sereinement, un an avant Parcoursup.
                  </p>
                </div>
              </div>
              <Button asChild>
                <Link to="/portes-ouvertes">Réserver ma place le 8 juillet</Link>
              </Button>
            </>
          )}

          {reponse === "perdu" && (
            <>
              <PartyPopper className="w-14 h-14 mx-auto mb-4 text-primary" />
              <h1 className="font-serif text-3xl mb-3">
                {prenom ? `Bravo ${prenom} !` : "Bravo !"}
              </h1>
              <p className="text-foreground/80 mb-2">
                Nous sommes sincèrement heureux que vous ayez obtenu le vœu que vous
                vouliez. C'est une belle réussite : profitez-en pleinement.
              </p>
              <p className="text-foreground/80 mb-2">
                Nous gardons un très bon souvenir de votre passage à WeiD. Si jamais vos
                projets évoluent, notre porte restera ouverte.
              </p>
              <p className="text-foreground/80 mb-6">Une très belle continuation à vous.</p>
              <Button asChild>
                <Link to="/">Découvrir WeiD</Link>
              </Button>
            </>
          )}

          {reponse === "abandon" && (
            <>
              <Heart className="w-14 h-14 mx-auto mb-4 text-primary" />
              <h1 className="font-serif text-3xl mb-3">
                {prenom ? `Merci ${prenom}` : "Merci"}
              </h1>
              <p className="text-foreground/80 mb-2">
                C'est bien noté : vous ne souhaitez pas poursuivre votre candidature
                chez WeiD. Nous ne vous solliciterons plus à ce sujet.
              </p>
              <p className="text-foreground/80 mb-2">
                Nous vous souhaitons une excellente continuation dans vos études.
              </p>
              <p className="text-foreground/80 mb-6">
                Et si jamais vos projets évoluent, notre porte restera ouverte —
                il vous suffira de nous écrire.
              </p>
              <Button asChild>
                <Link to="/">Découvrir WeiD</Link>
              </Button>
            </>
          )}

          {(reponse === "invalide" || reponse === "erreur" || !reponse) && (
            <>
              <AlertTriangle className="w-14 h-14 mx-auto mb-4 text-amber-600" />
              <h1 className="font-serif text-2xl mb-3">
                {reponse === "erreur" ? "Une erreur est survenue" : "Lien invalide"}
              </h1>
              <p className="text-foreground/80 mb-6">
                Ce lien n'est pas reconnu ou n'est plus actif. Vous pouvez répondre
                directement à notre email : nous nous occupons de vous personnellement.
              </p>
              <Button asChild>
                <Link to="/">Aller sur weid.education</Link>
              </Button>
            </>
          )}
        </div>
      </main>
    </>
  );
};

export default MerciParcoursup;
