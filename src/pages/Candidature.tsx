import { useState } from 'react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { GraduationCap, Upload, CheckCircle, User, School, FileText, Users } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import weidStudentsGroup from '@/assets/weid-students-group.jpg';

const programs = [
  { value: 'prepa-ecg', label: 'WeiD Prépa ECG' },
  { value: 'prepa-mpsi', label: 'WeiD Prépa MPSI' },
  { value: 'school-talents', label: 'WeiD School Talents' },
];

const niveaux = [
  { value: 'terminale', label: 'Terminale' },
  { value: 'bac+1', label: 'Bac+1 (réorientation)' },
  { value: 'bac+2', label: 'Bac+2 (admission directe 2ème année)' },
  { value: 'cube', label: 'Candidat khûbe' },
];

const specialites = [
  'Mathématiques',
  'Physique-Chimie',
  'SVT',
  'SES',
  'HGGSP',
  'Humanités, Littérature et Philosophie',
  'LLCE',
  'NSI',
  'Arts',
  'Autre',
];

const majeures = [
  { value: 'esh', label: 'ESH (Économie, Sociologie, Histoire)' },
  { value: 'hgg', label: 'HGG (Histoire, Géographie, Géopolitique)' },
  { value: 'maths-approfondies', label: 'Mathématiques approfondies' },
  { value: 'maths-appliquees', label: 'Mathématiques appliquées' },
];

