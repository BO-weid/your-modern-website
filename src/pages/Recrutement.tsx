import { useState } from 'react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { useDocumentHead } from '@/hooks/useDocumentHead';
import { supabase } from '@/integrations/supabase/client';
import { Briefcase, Upload, CheckCircle } from 'lucide-react';
import campusWorking1 from '@/assets/campus-working-1.jpg';
import campusStudents1 from '@/assets/campus-students-1.jpg';

const positionTypes = [
  { value: 'professeur-maths', label: 'Professeur de Mathématiques' },
  { value: 'professeur-esh', label: 'Professeur d\'ESH' },
  { value: 'professeur-hgg', label: 'Professeur d\'HGG' },
  { value: 'professeur-culture-generale', label: 'Professeur de Culture Générale' },
  { value: 'professeur-langues', label: 'Professeur de Langues' },
  { value: 'administratif', label: 'Personnel administratif' },
  { value: 'autre', label: 'Autre' },
];

const Recrutement = () => {
  const { toast } = useToast();

  useDocumentHead({
    title: 'Recrutement et carrières — WeiD Education',
    description: "Rejoignez l'équipe de WeiD Education : professeurs de maths, ESH, HGG, culture générale, langues et postes administratifs. Postulez et participez à notre projet pédagogique à Paris.",
    canonicalUrl: 'https://weid.education/recrutement',
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  
  const [formData, setFormData] = useState({
    civilite: '',
    prenom: '',
    nom: '',
    email: '',
    telephone: '',
    positionType: '',
    qualifications: '',
    motivation: '',
  });

  const [cvFile, setCvFile] = useState<File | null>(null);

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const validateForm = (): string[] => {
    const errors: string[] = [];
    
    if (!formData.civilite) errors.push('Civilité');
    if (!formData.prenom.trim()) errors.push('Prénom');
    if (!formData.nom.trim()) errors.push('Nom');
    if (!formData.email.trim()) errors.push('Email');
    if (!formData.telephone.trim()) errors.push('Téléphone');
    if (!formData.positionType) errors.push('Poste souhaité');
    if (!formData.qualifications.trim()) errors.push('Qualifications');
    if (!formData.motivation.trim()) errors.push('Motivation');
    if (!cvFile) errors.push('CV');
    
    return errors;
  };

  const uploadFile = async (file: File) => {
    const fileExt = file.name.split('.').pop();
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
    const filePath = `cv/${fileName}`;

    const { error } = await supabase.storage
      .from('hr-documents')
      .upload(filePath, file);

    if (error) throw error;
    return filePath;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const validationErrors = validateForm();
    if (validationErrors.length > 0) {
      toast({
        title: "Champs manquants",
        description: `Veuillez remplir : ${validationErrors.join(', ')}`,
        variant: "destructive",
      });
      return;
    }
    
    setIsSubmitting(true);

    try {
      // Generate contact ID client-side to avoid needing a SELECT policy
      const contactId = crypto.randomUUID();

      // Create contact
      const { error: contactError } = await supabase
        .from('contacts')
        .insert({
          id: contactId,
          civilite: formData.civilite,
          first_name: formData.prenom,
          last_name: formData.nom,
          email: formData.email,
          phone: formData.telephone,
          profil: 'candidat_rh',
          source: 'recrutement',
        });

      if (contactError) throw contactError;

      // Upload CV
      let cvUrl: string | null = null;
      if (cvFile) {
        cvUrl = await uploadFile(cvFile);
      }

      // Create HR application
      const { error: hrError } = await supabase
        .from('hr_applications')
        .insert({
          contact_id: contactId,
          position_type: formData.positionType,
          qualifications: formData.qualifications,
          motivation: formData.motivation,
          cv_url: cvUrl || '',
          status: 'nouveau',
        });

      if (hrError) throw hrError;

      // Create interaction
      await supabase.from('interactions').insert({
        contact_id: contactId,
        interaction_type: 'candidature_rh',
        comments: `Candidature pour: ${formData.positionType}`,
      });

      // Notify Slack (best-effort, non-blocking)
      supabase.functions.invoke('notify-hr-application', {
        body: {
          contactName: `${formData.prenom} ${formData.nom}`,
          email: formData.email,
          positionType: formData.positionType,
        },
      }).catch(err => console.warn('Slack notification failed:', err));

      setIsSuccess(true);
      toast({
        title: "Candidature envoyée !",
        description: "Nous examinerons votre profil avec attention.",
      });
    } catch (error) {
      console.error('Error submitting application:', error);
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
                Merci pour votre intérêt pour WeiD. Notre équipe examinera votre profil 
                et vous recontactera si votre candidature correspond à nos besoins.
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
      
      {/* Hero - Navy Blue with background photo */}
      <section className="pt-32 pb-12 relative overflow-hidden bg-background">
        <div className="absolute inset-0">
          <img 
            src={campusWorking1} 
            alt="" 
            className="w-full h-full object-cover opacity-5"
          />
        </div>
        <div className="container mx-auto px-6 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center max-w-3xl mx-auto"
          >
            <div className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-primary/10 flex items-center justify-center">
              <Briefcase className="w-8 h-8 text-primary" />
            </div>
            <h1 className="text-4xl md:text-5xl font-serif font-bold text-foreground mb-4">
              Rejoindre l'équipe WeiD
            </h1>
            <p className="text-lg text-muted-foreground">
              Vous souhaitez participer à notre projet éducatif ? 
              Envoyez-nous votre candidature.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Form - Beige with background photo */}
      <section className="pb-20 bg-section-light-bg relative overflow-hidden">
        <div className="absolute inset-0">
          <img 
            src={campusStudents1} 
            alt="" 
            className="w-full h-full object-cover opacity-5"
          />
        </div>
        
        <div className="container mx-auto px-6 relative z-10 pt-12">
          <form onSubmit={handleSubmit} className="max-w-2xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-2xl p-8 space-y-6 border border-gray-200 shadow-sm"
            >
              <h2 className="text-2xl font-serif font-bold text-gray-900 mb-6">
                Votre candidature
              </h2>

              <div className="grid sm:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="civilite" className="text-gray-700">Civilité *</Label>
                  <Select value={formData.civilite} onValueChange={v => handleInputChange('civilite', v)}>
                    <SelectTrigger className="bg-white text-gray-900 border-gray-300"><SelectValue placeholder="Choisir" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="M.">M.</SelectItem>
                      <SelectItem value="Mme">Mme</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="prenom" className="text-gray-700">Prénom *</Label>
                  <Input
                    id="prenom"
                    value={formData.prenom}
                    onChange={e => handleInputChange('prenom', e.target.value)}
                    className="bg-white text-gray-900 border-gray-300"
                  />
                </div>
                <div>
                  <Label htmlFor="nom" className="text-gray-700">Nom *</Label>
                  <Input
                    id="nom"
                    value={formData.nom}
                    onChange={e => handleInputChange('nom', e.target.value)}
                    className="bg-white text-gray-900 border-gray-300"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="email" className="text-gray-700">Email *</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={e => handleInputChange('email', e.target.value)}
                    className="bg-white text-gray-900 border-gray-300"
                  />
                </div>
                <div>
                  <Label htmlFor="telephone" className="text-gray-700">Téléphone *</Label>
                  <Input
                    id="telephone"
                    type="tel"
                    value={formData.telephone}
                    onChange={e => handleInputChange('telephone', e.target.value)}
                    className="bg-white text-gray-900 border-gray-300"
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="positionType" className="text-gray-700">Poste souhaité *</Label>
                <Select value={formData.positionType} onValueChange={v => handleInputChange('positionType', v)}>
                  <SelectTrigger className="bg-white text-gray-900 border-gray-300"><SelectValue placeholder="Choisir un poste" /></SelectTrigger>
                  <SelectContent>
                    {positionTypes.map(p => (
                      <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="qualifications" className="text-gray-700">Qualifications & Expérience *</Label>
                <Textarea
                  id="qualifications"
                  value={formData.qualifications}
                  onChange={e => handleInputChange('qualifications', e.target.value)}
                  placeholder="Décrivez vos diplômes, certifications et expériences pertinentes..."
                  rows={4}
                  className="bg-white text-gray-900 border-gray-300"
                />
              </div>

              <div>
                <Label htmlFor="motivation" className="text-gray-700">Motivation *</Label>
                <Textarea
                  id="motivation"
                  value={formData.motivation}
                  onChange={e => handleInputChange('motivation', e.target.value)}
                  placeholder="Pourquoi souhaitez-vous rejoindre WeiD ?"
                  rows={4}
                  className="bg-white text-gray-900 border-gray-300"
                />
              </div>

              <div>
                <Label className="mb-3 block text-gray-700">CV (PDF) *</Label>
                <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center bg-gray-50">
                  <Upload className="w-8 h-8 mx-auto mb-3 text-gray-400" />
                  <Input
                    type="file"
                    accept=".pdf,.doc,.docx"
                    onChange={e => setCvFile(e.target.files?.[0] || null)}
                    className="hidden"
                    id="cv"
                  />
                  <Button type="button" variant="outline" size="sm" className="whitespace-nowrap" asChild>
                    <label htmlFor="cv" className="cursor-pointer">
                      Sélectionner votre CV
                    </label>
                  </Button>
                  {cvFile && (
                    <p className="mt-3 text-sm text-primary">{cvFile.name}</p>
                  )}
                </div>
              </div>

              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? 'Envoi en cours...' : 'Envoyer ma candidature'}
              </Button>
            </motion.div>
          </form>
        </div>
      </section>

      <Footer />
    </main>
  );
};

export default Recrutement;
