import { useState } from 'react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { motion } from 'framer-motion';
import { Calendar, MapPin, ArrowRight, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Input } from '@/components/ui/input';
import campusWorking1 from '@/assets/campus-working-1.jpg';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

const typeEvenements = ["Tous", "Conférence", "JPO", "Remise de diplômes", "Séminaire", "Événement sportif", "Autre"];

const Actualites = () => {
  const [activeType, setActiveType] = useState("Tous");
  const [searchTerm, setSearchTerm] = useState('');

  const { data: evenements, isLoading } = useQuery({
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

  // Filter events by type and search term
  const filteredEvenements = evenements?.filter(event => {
    const matchesType = activeType === "Tous" || event.type_evenement === activeType;
    const matchesSearch = event.titre.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (event.resume && event.resume.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesType && matchesSearch;
  });

  return (
    <main className="min-h-screen bg-background">
      <Navbar />
      
      {/* Hero Section */}
      <section className="pt-32 pb-16 bg-background relative overflow-hidden">
        <div className="absolute inset-0">
          <img src={campusWorking1} alt="" className="w-full h-full object-cover" />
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

      {/* Search and Filters */}
      <section className="py-8 border-b border-gray-200 bg-section-light-bg">
        <div className="container mx-auto px-6">
          {/* Search */}
          <div className="max-w-md mx-auto mb-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Rechercher un événement..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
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
                    ? "bg-primary text-primary-foreground"
                    : "bg-white text-gray-600 hover:bg-primary/10 hover:text-primary border border-gray-200"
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
            src={campusWorking1} 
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
              <p className="text-muted-foreground text-lg">
                {searchTerm 
                  ? `Aucun événement trouvé pour "${searchTerm}"`
                  : "Aucun événement publié pour le moment"
                }
              </p>
            </div>
          )}
        </div>
      </section>

      <Footer />
    </main>
  );
};

export default Actualites;