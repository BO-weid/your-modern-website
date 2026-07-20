import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useSearchParams } from 'react-router-dom';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { SEOHead } from '@/components/SEOHead';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { CheckCircle, Upload, GraduationCap } from 'lucide-react';

const inscriptionSchema = z.object({
  civilite: z.string().min(1, 'La civilité est requise'),
  prenom: z.string().min(1, 'Le prénom est requis').max(100),
  nom: z.string().min(1, 'Le nom est requis').max(100),
  dateNaissance: z.string().min(1, 'La date de naissance est requise').refine((val) => {
    const date = new Date(val);
    return date < new Date('2020-01-01');
  }, 'La date de naissance doit être antérieure à 2020'),
  lieuNaissance: z.string().min(1, 'Le lieu de naissance est requis').max(200),
  adresse: z.string().min(1, "L'adresse est requise").max(500),
  ville: z.string().min(1, 'La ville est requise').max(100),
  codePostal: z.string().min(1, 'Le code postal est requis').max(10),
  telephone: z.string().min(1, 'Le téléphone est requis').max(20),
  email: z.string().email("L'adresse email est invalide"),
  etablissementActuel: z.string().min(1, "L'établissement actuel est requis").max(200),
  mentionBac: z.string().min(1, 'La mention obtenue au bac est requise'),
  programme: z.string().min(1, 'Le programme est requis'),
  niveauInscription: z.string().optional(),
  optionChoisie: z.string().optional(),
  lv1: z.string().max(50).optional().or(z.literal('')),
  lv2: z.string().max(50).optional().or(z.literal('')),
  optionMathsCube: z.string().optional(),
  majeuresInterets: z.array(z.string()).optional(),
  tailleTshirt: z.string().optional(),
  parent1Civilite: z.string().min(1, 'La civilité du responsable légal 1 est requise'),
  parent1Prenom: z.string().min(1, 'Le prénom du responsable légal 1 est requis'),
  parent1Nom: z.string().min(1, 'Le nom du responsable légal 1 est requis'),
  parent1Email: z.string().email("L'email du responsable légal 1 est invalide"),
  parent1Telephone: z.string().min(1, 'Le téléphone du responsable légal 1 est requis'),
  parent1Profession: z.string().min(1, 'La profession du responsable légal 1 est requise'),
  parent2Civilite: z.string().optional(),
  parent2Prenom: z.string().optional(),
  parent2Nom: z.string().optional(),
  parent2Email: z.string().email().optional().or(z.literal('')),
  parent2Telephone: z.string().optional(),
  parent2Profession: z.string().optional(),
  passions: z.string().max(2000).optional(),
  commentaires: z.string().max(2000).optional(),
  structureSportArt: z.string().max(300).optional(),
  referentPrenom: z.string().max(100).optional(),
  referentNom: z.string().max(100).optional(),
  referentEmail: z.string().email("L'email du référent est invalide").optional().or(z.literal('')),
  referentTelephone: z.string().max(30).optional(),
});


type InscriptionFormData = z.infer<typeof inscriptionSchema>;

