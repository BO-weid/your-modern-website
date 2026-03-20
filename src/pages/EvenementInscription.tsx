import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar, MapPin, Clock, CheckCircle2, Users } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import { SEOHead } from '@/components/SEOHead';

const EvenementInscription = () => {
  const { slug } = useParams<{ slug: string }>();
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    civilite: '',
    prenom: '',
    nom: '',
    email: '',
    telephone: '',
    nombre_personnes: '1',
  });

  // Add noindex meta tag to prevent search engine indexing of private events
  useEffect(() => {
    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = 'noindex, nofollow';
    document.head.appendChild(meta);
    return () => { document.head.removeChild(meta); };
  }, []);

  const { data: event, isLoading: isLoadingEvent, error } = useQuery({
    queryKey: ['evenement-public', slug],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('evenements')
        .select('*')
        .eq('slug', slug)
        .eq('allow_registration', true)
        .single();
      if (error) throw error;
      return data;
    },
    enabled: !!slug,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!event) return;

    if (!formData.civilite || !formData.prenom || !formData.nom || !formData.email || !formData.telephone) {
      toast.error('Veuillez remplir tous les champs obligatoires.');
      return;
    }

    setIsLoading(true);
    try {
      // Upsert contact
      const { data: existingContact } = await supabase
        .from('contacts')
        .select('id')
        .eq('email', formData.email.toLowerCase().trim())
        .maybeSingle();

      let contactId: string;

      if (existingContact) {
        contactId = existingContact.id;
        await supabase.from('contacts').update({
          first_name: formData.prenom,
          last_name: formData.nom,
          phone: formData.telephone,
          civilite: formData.civilite,
        }).eq('id', contactId);
      } else {
        const { data: newContact, error: contactError } = await supabase
          .from('contacts')
          .insert({
            first_name: formData.prenom,
            last_name: formData.nom,
            email: formData.email.toLowerCase().trim(),
            phone: formData.telephone,
            civilite: formData.civilite,
            source: 'evenement_prive',
            status: 'new',
          })
          .select('id')
          .single();
        if (contactError) throw contactError;
        contactId = newContact.id;
      }

      // Create interaction
      const { error: interactionError } = await supabase
        .from('interactions')
        .insert({
          contact_id: contactId,
          interaction_type: 'evenement_prive',
          event_type: event.type_evenement.toLowerCase(),
          event_date: event.date_evenement,
          comments: `Inscription à : ${event.titre}\nNombre de personnes: ${formData.nombre_personnes}`,
          form_source: `evenement_${event.slug}`,
          submitted_at: new Date().toISOString(),
        });

      if (interactionError) throw interactionError;

      setIsSubmitted(true);
      toast.success('Inscription confirmée !');
    } catch (err) {
      console.error('Registration error:', err);
      toast.error("Une erreur est survenue. Veuillez réessayer.");
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoadingEvent) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen flex items-center justify-center">
          <div className="animate-spin h-8 w-8 border-2 border-primary border-t-transparent rounded-full" />
        </div>
        <Footer />
      </>
    );
  }

  if (error || !event) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen flex items-center justify-center px-4">
          <div className="text-center max-w-md">
            <h1 className="text-2xl font-serif font-bold mb-4">Événement introuvable</h1>
            <p className="text-muted-foreground">
              Cet événement n'existe pas ou les inscriptions ne sont pas ouvertes.
            </p>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  const eventDate = new Date(event.date_evenement);
  const formattedDate = format(eventDate, "EEEE d MMMM yyyy 'à' HH'h'mm", { locale: fr });

  return (
    <>
      <SEOHead
        title={`Inscription — ${event.titre}`}
        description={event.resume || `Inscrivez-vous à ${event.titre}`}
      />
      {/* Prevent indexing of private event pages */}
      <meta name="robots" content="noindex, nofollow" />
      <Navbar />
      <main className="min-h-screen bg-background">
        {/* Hero */}
        <section className="relative py-20 lg:py-28 bg-weid-dark overflow-hidden">
          {event.photo && (
            <div className="absolute inset-0">
              <img src={event.photo} alt="" className="w-full h-full object-cover opacity-30" />
              <div className="absolute inset-0 bg-gradient-to-b from-weid-dark/60 to-weid-dark" />
            </div>
          )}
          <div className="container mx-auto px-4 relative z-10 text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <span className="inline-block px-4 py-1.5 bg-primary/20 text-primary rounded-full text-sm font-medium mb-6">
                {event.type_evenement}
              </span>
              <h1 className="text-3xl md:text-5xl font-serif font-bold text-white mb-4 text-wrap-balance">
                {event.titre}
              </h1>
              {event.resume && (
                <p className="text-lg text-white/70 max-w-2xl mx-auto mb-8">{event.resume}</p>
              )}
              <div className="flex flex-wrap items-center justify-center gap-6 text-white/80 text-sm">
                <span className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-primary" />
                  {formattedDate}
                </span>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Form */}
        <section className="py-16 lg:py-24">
          <div className="container mx-auto px-4 max-w-xl">
            {isSubmitted ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center py-12"
              >
                <div className="mx-auto w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-6">
                  <CheckCircle2 className="w-8 h-8 text-primary" />
                </div>
                <h2 className="text-2xl font-serif font-bold mb-3">Inscription confirmée !</h2>
                <p className="text-muted-foreground">
                  Merci pour votre inscription à <strong>{event.titre}</strong>.
                  <br />Nous avons hâte de vous accueillir.
                </p>
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
              >
                <h2 className="text-2xl font-serif font-bold mb-2 text-center">Inscription</h2>
                <p className="text-muted-foreground text-center mb-8">
                  Remplissez le formulaire ci-dessous pour confirmer votre présence.
                </p>

                <form onSubmit={handleSubmit} className="space-y-5">
                  {/* Civilité */}
                  <div className="space-y-2">
                    <Label>Civilité *</Label>
                    <Select
                      value={formData.civilite}
                      onValueChange={(v) => setFormData(prev => ({ ...prev, civilite: v }))}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Sélectionner" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="M.">M.</SelectItem>
                        <SelectItem value="Mme">Mme</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Prénom + Nom */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="prenom">Prénom *</Label>
                      <Input
                        id="prenom"
                        value={formData.prenom}
                        onChange={(e) => setFormData(prev => ({ ...prev, prenom: e.target.value }))}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="nom">Nom *</Label>
                      <Input
                        id="nom"
                        value={formData.nom}
                        onChange={(e) => setFormData(prev => ({ ...prev, nom: e.target.value }))}
                        required
                      />
                    </div>
                  </div>

                  {/* Email */}
                  <div className="space-y-2">
                    <Label htmlFor="email">Email *</Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                      required
                    />
                  </div>

                  {/* Téléphone */}
                  <div className="space-y-2">
                    <Label htmlFor="telephone">Téléphone *</Label>
                    <Input
                      id="telephone"
                      type="tel"
                      value={formData.telephone}
                      onChange={(e) => setFormData(prev => ({ ...prev, telephone: e.target.value }))}
                      required
                    />
                  </div>

                  {/* Nombre de personnes */}
                  <div className="space-y-2">
                    <Label>Nombre de personnes</Label>
                    <Select
                      value={formData.nombre_personnes}
                      onValueChange={(v) => setFormData(prev => ({ ...prev, nombre_personnes: v }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {[1, 2, 3, 4, 5].map(n => (
                          <SelectItem key={n} value={String(n)}>{n} personne{n > 1 ? 's' : ''}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <Button type="submit" className="w-full" size="lg" disabled={isLoading}>
                    {isLoading ? 'Inscription en cours...' : "Confirmer mon inscription"}
                  </Button>

                  <p className="text-xs text-muted-foreground text-center">
                    En vous inscrivant, vous acceptez de recevoir des informations de WeiD.
                  </p>
                </form>
              </motion.div>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
};

export default EvenementInscription;
