import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Controller, type FieldErrors, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowRight, BadgeEuro, CheckCircle2, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { PRICING, PRICING_TIERS, type ProfessorTier } from "@/data/sapInfo";
import { useDocumentHead } from '@/hooks/useDocumentHead';

const NAVY = "#1a2744";
const ORANGE = "#c87533";
const BEIGE = "#f8f6f1";
const CALENDLY_URL = "https://calendly.com/simon-chaussende/rdv";

type NiveauEleve =
  | ""
  | "seconde"
  | "premiere"
  | "terminale"
  | "prepa-ecg-1"
  | "prepa-ecg-2"
  | "prepa-scientifique-1"
  | "prepa-scientifique-2"
  | "autre";

type TierChoice = "sans_preference" | ProfessorTier;

const NIVEAUX: { value: Exclude<NiveauEleve, "">; label: string }[] = [
  { value: "seconde", label: "Seconde" },
  { value: "premiere", label: "Première" },
  { value: "terminale", label: "Terminale" },
  { value: "prepa-ecg-1", label: "Prépa ECG 1ère année" },
  { value: "prepa-ecg-2", label: "Prépa ECG 2ème année" },
  { value: "prepa-scientifique-1", label: "Prépa MPSI / PCSI" },
  { value: "prepa-scientifique-2", label: "Prépa MP / PC / PSI" },
  { value: "autre", label: "Autre" },
];

const HEURES = ["1", "2", "3", "4", "5+"] as const;

const TIERS_OPTIONS: { value: TierChoice; label: string }[] = [
  { value: "sans_preference", label: "Sans préférence (à conseiller)" },
  { value: "etudiant", label: "Étudiant en grande école — 80 €/h" },
  { value: "professeur", label: "Professeur — 95 €/h" },
  { value: "engage", label: "Professeur engagé — 115 €/h" },
  { value: "hors_classe", label: "Professeur hors classe — 130 €/h" },
];

const DATES_DEMARRAGE = [
  "Dès que possible",
  "Dans 2 semaines",
  "Dans 1 mois",
  "À la rentrée",
  "Autre",
];

const OBJECTIFS = [
  "Remise à niveau",
  "Consolidation",
  "Préparation aux concours/examens",
  "Excellence / Stretch",
  "Autre",
];

function getMatieresForNiveau(niveau: NiveauEleve): string[] {
  if (["seconde", "premiere", "terminale"].includes(niveau)) {
    return [
      "Mathématiques",
      "Maths expertes",
      "Physique-Chimie",
      "SES",
      "HGGSP",
      "Philosophie",
      "Français",
      "Anglais",
      "Espagnol",
      "Allemand",
    ];
  }
  if (niveau.startsWith("prepa-ecg")) {
    return [
      "Mathématiques approfondies",
      "Mathématiques appliquées",
      "ESH",
      "HGG",
      "Français-Philosophie",
      "LV1 Anglais",
      "LV2 (Espagnol/Allemand/etc.)",
    ];
  }
  if (niveau.startsWith("prepa-scientifique")) {
    return [
      "Mathématiques",
      "Physique-Chimie",
      "SI",
      "Informatique",
      "Français-Philosophie",
      "LV1 Anglais",
      "LV2",
    ];
  }
  return ["Mathématiques", "Physique-Chimie", "Français", "Langues", "Autre"];
}

interface FormState {
  civilite: string;
  prenom: string;
  nom: string;
  email: string;
  telephone: string;
  code_postal: string;
  prenom_eleve: string;
  niveau_eleve: NiveauEleve;
  etablissement: string;
  matieres: string[];
  heures_par_semaine: string;
  tier_souhaite: TierChoice;
  date_demarrage: string;
  objectif: string;
  commentaire: string;
}

