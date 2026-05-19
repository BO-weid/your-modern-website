import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Loader2, CheckCircle2, CalendarX, AlertTriangle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { SEOHead } from "@/components/SEOHead";

type Status = "loading" | "confirmed" | "declined" | "invalid" | "expired" | "error";

const JPOConfirmation = () => {
  const [params] = useSearchParams();
  const token = params.get("token") || "";
  const action = (params.get("action") || "") as "confirm" | "decline" | "";
  const [status, setStatus] = useState<Status>("loading");
  const [firstName, setFirstName] = useState<string>("");

  useEffect(() => {
    const run = async () => {
      if (!token || (action !== "confirm" && action !== "decline")) {
        setStatus("invalid");
        return;
      }
      try {
        const { data, error } = await supabase.functions.invoke("confirm-jpo-attendance", {
          body: { token, action },
        });
        if (error) {
          setStatus("error");
          return;
        }
        const s = (data?.status as Status) || "error";
        setFirstName(data?.firstName || "");
        setStatus(s);
      } catch {
        setStatus("error");
      }
    };
    run();
  }, [token, action]);

  const greeting = firstName ? `Merci ${firstName} !` : "Merci !";

  return (
    <>
      <SEOHead
        title="Confirmation JPO — WeiD"
        description="Confirmation de votre présence à la Journée Portes Ouvertes WeiD."
        noindex
      />
      <main className="min-h-[70vh] flex items-center justify-center px-4 py-20">
        <div className="max-w-xl w-full bg-card border border-border rounded-2xl shadow-sm p-10 text-center">
          {status === "loading" && (
            <>
              <Loader2 className="w-10 h-10 mx-auto mb-4 animate-spin text-primary" />
              <p className="text-muted-foreground">Enregistrement de votre réponse…</p>
            </>
          )}

          {status === "confirmed" && (
            <>
              <CheckCircle2 className="w-14 h-14 mx-auto mb-4 text-green-600" />
              <h1 className="font-serif text-3xl mb-3">{greeting}</h1>
              <p className="text-foreground/80 mb-2">
                Votre présence à notre Journée Portes Ouvertes est bien enregistrée.
              </p>
              <p className="text-foreground/80 mb-6">
                Nous avons hâte de vous accueillir au 67 avenue Raymond Poincaré, 75016 Paris.
              </p>
              <Button asChild><Link to="/">Découvrir WeiD</Link></Button>
            </>
          )}

          {status === "declined" && (
            <>
              <CalendarX className="w-14 h-14 mx-auto mb-4 text-primary" />
              <h1 className="font-serif text-3xl mb-3">{greeting}</h1>
              <p className="text-foreground/80 mb-2">
                Nous avons bien noté que vous ne pourrez pas être présent(e) à cette JPO.
              </p>
              <p className="text-foreground/80 mb-6">
                N'hésitez pas à consulter nos prochaines dates ou à nous écrire pour échanger autrement.
              </p>
              <Button asChild><Link to="/portes-ouvertes">Voir nos prochaines JPO</Link></Button>
            </>
          )}

          {(status === "invalid" || status === "expired" || status === "error") && (
            <>
              <AlertTriangle className="w-14 h-14 mx-auto mb-4 text-amber-600" />
              <h1 className="font-serif text-2xl mb-3">
                {status === "expired" ? "Ce lien a expiré" : status === "invalid" ? "Lien invalide" : "Une erreur est survenue"}
              </h1>
              <p className="text-foreground/80 mb-6">
                Vous pouvez répondre directement à notre email pour nous indiquer votre choix, ou consulter nos prochaines dates.
              </p>
              <Button asChild><Link to="/portes-ouvertes">Voir nos prochaines JPO</Link></Button>
            </>
          )}
        </div>
      </main>
    </>
  );
};

export default JPOConfirmation;
