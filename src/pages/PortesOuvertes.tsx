import { useState, useMemo, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Calendar, Users, MapPin, Clock, CheckCircle2, ChevronRight, Video, GraduationCap, Trophy } from 'lucide-react';
import { isFuture, isToday, parseISO } from 'date-fns';
import { useSearchParams } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Checkbox } from '@/components/ui/checkbox';
import { useEventDates, EventDate } from '@/hooks/useEventDates';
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
  classe: z.string().optional(),
  source: z.string().optional(),
});


type JpoFormData = z.infer<typeof jpoSchema>;

const programOptions = [
  { id: 'prepa-ecg', label: 'WeiD Prépa ECG', description: 'Classe préparatoire économique et commerciale' },
  { id: 'prepa-mpsi', label: 'WeiD Prépa MPSI/MP', description: 'Classe préparatoire scientifique' },
  { id: 'school-talents', label: 'WeiD School Talents', description: 'Bachelor en management pour artistes et sportifs de haut niveau' },
];

const programmes = [
  { value: 'prepa-ecg', label: 'Prépa ECG' },
  { value: 'prepa-mpsi', label: 'Prépa MPSI/MP' },
  { value: 'school-talents', label: 'WeiD School Talents' },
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
  const [searchParams] = useSearchParams();
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [selectedPrograms, setSelectedPrograms] = useState<string[]>([]);

  const { data: eventDates, isLoading: isLoadingDates } = useEventDates();

  // Helper to check if a date is in the future or today
  const isDateAvailable = (dateString: string) => {
    const date = parseISO(dateString);
    return isFuture(date) || isToday(date);
  };

  // Logic to show/hide sections based on program selection
  const showJPO = selectedPrograms.length > 0;
  const showReunionInfo = selectedPrograms.some(p => ['prepa-ecg', 'prepa-mpsi'].includes(p));
  const showWebinaires = selectedPrograms.includes('school-talents');

  // Dates "Dédiée aux élèves de Première" gérées séparément (cards dédiées)
  const SPECIAL_PREMIERE_JPO_DATE = '2026-07-08';
  const SPECIAL_PREMIERE_WEBINAIRE_DATE = '2026-06-30';

  // Helper: hide a date if every selected program is excluded for it
  const isExcludedForSelection = (d: EventDate) => {
    const excl = (d as any).excluded_programs as string[] | null;
    if (!excl || excl.length === 0) return false;
    if (selectedPrograms.length === 0) return false;
    return selectedPrograms.every(p => excl.includes(p));
  };

  // Filter available dates (et exclure les dates "Dédiée aux élèves de Première" des listes standard)
  const availableJpoDates = useMemo(() =>
    (eventDates?.jpo || []).filter(d => isDateAvailable(d.date_evenement) && d.date_evenement !== SPECIAL_PREMIERE_JPO_DATE && !isExcludedForSelection(d)),
    [eventDates?.jpo, selectedPrograms]
  );

  const availableReunionDates = useMemo(() =>
    (eventDates?.reunions || []).filter(d => isDateAvailable(d.date_evenement) && !isExcludedForSelection(d)),
    [eventDates?.reunions, selectedPrograms]
  );

  const availableWebinaireDates = useMemo(() =>
    (eventDates?.webinaires || []).filter(d => isDateAvailable(d.date_evenement) && d.date_evenement !== SPECIAL_PREMIERE_WEBINAIRE_DATE && !isExcludedForSelection(d)),
    [eventDates?.webinaires, selectedPrograms]
  );

  // Récupérer les événements "Dédiée aux élèves de Première" depuis la BDD (avec fallback hardcodé)
  const specialPremiereJpo: EventDate = useMemo(() => {
    const fromDb = (eventDates?.jpo || []).find(d => d.date_evenement === SPECIAL_PREMIERE_JPO_DATE);
    if (fromDb) return { ...fromDb, label: 'Mercredi 8 juillet 2026', time: '18h - 20h30' };
    return {
      id: 'special-premiere-jpo', date_evenement: SPECIAL_PREMIERE_JPO_DATE, event_type: 'jpo',
      description: null, heure_debut: '18h', heure_fin: '20h30', lieu: null, program: 'tous',
      is_active: true, max_participants: null,
      label: 'Mercredi 8 juillet 2026', typeLabel: 'JPO', time: '18h - 20h30',
    };
  }, [eventDates?.jpo]);

  const specialPremiereWebinaire: EventDate = useMemo(() => {
    const fromDb = (eventDates?.webinaires || []).find(d => d.date_evenement === SPECIAL_PREMIERE_WEBINAIRE_DATE);
    if (fromDb) return { ...fromDb, label: 'Mardi 30 juin 2026', time: '18h30 - 19h30' };
    return {
      id: 'special-premiere-webinaire', date_evenement: SPECIAL_PREMIERE_WEBINAIRE_DATE, event_type: 'webinaire',
      description: null, heure_debut: '18h30', heure_fin: '19h30', lieu: null, program: 'school-talents',
      is_active: true, max_participants: null,
      label: 'Mardi 30 juin 2026', typeLabel: 'Réunion info en ligne', time: '18h30 - 19h30',
    };
  }, [eventDates?.webinaires]);

  // Combine available dates based on selected programs
  const allAvailableDates = useMemo(() => {
    const dates: (EventDate & { typeLabel: string })[] = [];
    
    if (showJPO) {
      dates.push(...availableJpoDates);
      // JPO Première : ouverte aux 3 programmes (ECG, MPSI, School Talents)
      dates.push(specialPremiereJpo);
    }
    if (showReunionInfo) {
      dates.push(...availableReunionDates);
    }
    if (showWebinaires) {
      dates.push(...availableWebinaireDates);
      dates.push(specialPremiereWebinaire);
    }
    
    return dates.sort((a, b) => a.date_evenement.localeCompare(b.date_evenement));
  }, [showJPO, showReunionInfo, showWebinaires, availableJpoDates, availableReunionDates, availableWebinaireDates, specialPremiereJpo, specialPremiereWebinaire]);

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

  // Auto-fill program if only one is selected
  useMemo(() => {
    if (selectedPrograms.length === 1) {
      form.setValue('programme', selectedPrograms[0]);
    } else if (selectedPrograms.length > 1) {
      form.setValue('programme', 'tous');
    }
  }, [selectedPrograms, form]);

  // Pre-fill from URL params (e.g. from Actualités webinaire cards)
  useEffect(() => {
    const programParam = searchParams.get('program');
    const dateParam = searchParams.get('date');

    if (programParam && !selectedPrograms.includes(programParam)) {
      setSelectedPrograms([programParam]);
      form.setValue('programme', programParam);
    }

    if (dateParam) {
      setSelectedDate(dateParam);
      form.setValue('date_jpo', dateParam);
    }

    // Scroll to form if hash is present
    if (window.location.hash === '#formulaire-inscription') {
      setTimeout(() => {
        document.getElementById('formulaire-inscription')?.scrollIntoView({ 
          behavior: 'smooth',
          block: 'start'
        });
      }, 500);
    }
  }, [searchParams]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleProgramToggle = (programId: string) => {
    setSelectedPrograms(prev => {
      if (prev.includes(programId)) {
        return prev.filter(p => p !== programId);
      } else {
        return [...prev, programId];
      }
    });
    // Reset selected date when programs change
    setSelectedDate(null);
    form.setValue('date_jpo', '');
  };

  const handleDateClick = (date: EventDate) => {
    setSelectedDate(date.date_evenement);
    form.setValue('date_jpo', date.date_evenement);
    // Scroll to registration form
    setTimeout(() => {
      document.getElementById('formulaire-inscription')?.scrollIntoView({ 
        behavior: 'smooth',
        block: 'start'
      });
    }, 100);
  };

  const onSubmit = async (data: JpoFormData) => {
    setIsLoading(true);
    try {
      // Get UTM params from URL
      const urlParams = new URLSearchParams(window.location.search);

      const selectedMeta = allAvailableDates.find(d => d.date_evenement === data.date_jpo);
      let eventType = 'portes-ouvertes';
      if (selectedMeta?.event_type === 'reunion_info') {
        eventType = 'reunion_info';
      } else if (selectedMeta?.event_type === 'webinaire') {
        eventType = 'webinaire';
      }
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
          classe: data.classe || undefined,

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
                Merci pour votre inscription. 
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

        {/* Program Selection Section */}
        <section className="py-16 bg-navy-deep">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-center mb-8"
              >
                <h2 className="text-2xl font-serif font-semibold mb-2 text-white">
                  Quelles formations vous intéressent ?
                </h2>
                <p className="text-white/80">
                  Sélectionnez une ou plusieurs formations pour voir les événements disponibles
                </p>
              </motion.div>

              <div className="grid md:grid-cols-3 gap-4">
                {programOptions.map((program, index) => (
                  <motion.button
                    key={program.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    onClick={() => handleProgramToggle(program.id)}
                    className={`p-6 rounded-xl border-2 transition-all duration-300 text-left ${
                      selectedPrograms.includes(program.id)
                        ? 'border-primary bg-navy-deep/80 shadow-lg'
                        : 'border-primary/50 bg-navy-deep/50 hover:border-primary'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <Checkbox 
                        checked={selectedPrograms.includes(program.id)}
                        className="mt-1 border-white data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                      />
                      <div>
                        <p className="font-semibold text-lg text-primary">{program.label}</p>
                        <p className="text-white/80 text-sm mt-1">{program.description}</p>
                      </div>
                    </div>
                  </motion.button>
                ))}
              </div>

              {selectedPrograms.length === 0 && (
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center text-white/70 mt-6"
                >
                  👆 Cliquez sur une ou plusieurs formations pour commencer
                </motion.p>
              )}
            </div>
          </div>
        </section>

        {/* Section unifiée - JPO + Réunions d'information en ligne côte à côte */}
        {showJPO && (
          <motion.section 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="py-16 bg-background"
          >
            <div className="container mx-auto px-4">
              <div className="max-w-6xl mx-auto">
                <div className="text-center mb-10">
                  <h2 className="text-2xl md:text-3xl font-serif font-semibold text-navy-deep">
                    Choisissez votre format de découverte
                  </h2>
                </div>

                <div className="grid md:grid-cols-2 gap-8">
                  {/* Colonne gauche - EN PRÉSENTIEL (JPO) */}
                  <div>
                    <div className="relative overflow-hidden bg-section-light-bg rounded-2xl p-6 md:p-8 border border-border">
                    {/* Ruban d'angle "Compatible Finale Ligue des Champions" — affiché uniquement si la JPO du 30 mai est visible */}
                    {availableJpoDates.some(d => d.date_evenement === '2026-05-30') && (
                      <div className="absolute top-0 right-0 w-40 h-40 overflow-hidden pointer-events-none z-10">
                        <div className="absolute top-7 -right-14 w-60 rotate-45 bg-navy-deep text-white text-center py-1.5 shadow-md">
                          <div className="text-[10px] font-bold tracking-wider flex items-center justify-center gap-1.5">
                            <span>★</span>
                            <span>COMPATIBLE FINALE</span>
                            <span>★</span>
                          </div>
                          <div className="text-[9px] font-semibold tracking-wide opacity-90">LIGUE DES CHAMPIONS</div>
                        </div>
                      </div>
                    )}
                    <div className="flex items-center gap-2 mb-4">
                      <MapPin className="w-5 h-5 text-primary" />
                      <span className="text-sm font-semibold text-primary uppercase tracking-wide">
                        En présentiel
                      </span>
                    </div>
                    <h3 className="text-xl font-serif font-semibold text-navy-deep mb-2">
                      Journées Portes Ouvertes
                    </h3>
                    <p className="text-gray-600 mb-4">
                      Durée : 2h30 — Rencontrez professeurs et étudiants, visitez le campus
                    </p>
                    <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/20 rounded-full px-3 py-1.5 text-xs text-navy-deep mb-6">
                      <GraduationCap className="w-3.5 h-3.5 text-primary" />
                      <span>Toutes les formations</span>
                    </div>

                    {isLoadingDates ? (
                      <div className="flex justify-center py-8">
                        <span className="animate-spin h-6 w-6 border-2 border-primary border-t-transparent rounded-full" />
                      </div>
                    ) : availableJpoDates.length > 0 ? (
                      <div className="grid gap-3">
                        {availableJpoDates.map((date, index) => (
                          <div key={date.id}>
                            <motion.button
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: index * 0.05 }}
                              onClick={() => handleDateClick(date)}
                              className={`w-full p-4 rounded-xl border-2 transition-all duration-300 text-left ${
                                selectedDate === date.date_evenement
                                  ? 'border-primary bg-primary/10 shadow-md'
                                  : 'border-border bg-white hover:border-primary/50'
                              }`}
                            >
                              <div className="flex items-center gap-3">
                                <Calendar className={`w-6 h-6 flex-shrink-0 ${selectedDate === date.date_evenement ? 'text-primary' : 'text-navy-deep'}`} />
                                <div className="flex-1 min-w-0">
                                  <p className="font-semibold text-navy-deep">{date.label}</p>
                                  <p className="text-gray-600 text-sm flex items-center gap-1 mt-0.5">
                                    <Clock className="w-3.5 h-3.5" />
                                    {date.time || '14h30 - 17h'}
                                  </p>
                                </div>
                                {selectedDate === date.date_evenement && (
                                  <CheckCircle2 className="w-5 h-5 text-primary flex-shrink-0" />
                                )}
                              </div>
                            </motion.button>
                            {date.date_evenement === '2026-05-30' && (
                              <p className="mt-2 ml-1 text-xs text-gray-600 italic flex items-center gap-1.5">
                                <Trophy className="w-3.5 h-3.5 text-primary flex-shrink-0" />
                                On vous libère à 17h, promis. Allez Paris.
                              </p>
                            )}
                            {date.date_evenement === '2026-05-30' && showReunionInfo && (
                              <div className="mt-4 p-4 rounded-xl border-2 border-dashed border-primary/40 bg-primary/5">
                                <div className="flex items-center gap-2 mb-2">
                                  <GraduationCap className="w-4 h-4 text-primary" />
                                  <span className="text-xs font-semibold text-primary uppercase tracking-wide">
                                    Dédiée aux élèves de Première
                                  </span>
                                </div>
                                <h4 className="font-serif font-semibold text-navy-deep mb-1">
                                  JPO — Spéciale Première
                                </h4>
                                <p className="text-xs text-gray-600 mb-3">
                                  Une session pensée pour anticiper sereinement votre orientation post-bac.
                                </p>
                                <motion.button
                                  initial={{ opacity: 0, y: 10 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  onClick={() => handleDateClick(specialPremiereJpo)}
                                  className={`w-full p-3 rounded-xl border-2 transition-all duration-300 text-left ${
                                    selectedDate === specialPremiereJpo.date_evenement
                                      ? 'border-primary bg-primary/10 shadow-md'
                                      : 'border-border bg-white hover:border-primary/50'
                                  }`}
                                >
                                  <div className="flex items-center gap-3">
                                    <Calendar className={`w-5 h-5 flex-shrink-0 ${selectedDate === specialPremiereJpo.date_evenement ? 'text-primary' : 'text-navy-deep'}`} />
                                    <div className="flex-1 min-w-0">
                                      <p className="font-semibold text-navy-deep text-sm">{specialPremiereJpo.label}</p>
                                      <p className="text-gray-600 text-xs flex items-center gap-1 mt-0.5">
                                        <Clock className="w-3 h-3" />
                                        {specialPremiereJpo.time}
                                      </p>
                                    </div>
                                    {selectedDate === specialPremiereJpo.date_evenement && (
                                      <CheckCircle2 className="w-5 h-5 text-primary flex-shrink-0" />
                                    )}
                                  </div>
                                </motion.button>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-6 text-gray-500">
                        <Calendar className="w-10 h-10 mx-auto mb-3 opacity-50" />
                        <p className="text-sm">Les prochaines dates seront bientôt annoncées.</p>
                      </div>
                    )}
                  </div>
                  </div>



                  {/* Colonne droite - Contenu dynamique selon le programme */}
                  <div className={`rounded-2xl p-6 md:p-8 border ${
                    showWebinaires && !showReunionInfo 
                      ? 'bg-purple-50 border-purple-100' 
                      : showReunionInfo && !showWebinaires 
                        ? 'bg-amber-50 border-amber-100' 
                        : 'bg-gradient-to-b from-purple-50 to-amber-50 border-purple-100'
                  }`}>
                    
                    {/* Webinaires pour School Talents */}
                    {showWebinaires && (
                      <div className={showReunionInfo ? 'mb-8 pb-8 border-b border-purple-200' : ''}>
                        <div className="flex items-center gap-2 mb-4">
                          <Video className="w-5 h-5 text-purple-600" />
                          <span className="text-sm font-semibold text-purple-600 uppercase tracking-wide">
                            En ligne
                          </span>
                        </div>
                        <h3 className="text-xl font-serif font-semibold text-purple-900 mb-2">
                          Réunions d'information en ligne
                        </h3>
                        <div className="text-gray-600 mb-4 space-y-2 text-sm">
                          <p>
                            Au cours de ces réunions, le directeur de l'école, accompagné d'un étudiant, présente les fondamentaux du Bachelor : philosophie, pédagogie, cours, admission, débouchés…
                          </p>
                          <p>
                            La présentation est suivie d'un temps d'échange pour répondre à vos questions.
                          </p>
                        </div>
                        <div className="inline-flex items-center gap-2 bg-purple-100 border border-purple-200 rounded-full px-3 py-1.5 text-xs text-purple-800 mb-6">
                          <Video className="w-3.5 h-3.5" />
                          <span>Exclusif WeiD School Talents</span>
                        </div>

                        {isLoadingDates ? (
                          <div className="flex justify-center py-8">
                            <span className="animate-spin h-6 w-6 border-2 border-purple-500 border-t-transparent rounded-full" />
                          </div>
                        ) : availableWebinaireDates.length > 0 ? (
                          <div className="grid gap-3">
                            {availableWebinaireDates.map((date, index) => (
                              <motion.button
                                key={date.id}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.05 }}
                                onClick={() => handleDateClick(date)}
                                className={`p-4 rounded-xl border-2 transition-all duration-300 text-left ${
                                  selectedDate === date.date_evenement
                                    ? 'border-purple-500 bg-purple-100 shadow-md'
                                    : 'border-purple-200 bg-white hover:border-purple-400'
                                }`}
                              >
                                <div className="flex items-center gap-3">
                                  <Video className={`w-6 h-6 flex-shrink-0 ${selectedDate === date.date_evenement ? 'text-purple-600' : 'text-purple-400'}`} />
                                  <div className="flex-1 min-w-0">
                                    <p className="font-semibold text-purple-900">{date.label}</p>
                                    <p className="text-gray-600 text-sm flex items-center gap-1 mt-0.5">
                                      <Clock className="w-3.5 h-3.5" />
                                      {date.time || '18h - 19h'}
                                    </p>
                                  </div>
                                  {selectedDate === date.date_evenement && (
                                    <CheckCircle2 className="w-5 h-5 text-purple-600 flex-shrink-0" />
                                  )}
                                </div>
                              </motion.button>
                            ))}
                          </div>
                        ) : (
                          <div className="text-center py-6 text-gray-500">
                            <Video className="w-10 h-10 mx-auto mb-3 opacity-50" />
                            <p className="text-sm">Les prochaines dates seront bientôt annoncées.</p>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Réunions hybrides pour Prépa ECG/MPSI */}
                    {showReunionInfo && (
                      <div>
                        <div className="flex items-center gap-2 mb-4">
                          <Users className="w-5 h-5 text-amber-600" />
                          <span className="text-sm font-semibold text-amber-600 uppercase tracking-wide">
                            Format hybride
                          </span>
                        </div>
                        <h3 className="text-xl font-serif font-semibold text-amber-900 mb-2">
                          Réunions d'information
                        </h3>
                        <p className="text-gray-600 mb-4 text-sm">
                          Format allégé (~1h) en présentiel + retransmission en ligne. Idéal pour une première prise de contact.
                        </p>
                        <div className="inline-flex items-center gap-2 bg-amber-100 border border-amber-200 rounded-full px-3 py-1.5 text-xs text-amber-800 mb-6">
                          <Users className="w-3.5 h-3.5" />
                          <span>Prépa ECG & MPSI</span>
                        </div>

                        {isLoadingDates ? (
                          <div className="flex justify-center py-8">
                            <span className="animate-spin h-6 w-6 border-2 border-amber-500 border-t-transparent rounded-full" />
                          </div>
                        ) : availableReunionDates.length > 0 ? (
                          <div className="grid gap-3">
                            {availableReunionDates.map((date, index) => (
                              <motion.button
                                key={date.id}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.05 }}
                                onClick={() => handleDateClick(date)}
                                className={`p-4 rounded-xl border-2 transition-all duration-300 text-left ${
                                  selectedDate === date.date_evenement
                                    ? 'border-amber-500 bg-amber-100 shadow-md'
                                    : 'border-amber-200 bg-white hover:border-amber-400'
                                }`}
                              >
                                <div className="flex items-center gap-3">
                                  <Users className={`w-6 h-6 flex-shrink-0 ${selectedDate === date.date_evenement ? 'text-amber-600' : 'text-amber-400'}`} />
                                  <div className="flex-1 min-w-0">
                                    <p className="font-semibold text-amber-900">{date.label}</p>
                                    <p className="text-gray-600 text-sm flex items-center gap-1 mt-0.5">
                                      <Clock className="w-3.5 h-3.5" />
                                      {date.time || '18h30 - 19h30'}
                                    </p>
                                  </div>
                                  {selectedDate === date.date_evenement && (
                                    <CheckCircle2 className="w-5 h-5 text-amber-600 flex-shrink-0" />
                                  )}
                                </div>
                              </motion.button>
                            ))}
                          </div>
                        ) : (
                          <div className="text-center py-6 text-gray-500">
                            <Users className="w-10 h-10 mx-auto mb-3 opacity-50" />
                            <p className="text-sm">Les prochaines dates seront bientôt annoncées.</p>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Message si aucun programme spécifique */}
                    {!showWebinaires && !showReunionInfo && (
                      <div className="text-center py-8 text-gray-500">
                        <Calendar className="w-10 h-10 mx-auto mb-3 opacity-50" />
                        <p className="text-sm">Sélectionnez un programme pour voir les événements disponibles</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Section dédiée aux élèves de Première */}
                {(showJPO || showWebinaires) && (
                  <div className={`grid ${showWebinaires ? 'md:grid-cols-2' : 'md:grid-cols-1 max-w-2xl mx-auto'} gap-8 mt-8`}>
                    {/* Card 1 - JPO Dédiée aux élèves de Première (ouverte aux 3 programmes) */}
                    {showJPO && (
                    <div className="bg-section-light-bg rounded-2xl p-6 md:p-8 border border-border">
                      <div className="flex items-center gap-2 mb-4">
                        <MapPin className="w-5 h-5 text-primary" />
                        <span className="text-sm font-semibold text-primary uppercase tracking-wide">
                          En présentiel
                        </span>
                      </div>
                      <h3 className="text-xl font-serif font-semibold text-navy-deep mb-2">
                        Journée Portes Ouvertes — Dédiée aux élèves de Première
                      </h3>
                      <p className="text-gray-600 mb-4">
                        Durée : 2h30 — Une session pensée tout particulièrement pour les élèves de Première : venez découvrir le campus, échanger avec les professeurs et les étudiants, et anticiper sereinement votre orientation post-bac.
                      </p>
                      <div className="inline-flex items-center gap-2 bg-primary/10 border border-primary/20 rounded-full px-3 py-1.5 text-xs text-navy-deep mb-6">
                        <GraduationCap className="w-3.5 h-3.5 text-primary" />
                        <span>Dédiée aux élèves de Première</span>
                      </div>

                      <div className="grid gap-3">
                        <motion.button
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          onClick={() => handleDateClick(specialPremiereJpo)}
                          className={`p-4 rounded-xl border-2 transition-all duration-300 text-left ${
                            selectedDate === specialPremiereJpo.date_evenement
                              ? 'border-primary bg-primary/10 shadow-md'
                              : 'border-border bg-white hover:border-primary/50'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <Calendar className={`w-6 h-6 flex-shrink-0 ${selectedDate === specialPremiereJpo.date_evenement ? 'text-primary' : 'text-navy-deep'}`} />
                            <div className="flex-1 min-w-0">
                              <p className="font-semibold text-navy-deep">{specialPremiereJpo.label}</p>
                              <p className="text-gray-600 text-sm flex items-center gap-1 mt-0.5">
                                <Clock className="w-3.5 h-3.5" />
                                {specialPremiereJpo.time}
                              </p>
                            </div>
                            {selectedDate === specialPremiereJpo.date_evenement && (
                              <CheckCircle2 className="w-5 h-5 text-primary flex-shrink-0" />
                            )}
                          </div>
                        </motion.button>
                      </div>
                    </div>
                    )}

                    {/* Card 2 - Réunion en ligne Dédiée aux élèves de Première (School Talents uniquement) */}
                    {showWebinaires && (
                    <div className="bg-purple-50 rounded-2xl p-6 md:p-8 border border-purple-100">
                      <div className="flex items-center gap-2 mb-4">
                        <Video className="w-5 h-5 text-purple-600" />
                        <span className="text-sm font-semibold text-purple-600 uppercase tracking-wide">
                          En ligne
                        </span>
                      </div>
                      <h3 className="text-xl font-serif font-semibold text-purple-900 mb-2">
                        Réunion d'information en ligne — Dédiée aux élèves de Première
                      </h3>
                      <div className="text-gray-600 mb-4 space-y-2 text-sm">
                        <p>
                          Au cours de cette réunion, le directeur de l'école, accompagné d'un étudiant, présente les fondamentaux du Bachelor : philosophie, pédagogie, cours, admission, débouchés… Une session pensée spécialement pour accompagner les élèves de Première dans leur réflexion d'orientation.
                        </p>
                        <p>
                          La présentation est suivie d'un temps d'échange pour répondre à vos questions.
                        </p>
                      </div>
                      <div className="inline-flex items-center gap-2 bg-purple-100 border border-purple-200 rounded-full px-3 py-1.5 text-xs text-purple-800 mb-6">
                        <Video className="w-3.5 h-3.5" />
                        <span>Spécial élèves de Première</span>
                      </div>

                      <div className="grid gap-3">
                        <motion.button
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          onClick={() => handleDateClick(specialPremiereWebinaire)}
                          className={`p-4 rounded-xl border-2 transition-all duration-300 text-left ${
                            selectedDate === specialPremiereWebinaire.date_evenement
                              ? 'border-purple-500 bg-purple-100 shadow-md'
                              : 'border-purple-200 bg-white hover:border-purple-400'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <Video className={`w-6 h-6 flex-shrink-0 ${selectedDate === specialPremiereWebinaire.date_evenement ? 'text-purple-600' : 'text-purple-400'}`} />
                            <div className="flex-1 min-w-0">
                              <p className="font-semibold text-purple-900">{specialPremiereWebinaire.label}</p>
                              <p className="text-gray-600 text-sm flex items-center gap-1 mt-0.5">
                                <Clock className="w-3.5 h-3.5" />
                                {specialPremiereWebinaire.time}
                              </p>
                            </div>
                            {selectedDate === specialPremiereWebinaire.date_evenement && (
                              <CheckCircle2 className="w-5 h-5 text-purple-600 flex-shrink-0" />
                            )}
                          </div>
                        </motion.button>
                      </div>
                    </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </motion.section>
        )}


        {/* Form Section */}
        {showJPO && (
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

                      {/* Classe / Niveau scolaire */}
                      <FormField
                        control={form.control}
                        name="classe"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Votre niveau actuel</FormLabel>
                            <Select onValueChange={field.onChange} value={field.value || ''}>
                              <FormControl>
                                <SelectTrigger>
                                  <SelectValue placeholder="Sélectionnez votre niveau" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                <SelectItem value="Seconde">Seconde (ou avant)</SelectItem>
                                <SelectItem value="Première">Première</SelectItem>
                                <SelectItem value="Terminale">Terminale</SelectItem>
                                <SelectItem value="Post-Bac">Post-Bac / CPGE</SelectItem>
                                <SelectItem value="Parent">Parent / Accompagnant</SelectItem>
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
                                    <SelectItem key={date.id} value={date.date_evenement}>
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

                      {/* Selected date display */}
                      {selectedDate && (
                        <div className="p-4 bg-primary/10 border border-primary/20 rounded-lg">
                          <p className="text-sm font-medium text-primary mb-1">Date sélectionnée</p>
                          <p className="font-semibold">
                            {allAvailableDates.find(d => d.date_evenement === selectedDate)?.label}
                          </p>
                          <button 
                            type="button" 
                            onClick={() => {
                              setSelectedDate(null);
                              form.setValue('date_jpo', '');
                            }}
                            className="text-sm text-primary underline mt-2"
                          >
                            Changer de date
                          </button>
                        </div>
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
        )}
      </main>
      <Footer />
    </div>
  );
};

export default PortesOuvertes;