const InscriptionFinale = () => {
  const [searchParams] = useSearchParams();
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState(false);

  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm<InscriptionFormData>({
    resolver: zodResolver(inscriptionSchema),
    defaultValues: {
      majeuresInterets: [],
    }
  });

  // Pre-fill programme from query params
  useEffect(() => {
    const programme = searchParams.get('programme');
    if (programme && ['ECG', 'MPSI', 'PCSI', 'school-talents'].includes(programme)) {
      setValue('programme', programme);
    }
  }, [searchParams, setValue]);


  const programme = watch('programme');
  const niveauInscription = watch('niveauInscription');
  const selectedMajeures = watch('majeuresInterets') || [];

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error('La photo ne doit pas dépasser 5 Mo');
        return;
      }
      setPhotoFile(file);
      setPhotoPreview(URL.createObjectURL(file));
      setPhotoError(false);
    }
  };

  const toggleMajeure = (majeure: string) => {
    const current = selectedMajeures || [];
    if (current.includes(majeure)) {
      setValue('majeuresInterets', current.filter(m => m !== majeure));
    } else {
      setValue('majeuresInterets', [...current, majeure]);
    }
  };

  const onSubmit = async (data: InscriptionFormData) => {
    if (!photoFile) {
      setPhotoError(true);
      toast.error('La photo d\'identité est obligatoire. Veuillez télécharger votre photo avant de soumettre le formulaire.');
      // Scroll to photo upload section
      const photoSection = document.getElementById('photo-upload-section');
      if (photoSection) {
        photoSection.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      return;
    }
    const isST = data.programme === 'school-talents';
    if (data.programme === 'ECG') {
      if (!data.lv1?.trim()) {
        toast.error('La LV1 est requise pour le programme ECG');
        return;
      }
      if (!data.lv2?.trim()) {
        toast.error('La LV2 est requise pour le programme ECG');
        return;
      }
    }
    if (!data.niveauInscription) {
      toast.error("Le niveau d'inscription est requis");
      return;
    }
    if (!isST && !data.tailleTshirt) {
      toast.error('La taille de t-shirt est requise');
      return;
    }
    if (isST) {
      if (!data.structureSportArt?.trim() || !data.referentPrenom?.trim() || !data.referentNom?.trim() || !data.referentEmail?.trim() || !data.referentTelephone?.trim()) {
        toast.error('Les informations sur la structure sportive/artistique et le référent sont requises');
        return;
      }
    }
    setPhotoError(false);
    setSubmitting(true);
    try {
      const fileExt = (photoFile.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '');
      const sanitize = (s: string) =>
        s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-zA-Z0-9]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '');
      const fileName = `${Date.now()}-${sanitize(data.nom)}-${sanitize(data.prenom)}.${fileExt}`;
      const { error: uploadError } = await supabase.storage
        .from('inscriptions-photos')
        .upload(fileName, photoFile);
      if (uploadError) throw uploadError;
      const photoUrl = fileName;

      const { error } = await supabase.from('inscriptions_finales' as any).insert({
        civilite: data.civilite,
        prenom: data.prenom,
        nom: data.nom,
        date_naissance: data.dateNaissance,
        lieu_naissance: data.lieuNaissance,
        adresse: data.adresse,
        ville: data.ville || null,
        code_postal: data.codePostal || null,
        telephone: data.telephone,
        email: data.email.toLowerCase().trim(),
        etablissement_actuel: data.etablissementActuel || null,
        mention_bac: data.mentionBac,
        programme: data.programme,
        niveau_inscription: data.niveauInscription || null,
        option_choisie: data.programme === 'ECG' ? (data.optionChoisie || null) : null,
        lv1: isST ? null : (data.lv1 || null),
        lv2: isST ? null : (data.lv2 || null),
        option_maths_cube: (data.programme === 'ECG' && (data.niveauInscription === 'cube' || data.niveauInscription === 'carre')) ? (data.optionMathsCube || null) : null,
        majeures_interets: isST ? null : (data.majeuresInterets?.length ? data.majeuresInterets : null),
        taille_tshirt: data.tailleTshirt || null,
        parent1_civilite: data.parent1Civilite || null,
        parent1_prenom: data.parent1Prenom || null,
        parent1_nom: data.parent1Nom || null,
        parent1_email: data.parent1Email || null,
        parent1_telephone: data.parent1Telephone || null,
        parent1_profession: data.parent1Profession || null,
        parent2_civilite: data.parent2Civilite || null,
        parent2_prenom: data.parent2Prenom || null,
        parent2_nom: data.parent2Nom || null,
        parent2_email: data.parent2Email || null,
        parent2_telephone: data.parent2Telephone || null,
        parent2_profession: data.parent2Profession || null,
        photo_identite_url: photoUrl,
        passions: isST ? null : (data.passions || null),
        commentaires: isST ? null : (data.commentaires || null),
        structure_sport_art: isST ? (data.structureSportArt || null) : null,
        referent_prenom: isST ? (data.referentPrenom || null) : null,
        referent_nom: isST ? (data.referentNom || null) : null,
        referent_email: isST ? (data.referentEmail || null) : null,
        referent_telephone: isST ? (data.referentTelephone || null) : null,
      } as any);


      if (error) throw error;

      setSubmitted(true);
      toast.success('Inscription finalisée avec succès !');
    } catch (err: any) {
      console.error('Submission error:', err);
      toast.error("Erreur lors de l'envoi du formulaire. Veuillez réessayer.");
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <>
        <SEOHead title="Inscription finalisée | WeiD, prépa privée" description="Inscription finalisée avec succès" />
        <div className="min-h-screen bg-gradient-to-b from-[hsl(220,25%,6%)] to-[hsl(220,20%,10%)] flex items-center justify-center p-4">
          <Card className="max-w-lg w-full bg-[hsl(220,20%,12%)] border-[hsl(220,20%,20%)]">
            <CardContent className="pt-8 pb-8 text-center">
              <div className="mx-auto mb-6 h-20 w-20 rounded-full bg-emerald-500/10 flex items-center justify-center">
                <CheckCircle className="h-10 w-10 text-emerald-500" />
              </div>
              <h1 className="text-2xl font-bold text-foreground mb-3 font-serif">Inscription finalisée !</h1>
              <p className="text-muted-foreground">
                Merci pour votre inscription. Nous avons bien reçu votre dossier et reviendrons vers vous prochainement.
              </p>
            </CardContent>
          </Card>
        </div>
      </>
    );
  }

  return (
    <>
      <SEOHead title="Finaliser mon inscription | WeiD, prépa privée" description="Finalisez votre inscription en classe préparatoire WeiD" />
      <div className="min-h-screen bg-gradient-to-b from-[hsl(220,25%,6%)] to-[hsl(220,20%,10%)] py-12 px-4">
        <div className="max-w-3xl mx-auto">
          {/* Header */}
          <div className="text-center mb-10">
            <div className="mx-auto mb-4 h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
              <GraduationCap className="h-8 w-8 text-primary" />
            </div>
            <h1 className="text-3xl font-bold text-foreground font-serif mb-2">Finaliser mon inscription</h1>
            <p className="text-muted-foreground max-w-xl mx-auto">
              Félicitations pour votre admission ! Veuillez compléter le formulaire ci-dessous pour finaliser votre inscription en classe préparatoire WeiD.
            </p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
            {/* Section 1: Informations personnelles */}
            <Card className="bg-[hsl(220,20%,12%)] border-[hsl(220,20%,20%)]">
              <CardHeader>
                <CardTitle className="text-lg text-foreground">Informations personnelles</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Civilité */}
                <div className="space-y-2">
                  <Label>Civilité *</Label>
                  <RadioGroup onValueChange={(v) => setValue('civilite', v)} className="flex gap-4">
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="M." id="civ-m" />
                      <Label htmlFor="civ-m" className="font-normal">M.</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="Mme" id="civ-mme" />
                      <Label htmlFor="civ-mme" className="font-normal">Mme</Label>
                    </div>
                  </RadioGroup>
                  {errors.civilite && <p className="text-sm text-destructive">{errors.civilite.message}</p>}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="prenom">Prénom *</Label>
                    <Input id="prenom" {...register('prenom')} />
                    {errors.prenom && <p className="text-sm text-destructive">{errors.prenom.message}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="nom">Nom *</Label>
                    <Input id="nom" {...register('nom')} />
                    {errors.nom && <p className="text-sm text-destructive">{errors.nom.message}</p>}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="dateNaissance">Date de naissance *</Label>
                    <Input id="dateNaissance" type="date" {...register('dateNaissance')} />
                    {errors.dateNaissance && <p className="text-sm text-destructive">{errors.dateNaissance.message}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="lieuNaissance">Lieu de naissance *</Label>
                    <Input id="lieuNaissance" {...register('lieuNaissance')} />
                    {errors.lieuNaissance && <p className="text-sm text-destructive">{errors.lieuNaissance.message}</p>}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="adresse">Adresse actuelle *</Label>
                  <Input id="adresse" {...register('adresse')} />
                  {errors.adresse && <p className="text-sm text-destructive">{errors.adresse.message}</p>}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="ville">Ville *</Label>
                    <Input id="ville" {...register('ville')} />
                    {errors.ville && <p className="text-sm text-destructive">{errors.ville.message}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="codePostal">Code postal *</Label>
                    <Input id="codePostal" {...register('codePostal')} />
                    {errors.codePostal && <p className="text-sm text-destructive">{errors.codePostal.message}</p>}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="telephone">Téléphone *</Label>
                    <Input id="telephone" type="tel" {...register('telephone')} />
                    {errors.telephone && <p className="text-sm text-destructive">{errors.telephone.message}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email">Adresse email *</Label>
                    <Input id="email" type="email" {...register('email')} />
                    {errors.email && <p className="text-sm text-destructive">{errors.email.message}</p>}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="etablissementActuel">Établissement scolaire actuel *</Label>
                  <Input id="etablissementActuel" {...register('etablissementActuel')} />
                  {errors.etablissementActuel && <p className="text-sm text-destructive">{errors.etablissementActuel.message}</p>}
                </div>
              </CardContent>
            </Card>

            {/* Section 2: Mention bac & Photo */}
            <Card className="bg-[hsl(220,20%,12%)] border-[hsl(220,20%,20%)]">
              <CardHeader>
                <CardTitle className="text-lg text-foreground">Baccalauréat & Photo</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Mention obtenue au bac *</Label>
                  <Select onValueChange={(v) => setValue('mentionBac', v)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Sélectionnez" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="felicitations">Félicitations du jury</SelectItem>
                      <SelectItem value="tres_bien">Très bien</SelectItem>
                      <SelectItem value="bien">Bien</SelectItem>
                      <SelectItem value="assez_bien">Assez bien</SelectItem>
                      <SelectItem value="sans_mention">Sans mention</SelectItem>
                      <SelectItem value="pas_encore">Pas encore de résultats</SelectItem>
                    </SelectContent>
                  </Select>
                  {errors.mentionBac && <p className="text-sm text-destructive">{errors.mentionBac.message}</p>}
                </div>

                <div id="photo-upload-section" className="space-y-2">
                  <Label>Photo d'identité *</Label>
                  <p className="text-xs text-muted-foreground">Cette photo sera utilisée pour le trombinoscope. Format JPG ou PNG, 5 Mo max. <strong>Obligatoire.</strong></p>
                  <div className="flex items-center gap-4">
                    <label className={`flex items-center gap-2 px-4 py-2 rounded-lg border border-dashed cursor-pointer transition-colors ${
                      photoError ? 'border-destructive' : 'border-[hsl(220,20%,30%)] hover:border-primary/50'
                    }`}>
                      <Upload className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm text-muted-foreground">
                        {photoFile ? photoFile.name : 'Choisir une photo'}
                      </span>
                      <input type="file" accept="image/*" onChange={handlePhotoChange} className="hidden" />
                    </label>
                    {photoPreview && (
                      <img src={photoPreview} alt="Preview" className="h-16 w-16 rounded-lg object-cover border border-[hsl(220,20%,20%)]" />
                    )}
                  </div>
                  {photoError && <p className="text-sm text-destructive">La photo d'identité est obligatoire</p>}
                </div>
              </CardContent>
            </Card>

            {/* Section 3: Programme & Inscription */}
            <Card className="bg-[hsl(220,20%,12%)] border-[hsl(220,20%,20%)]">
              <CardHeader>
                <CardTitle className="text-lg text-foreground">Programme & Inscription</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Inscription en *</Label>
                  <RadioGroup value={programme} onValueChange={(v) => setValue('programme', v)} className="flex flex-wrap gap-4">
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="ECG" id="prog-ecg" />
                      <Label htmlFor="prog-ecg" className="font-normal">ECG</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="MPSI" id="prog-mpsi" />
                      <Label htmlFor="prog-mpsi" className="font-normal">MPSI</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="PCSI" id="prog-pcsi" />
                      <Label htmlFor="prog-pcsi" className="font-normal">PCSI</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="school-talents" id="prog-st" />
                      <Label htmlFor="prog-st" className="font-normal">WeiD School Talents</Label>
                    </div>
                  </RadioGroup>
                  {errors.programme && <p className="text-sm text-destructive">{errors.programme.message}</p>}
                </div>

                {programme !== 'school-talents' && (
                  <div className="space-y-2">
                    <Label>Niveau d'inscription *</Label>
                    <RadioGroup value={niveauInscription || ''} onValueChange={(v) => setValue('niveauInscription', v, { shouldValidate: true, shouldDirty: true })} className="flex flex-wrap gap-4">
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="premiere_annee" id="niv-1" />
                        <Label htmlFor="niv-1" className="font-normal">Première année</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="carre" id="niv-2" />
                        <Label htmlFor="niv-2" className="font-normal">Deuxième année (carré)</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="cube" id="niv-3" />
                        <Label htmlFor="niv-3" className="font-normal">Classe de cube</Label>
                      </div>
                    </RadioGroup>
                    {errors.niveauInscription && <p className="text-sm text-destructive">{errors.niveauInscription.message}</p>}
                  </div>
                )}

                {programme === 'school-talents' && (
                  <div className="space-y-2">
                    <Label>Niveau d'inscription *</Label>
                    <RadioGroup value={niveauInscription || ''} onValueChange={(v) => setValue('niveauInscription', v, { shouldValidate: true, shouldDirty: true })} className="flex flex-wrap gap-4">
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="st_1ere" id="niv-st-1" />
                        <Label htmlFor="niv-st-1" className="font-normal">1ère année</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="st_2eme" id="niv-st-2" />
                        <Label htmlFor="niv-st-2" className="font-normal">2ème année</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="st_3eme" id="niv-st-3" />
                        <Label htmlFor="niv-st-3" className="font-normal">3ème année</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="st_4eme" id="niv-st-4" />
                        <Label htmlFor="niv-st-4" className="font-normal">4ème année</Label>
                      </div>
                    </RadioGroup>
                    {errors.niveauInscription && <p className="text-sm text-destructive">{errors.niveauInscription.message}</p>}
                  </div>
                )}

                {/* Option ECG only */}
                {programme === 'ECG' && (
                  <div className="space-y-2">
                    <Label>Option choisie *</Label>
                    <RadioGroup onValueChange={(v) => setValue('optionChoisie', v)} className="flex gap-4">
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="ESH" id="opt-esh" />
                        <Label htmlFor="opt-esh" className="font-normal">ESH</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="HGG" id="opt-hgg" />
                        <Label htmlFor="opt-hgg" className="font-normal">HGG</Label>
                      </div>
                    </RadioGroup>
                  </div>
                )}

                {programme !== 'MPSI' && programme !== 'PCSI' && programme !== 'school-talents' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="lv1">LV1 *</Label>
                    <Input id="lv1" placeholder="Ex: Anglais" {...register('lv1')} />
                    {errors.lv1 && <p className="text-sm text-destructive">{errors.lv1.message}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="lv2">LV2 *</Label>
                    <Input id="lv2" placeholder="Ex: Espagnol" {...register('lv2')} />
                    {errors.lv2 && <p className="text-sm text-destructive">{errors.lv2.message}</p>}
                  </div>
                </div>
                )}

                {/* Option maths for ECG carré & cube */}
                {programme === 'ECG' && (niveauInscription === 'cube' || niveauInscription === 'carre') && (
                  <div className="space-y-2">
                    <Label>Quelle option de mathématiques choisissez-vous ? *</Label>
                    <RadioGroup
                      value={watch('optionMathsCube') || ''}
                      onValueChange={(v) => setValue('optionMathsCube', v)}
                      className="flex flex-wrap gap-4"
                    >
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="appliquees" id="maths-app" />
                        <Label htmlFor="maths-app" className="font-normal">Mathématiques appliquées</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="approfondies" id="maths-approf" />
                        <Label htmlFor="maths-approf" className="font-normal">Mathématiques approfondies</Label>
                      </div>
                    </RadioGroup>
                  </div>
                )}

                {/* Majeures */}
                {programme !== 'school-talents' && (
                  <div className="space-y-2">
                    <Label>Quelles majeures pourraient vous intéresser ?</Label>
                    <div className="flex flex-wrap gap-2">
                      {['Finance', 'Technologie', 'Droit', 'Environnement', 'Culture'].map((maj) => (
                        <button
                          key={maj}
                          type="button"
                          onClick={() => toggleMajeure(maj.toLowerCase())}
                          className={`px-3 py-1.5 rounded-full text-sm border transition-colors ${
                            selectedMajeures.includes(maj.toLowerCase())
                              ? 'bg-primary text-primary-foreground border-primary'
                              : 'bg-transparent text-muted-foreground border-[hsl(220,20%,25%)] hover:border-primary/50'
                          }`}
                        >
                          {maj}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* T-shirt */}
                <div className="space-y-2">
                  <Label>Taille de t-shirt *</Label>
                  <Select onValueChange={(v) => setValue('tailleTshirt', v)}>
                    <SelectTrigger className="w-32">
                      <SelectValue placeholder="Taille" />
                    </SelectTrigger>
                    <SelectContent>
                      {['XS', 'S', 'M', 'L', 'XL'].map(size => (
                        <SelectItem key={size} value={size}>{size}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.tailleTshirt && <p className="text-sm text-destructive">{errors.tailleTshirt.message}</p>}
                </div>
              </CardContent>
            </Card>

            {/* Section Structure sportive / artistique — School Talents only */}
            {programme === 'school-talents' && (
              <Card className="bg-[hsl(220,20%,12%)] border-[hsl(220,20%,20%)]">
                <CardHeader>
                  <CardTitle className="text-lg text-foreground">Structure sportive / artistique</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="structureSportArt">Structure sportive/artistique dans laquelle vous évoluerez en septembre 2026 *</Label>
                    <Input id="structureSportArt" {...register('structureSportArt')} />
                  </div>
                  <div className="pt-2">
                    <Label className="text-foreground">Référent / entraîneur</Label>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="referentPrenom">Prénom *</Label>
                      <Input id="referentPrenom" {...register('referentPrenom')} />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="referentNom">Nom *</Label>
                      <Input id="referentNom" {...register('referentNom')} />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="referentEmail">Adresse mail *</Label>
                      <Input id="referentEmail" type="email" {...register('referentEmail')} />
                      {errors.referentEmail && <p className="text-sm text-destructive">{errors.referentEmail.message}</p>}
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="referentTelephone">Téléphone *</Label>
                      <Input id="referentTelephone" type="tel" {...register('referentTelephone')} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}


            {/* Section 4: Responsable légal 1 */}
            <Card className="bg-[hsl(220,20%,12%)] border-[hsl(220,20%,20%)]">
              <CardHeader>
                <CardTitle className="text-lg text-foreground">Responsable légal 1</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Civilité *</Label>
                  <RadioGroup onValueChange={(v) => setValue('parent1Civilite', v)} className="flex gap-4">
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="M." id="p1-civ-m" />
                      <Label htmlFor="p1-civ-m" className="font-normal">M.</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="Mme" id="p1-civ-mme" />
                      <Label htmlFor="p1-civ-mme" className="font-normal">Mme</Label>
                    </div>
                  </RadioGroup>
                  {errors.parent1Civilite && <p className="text-sm text-destructive">{errors.parent1Civilite.message}</p>}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="parent1Prenom">Prénom *</Label>
                    <Input id="parent1Prenom" {...register('parent1Prenom')} />
                    {errors.parent1Prenom && <p className="text-sm text-destructive">{errors.parent1Prenom.message}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="parent1Nom">Nom *</Label>
                    <Input id="parent1Nom" {...register('parent1Nom')} />
                    {errors.parent1Nom && <p className="text-sm text-destructive">{errors.parent1Nom.message}</p>}
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="parent1Email">Email *</Label>
                    <Input id="parent1Email" type="email" {...register('parent1Email')} />
                    {errors.parent1Email && <p className="text-sm text-destructive">{errors.parent1Email.message}</p>}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="parent1Telephone">Téléphone *</Label>
                    <Input id="parent1Telephone" type="tel" {...register('parent1Telephone')} />
                    {errors.parent1Telephone && <p className="text-sm text-destructive">{errors.parent1Telephone.message}</p>}
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="parent1Profession">Profession *</Label>
                  <Input id="parent1Profession" {...register('parent1Profession')} />
                  {errors.parent1Profession && <p className="text-sm text-destructive">{errors.parent1Profession.message}</p>}
                </div>
              </CardContent>
            </Card>

            {/* Section 5: Responsable légal 2 */}
            <Card className="bg-[hsl(220,20%,12%)] border-[hsl(220,20%,20%)]">
              <CardHeader>
                <CardTitle className="text-lg text-foreground">Responsable légal 2</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Civilité</Label>
                  <RadioGroup onValueChange={(v) => setValue('parent2Civilite', v)} className="flex gap-4">
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="M." id="p2-civ-m" />
                      <Label htmlFor="p2-civ-m" className="font-normal">M.</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="Mme" id="p2-civ-mme" />
                      <Label htmlFor="p2-civ-mme" className="font-normal">Mme</Label>
                    </div>
                  </RadioGroup>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="parent2Prenom">Prénom</Label>
                    <Input id="parent2Prenom" {...register('parent2Prenom')} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="parent2Nom">Nom</Label>
                    <Input id="parent2Nom" {...register('parent2Nom')} />
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="parent2Email">Email</Label>
                    <Input id="parent2Email" type="email" {...register('parent2Email')} />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="parent2Telephone">Téléphone</Label>
                    <Input id="parent2Telephone" type="tel" {...register('parent2Telephone')} />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="parent2Profession">Profession</Label>
                  <Input id="parent2Profession" {...register('parent2Profession')} />
                </div>
              </CardContent>
            </Card>

            {/* Section 6: Passions & Commentaires — hidden for School Talents */}
            {programme !== 'school-talents' && (
            <Card className="bg-[hsl(220,20%,12%)] border-[hsl(220,20%,20%)]">
              <CardHeader>
                <CardTitle className="text-lg text-foreground">Informations complémentaires</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="passions">Avez-vous des passions, pratiques sportives ou intérêts particuliers ?</Label>
                  <Textarea id="passions" {...register('passions')} rows={3} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="commentaires">Avez-vous des commentaires ou précisions à nous apporter ?</Label>
                  <Textarea id="commentaires" {...register('commentaires')} rows={3} />
                </div>
              </CardContent>
            </Card>
            )}


            {!photoFile && (
              <div className="rounded-lg border border-destructive/50 bg-destructive/10 px-4 py-3 text-sm text-destructive">
                <strong>Photo d'identité obligatoire.</strong> Veuillez télécharger une photo avant de soumettre le formulaire.
              </div>
            )}

            <Button
              type="submit"
              disabled={submitting || !photoFile}
              title={!photoFile ? "Vous devez ajouter une photo d'identité avant de soumettre" : undefined}
              className="w-full py-6 text-lg"
            >
              {submitting ? 'Envoi en cours...' : "Finaliser mon inscription"}
            </Button>
          </form>
        </div>
      </div>
    </>
  );
};

export default InscriptionFinale;