const Candidature = () => {
  const [searchParams] = useSearchParams();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [step, setStep] = useState(1);
  const [isSuccess, setIsSuccess] = useState(false);
  
  const [formData, setFormData] = useState({
    // Personal info
    civilite: '',
    prenom: '',
    nom: '',
    email: '',
    telephone: '',
    dateNaissance: '',
    // Education
    lycee: '',
    ville: '',
    codePostal: '',
    classe: '',
    specialitesChoisies: [] as string[],
    lv1: '',
    lv2: '',
    // Program
    program: searchParams.get('program') || '',
    niveau: '',
    majeuresChoisies: [] as string[],
    // Motivation
    motivation: '',
    // Parent info
    parent1Civilite: '',
    parent1Prenom: '',
    parent1Nom: '',
    parent1Email: '',
    parent1Telephone: '',
  });

  const [files, setFiles] = useState<{
    bulletins: File[];
    cv: File | null;
    lettreMotivation: File | null;
  }>({
    bulletins: [],
    cv: null,
    lettreMotivation: null,
  });

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSpecialiteToggle = (spec: string) => {
    setFormData(prev => ({
      ...prev,
      specialitesChoisies: prev.specialitesChoisies.includes(spec)
        ? prev.specialitesChoisies.filter(s => s !== spec)
        : [...prev.specialitesChoisies, spec],
    }));
  };

  const handleMajeureToggle = (maj: string) => {
    setFormData(prev => ({
      ...prev,
      majeuresChoisies: prev.majeuresChoisies.includes(maj)
        ? prev.majeuresChoisies.filter(m => m !== maj)
        : [...prev.majeuresChoisies, maj],
    }));
  };

  const uploadFile = async (file: File, folder: string) => {
    const fileExt = file.name.split('.').pop();
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
    const filePath = `${folder}/${fileName}`;

    const { error } = await supabase.storage
      .from('candidatures-documents')
      .upload(filePath, file);

    if (error) throw error;
    return filePath;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Get UTM params
      const urlParams = new URLSearchParams(window.location.search);
      const utmSource = urlParams.get('utm_source');
      const utmMedium = urlParams.get('utm_medium');
      const utmCampaign = urlParams.get('utm_campaign');
      const utmContent = urlParams.get('utm_content');

      // Create or find contact
      const { data: contact, error: contactError } = await supabase
        .from('contacts')
        .insert({
          civilite: formData.civilite,
          first_name: formData.prenom,
          last_name: formData.nom,
          email: formData.email,
          phone: formData.telephone,
          date_naissance: formData.dateNaissance || null,
          lycee_origine: formData.lycee,
          ville: formData.ville,
          code_postal: formData.codePostal,
          classe: formData.classe,
          specialites: formData.specialitesChoisies,
          lv1: formData.lv1,
          lv2: formData.lv2,
          programs_interested: [formData.program],
          profil: 'candidat',
          source: 'candidature',
          utm_source: utmSource,
          utm_medium: utmMedium,
          utm_campaign: utmCampaign,
          utm_content: utmContent,
        })
        .select()
        .single();

      if (contactError) throw contactError;

      // Upload files
      let bulletinsUrls: string[] = [];
      let cvUrl: string | null = null;
      let lettreUrl: string | null = null;

      for (const bulletin of files.bulletins) {
        const url = await uploadFile(bulletin, 'bulletins');
        bulletinsUrls.push(url);
      }

      if (files.cv) {
        cvUrl = await uploadFile(files.cv, 'cv');
      }

      if (files.lettreMotivation) {
        lettreUrl = await uploadFile(files.lettreMotivation, 'lettres');
      }

      // Create candidature
      const { data: candidature, error: candidatureError } = await supabase
        .from('candidatures')
        .select()
        .eq('contact_id', contact.id)
        .eq('program', formData.program)
        .maybeSingle();

      if (candidatureError) throw candidatureError;

      // Insert only if candidature doesn't exist (unique constraint)
      if (!candidature) {
        const { error: insertError } = await supabase
          .from('candidatures')
          .insert({
            contact_id: contact.id,
            program: formData.program,
            niveau: formData.niveau,
            majeures: formData.majeuresChoisies,
            specialites: formData.specialitesChoisies,
            motivation: formData.motivation,
            bulletins_urls: bulletinsUrls,
            cv_url: cvUrl,
            lettre_motivation_url: lettreUrl,
            status: 'en_cours',
          });

        if (insertError) throw insertError;
      }

      // Create parent record
      if (formData.parent1Email) {
        await supabase.from('parents').insert({
          contact_id: contact.id,
          civilite: formData.parent1Civilite,
          prenom: formData.parent1Prenom,
          nom: formData.parent1Nom,
          email: formData.parent1Email,
          telephone: formData.parent1Telephone,
          relation: 'parent1',
        });
      }

      // Send confirmation email (this also logs the interaction and email event)
      try {
        await supabase.functions.invoke('send-candidature-confirmation', {
          body: {
            contactId: contact.id,
            candidatureId: candidature?.id || 'new',
            email: formData.email,
            firstName: formData.prenom,
            lastName: formData.nom,
            program: formData.program,
            niveau: formData.niveau,
          },
        });
      } catch (emailError) {
        console.error('Error sending confirmation email:', emailError);
        // Don't throw - candidature is still successful even if email fails
      }

      setIsSuccess(true);
      toast({
        title: "Candidature envoyée !",
        description: "Nous vous recontacterons très prochainement.",
      });
    } catch (error) {
      console.error('Error submitting candidature:', error);
      toast({
        title: "Erreur",
        description: "Une erreur est survenue lors de l'envoi de votre candidature.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSuccess) {
    return (
      <main className="min-h-screen bg-background">
        <Navbar />
        <section className="pt-32 pb-20">
          <div className="container mx-auto px-6">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="max-w-2xl mx-auto text-center"
            >
              <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-green-500/20 flex items-center justify-center">
                <CheckCircle className="w-10 h-10 text-green-500" />
              </div>
              <h1 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-4">
                Candidature envoyée !
              </h1>
              <p className="text-lg text-muted-foreground mb-8">
                Merci pour votre candidature. Notre équipe l'examinera avec attention 
                et vous recontactera dans les plus brefs délais.
              </p>
              <Button asChild>
                <a href="/">Retour à l'accueil</a>
              </Button>
            </motion.div>
          </div>
        </section>
        <Footer />
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-background">
      <Navbar />
      
      {/* Hero with Background */}
      <section className="relative min-h-screen flex flex-col overflow-hidden">
        {/* Background Image */}
        <div className="absolute inset-0">
          <img 
            src={weidStudentsGroup} 
            alt="Les étudiants de WeiD" 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-background/50 via-background/30 to-transparent" />
        </div>

        <div className="container mx-auto px-6 relative z-10 pt-32 pb-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center max-w-3xl mx-auto"
          >
            <div className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-primary/10 flex items-center justify-center backdrop-blur-sm">
              <GraduationCap className="w-8 h-8 text-primary" />
            </div>
            <h1 className="text-4xl md:text-5xl font-serif font-bold text-foreground mb-4">
              Candidater à WeiD
            </h1>
            <p className="text-lg text-foreground/80">
              Complétez ce formulaire pour soumettre votre candidature. 
              Notre équipe l'examinera avec attention.
            </p>
          </motion.div>
        </div>

        {/* Progress Steps */}
        <div className="container mx-auto px-6 relative z-10 pb-8">
          <div className="max-w-3xl mx-auto">
            <div className="flex items-center justify-between">
              {[
                { num: 1, label: 'Informations', icon: User },
                { num: 2, label: 'Parcours', icon: School },
                { num: 3, label: 'Documents', icon: FileText },
                { num: 4, label: 'Parents', icon: Users },
              ].map((s, i) => (
                <div key={s.num} className="flex items-center">
                  <button
                    onClick={() => step > s.num && setStep(s.num)}
                    className={`flex flex-col items-center ${step >= s.num ? 'text-primary' : 'text-muted-foreground'}`}
                  >
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center mb-2 backdrop-blur-sm ${
                      step >= s.num ? 'bg-primary text-primary-foreground' : 'bg-secondary/80 text-muted-foreground'
                    }`}>
                      <s.icon className="w-5 h-5" />
                    </div>
                    <span className="text-xs hidden sm:block">{s.label}</span>
                  </button>
                  {i < 3 && (
                    <div className={`w-12 sm:w-24 h-0.5 mx-2 ${step > s.num ? 'bg-primary' : 'bg-secondary/80'}`} />
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Form */}
        <div className="container mx-auto px-6 relative z-10 pb-20">
          <form onSubmit={handleSubmit} className="max-w-3xl mx-auto">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="glass-card rounded-2xl p-8 backdrop-blur-md"
            >
              {step === 1 && (
                <div className="space-y-6">
                  <h2 className="text-2xl font-serif font-bold text-foreground mb-6">
                    Informations personnelles
                  </h2>
                  
                  <div className="grid sm:grid-cols-3 gap-4">
                    <div>
                      <Label htmlFor="civilite">Civilité *</Label>
                      <Select value={formData.civilite} onValueChange={v => handleInputChange('civilite', v)}>
                        <SelectTrigger><SelectValue placeholder="Choisir" /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="M.">M.</SelectItem>
                          <SelectItem value="Mme">Mme</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="prenom">Prénom *</Label>
                      <Input
                        id="prenom"
                        value={formData.prenom}
                        onChange={e => handleInputChange('prenom', e.target.value)}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="nom">Nom *</Label>
                      <Input
                        id="nom"
                        value={formData.nom}
                        onChange={e => handleInputChange('nom', e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="email">Email *</Label>
                      <Input
                        id="email"
                        type="email"
                        value={formData.email}
                        onChange={e => handleInputChange('email', e.target.value)}
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="telephone">Téléphone *</Label>
                      <Input
                        id="telephone"
                        type="tel"
                        value={formData.telephone}
                        onChange={e => handleInputChange('telephone', e.target.value)}
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="dateNaissance">Date de naissance</Label>
                    <Input
                      id="dateNaissance"
                      type="date"
                      value={formData.dateNaissance}
                      onChange={e => handleInputChange('dateNaissance', e.target.value)}
                    />
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="program">Programme souhaité *</Label>
                      <Select value={formData.program} onValueChange={v => handleInputChange('program', v)}>
                        <SelectTrigger><SelectValue placeholder="Choisir un programme" /></SelectTrigger>
                        <SelectContent>
                          {programs.map(p => (
                            <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="niveau">Niveau *</Label>
                      <Select value={formData.niveau} onValueChange={v => handleInputChange('niveau', v)}>
                        <SelectTrigger><SelectValue placeholder="Choisir" /></SelectTrigger>
                        <SelectContent>
                          {niveaux.map(n => (
                            <SelectItem key={n.value} value={n.value}>{n.label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  {formData.program === 'prepa-ecg' && (
                    <div>
                      <Label className="mb-3 block">Majeures envisagées</Label>
                      <div className="grid sm:grid-cols-2 gap-3">
                        {majeures.map(m => (
                          <div key={m.value} className="flex items-center gap-2">
                            <Checkbox
                              id={m.value}
                              checked={formData.majeuresChoisies.includes(m.value)}
                              onCheckedChange={() => handleMajeureToggle(m.value)}
                            />
                            <label htmlFor={m.value} className="text-sm text-foreground cursor-pointer">
                              {m.label}
                            </label>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex justify-end">
                    <Button type="button" onClick={() => setStep(2)}>
                      Continuer
                    </Button>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-6">
                  <h2 className="text-2xl font-serif font-bold text-foreground mb-6">
                    Parcours scolaire
                  </h2>

                  <div>
                    <Label htmlFor="lycee">Lycée d'origine *</Label>
                    <Input
                      id="lycee"
                      value={formData.lycee}
                      onChange={e => handleInputChange('lycee', e.target.value)}
                      required
                    />
                  </div>

                  <div className="grid sm:grid-cols-3 gap-4">
                    <div className="sm:col-span-2">
                      <Label htmlFor="ville">Ville</Label>
                      <Input
                        id="ville"
                        value={formData.ville}
                        onChange={e => handleInputChange('ville', e.target.value)}
                      />
                    </div>
                    <div>
                      <Label htmlFor="codePostal">Code postal</Label>
                      <Input
                        id="codePostal"
                        value={formData.codePostal}
                        onChange={e => handleInputChange('codePostal', e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-3 gap-4">
                    <div>
                      <Label htmlFor="classe">Classe actuelle</Label>
                      <Input
                        id="classe"
                        value={formData.classe}
                        onChange={e => handleInputChange('classe', e.target.value)}
                        placeholder="Ex: Terminale"
                      />
                    </div>
                    <div>
                      <Label htmlFor="lv1">LV1</Label>
                      <Input
                        id="lv1"
                        value={formData.lv1}
                        onChange={e => handleInputChange('lv1', e.target.value)}
                        placeholder="Ex: Anglais"
                      />
                    </div>
                    <div>
                      <Label htmlFor="lv2">LV2</Label>
                      <Input
                        id="lv2"
                        value={formData.lv2}
                        onChange={e => handleInputChange('lv2', e.target.value)}
                        placeholder="Ex: Espagnol"
                      />
                    </div>
                  </div>

                  <div>
                    <Label className="mb-3 block">Spécialités suivies en Terminale</Label>
                    <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-3">
                      {specialites.map(spec => (
                        <div key={spec} className="flex items-center gap-2">
                          <Checkbox
                            id={spec}
                            checked={formData.specialitesChoisies.includes(spec)}
                            onCheckedChange={() => handleSpecialiteToggle(spec)}
                          />
                          <label htmlFor={spec} className="text-sm text-foreground cursor-pointer">
                            {spec}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="motivation">Motivation *</Label>
                    <Textarea
                      id="motivation"
                      value={formData.motivation}
                      onChange={e => handleInputChange('motivation', e.target.value)}
                      placeholder="Décrivez votre motivation pour rejoindre WeiD..."
                      rows={5}
                      required
                    />
                  </div>

                  <div className="flex justify-between">
                    <Button type="button" variant="outline" onClick={() => setStep(1)}>
                      Retour
                    </Button>
                    <Button type="button" onClick={() => setStep(3)}>
                      Continuer
                    </Button>
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-6">
                  <h2 className="text-2xl font-serif font-bold text-foreground mb-6">
                    Documents
                  </h2>

                  <div>
                    <Label className="mb-3 block">Bulletins scolaires</Label>
                    <div className="border-2 border-dashed border-border rounded-xl p-6 text-center">
                      <Upload className="w-8 h-8 mx-auto mb-3 text-muted-foreground" />
                      <p className="text-sm text-muted-foreground mb-3">
                        Glissez vos bulletins ici ou cliquez pour sélectionner
                      </p>
                      <Input
                        type="file"
                        multiple
                        accept=".pdf,.jpg,.jpeg,.png"
                        onChange={e => setFiles(prev => ({
                          ...prev,
                          bulletins: Array.from(e.target.files || []),
                        }))}
                        className="hidden"
                        id="bulletins"
                      />
                      <Button type="button" variant="outline" size="sm" asChild>
                        <label htmlFor="bulletins" className="cursor-pointer">
                          Sélectionner des fichiers
                        </label>
                      </Button>
                      {files.bulletins.length > 0 && (
                        <p className="mt-3 text-sm text-primary">
                          {files.bulletins.length} fichier(s) sélectionné(s)
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <Label className="mb-3 block">CV (optionnel)</Label>
                    <div className="border-2 border-dashed border-border rounded-xl p-6 text-center">
                      <Input
                        type="file"
                        accept=".pdf,.doc,.docx"
                        onChange={e => setFiles(prev => ({
                          ...prev,
                          cv: e.target.files?.[0] || null,
                        }))}
                        className="hidden"
                        id="cv"
                      />
                      <Button type="button" variant="outline" size="sm" asChild>
                        <label htmlFor="cv" className="cursor-pointer">
                          Sélectionner votre CV
                        </label>
                      </Button>
                      {files.cv && (
                        <p className="mt-3 text-sm text-primary">{files.cv.name}</p>
                      )}
                    </div>
                  </div>

                  <div>
                    <Label className="mb-3 block">Lettre de motivation (optionnel)</Label>
                    <div className="border-2 border-dashed border-border rounded-xl p-6 text-center">
                      <Input
                        type="file"
                        accept=".pdf,.doc,.docx"
                        onChange={e => setFiles(prev => ({
                          ...prev,
                          lettreMotivation: e.target.files?.[0] || null,
                        }))}
                        className="hidden"
                        id="lettre"
                      />
                      <Button type="button" variant="outline" size="sm" asChild>
                        <label htmlFor="lettre" className="cursor-pointer">
                          Sélectionner votre lettre
                        </label>
                      </Button>
                      {files.lettreMotivation && (
                        <p className="mt-3 text-sm text-primary">{files.lettreMotivation.name}</p>
                      )}
                    </div>
                  </div>

                  <div className="flex justify-between">
                    <Button type="button" variant="outline" onClick={() => setStep(2)}>
                      Retour
                    </Button>
                    <Button type="button" onClick={() => setStep(4)}>
                      Continuer
                    </Button>
                  </div>
                </div>
              )}

              {step === 4 && (
                <div className="space-y-6">
                  <h2 className="text-2xl font-serif font-bold text-foreground mb-6">
                    Informations du représentant légal
                  </h2>

                  <p className="text-muted-foreground text-sm mb-4">
                    Ces informations sont optionnelles mais nous permettent de mieux accompagner votre candidature.
                  </p>

                  <div className="grid sm:grid-cols-3 gap-4">
                    <div>
                      <Label htmlFor="parent1Civilite">Civilité</Label>
                      <Select value={formData.parent1Civilite} onValueChange={v => handleInputChange('parent1Civilite', v)}>
                        <SelectTrigger><SelectValue placeholder="Choisir" /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="M.">M.</SelectItem>
                          <SelectItem value="Mme">Mme</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="parent1Prenom">Prénom</Label>
                      <Input
                        id="parent1Prenom"
                        value={formData.parent1Prenom}
                        onChange={e => handleInputChange('parent1Prenom', e.target.value)}
                      />
                    </div>
                    <div>
                      <Label htmlFor="parent1Nom">Nom</Label>
                      <Input
                        id="parent1Nom"
                        value={formData.parent1Nom}
                        onChange={e => handleInputChange('parent1Nom', e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="parent1Email">Email</Label>
                      <Input
                        id="parent1Email"
                        type="email"
                        value={formData.parent1Email}
                        onChange={e => handleInputChange('parent1Email', e.target.value)}
                      />
                    </div>
                    <div>
                      <Label htmlFor="parent1Telephone">Téléphone</Label>
                      <Input
                        id="parent1Telephone"
                        type="tel"
                        value={formData.parent1Telephone}
                        onChange={e => handleInputChange('parent1Telephone', e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="flex justify-between pt-4">
                    <Button type="button" variant="outline" onClick={() => setStep(3)}>
                      Retour
                    </Button>
                    <Button type="submit" disabled={isSubmitting}>
                      {isSubmitting ? 'Envoi en cours...' : 'Envoyer ma candidature'}
                    </Button>
                  </div>
                </div>
              )}
            </motion.div>
          </form>
        </div>
      </section>

      <Footer />
    </main>
  );
};

export default Candidature;
