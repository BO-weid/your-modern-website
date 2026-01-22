import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Calendar, Users, MapPin, Clock, CheckCircle2, ChevronRight } from 'lucide-react';
import { isFuture, isToday, parseISO } from 'date-fns';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import heroImage from '@/assets/jpo-conference.jpg';

const jpoSchema = z.object({
  civilite: z.string().min(1, "Civilité requise"),
  prenom: z.string().min(2, "Prénom requis").max(50),
  nom: z.string().min(2, "Nom requis").max(50),
  email: z.string().email("Email invalide").max(255),
  telephone: z.string().min(10, "Téléphone requis").max(20),
  programme: z.string().min(1, "Programme requis"),
  date_jpo: z.string().min(1, "Date requise"),
  nombre_personnes: z.string().default("1"),
  source: z.string().optional(),
});

type JpoFormData = z.infer<typeof jpoSchema>;

const jpoeDates = [
  { value: '2026-01-10', label: 'Samedi 10 janvier 2026', time: '14h30 - 17h', type: 'jpo' },
  { value: '2026-03-14', label: 'Samedi 14 mars 2026', time: '14h30 - 17h', type: 'jpo' },
  { value: '2026-05-30', label: 'Samedi 30 mai 2026', time: '14h30 - 17h', type: 'jpo' },
];

const reunionDates = [
  { value: '2026-02-18', label: 'Mercredi 18 février 2026', time: '18h30 - 19h30', type: 'reunion_info' },
  { value: '2026-04-15', label: 'Mercredi 15 avril 2026', time: '18h30 - 19h30', type: 'reunion_info' },
  { value: '2026-06-10', label: 'Mercredi 10 juin 2026', time: '18h30 - 19h30', type: 'reunion_info' },
  { value: '2026-06-17', label: 'Mercredi 17 juin 2026', time: '18h30 - 19h30', type: 'reunion_info' },
  { value: '2026-06-23', label: 'Mardi 23 juin 2026', time: '18h30 - 19h30', type: 'reunion_info' },
];

const programmes = [
  { value: 'prepa-ecg', label: 'Prépa ECG' },
  { value: 'prepa-mpsi', label: 'Prépa MPSI' },
  { value: 'school-talents', label: 'School Talents' },
  { value: 'tous', label: 'Tous les programmes' },
];

const sources = [
  { value: 'google', label: 'Google' },
  { value: 'facebook', label: 'Facebook / Instagram' },
  { value: 'linkedin', label: 'LinkedIn' },
  { value: 'ami', label: 'Bouche à oreille' },
  { value: 'salon', label: 'Salon / Forum' },
  { value: 'autre', label: 'Autre' },
];

