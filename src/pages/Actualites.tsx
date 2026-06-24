import { useState, useMemo } from 'react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { motion } from 'framer-motion';
import { Calendar, MapPin, ArrowRight, Search, Clock, Users, CalendarDays, History, Music, Video, Trophy } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useDocumentHead } from '@/hooks/useDocumentHead';
import etudiantsClasseHero from '@/assets/etudiants-classe-hero.jpg';
import jpoConference from '@/assets/jpo-conference.jpg';
import reunionInformation from '@/assets/reunion-information.jpg';
import webinaireTalents from '@/assets/webinaire-talents.jpg';
import { format, isFuture, isPast, isToday } from 'date-fns';
import { fr } from 'date-fns/locale';

const typeEvenements = ["Tous", "Réunion info", "Conférence", "Concert", "Séminaire", "Remise de diplômes", "Événement sportif", "Autre"];
const PRIVATE_EVENT_TYPES = ['concert', 'conférence'];

const Actualites = () => {
  const [activeType, setActiveType] = useState("Tous");
  const [searchTerm, setSearchTerm] = useState('');

  useDocumentHead({
    title: 'Actualités et événements — WeiD Education',
    description: "Suivez l'actualité de WeiD Education : journées portes ouvertes, réunions d'information, conférences, concerts et événements. Ne manquez aucun rendez-vous de notre campus à Paris.",
    canonicalUrl: 'https://weid.education/actualites',
  });

  // Fetch JPO dates from database
  const { data: jpoDates, isLoading: isLoadingJpo } = useQuery({
    queryKey: ['jpo-dates'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('jpo_dates')
        .select('*')
        .eq('is_active', true)
        .order('date_evenement', { ascending: true });
      if (error) throw error;
      return data;
    },
  });

  // Fetch events from evenements table
  const { data: evenements, isLoading: isLoadingEvents } = useQuery({
    queryKey: ['evenements'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('evenements')
        .select('*')
        .eq('status', 'published')
        .order('date_evenement', { ascending: true });
      if (error) throw error;
      return data;
    },
  });

  // Filter upcoming JPO dates only (not reunion_info)
  const upcomingJpoDates = useMemo(() => {
    return jpoDates?.filter(jpo => {
      const eventDate = new Date(jpo.date_evenement);
      return (isFuture(eventDate) || isToday(eventDate)) && jpo.event_type === 'jpo';
    }) || [];
  }, [jpoDates]);

  // All upcoming events (reunions + webinaires + custom events) - Section 2
  const upcomingAllEvents = useMemo(() => {
    // Réunions d'information
    const reunions = jpoDates?.filter(jpo => {
      const eventDate = new Date(jpo.date_evenement);
      return (isFuture(eventDate) || isToday(eventDate)) && jpo.event_type === 'reunion_info';
    }).map(jpo => ({
      id: jpo.id,
      type: 'reunion' as const,
      titre: `Réunion d'information`,
      type_evenement: 'Réunion info',
      date_evenement: jpo.date_evenement,
      heure_debut: jpo.heure_debut,
      heure_fin: jpo.heure_fin,
      lieu: jpo.lieu,
      description: jpo.description,
      photo: null as string | null,
      allow_registration: jpo.allow_registration,
      event_type_raw: 'reunion_info' as const,
      program: jpo.program,
      slug: null as string | null,
    })) || [];

    // Webinaires School Talents
    const webinaires = jpoDates?.filter(jpo => {
      const eventDate = new Date(jpo.date_evenement);
      return (isFuture(eventDate) || isToday(eventDate)) && jpo.event_type === 'webinaire';
    }).map(jpo => ({
      id: jpo.id,
      type: 'webinaire' as const,
      titre: `Réunion d'information en ligne — WeiD School Talents`,
      type_evenement: 'Réunion info',
      date_evenement: jpo.date_evenement,
      heure_debut: jpo.heure_debut,
      heure_fin: jpo.heure_fin,
      lieu: jpo.lieu,
      description: jpo.description || 'Présentation du Bachelor par le directeur et un étudiant, suivie d\'un temps d\'échanges.',
      photo: null as string | null,
      allow_registration: jpo.allow_registration,
      event_type_raw: 'webinaire' as const,
      program: jpo.program,
      slug: null as string | null,
    })) || [];

    // Custom events from evenements table (future only)
    const events = evenements?.filter(event => {
      const eventDate = new Date(event.date_evenement);
      return (isFuture(eventDate) || isToday(eventDate)) && event.type_evenement !== 'Webinaire';
    }).map(event => ({
      id: event.id,
      type: 'custom' as const,
      titre: event.titre,
      type_evenement: event.type_evenement,
      date_evenement: event.date_evenement,
      heure_debut: null as string | null,
      heure_fin: null as string | null,
      lieu: null as string | null,
      description: event.resume,
      photo: event.photo,
      allow_registration: event.allow_registration,
      event_type_raw: 'custom' as const,
      program: null as string | null,
      slug: event.slug as string | null,
    })) || [];

    // Combine and sort by date
    return [...reunions, ...webinaires, ...events].sort((a, b) => 
      new Date(a.date_evenement).getTime() - new Date(b.date_evenement).getTime()
    );
  }, [jpoDates, evenements]);

  // Filter upcoming events by type and search
  const filteredUpcomingEvents = useMemo(() => {
    return upcomingAllEvents.filter(event => {
      const matchesType = activeType === "Tous" || event.type_evenement === activeType;
      const matchesSearch = event.titre.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (event.description && event.description.toLowerCase().includes(searchTerm.toLowerCase()));
      return matchesType && matchesSearch;
    });
  }, [upcomingAllEvents, activeType, searchTerm]);

  // All past events (JPO + reunions + webinaires + custom) - Section 3
  const allPastEvents = useMemo(() => {
    // Past JPO / reunion / webinaire
    const pastJpo = jpoDates?.filter(jpo => {
      const eventDate = new Date(jpo.date_evenement);
      return isPast(eventDate) && !isToday(eventDate);
    }).map(jpo => ({
      id: jpo.id,
      type: jpo.event_type as 'jpo' | 'reunion_info' | 'webinaire',
      titre: jpo.event_type === 'jpo' 
        ? 'Journée Portes Ouvertes' 
        : jpo.event_type === 'webinaire'
        ? `Réunion d'information en ligne — WeiD School Talents`
        : `Réunion d'information`,
      type_evenement: jpo.event_type === 'jpo' ? 'JPO' : 'Réunion info',
      date_evenement: jpo.date_evenement,
      heure_debut: jpo.heure_debut,
      heure_fin: jpo.heure_fin,
      lieu: jpo.lieu,
      description: jpo.description,
      photo: null as string | null,
    })) || [];

    // Past custom events
    const pastEvents = evenements?.filter(event => {
      const eventDate = new Date(event.date_evenement);
      return isPast(eventDate) && !isToday(eventDate) && event.type_evenement !== 'Webinaire';
    }).map(event => ({
      id: event.id,
      type: 'custom' as const,
      titre: event.titre,
      type_evenement: event.type_evenement,
      date_evenement: event.date_evenement,
      heure_debut: null as string | null,
      heure_fin: null as string | null,
      lieu: null as string | null,
      description: event.resume,
      photo: event.photo,
    })) || [];

    // Combine and sort by date (most recent first)
    return [...pastJpo, ...pastEvents].sort((a, b) => 
      new Date(b.date_evenement).getTime() - new Date(a.date_evenement).getTime()
    );
  }, [jpoDates, evenements]);

  // Get event type label
  const getEventTypeLabel = (type: string) => {
    switch (type) {
      case 'jpo': return 'Journée Portes Ouvertes';
      case 'reunion_info': return 'Réunion d\'information';
      case 'assister_cours': return 'Assister à un cours';
      default: return type;
    }
  };

  // Get program label
  const getProgramLabel = (program: string | null) => {
    switch (program) {
      case 'prepa-ecg': return 'Prépa ECG';
      case 'prepa-mpsi': return 'Prépa MPSI';
      case 'school-talents': return 'School Talents';
      case 'tous': return 'Tous les programmes';
      default: return '';
    }
  };

  // Get icon for event type
  const getEventTypeIcon = (type: string) => {
    switch (type) {
      case 'Concert': return <Music className="w-4 h-4" />;
      case 'Réunion info': return <Video className="w-4 h-4" />;
      default: return <Calendar className="w-4 h-4" />;
    }
  };

  // Build registration link for an event
  const getRegistrationLink = (event: typeof upcomingAllEvents[0]) => {
    if (event.event_type_raw === 'custom' && event.slug) {
      return `/evenement/${event.slug}`;
    }
    if (event.event_type_raw === 'webinaire') {
      return `/portes-ouvertes?program=school-talents&date=${event.date_evenement}#formulaire-inscription`;
    }
    return '/portes-ouvertes';
  };

  const isLoading = isLoadingJpo || isLoadingEvents;

  return (
    <main className="min-h-screen bg-background">
      <Navbar />
      
      {/* Hero Section */}
      <section className="pt-32 pb-16 bg-background relative overflow-hidden">
        <div className="absolute inset-0">
          <img src={etudiantsClasseHero} alt="" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-b from-background/50 via-background/40 to-background" />
        </div>
        <div className="container mx-auto px-6 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center max-w-3xl mx-auto"
          >
            <h1 className="text-4xl md:text-5xl font-serif font-bold text-foreground mb-6">
              Actualités
            </h1>
            <p className="text-lg text-muted-foreground">
              Découvrez tous les événements de WeiD : conférences, journées portes ouvertes, séminaires et moments forts de la vie étudiante.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Section 1: Upcoming JPO Only */}
      {upcomingJpoDates.length > 0 && (
        <section className="py-12 bg-navy-deep">
          <div className="container mx-auto px-6">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-2xl md:text-3xl font-serif font-bold text-white mb-2">
                  Prochaines Journées Portes Ouvertes
                </h2>
                <p className="text-white/70">
                  Venez découvrir notre campus et rencontrer nos équipes
                </p>
              </div>
              <CalendarDays className="w-12 h-12 text-primary hidden md:block" />
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {upcomingJpoDates.map((jpo, index) => (
                <motion.div
                  key={jpo.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="bg-white rounded-xl overflow-hidden shadow-lg hover:shadow-xl transition-shadow relative"
                >
                  {/* Ruban d'angle "Compatible Finale Ligue des Champions" */}
                  {jpo.date_evenement === '2026-05-30' && (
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
                  <div className="aspect-[16/9] overflow-hidden">
                    <img 
                      src={jpoConference} 
                      alt="Journée Portes Ouvertes WeiD"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-6">
                    <div className="flex items-center gap-2 mb-3">
                      <span className="text-xs font-medium text-white bg-primary px-2 py-1 rounded-full">
                        {getEventTypeLabel(jpo.event_type)}
                      </span>
                      {jpo.program && jpo.program !== 'tous' && (
                        <span className="text-xs font-medium text-navy-deep bg-navy-deep/10 px-2 py-1 rounded-full">
                          {getProgramLabel(jpo.program)}
                        </span>
                      )}
                    </div>
                    
                    <h3 className="text-xl font-semibold text-navy-deep mb-4">
                      {format(new Date(jpo.date_evenement), 'EEEE d MMMM yyyy', { locale: fr })}
                    </h3>
                    {jpo.date_evenement === '2026-05-30' && (
                      <p className="mb-3 text-xs text-gray-600 italic flex items-center gap-1.5">
                        <Trophy className="w-3.5 h-3.5 text-primary flex-shrink-0" />
                        On vous libère à 17h, promis. Allez Paris.
                      </p>
                    )}
                    
                    <div className="space-y-2 mb-4">
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Clock className="w-4 h-4 text-primary" />
                        <span>{jpo.heure_debut} - {jpo.heure_fin}</span>
                      </div>
                      <div className="flex items-start gap-2 text-sm text-gray-600">
                        <MapPin className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                        <span>{jpo.lieu}</span>
                      </div>
                    </div>

                    {jpo.description && (
                      <p className="text-sm text-gray-500 mb-4 line-clamp-2">
                        {jpo.description}
                      </p>
                    )}

                    {jpo.allow_registration && (
                      <Link to="/portes-ouvertes">
                        <Button className="w-full" variant="default">
                          S'inscrire
                          <ArrowRight className="w-4 h-4 ml-2" />
                        </Button>
                      </Link>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>

            <div className="text-center mt-8">
              <Link to="/portes-ouvertes">
                <Button variant="outline" className="bg-transparent border-white text-white hover:bg-white/10">
                  Voir toutes les dates et s'inscrire
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* Section 2: All Upcoming Events (Reunions + Webinaires + Custom Events) */}
      <section className="py-12 bg-section-light-bg border-y border-border">
        <div className="container mx-auto px-6">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl md:text-3xl font-serif font-bold text-navy-deep mb-2">
                Prochains événements
              </h2>
              <p className="text-gray-600">
                Réunions d'information, conférences, concerts et autres événements
              </p>
            </div>
            <Users className="w-12 h-12 text-primary hidden md:block" />
          </div>

          {/* Search and Filters */}
          <div className="mb-8">
            <div className="max-w-md mx-auto mb-6">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Rechercher un événement..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 bg-white"
                />
              </div>
            </div>
            
            <div className="flex flex-wrap gap-3 justify-center">
              {typeEvenements.map((type) => (
                <button
                  key={type}
                  onClick={() => setActiveType(type)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                    type === activeType
                      ? "bg-navy-deep text-white"
                      : "bg-white text-gray-600 hover:bg-navy-deep/10 hover:text-navy-deep border border-gray-200"
                  }`}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>

          {/* Events Grid */}
          {isLoading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="bg-white rounded-xl overflow-hidden border border-border animate-pulse">
                  <div className="aspect-video bg-muted" />
                  <div className="p-6 space-y-3">
                    <div className="flex gap-2">
                      <div className="h-5 w-16 bg-muted rounded" />
                      <div className="h-5 w-24 bg-muted rounded" />
                    </div>
                    <div className="h-6 bg-muted rounded w-3/4" />
                    <div className="h-4 bg-muted rounded" />
                  </div>
                </div>
              ))}
            </div>
          ) : filteredUpcomingEvents.length > 0 ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredUpcomingEvents.map((event, index) => (
                <motion.div
                  key={event.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="bg-white rounded-xl overflow-hidden shadow-md hover:shadow-lg transition-shadow border border-border"
                >
                  <div className="aspect-[16/9] overflow-hidden">
                    {event.photo ? (
                      <img 
                        src={event.photo} 
                        alt={event.titre}
                        className="w-full h-full object-cover"
                      />
                    ) : event.type === 'webinaire' ? (
                      <img 
                        src={webinaireTalents} 
                        alt="Réunion d'information en ligne WeiD School Talents"
                        className="w-full h-full object-cover"
                      />
                    ) : event.type === 'reunion' ? (
                      <img 
                        src={reunionInformation} 
                        alt="Réunion d'information WeiD"
                        className="w-full h-full object-cover object-[center_30%]"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-primary/10 text-primary">
                        {getEventTypeIcon(event.type_evenement)}
                      </div>
                    )}
                  </div>
                  <div className="p-6">
                    <div className="flex items-center gap-2 mb-3 flex-wrap">
                      <span className={`text-xs font-medium text-white px-2 py-1 rounded-full ${
                        event.type === 'reunion' || event.type === 'webinaire' ? 'bg-navy-deep' : 'bg-primary'
                      }`}>
                        {event.type_evenement}
                      </span>
                      {event.type === 'webinaire' && (
                        <span className="text-xs font-medium text-purple-700 bg-purple-100 px-2 py-1 rounded-full">
                          En ligne
                        </span>
                      )}
                      {event.type === 'reunion' && (
                        <span className="text-xs font-medium text-primary bg-primary/10 px-2 py-1 rounded-full">
                          Hybride
                        </span>
                      )}
                    </div>
                    
                    <h3 className="text-xl font-semibold text-navy-deep mb-2">
                      {event.titre}
                    </h3>
                    
                    <p className="text-lg font-medium text-gray-700 mb-3">
                      {format(new Date(event.date_evenement), 'EEEE d MMMM yyyy', { locale: fr })}
                    </p>
                    
                    <div className="space-y-2 mb-4">
                      {event.heure_debut && (
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Clock className="w-4 h-4 text-primary" />
                          <span>{event.heure_debut}{event.heure_fin ? ` - ${event.heure_fin}` : ''}</span>
                        </div>
                      )}
                      {event.lieu && (
                        <div className="flex items-start gap-2 text-sm text-gray-600">
                          <MapPin className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                          <span>{event.lieu}</span>
                        </div>
                      )}
                    </div>

                    {event.description && (
                      <p className="text-sm text-gray-500 mb-4 line-clamp-2">
                        {event.description}
                      </p>
                    )}

                    {event.allow_registration && (
                      <Link to={getRegistrationLink(event)}>
                        <Button className="w-full" variant="default">
                          S'inscrire
                          <ArrowRight className="w-4 h-4 ml-2" />
                        </Button>
                      </Link>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
                <Calendar className="w-8 h-8 text-muted-foreground" />
              </div>
              <p className="text-muted-foreground text-lg">
                {searchTerm 
                  ? `Aucun événement trouvé pour "${searchTerm}"`
                  : "Aucun événement à venir pour le moment"
                }
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Section 3: Past Events */}
      {allPastEvents.length > 0 && (
        <section className="py-12 bg-background border-t border-border">
          <div className="container mx-auto px-6">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-4">
                <History className="w-8 h-8 text-muted-foreground" />
                <div>
                  <h2 className="text-2xl font-serif font-bold text-foreground">
                    Événements passés
                  </h2>
                  <p className="text-muted-foreground text-sm">
                    Retrouvez nos événements précédents ({allPastEvents.length})
                  </p>
                </div>
              </div>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {allPastEvents.map((event, index) => (
                <motion.div
                  key={`${event.type}-${event.id}`}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="bg-white rounded-xl overflow-hidden shadow-md hover:shadow-lg transition-shadow border border-border"
                >
                  <div className="aspect-[16/9] overflow-hidden">
                    {event.photo ? (
                      <img 
                        src={event.photo} 
                        alt={event.titre}
                        className="w-full h-full object-cover"
                      />
                    ) : event.type === 'jpo' ? (
                      <img 
                        src={jpoConference} 
                        alt="Journée Portes Ouvertes WeiD"
                        className="w-full h-full object-cover"
                      />
                    ) : event.type === 'webinaire' ? (
                      <img 
                        src={webinaireTalents} 
                        alt="Réunion d'information en ligne WeiD School Talents"
                        className="w-full h-full object-cover"
                      />
                    ) : event.type === 'reunion_info' ? (
                      <img 
                        src={reunionInformation} 
                        alt="Réunion d'information WeiD"
                        className="w-full h-full object-cover object-[center_30%]"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-primary/10 text-primary">
                        {getEventTypeIcon(event.type_evenement)}
                      </div>
                    )}
                  </div>
                  <div className="p-6">
                    <div className="flex items-center gap-2 mb-3 flex-wrap">
                      <span className={`text-xs font-medium px-2 py-1 rounded-full ${
                        event.type === 'jpo' 
                          ? 'bg-primary text-white' 
                          : event.type === 'reunion_info' || event.type === 'webinaire'
                          ? 'bg-navy-deep text-white'
                          : 'bg-primary text-white'
                      }`}>
                        {event.type_evenement}
                      </span>
                      {event.type === 'webinaire' && (
                        <span className="text-xs font-medium text-purple-700 bg-purple-100 px-2 py-1 rounded-full">
                          En ligne
                        </span>
                      )}
                    </div>
                    
                    <h3 className="text-xl font-semibold text-navy-deep mb-2">
                      {event.titre}
                    </h3>
                    
                    <p className="text-lg font-medium text-gray-700 mb-3">
                      {format(new Date(event.date_evenement), 'EEEE d MMMM yyyy', { locale: fr })}
                    </p>
                    
                    <div className="space-y-2 mb-4">
                      {event.heure_debut && (
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Clock className="w-4 h-4 text-primary" />
                          <span>{event.heure_debut}{event.heure_fin ? ` - ${event.heure_fin}` : ''}</span>
                        </div>
                      )}
                      {event.lieu && (
                        <div className="flex items-start gap-2 text-sm text-gray-600">
                          <MapPin className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                          <span>{event.lieu}</span>
                        </div>
                      )}
                    </div>

                    {event.description && (
                      <p className="text-sm text-gray-500 line-clamp-2">
                        {event.description}
                      </p>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      <Footer />
    </main>
  );
};

export default Actualites;