const devisSchema = z.object({
  civilite: z.string().trim().min(1, "Civilité requise"),
  prenom: z.string().trim().min(1, "Prénom requis").max(100),
  nom: z.string().trim().min(1, "Nom requis").max(100),
  email: z.string().trim().email("Email invalide").max(255),
  telephone: z
    .string()
    .trim()
    .refine((value) => value.replace(/\D/g, "").length >= 10, "Téléphone invalide (≥ 10 chiffres)"),
  code_postal: z.string().trim().max(20),
  prenom_eleve: z.string().trim().min(1, "Prénom de l'élève requis").max(100),
  niveau_eleve: z.string().trim().min(1, "Niveau de l'élève requis"),
  etablissement: z.string().trim().max(150),
  matieres: z.array(z.string()).min(1, "Sélectionnez au moins une matière"),
  heures_par_semaine: z.string().trim().min(1, "Volume horaire requis"),
  tier_souhaite: z.enum(["sans_preference", "etudiant", "professeur", "engage", "hors_classe"]),
  date_demarrage: z.string().trim().max(100),
  objectif: z.string().trim().max(150),
  commentaire: z.string().trim().max(2000),
});

const INITIAL: FormState = {
  civilite: "",
  prenom: "",
  nom: "",
  email: "",
  telephone: "",
  code_postal: "",
  prenom_eleve: "",
  niveau_eleve: "",
  etablissement: "",
  matieres: [],
  heures_par_semaine: "",
  tier_souhaite: "sans_preference",
  date_demarrage: "",
  objectif: "",
  commentaire: "",
};

function ErrorText({ message }: { message?: string }) {
  if (!message) return null;

  return (
    <p role="alert" className="mt-2 text-sm text-destructive">
      {message}
    </p>
  );
}

