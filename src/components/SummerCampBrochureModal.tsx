import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { trackLead, getUtmParams } from "@/hooks/useMetaPixel";
import { Loader2, CheckCircle2, Download } from "lucide-react";

export type SummerCampFormula = "tennis" | "aventure";

interface SummerCampBrochureModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  formula: SummerCampFormula;
}

const FORMULA_META = {
  tennis: {
    program: "summer-camp-tennis",
    title: "Brochure Summer Camp — Formule Tennis",
    description:
      "Programme détaillé : 3h d'entraînement / jour à l'AAJ Blois Tennis Club, 5 demi-journées de mathématiques, hébergement complet.",
    accent: "#c87533",
  },
  aventure: {
    program: "summer-camp-aventure",
    title: "Brochure Summer Camp — Formule Aventure",
    description:
      "Accrobranche, karting, padel et activités dans la région des Châteaux de la Loire, combinés à 5 demi-journées de mathématiques.",
    accent: "#2d5a3d",
  },
} as const;

export const SummerCampBrochureModal = ({
  open,
  onOpenChange,
  formula,
}: SummerCampBrochureModalProps) => {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
  });

  const meta = FORMULA_META[formula];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.firstName || !formData.lastName || !formData.email || !formData.phone) {
      toast({
        title: "Champs manquants",
        description: "Merci de renseigner tous les champs.",
        variant: "destructive",
      });
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      toast({
        title: "Email invalide",
        description: "Veuillez entrer une adresse email valide.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      const { error } = await supabase.functions.invoke("send-brochure", {
        body: {
          first_name: formData.firstName.trim(),
          last_name: formData.lastName.trim(),
          email: formData.email.toLowerCase().trim(),
          phone: formData.phone.trim(),
          program: meta.program,
          form_source: `stage_summer_camp_${formula}`,
        },
      });
      if (error) throw error;

      // ── Meta Pixel: Lead (Brochure) — brochure demandée avec succès ──
      const utm = getUtmParams();
      trackLead({
        programName: `Summer Camp — ${formula === "tennis" ? "Tennis" : "Aventure"}`,
        landingPageSlug: "summer-camp",
        value: 0,
        currency: "EUR",
        contentCategory: "Brochure",
        utmSource: utm.utm_source,
        utmCampaign: utm.utm_campaign,
        utmAdset: utm.utm_adset,
        utmContent: utm.utm_content,
      });

      setIsSuccess(true);
      toast({
        title: "Brochure envoyée !",
        description: "Vérifiez votre boîte mail dans les prochaines minutes.",
      });
    } catch (err: any) {
      console.error("Error sending Summer Camp brochure:", err);
      toast({
        title: "Erreur",
        description: err.message || "Une erreur est survenue. Réessayez.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = (next: boolean) => {
    if (!next) {
      // Reset state when closing
      setTimeout(() => {
        setIsSuccess(false);
        setFormData({ firstName: "", lastName: "", email: "", phone: "" });
      }, 300);
    }
    onOpenChange(next);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        {isSuccess ? (
          <div className="text-center py-6">
            <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-8 h-8 text-green-600" />
            </div>
            <h3 className="text-xl font-bold text-[#1a2744] mb-2">
              C'est envoyé !
            </h3>
            <p className="text-gray-600 mb-6">
              Votre brochure arrive dans votre boîte mail dans les prochaines minutes.
            </p>
            <Button
              onClick={() => handleClose(false)}
              className="bg-[#1a2744] hover:bg-[#0d1829] text-white rounded-full"
            >
              Fermer
            </Button>
          </div>
        ) : (
          <>
            <DialogHeader>
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center mb-3"
                style={{ backgroundColor: `${meta.accent}1a` }}
              >
                <Download className="w-6 h-6" style={{ color: meta.accent }} />
              </div>
              <DialogTitle className="text-xl text-[#1a2744]">
                {meta.title}
              </DialogTitle>
              <DialogDescription className="text-gray-600">
                {meta.description}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-3 mt-2">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label htmlFor={`sc-firstName-${formula}`} className="text-sm">
                    Prénom *
                  </Label>
                  <Input
                    id={`sc-firstName-${formula}`}
                    value={formData.firstName}
                    onChange={(e) =>
                      setFormData({ ...formData, firstName: e.target.value })
                    }
                    placeholder="Prénom"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor={`sc-lastName-${formula}`} className="text-sm">
                    Nom *
                  </Label>
                  <Input
                    id={`sc-lastName-${formula}`}
                    value={formData.lastName}
                    onChange={(e) =>
                      setFormData({ ...formData, lastName: e.target.value })
                    }
                    placeholder="Nom"
                    required
                  />
                </div>
              </div>
              <div>
                <Label htmlFor={`sc-email-${formula}`} className="text-sm">
                  Email *
                </Label>
                <Input
                  id={`sc-email-${formula}`}
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="votre@email.com"
                  required
                />
              </div>
              <div>
                <Label htmlFor={`sc-phone-${formula}`} className="text-sm">
                  Téléphone *
                </Label>
                <Input
                  id={`sc-phone-${formula}`}
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="06 12 34 56 78"
                  required
                />
              </div>
              <Button
                type="submit"
                disabled={isLoading}
                className="w-full text-white font-bold rounded-full mt-2"
                style={{ backgroundColor: meta.accent }}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Envoi…
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4 mr-2" />
                    Recevoir la brochure
                  </>
                )}
              </Button>
              <p className="text-[11px] text-gray-500 text-center leading-relaxed">
                Brochure PDF envoyée immédiatement par email. Sans engagement.
              </p>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default SummerCampBrochureModal;
