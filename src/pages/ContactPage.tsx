import { useState } from 'react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { PageHero } from '@/components/PageHero';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { useDocumentHead } from '@/hooks/useDocumentHead';
import { supabase } from '@/integrations/supabase/client';
import { Mail, Phone, MapPin, Clock, CheckCircle, Calendar, Video } from 'lucide-react';
import { Link } from 'react-router-dom';
import weidStudentsGroup from '@/assets/weid-students-group.jpg';
import heroImage1 from '@/assets/campus-entrance.jpg';
import heroImage2 from '@/assets/campus-main-hall.jpg';
import heroImage3 from '@/assets/campus-courtyard.jpg';

const subjects = [
  { value: 'information', label: 'Demande d\'information générale' },
  { value: 'prepa-ecg', label: 'Question sur Prépa ECG' },
  { value: 'prepa-mpsi', label: 'Question sur Prépa Scientifique' },
  { value: 'school-talents', label: 'Question sur School Talents' },
  { value: 'stages', label: 'Question sur les stages' },
  { value: 'candidature', label: 'Question sur ma candidature' },
  { value: 'autre', label: 'Autre' },
];

const ContactPage = () => {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  
  const [formData, setFormData] = useState({
    civilite: '',
    prenom: '',
    nom: '',
    email: '',
    telephone: '',
    subject: '',
    message: '',
  });

  useDocumentHead({
    title: 'Contact — WeiD Education',
    description: "Contactez WeiD Education : une question sur nos prépas ECG, MPSI ou School Talents ? Écrivez-nous, appelez-nous ou prenez rendez-vous. Notre équipe vous répond à Paris 16e.",
    canonicalUrl: 'https://weid.education/contact',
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

      // Create contact
      const { data: contact, error: contactError } = await supabase
        .from('contacts')
        .insert({
          civilite: formData.civilite,
          first_name: formData.prenom,
          last_name: formData.nom,
          email: formData.email,
          phone: formData.telephone,
          source: 'contact',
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
        interaction_type: 'contact',
        comments: `Sujet: ${formData.subject}\n\nMessage: ${formData.message}`,
        utm_source: utmSource,
        utm_medium: utmMedium,
        utm_campaign: utmCampaign,
      });

      // Send confirmation email
      const { error: emailError } = await supabase.functions.invoke('send-contact-confirmation', {
        body: {
          contactId: contact.id,
          email: formData.email,
          firstName: formData.prenom,
          lastName: formData.nom,
          subject: formData.subject,
          message: formData.message,
        },
      });

      if (emailError) {
        console.error('Error sending confirmation email:', emailError);
        // Don't throw - still show success since the contact was created
      }

      setIsSuccess(true);
      toast({
        title: "Message envoyé !",
        description: "Nous vous répondrons dans les plus brefs délais.",
      });
    } catch (error) {
      console.error('Error submitting contact:', error);
      toast({
        title: "Erreur",
        description: "Une erreur est survenue lors de l'envoi de votre message.",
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
                Message envoyé !
              </h1>
              <p className="text-lg text-muted-foreground mb-8">
                Merci de nous avoir contactés. Notre équipe vous répondra dans les plus brefs délais.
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
      
      {/* Hero Section */}
      <PageHero
        images={[heroImage1, heroImage2, heroImage3]}
        title="Contactez-nous"
        subtitle="Une question sur nos formations ? Nous sommes là pour vous répondre."
        centered
        minHeight="min-h-[45vh]"
        overlayOpacity={45}
      />

      {/* Contact Content */}
      <section className="py-16">
        <div className="container mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-12">
            {/* Contact Info */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
            >
              <h2 className="text-2xl font-serif font-bold text-foreground mb-8">
                Nos coordonnées
              </h2>
              
              <div className="space-y-6 mb-10">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center flex-shrink-0">
                    <MapPin className="text-primary" size={24} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground mb-1">Adresse</h3>
                    <p className="text-muted-foreground">
                      WeiD Education<br />
                      67, avenue Raymond Poincaré<br />
                      75116 Paris, France
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Mail className="text-primary" size={24} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground mb-1">Email</h3>
                    <a href="mailto:contact@weid.one" className="text-primary hover:underline">
                      contact@weid.one
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Phone className="text-primary" size={24} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground mb-1">Téléphone</h3>
                    <a href="tel:+33756846757" className="text-primary hover:underline">
                      +33 (0) 7 56 84 67 57
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center flex-shrink-0">
                    <Clock className="text-primary" size={24} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground mb-1">Horaires</h3>
                    <p className="text-muted-foreground">
                      Lundi - Vendredi : 9h00 - 18h00<br />
                      Samedi : Sur rendez-vous
                    </p>
                  </div>
                </div>
              </div>

              {/* Quick Links */}
              <div className="glass-card rounded-2xl p-6 space-y-4">
                <h3 className="font-semibold text-foreground">Liens rapides</h3>
                <div className="grid gap-3">
                  <Link to="/portes-ouvertes" className="flex items-center gap-3 p-3 rounded-lg bg-secondary/50 hover:bg-secondary transition-colors">
                    <Calendar className="w-5 h-5 text-primary" />
                    <span className="text-foreground">Journées Portes Ouvertes</span>
                  </Link>
                  <Link to="/portes-ouvertes" className="flex items-center gap-3 p-3 rounded-lg bg-secondary/50 hover:bg-secondary transition-colors">
                    <Video className="w-5 h-5 text-primary" />
                    <span className="text-foreground">Réunion d'information en ligne</span>
                  </Link>
                  <Link to="/candidature" className="flex items-center gap-3 p-3 rounded-lg bg-secondary/50 hover:bg-secondary transition-colors">
                    <Mail className="w-5 h-5 text-primary" />
                    <span className="text-foreground">Candidater</span>
                  </Link>
                  <Link to="/brochure" className="flex items-center gap-3 p-3 rounded-lg bg-secondary/50 hover:bg-secondary transition-colors">
                    <Mail className="w-5 h-5 text-primary" />
                    <span className="text-foreground">Télécharger une brochure</span>
                  </Link>
                </div>
              </div>
            </motion.div>

            {/* Contact Form */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
            >
              <form onSubmit={handleSubmit} className="glass-card rounded-2xl p-8 space-y-6">
                <h2 className="text-2xl font-serif font-bold text-foreground mb-6">
                  Envoyez-nous un message
                </h2>

                <div className="grid sm:grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="civilite">Civilité</Label>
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
                    <Label htmlFor="telephone">Téléphone</Label>
                    <Input
                      id="telephone"
                      type="tel"
                      value={formData.telephone}
                      onChange={e => handleInputChange('telephone', e.target.value)}
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="subject">Sujet *</Label>
                  <Select value={formData.subject} onValueChange={v => handleInputChange('subject', v)}>
                    <SelectTrigger><SelectValue placeholder="Choisir un sujet" /></SelectTrigger>
                    <SelectContent>
                      {subjects.map(s => (
                        <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="message">Message *</Label>
                  <Textarea
                    id="message"
                    value={formData.message}
                    onChange={e => handleInputChange('message', e.target.value)}
                    placeholder="Votre message..."
                    rows={5}
                    required
                  />
                </div>

                <Button type="submit" className="w-full" disabled={isSubmitting}>
                  {isSubmitting ? 'Envoi en cours...' : 'Envoyer le message'}
                </Button>
              </form>
            </motion.div>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
};

export default ContactPage;
