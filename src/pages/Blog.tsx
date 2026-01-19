import { useState, useMemo } from 'react';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { motion } from 'framer-motion';
import { Calendar, ArrowRight, Search, GraduationCap, FlaskConical, Music, BookOpen, Lightbulb } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Input } from '@/components/ui/input';
import campusWorking1 from '@/assets/campus-working-1.jpg';

// Blog categories with icons and colors
const BLOG_CATEGORIES = [
  { 
    id: "Tous", 
    label: "Tous les articles", 
    icon: BookOpen,
    color: "bg-gray-100 text-gray-700 border-gray-200"
  },
  { 
    id: "Prépa ECG", 
    label: "Prépa ECG", 
    icon: GraduationCap,
    color: "bg-blue-50 text-blue-700 border-blue-200"
  },
  { 
    id: "Prépa Scientifique", 
    label: "Prépa Scientifique", 
    icon: FlaskConical,
    color: "bg-purple-50 text-purple-700 border-purple-200"
  },
  { 
    id: "School Talents", 
    label: "School Talents", 
    icon: Music,
    color: "bg-orange-50 text-orange-700 border-orange-200"
  },
  { 
    id: "Méthodologie", 
    label: "Méthodologie", 
    icon: BookOpen,
    color: "bg-green-50 text-green-700 border-green-200"
  },
  { 
    id: "Culture & Réflexion", 
    label: "Culture & Réflexion", 
    icon: Lightbulb,
    color: "bg-amber-50 text-amber-700 border-amber-200"
  },
];

const Blog = () => {
  const [activeCategory, setActiveCategory] = useState("Tous");
  const [searchTerm, setSearchTerm] = useState('');

  const { data: articles, isLoading } = useQuery({
    queryKey: ['blog-posts'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('blog_posts')
        .select('*')
        .eq('status', 'published')
        .order('published_at', { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  // Count articles per category
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { "Tous": articles?.length || 0 };
    
    BLOG_CATEGORIES.forEach(cat => {
      if (cat.id !== "Tous") {
        counts[cat.id] = articles?.filter(a => a.tags?.includes(cat.id)).length || 0;
      }
    });
    
    return counts;
  }, [articles]);

  // Filter articles by category and search term
  const filteredArticles = useMemo(() => {
    return articles?.filter(article => {
      const matchesCategory = activeCategory === "Tous" || 
        (article.tags && article.tags.includes(activeCategory));
      const matchesSearch = article.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (article.excerpt && article.excerpt.toLowerCase().includes(searchTerm.toLowerCase()));
      return matchesCategory && matchesSearch;
    });
  }, [articles, activeCategory, searchTerm]);

  // Get category info for display
  const getCategoryInfo = (categoryId: string) => {
    return BLOG_CATEGORIES.find(c => c.id === categoryId) || BLOG_CATEGORIES[0];
  };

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
              Articles & Blog
            </h1>
            <p className="text-lg text-muted-foreground">
              Retrouvez tous les articles écrits par nos professeurs : à destination des étudiants de prépa, des lycéens curieux, et de ceux qui aiment encore s'interroger.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Search and Categories */}
      <section className="py-8 border-b border-gray-200 bg-section-light-bg sticky top-[var(--jpo-banner-offset,0px)] z-30">
        <div className="container mx-auto px-6">
          {/* Search */}
          <div className="max-w-md mx-auto mb-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Rechercher un article..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 bg-white"
              />
            </div>
          </div>
          
          {/* Categories with icons and counts */}
          <div className="flex flex-wrap gap-2 justify-center">
            {BLOG_CATEGORIES.map((category) => {
              const Icon = category.icon;
              const count = categoryCounts[category.id] || 0;
              const isActive = category.id === activeCategory;
              
              return (
                <button
                  key={category.id}
                  onClick={() => setActiveCategory(category.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 border ${
                    isActive
                      ? "bg-navy-deep text-white border-navy-deep shadow-md"
                      : `${category.color} hover:shadow-sm`
                  }`}
                >
                  <Icon size={16} />
                  <span>{category.label}</span>
                  <span className={`text-xs px-1.5 py-0.5 rounded-full ${
                    isActive ? "bg-white/20" : "bg-white/80"
                  }`}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Articles Grid */}
      <section className="py-16 bg-background relative overflow-hidden">
        <div className="absolute inset-0">
          <img 
            src={campusWorking1} 
            alt="" 
            className="w-full h-full object-cover opacity-5"
          />
        </div>
        
        <div className="container mx-auto px-6 relative z-10">
          {/* Results count */}
          {!isLoading && filteredArticles && (
            <div className="mb-8 text-center">
              <p className="text-muted-foreground">
                {filteredArticles.length} article{filteredArticles.length > 1 ? 's' : ''} 
                {activeCategory !== "Tous" && ` dans "${activeCategory}"`}
                {searchTerm && ` pour "${searchTerm}"`}
              </p>
            </div>
          )}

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
          ) : filteredArticles && filteredArticles.length > 0 ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredArticles.map((article, index) => {
                const categoryInfo = getCategoryInfo(article.tags?.[0] || "Tous");
                
                return (
                  <motion.article
                    key={article.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: Math.min(index * 0.05, 0.3) }}
                  >
                    <Link
                      to={`/blog/${article.slug}`}
                      className="group block bg-card rounded-xl overflow-hidden border border-border hover:border-primary/50 transition-all duration-300 h-full cursor-pointer shadow-sm hover:shadow-md"
                    >
                      <div className="aspect-video overflow-hidden bg-muted">
                        {article.featured_image ? (
                          <img
                            src={article.featured_image}
                            alt={article.title}
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-navy-deep/10 to-primary/10">
                            <span className="text-5xl font-serif text-navy-deep/30">{article.title.charAt(0)}</span>
                          </div>
                        )}
                      </div>
                      <div className="p-6">
                        <div className="flex items-center gap-3 mb-3 flex-wrap">
                          {article.tags && article.tags[0] && (
                            <span className={`text-xs font-medium px-2 py-1 rounded-full border ${categoryInfo.color}`}>
                              {article.tags[0]}
                            </span>
                          )}
                          {article.published_at && (
                            <span className="text-xs text-muted-foreground flex items-center gap-1">
                              <Calendar size={12} />
                              {new Date(article.published_at).toLocaleDateString('fr-FR', {
                                day: 'numeric',
                                month: 'long',
                                year: 'numeric',
                              })}
                            </span>
                          )}
                        </div>
                        <h3 className="text-lg font-semibold text-foreground mb-2 group-hover:text-primary transition-colors line-clamp-2">
                          {article.title}
                        </h3>
                        {article.excerpt && (
                          <p className="text-sm text-muted-foreground mb-4 line-clamp-3">
                            {article.excerpt}
                          </p>
                        )}
                        <span className="inline-flex items-center gap-2 text-sm font-medium text-primary group-hover:gap-3 transition-all">
                          Lire la suite
                          <ArrowRight size={16} />
                        </span>
                      </div>
                    </Link>
                  </motion.article>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-muted-foreground text-lg">
                {searchTerm 
                  ? `Aucun article trouvé pour "${searchTerm}"`
                  : "Aucun article publié pour le moment"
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

export default Blog;