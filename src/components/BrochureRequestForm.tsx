import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Loader2, CheckCircle, BookOpen, ArrowLeft, ArrowRight, X, ChevronLeft, ChevronRight } from 'lucide-react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

const programs = [
  { value: 'prepa-ecg', label: 'Brochure Prépa ECG' },
  { value: 'programme-officiel-ecg', label: 'Programme officiel ECG' },
  { value: 'programme-officiel-mpsi', label: 'Programme officiel MPSI' },
    { value: 'programme-officiel-pcsi', label: 'Programme officiel PCSI' },
  { value: 'school-talents', label: 'Brochure WeiD School Talents' },
  { value: 'prepa-scientifique', label: 'Brochure Prépa Scientifique' },
  { value: 'comparatif-sportifs', label: 'Comparatif formations sportifs de haut niveau' },
  { value: 'summer-camp-tennis', label: 'Brochure Summer Camp — Formule Tennis' },
  { value: 'summer-camp-aventure', label: 'Brochure Summer Camp — Formule Aventure' },
];

interface BrochureRequestFormProps {
  defaultProgram?: string;
  className?: string;
}

const PdfCanvasViewer = ({ pdfData }: { pdfData: Uint8Array }) => {
  const containerRef = useState<HTMLDivElement | null>(null);
  const canvasRef = useState<HTMLCanvasElement | null>(null);
  const [containerEl, setContainerEl] = containerRef;
  const [canvasEl, setCanvasEl] = canvasRef;
  const [pdfDoc, setPdfDoc] = useState<any>(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [numPages, setNumPages] = useState(0);
  const [containerWidth, setContainerWidth] = useState(0);
  const [isRendering, setIsRendering] = useState(true);
  const [renderError, setRenderError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const loadingTask = pdfjsLib.getDocument({ data: pdfData.slice() });

    setIsRendering(true);
    setRenderError(null);
    setPageNumber(1);

    loadingTask.promise
      .then((doc) => {
        if (cancelled) return;
        setPdfDoc(doc);
        setNumPages(doc.numPages);
      })
      .catch(() => {
        if (!cancelled) setRenderError("Impossible d'afficher la brochure ici.");
      })
      .finally(() => {
        if (!cancelled) setIsRendering(false);
      });

    return () => {
      cancelled = true;
      loadingTask.destroy();
    };
  }, [pdfData]);

  useEffect(() => {
    if (!containerEl) return;
    const updateWidth = () => setContainerWidth(containerEl.clientWidth);
    updateWidth();
    const resizeObserver = new ResizeObserver(updateWidth);
    resizeObserver.observe(containerEl);
    return () => resizeObserver.disconnect();
  }, [containerEl]);

  useEffect(() => {
    if (!pdfDoc || !canvasEl || !containerWidth) return;
    let cancelled = false;
    let renderTask: any = null;

    const renderPage = async () => {
      try {
        setIsRendering(true);
        setRenderError(null);
        const page = await pdfDoc.getPage(pageNumber);
        if (cancelled) return;

        const baseViewport = page.getViewport({ scale: 1 });
        const scale = Math.min((containerWidth - 24) / baseViewport.width, 1.35);
        const viewport = page.getViewport({ scale: Math.max(scale, 0.5) });
        const context = canvasEl.getContext('2d');
        if (!context) throw new Error('Canvas unavailable');

        const outputScale = window.devicePixelRatio || 1;
        canvasEl.width = Math.floor(viewport.width * outputScale);
        canvasEl.height = Math.floor(viewport.height * outputScale);
        canvasEl.style.width = `${Math.floor(viewport.width)}px`;
        canvasEl.style.height = `${Math.floor(viewport.height)}px`;
        context.setTransform(outputScale, 0, 0, outputScale, 0, 0);
        context.clearRect(0, 0, viewport.width, viewport.height);

        renderTask = page.render({ canvasContext: context, viewport });
        await renderTask.promise;
      } catch (error: any) {
        if (!cancelled && error?.name !== 'RenderingCancelledException') {
          setRenderError("Impossible d'afficher cette page de la brochure.");
        }
      } finally {
        if (!cancelled) setIsRendering(false);
      }
    };

    renderPage();
    return () => {
      cancelled = true;
      renderTask?.cancel?.();
    };
  }, [pdfDoc, pageNumber, canvasEl, containerWidth]);

  return (
    <div className="flex min-h-0 flex-1 flex-col bg-muted/30">
      <div className="flex items-center justify-between gap-3 border-b border-border bg-card px-4 py-2">
        <Button variant="outline" size="sm" onClick={() => setPageNumber((page) => Math.max(1, page - 1))} disabled={pageNumber <= 1 || isRendering}>
          <ChevronLeft className="mr-1 h-4 w-4" />
          Précédent
        </Button>
        <span className="text-sm font-medium text-foreground">
          Page {pageNumber}{numPages ? ` / ${numPages}` : ''}
        </span>
        <Button variant="outline" size="sm" onClick={() => setPageNumber((page) => Math.min(numPages, page + 1))} disabled={!numPages || pageNumber >= numPages || isRendering}>
          Suivant
          <ChevronRight className="ml-1 h-4 w-4" />
        </Button>
      </div>
      <div ref={setContainerEl} className="min-h-0 flex-1 overflow-auto p-3">
        {renderError ? (
          <div className="mx-auto mt-10 max-w-md rounded-lg border border-border bg-card p-5 text-center text-sm text-muted-foreground">
            {renderError}
          </div>
        ) : (
          <div className="flex min-h-full justify-center">
            <canvas ref={setCanvasEl} className="h-fit max-w-full bg-background shadow-lg" />
          </div>
        )}
      </div>
    </div>
  );
};

