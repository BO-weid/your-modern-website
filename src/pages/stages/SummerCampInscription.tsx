import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { z } from "zod";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { trackLead, trackSchedule, getUtmParams } from "@/hooks/useMetaPixel";
import { CheckCircle2, Loader2, ArrowLeft, Video } from "lucide-react";

// URL Calendly de validation pédagogique post-inscription.
// IMPORTANT: doit rester en sync avec StageSummerSchool.tsx (SUMMER_CAMP_CALENDLY_URL).
const SUMMER_CAMP_CALENDLY_URL = "https://calendly.com/genevieve-mahe/summer-camp?month=2026-05";

const schema = z.object({
  first_name: z.string().trim().min(1, "Prénom requis").max(100),
  last_name: z.string().trim().min(1, "Nom requis").max(100),
  email: z.string().trim().email("Email invalide").max(255),
  phone: z.string().trim().min(6, "Numéro requis").max(30),
  classe: z.string().min(1, "Classe requise"),
  filiere_prepa: z.string().min(1, "Filière requise"),
  formule: z.enum(["aventure", "tennis"]),
  comments: z.string().max(2000).optional(),
});

const CLASSES = ["Seconde", "Première", "Terminale", "Post-Bac", "Autre"];
const FILIERES = ["ECG", "MPSI", "PCSI"];

