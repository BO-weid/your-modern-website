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
import { supabase } from '@/integrations/supabase/client';
import { BookOpen, CheckCircle } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import weidStudentsGroup from '@/assets/weid-students-group.jpg';

const classes = [
  { value: 'terminale', label: 'Terminale' },
  { value: 'premiere', label: 'Première' },
  { value: 'seconde', label: 'Seconde' },
  { value: 'bac+1', label: 'Bac+1' },
  { value: 'autre', label: 'Autre' },
];

const programs = [
  { value: 'prepa-ecg', label: 'WeiD Prépa ECG' },
  { value: 'prepa-mpsi', label: 'WeiD Prépa MPSI' },
  { value: 'school-talents', label: 'WeiD School Talents' },
];

const AssisterCours = () => {
  const [searchParams] = useSearchParams();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  
  const [formData, setFormData] = useState({
    civilite: '',
    prenom: '',
    nom: '',
    email: '',
    telephone: '',
    classe: '',
    program: searchParams.get('program') || '',
    datesSouhaitees: '',
    commentaires: '',
  });

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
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

      // Create or update contact
      const { data: contact, error: contactError } = await supabase
        .from('contacts')
        .insert({
          civilite: formData.civilite,
          first_name: formData.prenom,
          last_name: formData.nom,
          email: formData.email,
          phone: formData.telephone,
          classe: formData.classe,
          programs_interested: [formData.program],
          source: 'assister_cours',
          utm_source: utmSource,
          utm_medium: utmMedium,
          utm_campaign: utmCampaign,
        })
        .select()
        .single();

      if (contactError) throw contactError;

      // Create interaction
      await supabase.from('interactions').insert({
        contact_id: contact.id,
        interaction_type: 'assister_cours',
        program: formData.program,
        comments: formData.datesSouhaitees ? `Dates souhaitées: ${formData.datesSouhaitees}. ${formData.commentaires}` : formData.commentaires,
        utm_source: utmSource,
        utm_medium: utmMedium,
        utm_campaign: utmCampaign,
      });

      setIsSuccess(true);
      toast({
        title: "Demande envoyée !",
        description: "Nous vous recontacterons pour organiser votre visite.",
      });
    } catch (error) {
      console.error('Error submitting request:', error);
      toast({
        title: "Erreur",
        description: "Une erreur est survenue lors de l'envoi de votre demande.",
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
                Demande envoyée !
              </h1>
              <p className="text-lg text-muted-foreground mb-8">
                Merci pour votre intérêt. Notre équipe vous recontactera très prochainement 
                pour organiser votre visite.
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
      <section className="relative min-h-[90vh] flex items-center overflow-hidden">
        {/* Background Image */}
        <div className="absolute inset-0">
          <img 
            src={weidStudentsGroup} 
            alt="Les étudiants de WeiD" 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-background/80 via-background/50 to-transparent" />
        </div>

        <div className="container mx-auto px-6 relative z-10 py-32">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center max-w-3xl mx-auto mb-8"
          >
            <div className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-primary/10 flex items-center justify-center backdrop-blur-sm">
              <BookOpen className="w-8 h-8 text-primary" />
            </div>
            <h1 className="text-4xl md:text-5xl font-serif font-bold text-foreground mb-4">
              Assister à un cours
            </h1>
            <p className="text-lg text-foreground/80">
              Venez découvrir l'ambiance et la pédagogie de WeiD en assistant à un cours. 
              Une excellente façon de vous projeter dans votre future formation.
            </p>
          </motion.div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="max-w-2xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="glass-card rounded-2xl p-8 space-y-6 backdrop-blur-md"
            >
              <h2 className="text-2xl font-serif font-bold text-foreground mb-6">
                Demande de visite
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

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="classe">Classe actuelle *</Label>
                  <Select value={formData.classe} onValueChange={v => handleInputChange('classe', v)}>
                    <SelectTrigger><SelectValue placeholder="Choisir" /></SelectTrigger>
                    <SelectContent>
                      {classes.map(c => (
                        <SelectItem key={c.value} value={c.value}>{c.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="program">Programme d'intérêt *</Label>
                  <Select value={formData.program} onValueChange={v => handleInputChange('program', v)}>
                    <SelectTrigger><SelectValue placeholder="Choisir" /></SelectTrigger>
                    <SelectContent>
                      {programs.map(p => (
                        <SelectItem key={p.value} value={p.value}>{p.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label htmlFor="datesSouhaitees">Dates souhaitées (optionnel)</Label>
                <Input
                  id="datesSouhaitees"
                  value={formData.datesSouhaitees}
                  onChange={e => handleInputChange('datesSouhaitees', e.target.value)}
                  placeholder="Ex: semaine du 15 janvier, mercredi ou vendredi..."
                />
              </div>

              <div>
                <Label htmlFor="commentaires">Commentaires (optionnel)</Label>
                <Textarea
                  id="commentaires"
                  value={formData.commentaires}
                  onChange={e => handleInputChange('commentaires', e.target.value)}
                  placeholder="Questions ou informations complémentaires..."
                  rows={3}
                />
              </div>

              <Button type="submit" className="w-full" disabled={isSubmitting}>
                {isSubmitting ? 'Envoi en cours...' : 'Envoyer ma demande'}
              </Button>
            </motion.div>
          </form>
        </div>
      </section>

      <Footer />
    </main>
  );
};

export default AssisterCours;