const BrochureRequestForm = ({ defaultProgram, className }: BrochureRequestFormProps) => {
  const [isLoading, setIsLoading] = useState(false);
  const [isPreparing, setIsPreparing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [pdfData, setPdfData] = useState<Uint8Array | null>(null);
  const [step, setStep] = useState(1);
  const [partialIds, setPartialIds] = useState<{ contact_id: string; interaction_id: string } | null>(null);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    comments: '',
    program: defaultProgram || '',
    // Step 2 fields (School Talents only)
    profil: '',
    profilType: '',
    discipline: '',
    classe: '',
    userType: '',
    studentLevel: '',
  });
  const { toast } = useToast();

  const isSchoolTalents = formData.program === 'school-talents';
  const needsStep2 = isSchoolTalents;
  const showProfilDetails = formData.profil === 'eleve' || formData.profil === 'parent';
  const isPrepa = ['prepa-ecg', 'programme-officiel-ecg', 'programme-officiel-mpsi', 'programme-officiel-pcsi', 'prepa-scientifique'].includes(formData.program);

  useEffect(() => {
    return () => {
      if (pdfUrl?.startsWith('blob:')) URL.revokeObjectURL(pdfUrl);
    };
  }, [pdfUrl]);

  const handleStep1Next = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.firstName || !formData.lastName || !formData.email || !formData.phone || !formData.program || (isPrepa && (!formData.userType || !formData.studentLevel))) {
      toast({ title: 'Erreur', description: 'Veuillez remplir tous les champs obligatoires', variant: 'destructive' });
      return;
    }
    if (needsStep2) {
      // Save partial brochure request
      try {
        const { data, error } = await supabase.functions.invoke('save-partial-brochure', {
          body: {
            first_name: formData.firstName,
            last_name: formData.lastName,
            email: formData.email,
            phone: formData.phone,
            program: formData.program,
            comments: formData.comments,
          },
        });
        if (!error && data?.contact_id && data?.interaction_id) {
          setPartialIds({ contact_id: data.contact_id, interaction_id: data.interaction_id });
        }
      } catch (err) {
        console.error('Error saving partial brochure:', err);
      }
      setStep(2);
    } else {
      handleSubmit();
    }
  };

  const handleStep2Submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.classe) {
      toast({ title: 'Erreur', description: 'Veuillez sélectionner votre niveau d\'étude actuel', variant: 'destructive' });
      return;
    }
    if (!formData.profil) {
      toast({ title: 'Erreur', description: 'Veuillez sélectionner votre profil', variant: 'destructive' });
      return;
    }
    if (showProfilDetails) {
      if (!formData.profilType) {
        toast({ title: 'Erreur', description: 'Veuillez indiquer si vous êtes sportif ou artiste', variant: 'destructive' });
        return;
      }
      if (!formData.discipline) {
        toast({ title: 'Erreur', description: 'Veuillez indiquer votre discipline', variant: 'destructive' });
        return;
      }
    }
    handleSubmit();
  };

  const handleSubmit = async () => {
    setIsLoading(true);
    if (isSchoolTalents) setIsPreparing(true);
    const startedAt = Date.now();
    try {
      const invokePromise = supabase.functions.invoke('send-brochure', {
        body: {
          first_name: formData.firstName,
          last_name: formData.lastName,
          email: formData.email,
          phone: formData.phone,
          comments: formData.comments,
          program: formData.program,
          user_type: formData.userType,
          student_level: formData.studentLevel,
          ...(partialIds && { interaction_id: partialIds.interaction_id }),
          ...(isSchoolTalents && {
            profil: formData.profil,
            profil_type: formData.profilType || undefined,
            discipline: formData.discipline || undefined,
            classe: formData.classe || undefined,
          }),
        },
      });

      const { data, error } = await invokePromise;
      if (error) throw error;

      // Ensure the "preparation" message shows for at least 3 seconds
      if (isSchoolTalents) {
        const elapsed = Date.now() - startedAt;
        if (elapsed < 3000) {
          await new Promise((r) => setTimeout(r, 3000 - elapsed));
        }
        const remoteUrl: string | undefined = data?.pdf_url;
        let blobUrl: string | null = null;
        if (remoteUrl) {
          // Fetch the PDF and render it ourselves with PDF.js.
          // This avoids Chrome's native PDF viewer, which can be blocked by extensions/settings.
          try {
            const resp = await fetch(remoteUrl);
            if (resp.ok) {
              const buffer = await resp.arrayBuffer();
              const blob = new Blob([buffer], { type: 'application/pdf' });
              blobUrl = URL.createObjectURL(blob);
              setPdfData(new Uint8Array(buffer.slice(0)));
            }
          } catch (fetchErr) {
            console.warn('Could not fetch PDF for inline preview:', fetchErr);
          }
        }
        const finalUrl = blobUrl || remoteUrl || null;
        if (finalUrl) {
          if (pdfUrl?.startsWith('blob:')) URL.revokeObjectURL(pdfUrl);
          setPdfUrl(finalUrl);
        }
      }


      setIsPreparing(false);
      setIsSuccess(true);
      toast({ title: 'Brochure envoyée !', description: 'Vous recevrez la brochure par email dans quelques instants.' });
    } catch (error: any) {
      console.error('Error sending brochure:', error);
      setIsPreparing(false);
      toast({ title: 'Erreur', description: error.message || "Une erreur est survenue lors de l'envoi de la brochure", variant: 'destructive' });
    } finally {
      setIsLoading(false);
    }
  };

  if (isPreparing) {
    return (
      <div className={`bg-card border border-border rounded-xl p-8 text-center ${className}`}>
        <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
          <Loader2 className="h-8 w-8 text-primary animate-spin" />
        </div>
        <h3 className="text-xl font-serif font-semibold text-foreground mb-2">
          Nous préparons votre brochure…
        </h3>
        <p className="text-muted-foreground">
          Personnalisation en cours, merci de patienter quelques secondes.
        </p>
      </div>
    );
  }

  if (isSuccess) {
    return (
      <>
        {pdfUrl && (
          <div className="fixed inset-0 z-50 bg-background/95 backdrop-blur-sm p-3 md:p-6">
            <div className="mx-auto flex h-full max-w-6xl flex-col overflow-hidden rounded-xl border border-border bg-card shadow-2xl">
              <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
                <div>
                  <h2 className="font-serif text-lg font-semibold text-foreground">Votre brochure WeiD School Talents</h2>
                  <p className="text-sm text-muted-foreground">Une copie vient aussi d’être envoyée par email.</p>
                </div>
                <Button variant="ghost" size="icon" onClick={() => setPdfUrl(null)} aria-label="Fermer la brochure">
                  <X className="h-5 w-5" />
                </Button>
              </div>
              {pdfData ? (
                <PdfCanvasViewer pdfData={pdfData} />
              ) : (
                <div className="flex min-h-0 flex-1 items-center justify-center bg-muted/30 p-6 text-center text-sm text-muted-foreground">
                  La brochure est prête. Utilisez le bouton de téléchargement ci-dessous.
                </div>
              )}
              <div className="flex flex-col gap-2 border-t border-border p-3 sm:flex-row sm:justify-end">
                <Button asChild variant="outline">
                  <a href={pdfUrl} download="brochure-weid-school-talents.pdf">
                    Télécharger le PDF
                  </a>
                </Button>
                <Button onClick={() => setPdfUrl(null)}>Continuer</Button>
              </div>
            </div>
          </div>
        )}
        <div className={`bg-card border border-border rounded-xl p-8 text-center ${className}`}>
          <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="h-8 w-8 text-green-500" />
          </div>
          <h3 className="text-xl font-serif font-semibold text-foreground mb-2">Brochure envoyée !</h3>
          <p className="text-muted-foreground mb-4">
            {pdfUrl
              ? "Votre brochure est affichée ici. Une copie vous a également été envoyée par email."
              : "Consultez votre boîte mail pour télécharger la brochure."}
          </p>
          {pdfUrl && (
            <Button asChild className="mb-3 w-full">
              <a href={pdfUrl} download="brochure-weid-school-talents.pdf">
                Télécharger la brochure
              </a>
            </Button>
          )}
          <Button
            variant="outline"
            onClick={() => {
              setIsSuccess(false);
              if (pdfUrl?.startsWith('blob:')) URL.revokeObjectURL(pdfUrl);
              setPdfUrl(null);
              setPdfData(null);
              setStep(1);
              setPartialIds(null);
              setFormData({ firstName: '', lastName: '', email: '', phone: '', comments: '', program: defaultProgram || '', profil: '', profilType: '', discipline: '', classe: '', userType: '', studentLevel: '' });
            }}
          >
            Demander une autre brochure
          </Button>
        </div>
      </>
    );
  }

  const isProgrammeOfficiel = formData.program?.includes('programme-officiel') || defaultProgram?.includes('programme-officiel');
  const title = isProgrammeOfficiel ? 'Recevoir le programme officiel' : 'Recevoir la brochure';
  const subtitle = isProgrammeOfficiel ? 'Document officiel du Ministère' : 'Gratuit et sans engagement';

  return (
    <div className={`bg-card border border-border rounded-xl p-6 md:p-8 ${className}`}>
      <div className="flex items-center gap-3 mb-6">
        <div className="w-12 h-12 bg-primary/20 rounded-lg flex items-center justify-center">
          <BookOpen className="h-6 w-6 text-primary" />
        </div>
        <div>
          <h3 className="text-xl font-serif font-semibold text-foreground">{title}</h3>
          <p className="text-sm text-muted-foreground">{subtitle}</p>
        </div>
      </div>

      {/* Step indicators for School Talents */}
      {needsStep2 && (
        <div className="flex items-center gap-2 mb-6">
          <div className={`h-2 flex-1 rounded-full ${step >= 1 ? 'bg-primary' : 'bg-muted'}`} />
          <div className={`h-2 flex-1 rounded-full ${step >= 2 ? 'bg-primary' : 'bg-muted'}`} />
        </div>
      )}

      {/* STEP 1 */}
      {step === 1 && (
        <form onSubmit={handleStep1Next} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="firstName">Prénom *</Label>
              <Input id="firstName" value={formData.firstName} onChange={(e) => setFormData({ ...formData, firstName: e.target.value })} placeholder="Votre prénom" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="lastName">Nom *</Label>
              <Input id="lastName" value={formData.lastName} onChange={(e) => setFormData({ ...formData, lastName: e.target.value })} placeholder="Votre nom" required />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email *</Label>
              <Input id="email" type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} placeholder="votre@email.com" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="phone">Téléphone *</Label>
              <Input id="phone" type="tel" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} placeholder="06 12 34 56 78" required />
            </div>
          </div>

          {isPrepa && (
            <>
              <div className="space-y-2">
                <Label htmlFor="userType">Votre statut *</Label>
                <Select value={formData.userType} onValueChange={(value) => setFormData({ ...formData, userType: value })}>
                  <SelectTrigger id="userType">
                    <SelectValue placeholder="Sélectionnez votre statut" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="parent">Parent</SelectItem>
                    <SelectItem value="etudiant">Étudiant</SelectItem>
                    <SelectItem value="autre">Autre</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="studentLevel">
                  {formData.userType === 'parent'
                    ? "Niveau d'études de votre enfant *"
                    : formData.userType === 'autre'
                    ? "Niveau d'études concerné *"
                    : "Votre niveau d'études actuel *"}
                </Label>
                <Select value={formData.studentLevel} onValueChange={(value) => setFormData({ ...formData, studentLevel: value })}>
                  <SelectTrigger id="studentLevel">
                    <SelectValue placeholder="Sélectionnez le niveau" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="seconde">Seconde</SelectItem>
                    <SelectItem value="premiere">Première</SelectItem>
                    <SelectItem value="terminale">Terminale</SelectItem>
                    <SelectItem value="superieur">Études supérieures</SelectItem>
                    <SelectItem value="autre">Autre</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </>
          )}

          <div className="space-y-2">
            <Label htmlFor="program">Formation *</Label>
            <Select value={formData.program} onValueChange={(value) => setFormData({ ...formData, program: value })}>
              <SelectTrigger>
                <SelectValue placeholder="Sélectionnez une formation" />
              </SelectTrigger>
              <SelectContent>
                {programs.map((program) => (
                  <SelectItem key={program.value} value={program.value}>{program.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {!isSchoolTalents && (
            <div className="space-y-2">
              <Label htmlFor="comments">Commentaires (optionnel)</Label>
              <Textarea id="comments" value={formData.comments} onChange={(e) => setFormData({ ...formData, comments: e.target.value })} placeholder="Avez-vous des questions ou des précisions à apporter ?" rows={3} />
            </div>
          )}

          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? (
              <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Envoi en cours...</>
            ) : needsStep2 ? (
              <>Suivant <ArrowRight className="h-4 w-4 ml-2" /></>
            ) : (
              'Recevoir la brochure'
            )}
          </Button>

          <p className="text-xs text-muted-foreground text-center">En soumettant ce formulaire, vous acceptez de recevoir des informations de WeiD.</p>
        </form>
      )}

      {/* STEP 2 - School Talents only */}
      {step === 2 && (
        <form onSubmit={handleStep2Submit} className="space-y-5">
          {/* Niveau d'étude actuel - first question */}
          <div className="space-y-2">
            <Label htmlFor="classe">Niveau d'étude actuel *</Label>
            <Select value={formData.classe} onValueChange={(value) => setFormData({ ...formData, classe: value })}>
              <SelectTrigger>
                <SelectValue placeholder="Sélectionnez le niveau" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="seconde">Seconde</SelectItem>
                <SelectItem value="premiere">Première</SelectItem>
                <SelectItem value="terminale">Terminale</SelectItem>
                <SelectItem value="post-bac">Post-bac</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Profil selection */}
          <div className="space-y-3">
            <Label className="text-base font-medium">Sélectionnez votre profil *</Label>
            <RadioGroup value={formData.profil} onValueChange={(value) => setFormData({ ...formData, profil: value, profilType: '', discipline: '' })}>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { value: 'eleve', label: '🎓 Élève' },
                  { value: 'parent', label: '👨‍👩‍👧 Parent' },
                  { value: 'entreprise', label: '🏢 Entreprise' },
                  { value: 'autre', label: '📋 Autre' },
                ].map((opt) => (
                  <label
                    key={opt.value}
                    className={`flex items-center gap-3 rounded-lg border p-3 cursor-pointer transition-colors ${
                      formData.profil === opt.value ? 'border-primary bg-primary/10' : 'border-border hover:border-primary/50'
                    }`}
                  >
                    <RadioGroupItem value={opt.value} />
                    <span className="text-sm font-medium text-foreground">{opt.label}</span>
                  </label>
                ))}
              </div>
            </RadioGroup>
          </div>

          {/* Conditional fields for élève/parent */}
          {showProfilDetails && (
            <>
              {/* Sportif / Artiste */}
              <div className="space-y-3">
                <Label className="text-base font-medium">
                  {formData.profil === 'parent' ? 'Votre enfant est *' : 'Vous êtes *'}
                </Label>
                <RadioGroup value={formData.profilType} onValueChange={(value) => setFormData({ ...formData, profilType: value, discipline: '' })}>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { value: 'sportif', label: '⚽ Sportif', desc: 'Sport de compétition' },
                      { value: 'artiste', label: '🎨 Artiste', desc: 'Pratique artistique intensive' },
                    ].map((opt) => (
                      <label
                        key={opt.value}
                        className={`flex flex-col rounded-lg border p-4 cursor-pointer transition-colors ${
                          formData.profilType === opt.value ? 'border-primary bg-primary/10' : 'border-border hover:border-primary/50'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <RadioGroupItem value={opt.value} />
                          <span className="text-sm font-semibold text-foreground">{opt.label}</span>
                        </div>
                        <span className="text-xs text-muted-foreground mt-1 ml-6">{opt.desc}</span>
                      </label>
                    ))}
                  </div>
                </RadioGroup>
              </div>

              {/* Discipline */}
              {formData.profilType && (
                <div className="space-y-2">
                  <Label htmlFor="discipline">
                    {formData.profilType === 'sportif' ? 'Quelle est votre discipline sportive ? *' : 'Quelle est votre discipline artistique ? *'}
                  </Label>
                  <Input
                    id="discipline"
                    value={formData.discipline}
                    onChange={(e) => setFormData({ ...formData, discipline: e.target.value })}
                    placeholder={formData.profilType === 'sportif' ? 'Ex : Tennis, Équitation, Natation...' : 'Ex : Piano, Danse classique, Chant...'}
                    required
                  />
                </div>
              )}
            </>
          )}

          {/* Commentaires - at the end of step 2 */}
          <div className="space-y-2">
            <Label htmlFor="comments">Avez-vous quelque chose à ajouter sur votre profil ? (optionnel)</Label>
            <Textarea id="comments" value={formData.comments} onChange={(e) => setFormData({ ...formData, comments: e.target.value })} placeholder="Informations complémentaires sur votre profil..." rows={3} />
          </div>

          <div className="flex gap-3">
            <Button type="button" variant="outline" onClick={() => setStep(1)} className="flex-1">
              <ArrowLeft className="h-4 w-4 mr-2" /> Retour
            </Button>
            <Button type="submit" className="flex-1" disabled={isLoading}>
              {isLoading ? (
                <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Envoi en cours...</>
              ) : (
                'Recevoir la brochure'
              )}
            </Button>
          </div>
        </form>
      )}
    </div>
  );
};

export default BrochureRequestForm;