export default function DemandeDeDevis() {
  const formMethods = useForm<FormState>({
    resolver: zodResolver(devisSchema),
    defaultValues: INITIAL,
  });
  const form = formMethods.watch();
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [submittedData, setSubmittedData] = useState<FormState | null>(null);
  const {
    formState: { errors },
  } = formMethods;

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    formMethods.setValue(key as any, value as any, {
      shouldDirty: true,
      shouldTouch: true,
      shouldValidate: true,
    });
  };

  const toggleMatiere = (matiere: string) => {
    const nextMatieres = form.matieres.includes(matiere)
      ? form.matieres.filter((item) => item !== matiere)
      : [...form.matieres, matiere];

    formMethods.setValue("matieres", nextMatieres, {
      shouldDirty: true,
      shouldTouch: true,
      shouldValidate: true,
    });
  };

  const matieresOptions = useMemo(
    () => getMatieresForNiveau(form.niveau_eleve as NiveauEleve),
    [form.niveau_eleve]
  );

  // Estimation tarifaire en direct
  const estimation = useMemo(() => {
    if (form.tier_souhaite === "sans_preference" || !form.heures_par_semaine) {
      return null;
    }
    const tier = PRICING_TIERS[form.tier_souhaite];
    const hours = form.heures_par_semaine === "5+" ? 5 : parseInt(form.heures_par_semaine, 10);
    const brut = tier.hourlyRate * hours * 4;
    const net = Math.round(brut * (1 - PRICING.creditImpotRate));
    return { brut, net, tierLabel: tier.shortLabel };
  }, [form.tier_souhaite, form.heures_par_semaine]);

  useDocumentHead({
    title: 'Demande de devis cours particuliers à domicile | WeiD Cours Particuliers',
    description: 'Recevez un devis personnalisé pour des cours particuliers à domicile à Paris. Estimation immédiate du tarif net après crédit d\'impôt de 50 % selon le niveau et le volume horaire.',
    canonicalUrl: 'https://weid.education/cours-particuliers/demande-de-devis',
  });

  const onSubmit = async (submissionData: FormState) => {
    console.log("[DEVIS] VALID - calling supabase.functions.invoke with:", submissionData);
    setSubmitting(true);
    try {
      const { data, error } = await supabase.functions.invoke(
        "submit-devis-cours-particuliers",
        { body: submissionData }
      );
      console.log("[Devis] Edge function response:", { data, error });
      if (error) throw new Error(error.message);
      if (data && data.success === false) {
        throw new Error(data.error || "Erreur inconnue");
      }
      setSubmittedData(submissionData);
      setSuccess(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (e: any) {
      console.error("[Devis] ❌ Error submitting:", e);
      toast.error(e?.message || "Une erreur est survenue. Réessayez.");
    } finally {
      setSubmitting(false);
    }
  };

  const onError = (formErrors: FieldErrors<FormState>) => {
    console.error("[DEVIS] INVALID - Zod errors:", formErrors);
    toast.error("Merci de compléter les champs requis.");
  };

  const displayedForm = submittedData ?? form;

  if (success) {
    const niveauLabel =
      NIVEAUX.find((n) => n.value === displayedForm.niveau_eleve)?.label || displayedForm.niveau_eleve;
    return (
      <div className="min-h-screen bg-white">
        <Navbar />
        <section className="pt-32 pb-20" style={{ backgroundColor: NAVY }}>
          <div className="container mx-auto px-6 max-w-3xl text-center text-white">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <div
                className="w-16 h-16 rounded-full mx-auto mb-6 flex items-center justify-center"
                style={{ backgroundColor: ORANGE }}
              >
                <CheckCircle2 className="w-8 h-8 text-white" />
              </div>
              <h1 className="font-serif text-4xl md:text-5xl font-bold mb-6">
                Demande bien reçue ✓
              </h1>
              <p className="text-white/80 text-lg mb-10 max-w-2xl mx-auto">
                Un conseiller pédagogique WeiD vous rappellera sous 24 heures
                ouvrées. Un email de confirmation vient de vous être envoyé.
              </p>

              <div
                className="rounded-2xl p-6 md:p-8 text-left mb-10"
                style={{ backgroundColor: "rgba(255,255,255,0.05)" }}
              >
                <p className="text-xs uppercase tracking-wider text-white/60 mb-4">
                  Récapitulatif
                </p>
                <dl className="grid sm:grid-cols-2 gap-4 text-sm">
                  <div>
                    <dt className="text-white/60">Élève</dt>
                    <dd className="font-medium">{form.prenom_eleve}</dd>
                  </div>
                  <div>
                    <dt className="text-white/60">Niveau</dt>
                    <dd className="font-medium">{niveauLabel}</dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="text-white/60">Matières</dt>
                    <dd className="font-medium">{form.matieres.join(", ")}</dd>
                  </div>
                  <div>
                    <dt className="text-white/60">Volume</dt>
                    <dd className="font-medium">
                      {form.heures_par_semaine} h/semaine
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="flex flex-wrap gap-4 justify-center">
                <Link to="/cours-particuliers">
                  <Button
                    size="lg"
                    className="text-white"
                    style={{ backgroundColor: ORANGE }}
                  >
                    Retour à la page Cours particuliers
                  </Button>
                </Link>
                <Link to="/cours-particuliers/credit-impot">
                  <Button
                    size="lg"
                    variant="outline"
                    className="bg-transparent border-white/30 text-white hover:bg-white/10 hover:text-white"
                  >
                    Voir nos tarifs détaillés
                  </Button>
                </Link>
              </div>
            </motion.div>
          </div>
        </section>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      {/* HERO */}
      <section className="pt-32 pb-12" style={{ backgroundColor: NAVY }}>
        <div className="container mx-auto px-6 max-w-6xl text-white">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="max-w-3xl"
          >
            <span
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium mb-6"
              style={{ backgroundColor: `${ORANGE}1a`, color: ORANGE }}
            >
              <BadgeEuro className="w-4 h-4" />
              Devis en 24 h ouvrées
            </span>
            <h1 className="font-serif text-4xl md:text-5xl font-bold leading-tight mb-5">
              Parlons des besoins de votre enfant
            </h1>
            <p className="text-white/80 text-lg leading-relaxed">
              Remplissez ce formulaire détaillé pour que nous puissions
              identifier le bon professeur et vous adresser un devis
              personnalisé.
            </p>
          </motion.div>
        </div>
      </section>

      {/* FORM + SIDEBAR */}
      <section className="py-16" style={{ backgroundColor: BEIGE }}>
        <div className="container mx-auto px-6 max-w-6xl">
          <div className="grid lg:grid-cols-3 gap-8">
            {/* FORM */}
            <form
              onSubmit={formMethods.handleSubmit(onSubmit, onError)}
              className="lg:col-span-2 bg-white rounded-3xl p-6 md:p-10 shadow-sm space-y-12"
            >
              {/* Section 1 */}
              <div>
                <h2
                  className="font-serif text-2xl font-bold mb-1"
                  style={{ color: NAVY }}
                >
                  1. Vos coordonnées
                </h2>
                <p className="text-sm text-gray-500 mb-6">
                  Pour vous recontacter sous 24 h ouvrées.
                </p>
                <div className="grid md:grid-cols-2 gap-5">
                  <div>
                    <Label>Civilité *</Label>
                    <Controller
                      control={formMethods.control}
                      name="civilite"
                      render={({ field }) => (
                        <Select value={field.value} onValueChange={field.onChange}>
                          <SelectTrigger className="mt-1.5" aria-invalid={!!errors.civilite}>
                            <SelectValue placeholder="Sélectionner" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="M.">M.</SelectItem>
                            <SelectItem value="Mme">Mme</SelectItem>
                          </SelectContent>
                        </Select>
                      )}
                    />
                    <ErrorText message={errors.civilite?.message} />
                  </div>
                  <div>
                    <Label htmlFor="prenom">Prénom *</Label>
                    <Input
                      id="prenom"
                      className="mt-1.5"
                      aria-invalid={!!errors.prenom}
                      {...formMethods.register("prenom")}
                    />
                    <ErrorText message={errors.prenom?.message} />
                  </div>
                  <div>
                    <Label htmlFor="nom">Nom *</Label>
                    <Input
                      id="nom"
                      className="mt-1.5"
                      aria-invalid={!!errors.nom}
                      {...formMethods.register("nom")}
                    />
                    <ErrorText message={errors.nom?.message} />
                  </div>
                  <div>
                    <Label htmlFor="email">Email *</Label>
                    <Input
                      id="email"
                      type="email"
                      className="mt-1.5"
                      aria-invalid={!!errors.email}
                      {...formMethods.register("email")}
                    />
                    <ErrorText message={errors.email?.message} />
                  </div>
                  <div>
                    <Label htmlFor="telephone">Téléphone *</Label>
                    <Input
                      id="telephone"
                      type="tel"
                      className="mt-1.5"
                      aria-invalid={!!errors.telephone}
                      {...formMethods.register("telephone")}
                    />
                    <ErrorText message={errors.telephone?.message} />
                  </div>
                  <div>
                    <Label htmlFor="cp">Code postal</Label>
                    <Input
                      id="cp"
                      className="mt-1.5"
                      aria-invalid={!!errors.code_postal}
                      {...formMethods.register("code_postal")}
                    />
                    <ErrorText message={errors.code_postal?.message} />
                  </div>
                </div>
              </div>

              <div className="border-t border-gray-100" />

              {/* Section 2 */}
              <div>
                <h2
                  className="font-serif text-2xl font-bold mb-1"
                  style={{ color: NAVY }}
                >
                  2. L'élève
                </h2>
                <p className="text-sm text-gray-500 mb-6">
                  Quelques infos pour cerner son profil.
                </p>
                <div className="grid md:grid-cols-2 gap-5">
                  <div>
                    <Label htmlFor="prenom_eleve">Prénom de l'élève *</Label>
                    <Input
                      id="prenom_eleve"
                      className="mt-1.5"
                      aria-invalid={!!errors.prenom_eleve}
                      {...formMethods.register("prenom_eleve")}
                    />
                    <ErrorText message={errors.prenom_eleve?.message} />
                  </div>
                  <div>
                    <Label>Niveau *</Label>
                    <Controller
                      control={formMethods.control}
                      name="niveau_eleve"
                      render={({ field }) => (
                        <Select
                          value={field.value}
                          onValueChange={(v) => {
                            field.onChange(v as NiveauEleve);
                            formMethods.setValue("matieres", [], {
                              shouldDirty: true,
                              shouldTouch: true,
                              shouldValidate: true,
                            });
                          }}
                        >
                          <SelectTrigger className="mt-1.5" aria-invalid={!!errors.niveau_eleve}>
                            <SelectValue placeholder="Sélectionner un niveau" />
                          </SelectTrigger>
                          <SelectContent>
                            {NIVEAUX.map((n) => (
                              <SelectItem key={n.value} value={n.value}>
                                {n.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                    />
                    <ErrorText message={errors.niveau_eleve?.message} />
                  </div>
                  <div className="md:col-span-2">
                    <Label htmlFor="etab">Établissement actuel</Label>
                    <Input
                      id="etab"
                      className="mt-1.5"
                      placeholder="Ex. Lycée Janson-de-Sailly"
                      aria-invalid={!!errors.etablissement}
                      {...formMethods.register("etablissement")}
                    />
                    <ErrorText message={errors.etablissement?.message} />
                  </div>
                </div>
              </div>

              <div className="border-t border-gray-100" />

              {/* Section 3 */}
              <div>
                <h2
                  className="font-serif text-2xl font-bold mb-1"
                  style={{ color: NAVY }}
                >
                  3. Le besoin pédagogique
                </h2>
                <p className="text-sm text-gray-500 mb-6">
                  Pour identifier le bon professeur et le bon rythme.
                </p>

                <div className="mb-6">
                  <Label className="mb-3 block">Matières souhaitées *</Label>
                  <Controller
                    control={formMethods.control}
                    name="matieres"
                    render={({ field }) => {
                      const selectedMatieres = field.value ?? [];

                      return (
                        <div className="grid sm:grid-cols-2 gap-x-6 gap-y-3">
                          {matieresOptions.map((m) => {
                            const checked = selectedMatieres.includes(m);

                            return (
                              <label
                                key={m}
                                className="flex items-center gap-3 cursor-pointer text-sm"
                              >
                                <Checkbox
                                  checked={checked}
                                  aria-invalid={!!errors.matieres}
                                  onCheckedChange={(isChecked) => {
                                    const nextMatieres = isChecked
                                      ? [...selectedMatieres, m]
                                      : selectedMatieres.filter((item) => item !== m);

                                    field.onChange(nextMatieres);
                                  }}
                                />
                                <span className="text-gray-800">{m}</span>
                              </label>
                            );
                          })}
                        </div>
                      );
                    }}
                  />
                  <ErrorText message={errors.matieres?.message} />
                </div>

                <div className="grid md:grid-cols-2 gap-5">
                  <div>
                    <Label>Heures par semaine *</Label>
                    <Controller
                      control={formMethods.control}
                      name="heures_par_semaine"
                      render={({ field }) => (
                        <Select value={field.value} onValueChange={field.onChange}>
                          <SelectTrigger className="mt-1.5" aria-invalid={!!errors.heures_par_semaine}>
                            <SelectValue placeholder="Volume horaire" />
                          </SelectTrigger>
                          <SelectContent>
                            {HEURES.map((h) => (
                              <SelectItem key={h} value={h}>
                                {h} h/sem
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                    />
                    <ErrorText message={errors.heures_par_semaine?.message} />
                  </div>
                  <div>
                    <Label>Niveau de professeur souhaité</Label>
                    <Controller
                      control={formMethods.control}
                      name="tier_souhaite"
                      render={({ field }) => (
                        <Select
                          value={field.value}
                          onValueChange={(v) => field.onChange(v as TierChoice)}
                        >
                          <SelectTrigger className="mt-1.5" aria-invalid={!!errors.tier_souhaite}>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {TIERS_OPTIONS.map((t) => (
                              <SelectItem key={t.value} value={t.value}>
                                {t.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                    />
                    <ErrorText message={errors.tier_souhaite?.message} />
                  </div>
                  <div>
                    <Label>Date de démarrage</Label>
                    <Controller
                      control={formMethods.control}
                      name="date_demarrage"
                      render={({ field }) => (
                        <Select value={field.value} onValueChange={field.onChange}>
                          <SelectTrigger className="mt-1.5" aria-invalid={!!errors.date_demarrage}>
                            <SelectValue placeholder="Quand souhaitez-vous démarrer ?" />
                          </SelectTrigger>
                          <SelectContent>
                            {DATES_DEMARRAGE.map((d) => (
                              <SelectItem key={d} value={d}>
                                {d}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                    />
                    <ErrorText message={errors.date_demarrage?.message} />
                  </div>
                  <div>
                    <Label>Objectif principal</Label>
                    <Controller
                      control={formMethods.control}
                      name="objectif"
                      render={({ field }) => (
                        <Select value={field.value} onValueChange={field.onChange}>
                          <SelectTrigger className="mt-1.5" aria-invalid={!!errors.objectif}>
                            <SelectValue placeholder="Quel est votre objectif ?" />
                          </SelectTrigger>
                          <SelectContent>
                            {OBJECTIFS.map((o) => (
                              <SelectItem key={o} value={o}>
                                {o}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                    />
                    <ErrorText message={errors.objectif?.message} />
                  </div>
                  <div className="md:col-span-2">
                    <Label htmlFor="commentaire">Précisions</Label>
                    <Textarea
                      id="commentaire"
                      className="mt-1.5 min-h-[120px]"
                      placeholder="Précisions sur le profil de l'élève, objectifs, contraintes horaires…"
                      aria-invalid={!!errors.commentaire}
                      {...formMethods.register("commentaire")}
                    />
                    <ErrorText message={errors.commentaire?.message} />
                  </div>
                </div>
              </div>

              <Button
                type="submit"
                disabled={submitting}
                size="lg"
                className="w-full md:w-auto text-white"
                style={{ backgroundColor: ORANGE }}
              >
                {submitting ? "Envoi en cours…" : "Envoyer ma demande de devis →"}
              </Button>
              <p className="text-xs text-gray-500">
                En envoyant ce formulaire, vous acceptez d'être recontacté(e)
                par WeiD Mentorat. Aucune donnée ne sera transmise à des tiers.
              </p>
            </form>

            {/* SIDEBAR */}
            <aside className="space-y-5 lg:sticky lg:top-24 self-start">
              {/* Card 1 — Estimation */}
              <div
                className="rounded-2xl p-6 text-white"
                style={{ backgroundColor: NAVY }}
              >
                <p className="text-xs uppercase tracking-wider text-white/60 mb-3">
                  Estimation en direct
                </p>
                {estimation ? (
                  <>
                    <p className="text-sm text-white/70 mb-1">
                      {estimation.tierLabel} · {form.heures_par_semaine} h/sem
                    </p>
                    <p className="text-sm text-white/50 line-through">
                      {estimation.brut} € brut / mois
                    </p>
                    <p
                      className="font-serif text-4xl font-bold mt-2"
                      style={{ color: ORANGE }}
                    >
                      {estimation.net} €
                    </p>
                    <p className="text-xs text-white/60 mt-1">
                      net / mois après crédit d'impôt (AICI)
                    </p>
                  </>
                ) : (
                  <>
                    <p
                      className="font-serif text-4xl font-bold mt-2"
                      style={{ color: ORANGE }}
                    >
                      —
                    </p>
                    <p className="text-xs text-white/60 mt-1">
                      Choisissez un tier et un volume horaire pour voir
                      l'estimation
                    </p>
                  </>
                )}
              </div>

              {/* Card 2 — Étapes */}
              <div className="bg-white rounded-2xl p-6 shadow-sm">
                <p
                  className="text-xs uppercase tracking-wider mb-4 font-semibold"
                  style={{ color: ORANGE }}
                >
                  Ce qui arrive après
                </p>
                <ol className="space-y-4">
                  {[
                    "Un conseiller vous rappelle sous 24 h ouvrées",
                    "Nous vous proposons un professeur adapté",
                    "Démarrage des cours après signature",
                  ].map((step, i) => (
                    <li key={step} className="flex gap-3">
                      <span
                        className="flex-shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-white text-sm font-bold"
                        style={{ backgroundColor: NAVY }}
                      >
                        {i + 1}
                      </span>
                      <span className="text-sm text-gray-700 pt-0.5">
                        {step}
                      </span>
                    </li>
                  ))}
                </ol>
              </div>

              {/* Card 3 — Calendly */}
              <div
                className="rounded-2xl p-6"
                style={{ backgroundColor: BEIGE, border: "1px solid #e5e0d4" }}
              >
                <p
                  className="font-serif text-lg font-bold mb-2"
                  style={{ color: NAVY }}
                >
                  Préférez un échange direct ?
                </p>
                <p className="text-sm text-gray-600 mb-4">
                  Réservez un créneau de 20 min avec un conseiller pédagogique.
                </p>
                <a href={CALENDLY_URL} target="_blank" rel="noopener noreferrer">
                  <Button variant="outline" className="w-full" style={{ borderColor: NAVY, color: NAVY }}>
                    <Calendar className="w-4 h-4 mr-2" />
                    Prendre RDV en visio
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </a>
              </div>
            </aside>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
