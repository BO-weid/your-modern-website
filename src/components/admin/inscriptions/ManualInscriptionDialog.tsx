import { useState, useEffect, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Plus, Pencil, Upload, X, Loader2 } from 'lucide-react';

const schema = z.object({
  civilite: z.string().min(1, 'Requis'),
  prenom: z.string().min(1, 'Requis'),
  nom: z.string().min(1, 'Requis'),
  dateNaissance: z.string().min(1, 'Requis').refine(v => new Date(v) < new Date('2020-01-01'), 'Date invalide'),
  lieuNaissance: z.string().min(1, 'Requis'),
  adresse: z.string().min(1, 'Requis'),
  ville: z.string().optional(),
  codePostal: z.string().optional(),
  telephone: z.string().optional(),
  email: z.string().email('Email invalide'),
  etablissementActuel: z.string().optional(),
  mentionBac: z.string().optional(),
  programme: z.string().min(1, 'Requis'),
  niveauInscription: z.string().optional(),
  optionChoisie: z.string().optional(),
  lv1: z.string().optional(),
  lv2: z.string().optional(),
  optionMathsCube: z.string().optional(),
  majeuresInterets: z.array(z.string()).optional(),
  tailleTshirt: z.string().optional(),
  parent1Civilite: z.string().optional(),
  parent1Prenom: z.string().optional(),
  parent1Nom: z.string().optional(),
  parent1Email: z.string().optional(),
  parent1Telephone: z.string().optional(),
  parent1Profession: z.string().optional(),
  parent2Civilite: z.string().optional(),
  parent2Prenom: z.string().optional(),
  parent2Nom: z.string().optional(),
  parent2Email: z.string().optional(),
  parent2Telephone: z.string().optional(),
  parent2Profession: z.string().optional(),
  passions: z.string().optional(),
  commentaires: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

const majeuresOptions = ['Finance', 'Technologie', 'Droit', 'Environnement', 'Culture'];

interface Props {
  onCreated: () => void;
  editData?: any;
}

export default function ManualInscriptionDialog({ onCreated, editData }: Props) {
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const photoInputRef = useRef<HTMLInputElement>(null);
  const isEdit = !!editData;

  const { register, handleSubmit, watch, setValue, reset, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { majeuresInterets: [] },
  });

  const programme = watch('programme');
  const niveau = watch('niveauInscription');
  const majeures = watch('majeuresInterets') || [];

  // Populate form when editing
  useEffect(() => {
    if (editData && open) {
      reset({
        civilite: editData.civilite || '',
        prenom: editData.prenom || '',
        nom: editData.nom || '',
        dateNaissance: editData.date_naissance || '',
        lieuNaissance: editData.lieu_naissance || '',
        adresse: editData.adresse || '',
        ville: editData.ville || '',
        codePostal: editData.code_postal || '',
        telephone: editData.telephone || '',
        email: editData.email || '',
        etablissementActuel: editData.etablissement_actuel || '',
        mentionBac: editData.mention_bac || '',
        programme: editData.programme || '',
        niveauInscription: editData.niveau_inscription || '',
        optionChoisie: editData.option_choisie || '',
        lv1: editData.lv1 || '',
        lv2: editData.lv2 || '',
        optionMathsCube: editData.option_maths_cube || '',
        majeuresInterets: editData.majeures_interets || [],
        tailleTshirt: editData.taille_tshirt || '',
        parent1Civilite: editData.parent1_civilite || '',
        parent1Prenom: editData.parent1_prenom || '',
        parent1Nom: editData.parent1_nom || '',
        parent1Email: editData.parent1_email || '',
        parent1Telephone: editData.parent1_telephone || '',
        parent1Profession: editData.parent1_profession || '',
        parent2Civilite: editData.parent2_civilite || '',
        parent2Prenom: editData.parent2_prenom || '',
        parent2Nom: editData.parent2_nom || '',
        parent2Email: editData.parent2_email || '',
        parent2Telephone: editData.parent2_telephone || '',
        parent2Profession: editData.parent2_profession || '',
        passions: editData.passions || '',
        commentaires: editData.commentaires || '',
      });
      if (editData.photo_identite_url) {
        setPhotoPreview(editData.photo_identite_url);
      } else {
        setPhotoPreview(null);
      }
      setPhotoFile(null);
    }
  }, [editData, open, reset]);

  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const allowed = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowed.includes(file.type)) {
      toast.error('Format non supporté. Utilisez JPG, PNG ou WebP.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Fichier trop volumineux (max 5 Mo)');
      return;
    }
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
  };

  const uploadPhoto = async (): Promise<string | null> => {
    if (!photoFile) return photoPreview || null; // keep existing URL in edit mode
    setUploadingPhoto(true);
    try {
      const ext = photoFile.name.split('.').pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${ext}`;
      const { data, error } = await supabase.storage
        .from('inscriptions-photos')
        .upload(fileName, photoFile, { cacheControl: '3600', upsert: false });
      if (error) throw error;
      const { data: urlData } = supabase.storage.from('inscriptions-photos').getPublicUrl(data.path);
      return urlData.publicUrl;
    } catch (err: any) {
      console.error('Photo upload error:', err);
      toast.error("Erreur lors de l'upload de la photo");
      return null;
    } finally {
      setUploadingPhoto(false);
    }
  };

  const onSubmit = async (data: FormData) => {
    setSubmitting(true);
    try {
      // Upload photo
      const photoUrl = await uploadPhoto();

      const payload = {
        civilite: data.civilite,
        prenom: data.prenom,
        nom: data.nom,
        date_naissance: data.dateNaissance,
        lieu_naissance: data.lieuNaissance,
        adresse: data.adresse,
        ville: data.ville || null,
        code_postal: data.codePostal || null,
        telephone: data.telephone || null,
        email: data.email.toLowerCase().trim(),
        etablissement_actuel: data.etablissementActuel || null,
        mention_bac: data.mentionBac || null,
        programme: data.programme,
        niveau_inscription: data.niveauInscription || null,
        option_choisie: data.programme === 'ECG' ? (data.optionChoisie || null) : null,
        lv1: data.lv1 || null,
        lv2: data.lv2 || null,
        option_maths_cube: (data.programme === 'ECG' && (data.niveauInscription === 'cube' || data.niveauInscription === 'carre')) ? (data.optionMathsCube || null) : null,
        majeures_interets: data.majeuresInterets?.length ? data.majeuresInterets : null,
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
        passions: data.passions || null,
        commentaires: data.commentaires || null,
        photo_identite_url: photoUrl,
      };

      let error;
      if (isEdit) {
        ({ error } = await (supabase.from('inscriptions_finales' as any).update(payload as any).eq('id', editData.id) as any));
      } else {
        ({ error } = await (supabase.from('inscriptions_finales' as any).insert(payload as any) as any));
      }

      if (error) throw error;
      toast.success(isEdit ? 'Inscription modifiée avec succès' : 'Inscription créée avec succès');
      reset();
      setPhotoFile(null);
      setPhotoPreview(null);
      setOpen(false);
      onCreated();
    } catch (err: any) {
      console.error(err);
      toast.error("Erreur lors de l'opération");
    } finally {
      setSubmitting(false);
    }
  };

  const toggleMajeure = (m: string) => {
    if (majeures.includes(m)) {
      setValue('majeuresInterets', majeures.filter(x => x !== m));
    } else {
      setValue('majeuresInterets', [...majeures, m]);
    }
  };

  const ParentCiviliteRadio = ({ prefix, id }: { prefix: 'parent1Civilite' | 'parent2Civilite'; id: string }) => (
    <RadioGroup value={watch(prefix) || ''} onValueChange={v => setValue(prefix, v)} className="flex gap-3">
      <div className="flex items-center gap-1.5"><RadioGroupItem value="M." id={`${id}-m`} /><Label htmlFor={`${id}-m`} className="text-xs font-normal">M.</Label></div>
      <div className="flex items-center gap-1.5"><RadioGroupItem value="Mme" id={`${id}-f`} /><Label htmlFor={`${id}-f`} className="text-xs font-normal">Mme</Label></div>
    </RadioGroup>
  );

  return (
    <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) { reset(); setPhotoFile(null); setPhotoPreview(null); } }}>
      <DialogTrigger asChild>
        {isEdit ? (
          <Button variant="ghost" size="icon"><Pencil className="h-4 w-4" /></Button>
        ) : (
          <Button size="sm" className="gap-2"><Plus className="h-4 w-4" />Ajouter manuellement</Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[90vh] bg-[hsl(220,20%,12%)] border-[hsl(220,20%,20%)] p-0" onOpenAutoFocus={(e) => e.preventDefault()}>
        <DialogHeader className="p-6 pb-0">
          <DialogTitle className="text-foreground">{isEdit ? 'Modifier l\'inscription' : 'Nouvelle inscription finale'}</DialogTitle>
        </DialogHeader>
        <ScrollArea className="max-h-[75vh] px-6 pb-6">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 pt-4">
            {/* Informations personnelles */}
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-foreground border-b border-[hsl(220,20%,20%)] pb-1">Informations personnelles</h3>
              <div className="space-y-1">
                <Label className="text-xs">Civilité *</Label>
                <RadioGroup value={watch('civilite') || ''} onValueChange={v => setValue('civilite', v)} className="flex gap-3">
                  <div className="flex items-center gap-1.5"><RadioGroupItem value="M." id="mc-m" /><Label htmlFor="mc-m" className="text-xs font-normal">M.</Label></div>
                  <div className="flex items-center gap-1.5"><RadioGroupItem value="Mme" id="mc-f" /><Label htmlFor="mc-f" className="text-xs font-normal">Mme</Label></div>
                </RadioGroup>
                {errors.civilite && <p className="text-xs text-destructive">{errors.civilite.message}</p>}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><Label className="text-xs">Prénom *</Label><Input {...register('prenom')} className="mt-1" />{errors.prenom && <p className="text-xs text-destructive">{errors.prenom.message}</p>}</div>
                <div><Label className="text-xs">Nom *</Label><Input {...register('nom')} className="mt-1" />{errors.nom && <p className="text-xs text-destructive">{errors.nom.message}</p>}</div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><Label className="text-xs">Date de naissance *</Label><Input type="date" {...register('dateNaissance')} className="mt-1" />{errors.dateNaissance && <p className="text-xs text-destructive">{errors.dateNaissance.message}</p>}</div>
                <div><Label className="text-xs">Lieu de naissance *</Label><Input {...register('lieuNaissance')} className="mt-1" />{errors.lieuNaissance && <p className="text-xs text-destructive">{errors.lieuNaissance.message}</p>}</div>
              </div>
              <div><Label className="text-xs">Adresse *</Label><Input {...register('adresse')} className="mt-1" />{errors.adresse && <p className="text-xs text-destructive">{errors.adresse.message}</p>}</div>
              <div className="grid grid-cols-2 gap-3">
                <div><Label className="text-xs">Ville</Label><Input {...register('ville')} className="mt-1" /></div>
                <div><Label className="text-xs">Code postal</Label><Input {...register('codePostal')} className="mt-1" /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><Label className="text-xs">Téléphone</Label><Input {...register('telephone')} className="mt-1" /></div>
                <div><Label className="text-xs">Email *</Label><Input type="email" {...register('email')} className="mt-1" />{errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}</div>
              </div>
              <div><Label className="text-xs">Établissement actuel</Label><Input {...register('etablissementActuel')} className="mt-1" /></div>
              
              {/* Photo d'identité */}
              <div className="space-y-1">
                <Label className="text-xs">Photo d'identité</Label>
                <input
                  ref={photoInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handlePhotoSelect}
                  className="hidden"
                />
                {photoPreview ? (
                  <div className="flex items-center gap-3">
                    <img src={photoPreview} alt="Photo" className="w-16 h-20 object-cover rounded border border-[hsl(220,20%,25%)]" />
                    <div className="flex flex-col gap-1">
                      <Button type="button" variant="outline" size="sm" className="text-xs" onClick={() => photoInputRef.current?.click()}>
                        Changer
                      </Button>
                      <Button type="button" variant="ghost" size="sm" className="text-xs text-destructive" onClick={() => { setPhotoFile(null); setPhotoPreview(null); }}>
                        <X className="h-3 w-3 mr-1" />Supprimer
                      </Button>
                    </div>
                  </div>
                ) : (
                  <Button type="button" variant="outline" size="sm" className="gap-2 text-xs" onClick={() => photoInputRef.current?.click()}>
                    <Upload className="h-3 w-3" />Ajouter une photo
                  </Button>
                )}
              </div>
            </div>

            {/* Scolarité */}
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-foreground border-b border-[hsl(220,20%,20%)] pb-1">Scolarité</h3>
              <div>
                <Label className="text-xs">Mention bac</Label>
                <Select value={watch('mentionBac') || ''} onValueChange={v => setValue('mentionBac', v)}>
                  <SelectTrigger className="mt-1"><SelectValue placeholder="Sélectionnez" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="felicitations">Félicitations du jury</SelectItem>
                    <SelectItem value="tres_bien">Très bien</SelectItem>
                    <SelectItem value="bien">Bien</SelectItem>
                    <SelectItem value="assez_bien">Assez bien</SelectItem>
                    <SelectItem value="sans_mention">Sans mention</SelectItem>
                    <SelectItem value="pas_encore">Pas encore de résultats</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Programme *</Label>
                <RadioGroup value={watch('programme') || ''} onValueChange={v => setValue('programme', v)} className="flex gap-3 flex-wrap">
                  <div className="flex items-center gap-1.5"><RadioGroupItem value="ECG" id="mp-ecg" /><Label htmlFor="mp-ecg" className="text-xs font-normal">ECG</Label></div>
                  <div className="flex items-center gap-1.5"><RadioGroupItem value="MPSI" id="mp-mpsi" /><Label htmlFor="mp-mpsi" className="text-xs font-normal">MPSI</Label></div>
                  <div className="flex items-center gap-1.5"><RadioGroupItem value="PCSI" id="mp-pcsi" /><Label htmlFor="mp-pcsi" className="text-xs font-normal">PCSI</Label></div>
                  <div className="flex items-center gap-1.5"><RadioGroupItem value="school-talents" id="mp-talents" /><Label htmlFor="mp-talents" className="text-xs font-normal">WeiD School Talents</Label></div>
                </RadioGroup>
                {errors.programme && <p className="text-xs text-destructive">{errors.programme.message}</p>}
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Niveau</Label>
                {programme === 'school-talents' ? (
                  <RadioGroup value={watch('niveauInscription') || ''} onValueChange={v => setValue('niveauInscription', v)} className="flex gap-3 flex-wrap">
                    <div className="flex items-center gap-1.5"><RadioGroupItem value="1A" id="mn-1a" /><Label htmlFor="mn-1a" className="text-xs font-normal">1A</Label></div>
                    <div className="flex items-center gap-1.5"><RadioGroupItem value="2A" id="mn-2a" /><Label htmlFor="mn-2a" className="text-xs font-normal">2A</Label></div>
                    <div className="flex items-center gap-1.5"><RadioGroupItem value="3A" id="mn-3a" /><Label htmlFor="mn-3a" className="text-xs font-normal">3A</Label></div>
                    <div className="flex items-center gap-1.5"><RadioGroupItem value="4A" id="mn-4a" /><Label htmlFor="mn-4a" className="text-xs font-normal">4A</Label></div>
                  </RadioGroup>
                ) : (
                  <RadioGroup value={watch('niveauInscription') || ''} onValueChange={v => setValue('niveauInscription', v)} className="flex gap-3">
                    <div className="flex items-center gap-1.5"><RadioGroupItem value="premiere_annee" id="mn-1" /><Label htmlFor="mn-1" className="text-xs font-normal">1ère année</Label></div>
                    <div className="flex items-center gap-1.5"><RadioGroupItem value="carre" id="mn-2" /><Label htmlFor="mn-2" className="text-xs font-normal">Carré</Label></div>
                    <div className="flex items-center gap-1.5"><RadioGroupItem value="cube" id="mn-3" /><Label htmlFor="mn-3" className="text-xs font-normal">Cube</Label></div>
                  </RadioGroup>
                )}
                {errors.niveauInscription && <p className="text-xs text-destructive">{errors.niveauInscription.message}</p>}
              </div>
              {programme === 'ECG' && (
                <div>
                  <Label className="text-xs">Option choisie</Label>
                  <RadioGroup value={watch('optionChoisie') || ''} onValueChange={v => setValue('optionChoisie', v)} className="flex gap-3 mt-1">
                    <div className="flex items-center gap-1.5"><RadioGroupItem value="ESH" id="mo-esh" /><Label htmlFor="mo-esh" className="text-xs font-normal">ESH</Label></div>
                    <div className="flex items-center gap-1.5"><RadioGroupItem value="HGG" id="mo-hgg" /><Label htmlFor="mo-hgg" className="text-xs font-normal">HGG</Label></div>
                  </RadioGroup>
                </div>
              )}
              <div className="grid grid-cols-2 gap-3">
                <div><Label className="text-xs">LV1</Label><Input {...register('lv1')} className="mt-1" /></div>
                <div><Label className="text-xs">LV2</Label><Input {...register('lv2')} className="mt-1" /></div>
              </div>
              {programme === 'ECG' && (niveau === 'cube' || niveau === 'carre') && (
                <div>
                  <Label className="text-xs">Option mathématiques</Label>
                  <Select value={watch('optionMathsCube') || ''} onValueChange={v => setValue('optionMathsCube', v)}>
                    <SelectTrigger className="mt-1 h-9"><SelectValue placeholder="Choisir une option" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="appliquees">Mathématiques appliquées</SelectItem>
                      <SelectItem value="approfondies">Mathématiques approfondies</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              )}
              <div>
                <Label className="text-xs">Majeures d'intérêt</Label>
                <div className="flex flex-wrap gap-2 mt-1">
                  {majeuresOptions.map(m => (
                    <label key={m} className="flex items-center gap-1.5 text-xs cursor-pointer">
                      <Checkbox checked={majeures.includes(m)} onCheckedChange={() => toggleMajeure(m)} />
                      {m}
                    </label>
                  ))}
                </div>
              </div>
              <div>
                <Label className="text-xs">Taille t-shirt</Label>
                <Select value={watch('tailleTshirt') || ''} onValueChange={v => setValue('tailleTshirt', v)}>
                  <SelectTrigger className="mt-1"><SelectValue placeholder="Sélectionnez" /></SelectTrigger>
                  <SelectContent>
                    {['XS', 'S', 'M', 'L', 'XL'].map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Parents */}
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-foreground border-b border-[hsl(220,20%,20%)] pb-1">Responsable légal 1</h3>
              <div className="space-y-1">
                <Label className="text-xs">Civilité</Label>
                <ParentCiviliteRadio prefix="parent1Civilite" id="p1c" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><Label className="text-xs">Prénom</Label><Input {...register('parent1Prenom')} className="mt-1" /></div>
                <div><Label className="text-xs">Nom</Label><Input {...register('parent1Nom')} className="mt-1" /></div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div><Label className="text-xs">Email</Label><Input {...register('parent1Email')} className="mt-1" /></div>
                <div><Label className="text-xs">Téléphone</Label><Input {...register('parent1Telephone')} className="mt-1" /></div>
                <div><Label className="text-xs">Profession</Label><Input {...register('parent1Profession')} className="mt-1" /></div>
              </div>
            </div>
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-foreground border-b border-[hsl(220,20%,20%)] pb-1">Responsable légal 2</h3>
              <div className="space-y-1">
                <Label className="text-xs">Civilité</Label>
                <ParentCiviliteRadio prefix="parent2Civilite" id="p2c" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><Label className="text-xs">Prénom</Label><Input {...register('parent2Prenom')} className="mt-1" /></div>
                <div><Label className="text-xs">Nom</Label><Input {...register('parent2Nom')} className="mt-1" /></div>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div><Label className="text-xs">Email</Label><Input {...register('parent2Email')} className="mt-1" /></div>
                <div><Label className="text-xs">Téléphone</Label><Input {...register('parent2Telephone')} className="mt-1" /></div>
                <div><Label className="text-xs">Profession</Label><Input {...register('parent2Profession')} className="mt-1" /></div>
              </div>
            </div>

            {/* Extra */}
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-foreground border-b border-[hsl(220,20%,20%)] pb-1">Informations complémentaires</h3>
              <div><Label className="text-xs">Passions / pratiques sportives</Label><Textarea {...register('passions')} className="mt-1" rows={2} /></div>
              <div><Label className="text-xs">Commentaires</Label><Textarea {...register('commentaires')} className="mt-1" rows={2} /></div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setOpen(false)}>Annuler</Button>
              <Button type="submit" disabled={submitting}>{submitting ? (isEdit ? 'Modification...' : 'Création...') : (isEdit ? 'Modifier' : 'Créer l\'inscription')}</Button>
            </div>
          </form>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