const PortesOuvertes = () => {
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  // Helper to check if a date is in the future or today
  const isDateAvailable = (dateString: string) => {
    const date = parseISO(dateString);
    return isFuture(date) || isToday(date);
  };

  // Filter available dates
  const availableJpoDates = useMemo(() => 
    jpoeDates.filter(d => isDateAvailable(d.value)), 
    []
  );
  
  const availableReunionDates = useMemo(() => 
    reunionDates.filter(d => isDateAvailable(d.value)), 
    []
  );

  // Combine all available dates for the form
  const allAvailableDates = useMemo(() => [
    ...availableJpoDates.map(d => ({ ...d, typeLabel: 'JPO' })),
    ...availableReunionDates.map(d => ({ ...d, typeLabel: 'Réunion info' }))
  ].sort((a, b) => a.value.localeCompare(b.value)), [availableJpoDates, availableReunionDates]);

  const form = useForm<JpoFormData>({
    resolver: zodResolver(jpoSchema),
    defaultValues: {
      civilite: '',
      prenom: '',
      nom: '',
      email: '',
      telephone: '',
      programme: '',
      date_jpo: '',
      nombre_personnes: '1',
      source: '',
    },
  });

  const onSubmit = async (data: JpoFormData) => {
    setIsLoading(true);
    try {
      // Get UTM params from URL
      const urlParams = new URLSearchParams(window.location.search);

      const selectedMeta = allAvailableDates.find(d => d.value === data.date_jpo);
      const eventType = selectedMeta?.type === 'reunion_info' ? 'reunion_info' : 'portes-ouvertes';
      const eventTime = selectedMeta?.time;

      const { data: res, error } = await supabase.functions.invoke('submit-jpo-registration', {
        body: {
          civilite: data.civilite,
          prenom: data.prenom,
          nom: data.nom,
          email: data.email,
          telephone: data.telephone,
          programme: data.programme,
          date_jpo: data.date_jpo,
          nombre_personnes: data.nombre_personnes,
          event_type: eventType,
          event_time: eventTime,
          source: data.source || undefined,
          utm_source: urlParams.get('utm_source'),
          utm_medium: urlParams.get('utm_medium'),
          utm_campaign: urlParams.get('utm_campaign'),
          utm_content: urlParams.get('utm_content'),
          fbclid: urlParams.get('fbclid'),
        },
      });

      if (error) throw error;
      if (!res?.ok) throw new Error('Inscription impossible');

      setIsSubmitted(true);
      toast.success("Inscription confirmée ! Un email de confirmation vous a été envoyé.");
    } catch (error) {
      console.error('Error submitting JPO form:', error);
      toast.error("Une erreur est survenue. Veuillez réessayer.");
    } finally {
      setIsLoading(false);
    }
  };

  if (isSubmitted) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="pt-20">
          <div className="container mx-auto px-4 py-20">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="max-w-2xl mx-auto text-center"
            >
              <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle2 className="w-10 h-10 text-green-500" />
              </div>
              <h1 className="text-4xl font-serif font-bold mb-4">Inscription confirmée !</h1>
              <p className="text-muted-foreground text-lg mb-8">
                Merci pour votre inscription à notre Journée Portes Ouvertes. 
                Vous recevrez un email de confirmation avec toutes les informations pratiques.
              </p>
              <Button onClick={() => window.location.href = '/'}>
                Retour à l'accueil
              </Button>
            </motion.div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main>
        {/* Hero Section */}
        <section className="relative h-[50vh] min-h-[400px] flex items-center justify-center overflow-hidden">
          <div className="absolute inset-0">
            <img 
              src={heroImage} 
              alt="Campus WeiD" 
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-background/60 via-background/70 to-background" />
          </div>
          <div className="relative z-10 text-center px-4">
            <motion.span 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="section-subheading"
            >
              Journées Portes Ouvertes 2026
            </motion.span>
            <motion.h1 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="section-heading mt-4"
            >
              Venez nous <span className="text-gradient">rencontrer</span>
            </motion.h1>
          </div>
        </section>

        {/* JPO Dates Section */}
        <section className="py-16 bg-card/50">
          <div className="container mx-auto px-4">
            <div className="max-w-5xl mx-auto">
              <h2 className="text-2xl font-serif font-semibold text-center mb-2">
                Journées Portes Ouvertes
              </h2>
              <p className="text-center text-muted-foreground mb-8">
                Durée : 2h30 — Rencontrez professeurs et étudiants, visitez le campus
              </p>
              <div className="grid md:grid-cols-3 gap-4">
                {jpoeDates.map((date, index) => {
                  const isPast = !isDateAvailable(date.value);
                  return (
                    <motion.button
                      key={date.value}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      onClick={() => {
                        if (!isPast) {
                          setSelectedDate(date.value);
                          form.setValue('date_jpo', date.value);
                          // Scroll to registration form
                          setTimeout(() => {
                            document.getElementById('formulaire-inscription')?.scrollIntoView({ 
                              behavior: 'smooth',
                              block: 'start'
                            });
                          }, 100);
                        }
                      }}
                      disabled={isPast}
                      className={`p-6 rounded-xl border-2 transition-all duration-300 text-left ${
                        isPast
                          ? 'border-border bg-muted opacity-50 cursor-not-allowed'
                          : selectedDate === date.value
                            ? 'border-primary bg-primary/10 shadow-lg'
                            : 'border-border bg-card hover:border-primary/50'
                      }`}
                    >
                      <Calendar className={`w-8 h-8 mb-3 ${isPast ? 'text-muted-foreground' : selectedDate === date.value ? 'text-primary' : 'text-muted-foreground'}`} />
                      <p className="font-semibold text-lg">{date.label}</p>
                      <p className="text-muted-foreground flex items-center gap-2 mt-2">
                        <Clock className="w-4 h-4" />
                        {date.time}
                      </p>
                      {isPast && (
                        <div className="mt-3 text-muted-foreground text-sm">
                          Date passée
                        </div>
                      )}
                      {!isPast && selectedDate === date.value && (
                        <div className="mt-3 flex items-center text-primary text-sm font-medium">
                          <CheckCircle2 className="w-4 h-4 mr-1" />
                          Sélectionné
                        </div>
                      )}
                    </motion.button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* Reunion d'information Section */}
        <section className="py-16 bg-section-light-bg border-y border-border">
          <div className="container mx-auto px-4">
            <div className="max-w-5xl mx-auto">
              <div className="text-center mb-8">
                <h2 className="text-2xl font-serif font-semibold text-navy-deep mb-2">
                  Réunions d'information
                </h2>
                <p className="text-gray-600 mb-4">
                  Format hybride : présentiel + retransmission en ligne
                </p>
                <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/20 rounded-full px-4 py-2 text-sm text-navy-deep">
                  <Users className="w-4 h-4 text-primary" />
                  <span>Format allégé (~1h) — Idéal pour une première prise de contact</span>
                </div>
              </div>
              <div className="grid md:grid-cols-3 lg:grid-cols-5 gap-4">
                {reunionDates.map((date, index) => {
                  const isPast = !isDateAvailable(date.value);
                  return (
                    <motion.button
                      key={date.value}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      onClick={() => {
                        if (!isPast) {
                          setSelectedDate(date.value);
                          form.setValue('date_jpo', date.value);
                          // Scroll to registration form
                          setTimeout(() => {
                            document.getElementById('formulaire-inscription')?.scrollIntoView({ 
                              behavior: 'smooth',
                              block: 'start'
                            });
                          }, 100);
                        }
                      }}
                      disabled={isPast}
                      className={`p-4 rounded-xl border-2 transition-all duration-300 text-left ${
                        isPast
                          ? 'border-border bg-muted opacity-50 cursor-not-allowed'
                          : selectedDate === date.value
                            ? 'border-primary bg-primary/10 shadow-lg'
                            : 'border-border bg-card hover:border-primary/50'
                      }`}
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <Users className={`w-5 h-5 ${isPast ? 'text-muted-foreground' : selectedDate === date.value ? 'text-primary' : 'text-muted-foreground'}`} />
                        <span className="text-xs font-medium text-primary bg-primary/10 px-2 py-0.5 rounded">Hybride</span>
                      </div>
                      <p className="font-medium text-sm">{date.label}</p>
                      <p className="text-muted-foreground flex items-center gap-1 mt-1 text-xs">
                        <Clock className="w-3 h-3" />
                        {date.time}
                      </p>
                      {isPast && (
                        <div className="mt-2 text-muted-foreground text-xs">
                          Date passée
                        </div>
                      )}
                      {!isPast && selectedDate === date.value && (
                        <div className="mt-2 flex items-center text-primary text-xs font-medium">
                          <CheckCircle2 className="w-3 h-3 mr-1" />
                          Sélectionné
                        </div>
                      )}
                    </motion.button>
                  );
                })}
              </div>
              <p className="text-center text-sm text-gray-600 mt-6">
                Moins de professeurs et d'étudiants qu'aux JPO, mais retransmission en ligne pour ceux qui ne peuvent pas se déplacer.
              </p>
            </div>
          </div>
        </section>

        {/* Form Section */}
        <section id="formulaire-inscription" className="py-16 scroll-mt-24">
          <div className="container mx-auto px-4">
            <div className="max-w-2xl mx-auto">
              <div className="glass-card rounded-2xl p-8">
                <h2 className="text-2xl font-serif font-semibold mb-6">
                  Formulaire d'inscription
                </h2>
                
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    {/* Civilité */}
                    <FormField
                      control={form.control}
                      name="civilite"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Civilité *</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Sélectionnez" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="M">M.</SelectItem>
                              <SelectItem value="Mme">Mme</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Nom / Prénom */}
                    <div className="grid md:grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="prenom"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Prénom *</FormLabel>
                            <FormControl>
                              <Input placeholder="Votre prénom" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="nom"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Nom *</FormLabel>
                            <FormControl>
                              <Input placeholder="Votre nom" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    {/* Email / Téléphone */}
                    <div className="grid md:grid-cols-2 gap-4">
                      <FormField
                        control={form.control}
                        name="email"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Email *</FormLabel>
                            <FormControl>
                              <Input type="email" placeholder="votre@email.com" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="telephone"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Téléphone *</FormLabel>
                            <FormControl>
                              <Input type="tel" placeholder="06 00 00 00 00" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    {/* Programme */}
                    <FormField
                      control={form.control}
                      name="programme"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Programme d'intérêt *</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Sélectionnez un programme" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {programmes.map((prog) => (
                                <SelectItem key={prog.value} value={prog.value}>
                                  {prog.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Date JPO ou Réunion (hidden if selected above) */}
                    {!selectedDate && (
                      <FormField
                        control={form.control}
                        name="date_jpo"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Date de l'événement *</FormLabel>
                            <Select onValueChange={(val) => {
                              field.onChange(val);
                              setSelectedDate(val);
                            }} value={field.value}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Sélectionnez une date" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {allAvailableDates.map((date) => (
                                  <SelectItem key={date.value} value={date.value}>
                                    [{date.typeLabel}] {date.label}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    )}

                    {/* Nombre de personnes */}
                    <FormField
                      control={form.control}
                      name="nombre_personnes"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Nombre de personnes (vous inclus)</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {[1, 2, 3, 4, 5].map((num) => (
                                <SelectItem key={num} value={num.toString()}>
                                  {num} personne{num > 1 ? 's' : ''}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    {/* Source */}
                    <FormField
                      control={form.control}
                      name="source"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Comment avez-vous connu WeiD ?</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Sélectionnez (optionnel)" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {sources.map((src) => (
                                <SelectItem key={src.value} value={src.value}>
                                  {src.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <Button 
                      type="submit" 
                      size="lg" 
                      className="w-full"
                      disabled={isLoading || !selectedDate}
                    >
                      {isLoading ? (
                        <span className="flex items-center gap-2">
                          <span className="animate-spin h-4 w-4 border-2 border-current border-t-transparent rounded-full" />
                          Inscription en cours...
                        </span>
                      ) : (
                        <span className="flex items-center gap-2">
                          Confirmer mon inscription
                          <ChevronRight className="w-4 h-4" />
                        </span>
                      )}
                    </Button>
                  </form>
                </Form>
              </div>

              {/* Info cards */}
              <div className="grid md:grid-cols-2 gap-4 mt-8">
                <div className="glass-card rounded-xl p-6">
                  <MapPin className="w-6 h-6 text-primary mb-3" />
                  <h3 className="font-semibold mb-2">Adresse</h3>
                  <p className="text-muted-foreground text-sm">
                    Campus WeiD<br />
                    67 avenue Raymond Poincaré, 75116 Paris
                  </p>
                </div>
                <div className="glass-card rounded-xl p-6">
                  <Users className="w-6 h-6 text-primary mb-3" />
                  <h3 className="font-semibold mb-2">Au programme</h3>
                  <p className="text-muted-foreground text-sm">
                    Visite du campus, rencontre avec les professeurs, présentation des formations
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default PortesOuvertes;
