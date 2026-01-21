import { useState, useMemo } from 'react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { motion } from 'framer-motion';
import { Calendar, MapPin, ArrowRight, Search, Clock, Users, CalendarDays, History, Music } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import etudiantsClasseHero from '@/assets/etudiants-classe-hero.jpg';
import jpoConference from '@/assets/jpo-conference.jpg';
import reunionInformation from '@/assets/reunion-information.jpg';
import { format, isFuture, isPast } from 'date-fns';
import { fr } from 'date-fns/locale';

const typeEvenements = ["Tous", "Conférence", "Concert", "JPO", "Remise de diplômes", "Séminaire", "Événement sportif", "Autre"];

const Actualites = () => {
  const [activeType, setActiveType] = useState("Tous");
  const [searchTerm, setSearchTerm] = useState('');
  const [showPastEvents, setShowPastEvents] = useState(false);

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
        .order('date_evenement', { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  // Filter upcoming JPO dates
  const upcomingJpoDates = useMemo(() => {
    return jpoDates?.filter(jpo => {
      const eventDate = new Date(jpo.date_evenement);
      return (isFuture(eventDate) || eventDate.toDateString() === new Date().toDateString()) && jpo.event_type === 'jpo';
    }) || [];
  }, [jpoDates]);

  // Filter upcoming reunion info dates
  const upcomingReunionDates = useMemo(() => {
    return jpoDates?.filter(jpo => {
      const eventDate = new Date(jpo.date_evenement);
      return (isFuture(eventDate) || eventDate.toDateString() === new Date().toDateString()) && jpo.event_type === 'reunion_info';
    }) || [];
  }, [jpoDates]);

  // Filter past JPO/reunion dates
  const pastJpoDates = useMemo(() => {
    return jpoDates?.filter(jpo => {
      const eventDate = new Date(jpo.date_evenement);
      return isPast(eventDate) && eventDate.toDateString() !== new Date().toDateString();
    }).sort((a, b) => new Date(b.date_evenement).getTime() - new Date(a.date_evenement).getTime()) || [];
  }, [jpoDates]);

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

  // Filter events by type and search term
  const filteredEvenements = evenements?.filter(event => {
    const matchesType = activeType === "Tous" || event.type_evenement === activeType;
    const matchesSearch = event.titre.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (event.resume && event.resume.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesType && matchesSearch;
  });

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

      {/* Upcoming JPO Section */}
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
                  className="bg-white rounded-xl overflow-hidden shadow-lg hover:shadow-xl transition-shadow"
                >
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

                    <Link to="/portes-ouvertes">
                      <Button className="w-full" variant="default">
                        S'inscrire
                        <ArrowRight className="w-4 h-4 ml-2" />
                      </Button>
                    </Link>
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

      {/* Upcoming Reunion Info Section */}
      {upcomingReunionDates.length > 0 && (
        <section className="py-12 bg-section-light-bg border-y border-border">
          <div className="container mx-auto px-6">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-2xl md:text-3xl font-serif font-bold text-navy-deep mb-2">
                  Réunions d'information
                </h2>
                <p className="text-gray-600">
                  Format hybride : en présentiel et retransmission en ligne
                </p>
              </div>
              <Users className="w-12 h-12 text-primary hidden md:block" />
            </div>

            {/* Info banner */}
            <div className="bg-primary/10 border border-primary/20 rounded-xl p-4 mb-8">
              <p className="text-sm text-navy-deep">
                <strong>Format allégé et hybride</strong> — Durée : environ 1 heure. Moins de professeurs et d'étudiants présents qu'aux JPO, mais idéal pour une première prise de contact ou des questions rapides. <strong>Retransmission en ligne</strong> pour ceux qui ne peuvent pas se déplacer.
              </p>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {upcomingReunionDates.map((reunion, index) => (
                <motion.div
                  key={reunion.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="bg-white rounded-xl overflow-hidden shadow-md hover:shadow-lg transition-shadow border border-border"
                >
                  <div className="aspect-[16/9] overflow-hidden">
                    <img 
                      src={reunionInformation} 
                      alt="Réunion d'information WeiD"
                      className="w-full h-full object-cover object-[center_30%]"
                    />
                  </div>
                  <div className="p-6">
                    <div className="flex items-center gap-2 mb-3">
                      <span className="text-xs font-medium text-white bg-navy-deep px-2 py-1 rounded-full">
                        Réunion d'information
                      </span>
                      <span className="text-xs font-medium text-primary bg-primary/10 px-2 py-1 rounded-full">
                        Hybride
                      </span>
                    </div>
                    
                    <h3 className="text-xl font-semibold text-navy-deep mb-4">
                      {format(new Date(reunion.date_evenement), 'EEEE d MMMM yyyy', { locale: fr })}
                    </h3>
                    
                    <div className="space-y-2 mb-4">
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Clock className="w-4 h-4 text-primary" />
                        <span>{reunion.heure_debut} - {reunion.heure_fin}</span>
                      </div>
                      <div className="flex items-start gap-2 text-sm text-gray-600">
                        <MapPin className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                        <span>{reunion.lieu}</span>
                      </div>
                    </div>

                    <Link to="/portes-ouvertes">
                      <Button className="w-full" variant="default">
                        S'inscrire
                        <ArrowRight className="w-4 h-4 ml-2" />
                      </Button>
                    </Link>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Search and Filters */}
      <section className="py-8 border-b border-gray-200 bg-section-light-bg">
        <div className="container mx-auto px-6">
          <h2 className="text-xl font-semibold text-center mb-6">Autres événements</h2>
          
          {/* Search */}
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
          
          {/* Type filters */}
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
      </section>

      {/* Events Grid */}
      <section className="py-16 bg-background relative overflow-hidden">
        <div className="absolute inset-0">
          <img 
            src={etudiantsClasseHero}
            alt="" 
            className="w-full h-full object-cover opacity-5"
          />
        </div>
        
        <div className="container mx-auto px-6 relative z-10">
          {isLoading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="bg-card rounded-xl overflow-hidden border border-border animate-pulse">
                  <div className="aspect-video bg-muted" />
                  <div className="p-6 space-y-3">
                    <div className="flex gap-2">
                      <div className="h-5 w-16 bg-muted rounded" />
                      <div className="h-5 w-24 bg-muted rounded" />
                    </div>
                    <div className="h-6 bg-muted rounded w-3/4" />
                    <div className="h-4 bg-muted rounded" />
                    <div className="h-4 bg-muted rounded w-2/3" />
                  </div>
                </div>
              ))}
            </div>
          ) : filteredEvenements && filteredEvenements.length > 0 ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredEvenements.map((event, index) => (
                <motion.article
                  key={event.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.1 }}
                  className="group bg-card rounded-xl overflow-hidden border border-border hover:border-primary/50 transition-all duration-300"
                >
                  <div className="aspect-video overflow-hidden bg-muted">
                    {event.photo ? (
                      <img
                        src={event.photo}
                        alt={event.titre}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-primary/10 text-primary">
                        <Calendar className="w-12 h-12" />
                      </div>
                    )}
                  </div>
                  <div className="p-6">
                    <div className="flex items-center gap-3 mb-3 flex-wrap">
                      <span className="text-xs font-medium text-primary bg-primary/10 px-2 py-1 rounded">
                        {event.type_evenement}
                      </span>
                      {event.date_evenement && (
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                          <Calendar size={12} />
                          {format(new Date(event.date_evenement), 'd MMMM yyyy', { locale: fr })}
                        </span>
                      )}
                    </div>
                    <h3 className="text-lg font-semibold text-foreground mb-2 group-hover:text-primary transition-colors line-clamp-2">
                      {event.titre}
                    </h3>
                    {event.resume && (
                      <p className="text-sm text-muted-foreground mb-4 line-clamp-3">
                        {event.resume}
                      </p>
                    )}
                  </div>
                </motion.article>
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
                  : "Aucun événement publié pour le moment"
                }
              </p>
              <p className="text-muted-foreground mt-2">
                Consultez nos prochaines Journées Portes Ouvertes ci-dessus !
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Past Events Section */}
      {pastJpoDates.length > 0 && (
        <section className="py-12 bg-section-light-bg border-t border-border">
          <div className="container mx-auto px-6">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-4">
                <History className="w-8 h-8 text-muted-foreground" />
                <div>
                  <h2 className="text-2xl font-serif font-bold text-section-light-fg">
                    Événements passés
                  </h2>
                  <p className="text-muted-foreground text-sm">
                    Retrouvez nos événements précédents
                  </p>
                </div>
              </div>
              <Button 
                variant="outline" 
                onClick={() => setShowPastEvents(!showPastEvents)}
                className="shrink-0"
              >
                {showPastEvents ? 'Masquer' : 'Afficher'}
                <ArrowRight className={`w-4 h-4 ml-2 transition-transform ${showPastEvents ? 'rotate-90' : ''}`} />
              </Button>
            </div>

            {showPastEvents && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3 }}
              >
                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {pastJpoDates.map((event, index) => (
                    <motion.div
                      key={event.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: index * 0.05 }}
                      className="bg-white/80 rounded-lg p-4 border border-border"
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                          event.event_type === 'jpo' 
                            ? 'bg-primary/10 text-primary' 
                            : event.event_type === 'reunion_info'
                            ? 'bg-navy-deep/10 text-navy-deep'
                            : 'bg-muted text-muted-foreground'
                        }`}>
                          {getEventTypeLabel(event.event_type)}
                        </span>
                      </div>
                      <p className="font-medium text-section-light-fg">
                        {format(new Date(event.date_evenement), 'd MMMM yyyy', { locale: fr })}
                      </p>
                      <p className="text-sm text-muted-foreground mt-1">
                        {event.heure_debut} - {event.heure_fin}
                      </p>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}
          </div>
        </section>
      )}

      <Footer />
    </main>
  );
};

export default Actualites;