const SummerCampInscription = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [params] = useSearchParams();
  const initialFormula = params.get("formule") === "tennis" ? "tennis" : "aventure";

  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    email: "",
    phone: "",
    classe: "Terminale",
    filiere_prepa: "",
    formule: initialFormula as "aventure" | "tennis",
    comments: "",
  });

  useEffect(() => {
    document.title = "Inscription — Summer Camp WeiD";
  }, []);

  const update = (k: keyof typeof form, v: string) =>
    setForm((p) => ({ ...p, [k]: v }));

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = schema.safeParse(form);
    if (!parsed.success) {
      toast({
        title: "Champs invalides",
        description: parsed.error.errors[0]?.message ?? "Vérifiez les champs.",
        variant: "destructive",
      });
      return;
    }
    setSubmitting(true);
    try {
      const utm = getUtmParams();
      const { error } = await supabase
        .from("summer_camp_registrations")
        .insert({
          first_name: parsed.data.first_name,
          last_name: parsed.data.last_name,
          email: parsed.data.email.toLowerCase(),
          phone: parsed.data.phone,
          classe: parsed.data.classe,
          filiere_prepa: parsed.data.filiere_prepa,
          formule: parsed.data.formule,
          comments: parsed.data.comments || null,
          utm_source: utm.utm_source || null,
          utm_medium: utm.utm_medium || null,
          utm_campaign: utm.utm_campaign || null,
          utm_content: utm.utm_content || null,
          utm_adset: utm.utm_adset || null,
        });
      if (error) throw error;

      trackLead({
        programName: `Summer Camp — ${parsed.data.formule === "tennis" ? "Tennis" : "Aventure"}`,
        landingPageSlug: "summer-camp",
        value: 0,
        currency: "EUR",
        contentCategory: "Inscription",
        utmSource: utm.utm_source,
        utmCampaign: utm.utm_campaign,
        utmAdset: utm.utm_adset,
        utmContent: utm.utm_content,
      });

      setSuccess(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err: any) {
      console.error("Summer camp registration error:", err);
      toast({
        title: "Erreur",
        description: err.message || "Une erreur est survenue. Réessayez.",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f5f0e8]">
      <Navbar />
      <section className="pt-32 pb-20">
        <div className="container mx-auto px-4 max-w-2xl">
          <button
            onClick={() => navigate("/formations/prepa-ecg/stages/summer-camp")}
            className="inline-flex items-center gap-2 text-[#1a2744] hover:text-[#c87533] mb-6 text-sm font-medium"
          >
            <ArrowLeft className="w-4 h-4" /> Retour à la page Summer Camp
          </button>

          {success ? (
            <div className="bg-white rounded-2xl shadow-sm p-10 text-center">
              <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-8 h-8 text-green-600" />
              </div>
              <h1 className="text-2xl font-bold text-[#1a2744] mb-3">
                Votre demande d'inscription est enregistrée&nbsp;!
              </h1>
              <p className="text-gray-600 mb-2">
                Pour <strong>valider votre inscription</strong> et confirmer la cohérence pédagogique
                du stage avec votre profil, prenez maintenant un rendez-vous visio
                avec notre équipe pédagogique.
              </p>
              <p className="text-gray-500 text-sm mb-8">
                Durée&nbsp;: 20 minutes · Étape obligatoire pour réserver votre place
              </p>

              {/* CTA primaire — Calendly de validation */}
              <a
                href={SUMMER_CAMP_CALENDLY_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackSchedule({
                    programName: `Summer Camp — ${form.formule === "tennis" ? "Tennis" : "Aventure"}`,
                    landingPageSlug: "summer-camp",
                    buttonLabel: "Post-inscription — Prendre RDV validation pédagogique",
                  })
                }
                className="inline-flex items-center justify-center gap-2 bg-[#c87533] hover:bg-[#b06828] text-white font-bold text-base px-8 py-4 rounded-full transition-colors shadow-lg"
              >
                <Video className="w-5 h-5" />
                Réserver mon RDV de validation
              </a>

              <div className="mt-6">
                <button
                  onClick={() => navigate("/formations/prepa-ecg/stages/summer-camp")}
                  className="text-sm text-gray-500 hover:text-[#1a2744] underline underline-offset-4"
                >
                  Retour à la page Summer Camp
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-2xl shadow-sm p-6 sm:p-10">
              <h1 className="text-3xl font-bold text-[#1a2744] mb-2">
                Inscription au Summer Camp
              </h1>
              <p className="text-gray-600 mb-8">
                7 jours à Blois · 22–29 août 2026 · Places limitées
              </p>

              <form onSubmit={onSubmit} className="space-y-5">
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-gray-900" htmlFor="first_name">Prénom *</Label>
                    <Input
                      className="bg-white text-gray-900 border-gray-300"
                      id="first_name"
                      value={form.first_name}
                      onChange={(e) => update("first_name", e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <Label className="text-gray-900" htmlFor="last_name">Nom *</Label>
                    <Input
                      className="bg-white text-gray-900 border-gray-300"
                      id="last_name"
                      value={form.last_name}
                      onChange={(e) => update("last_name", e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-gray-900" htmlFor="email">Email *</Label>
                    <Input
                      className="bg-white text-gray-900 border-gray-300"
                      id="email"
                      type="email"
                      value={form.email}
                      onChange={(e) => update("email", e.target.value)}
                      required
                    />
                  </div>
                  <div>
                    <Label className="text-gray-900" htmlFor="phone">Téléphone *</Label>
                    <Input
                      className="bg-white text-gray-900 border-gray-300"
                      id="phone"
                      type="tel"
                      value={form.phone}
                      onChange={(e) => update("phone", e.target.value)}
                      placeholder="06 12 34 56 78"
                      required
                    />
                  </div>
                </div>

                <div>
                  <Label className="text-gray-900" htmlFor="filiere_prepa">
                    Filière de prépa visée (rentrée 2026) *
                  </Label>
                  <Select
                    value={form.filiere_prepa}
                    onValueChange={(v) => update("filiere_prepa", v)}
                  >
                    <SelectTrigger id="filiere_prepa" className="bg-white text-gray-900 border-gray-300">
                      <SelectValue placeholder="Choisir une filière…" />
                    </SelectTrigger>
                    <SelectContent>
                      {FILIERES.map((f) => (
                        <SelectItem key={f} value={f}>
                          {f}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label className="text-gray-900" htmlFor="formule">Formule choisie *</Label>
                  <Select
                    value={form.formule}
                    onValueChange={(v) => update("formule", v)}
                  >
                    <SelectTrigger id="formule" className="bg-white text-gray-900 border-gray-300">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="aventure">🏕️ Formule Aventure</SelectItem>
                      <SelectItem value="tennis">🎾 Formule Tennis</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label className="text-gray-900" htmlFor="comments">
                    Commentaires (intolérances alimentaires, allergies, infos utiles…)
                  </Label>
                  <Textarea
                    className="bg-white text-gray-900 border-gray-300"
                    id="comments"
                    value={form.comments}
                    onChange={(e) => update("comments", e.target.value)}
                    rows={4}
                    placeholder="Précisez ici toute information importante."
                  />
                </div>

                <Button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-[#c87533] hover:bg-[#b06828] text-white font-bold rounded-full py-6 text-base"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Envoi en cours…
                    </>
                  ) : (
                    "Envoyer ma demande d'inscription"
                  )}
                </Button>
                <p className="text-xs text-gray-500 text-center">
                  Après l'envoi, vous serez invité à réserver un RDV visio
                  de 20&nbsp;minutes pour valider votre inscription.
                </p>
              </form>
            </div>
          )}
        </div>
      </section>
      <Footer />
    </div>
  );
};

export default SummerCampInscription;
