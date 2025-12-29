import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { motion } from 'framer-motion';
import { Calendar, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import campusWorking1 from '@/assets/campus-working-1.jpg';

const articles = [
  {
    id: 1,
    title: "7 techniques pour concilier études et sport de haut niveau",
    excerpt: "Concilier études et sport de haut niveau n'est pas toujours une chose aisée. Chez WeiD School Talents, nos étudiants sportifs de haut niveau doivent être...",
    date: "21 février 2025",
    category: "Orientation",
    image: "https://images.unsplash.com/photo-1461896836934- voices?w=600&h=400&fit=crop"
  },
  {
    id: 2,
    title: "Les Concours Blancs : comment bien s'y préparer ?",
    excerpt: "Comment bien réviser les concours blancs en classe préparatoire ECG ? Les concours blancs sont une étape clé pour évaluer vos connaissances...",
    date: "26 novembre 2024",
    category: "Articles pédagogiques",
    image: "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=600&h=400&fit=crop"
  },
  {
    id: 3,
    title: "Inflation, productivité, pouvoir d'achat",
    excerpt: "Le pouvoir d'achat et le « coût de la vie » sont souvent mobilisés par les partis pour promettre, par les syndicats ou...",
    date: "24 octobre 2023",
    category: "Articles pédagogiques",
    image: "https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=600&h=400&fit=crop"
  },
  {
    id: 4,
    title: "Les plus mauvaises raisons de ne pas faire une prépa ECG",
    excerpt: "Découvrez pourquoi certaines idées reçues sur la prépa ECG sont infondées et comment cette formation peut être un tremplin vers l'excellence...",
    date: "31 août 2022",
    category: "Orientation",
    image: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=600&h=400&fit=crop"
  },
];

const categories = ["Tous", "Actualités", "Articles pédagogiques", "Orientation"];

const Blog = () => {
  return (
    <main className="min-h-screen bg-background">
      <Navbar />
      
      {/* Hero Section - Navy Blue */}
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
              Actualités & Articles
            </h1>
            <p className="text-lg text-muted-foreground">
              Retrouvez tous les articles écrits par nos professeurs : tant à destination des étudiants de prépa, des lycéens curieux, que de ceux qui aiment encore à s'interroger.
            </p>
          </motion.div>
        </div>
      </section>

      {/* Categories - Beige */}
      <section className="py-8 border-b border-gray-200 bg-section-light-bg">
        <div className="container mx-auto px-6">
          <div className="flex flex-wrap gap-3 justify-center">
            {categories.map((category) => (
              <button
                key={category}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                  category === "Tous"
                    ? "bg-primary text-primary-foreground"
                    : "bg-white text-gray-600 hover:bg-primary/10 hover:text-primary border border-gray-200"
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Articles Grid - Navy Blue with background photo */}
      <section className="py-16 bg-background relative overflow-hidden">
        <div className="absolute inset-0">
          <img 
            src={campusWorking1} 
            alt="" 
            className="w-full h-full object-cover opacity-5"
          />
        </div>
        
        <div className="container mx-auto px-6 relative z-10">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {articles.map((article, index) => (
              <motion.article
                key={article.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="group bg-card rounded-xl overflow-hidden border border-border hover:border-primary/50 transition-all duration-300"
              >
                <div className="aspect-video overflow-hidden">
                  <img
                    src={article.image}
                    alt={article.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-6">
                  <div className="flex items-center gap-3 mb-3">
                    <span className="text-xs font-medium text-primary bg-primary/10 px-2 py-1 rounded">
                      {article.category}
                    </span>
                    <span className="text-xs text-muted-foreground flex items-center gap-1">
                      <Calendar size={12} />
                      {article.date}
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold text-foreground mb-2 group-hover:text-primary transition-colors line-clamp-2">
                    {article.title}
                  </h3>
                  <p className="text-sm text-muted-foreground mb-4 line-clamp-3">
                    {article.excerpt}
                  </p>
                  <Link
                    to={`/blog/${article.id}`}
                    className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:gap-3 transition-all"
                  >
                    Lire la suite
                    <ArrowRight size={16} />
                  </Link>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
};

export default Blog;
