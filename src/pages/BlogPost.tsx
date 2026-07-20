import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { supabase } from '@/integrations/supabase/client';
import { motion } from 'framer-motion';
import { Calendar, Clock, ArrowLeft, Share2, Facebook, Linkedin, Twitter } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import BlogCTA from '@/components/BlogCTA';
import BlogBrochureBanner from '@/components/BlogBrochureBanner';
import { markdownToHtml } from '@/lib/markdownToHtml';
import blogDefaultImage from '@/assets/blog-default-image.jpg';
import SchemaJsonLd from '@/components/SchemaJsonLd';
import { generateArticleSchema, generateFAQSchema, generateBreadcrumbSchema, extractFAQFromContent } from '@/lib/schemas';
import { useMemo, useEffect, useRef } from 'react';
import { useDocumentHead } from '@/hooks/useDocumentHead';

const BlogPost = () => {
  const { slug } = useParams<{ slug: string }>();

  const { data: post, isLoading, error } = useQuery({
    queryKey: ['blog-post', slug],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('blog_posts')
        .select('*')
        .eq('slug', slug)
        .eq('status', 'published')
        .single();

      if (error) throw error;
      return data;
    },
    enabled: !!slug,
  });

  // Record an article view (own analytics, complements the GA4-based rankings).
  // Mirrors the landing-page tracking; fires once per load, not consent-gated.
  const viewTracked = useRef(false);
  useEffect(() => {
    if (post && slug && !viewTracked.current) {
      viewTracked.current = true;
      supabase
        .from('analytics_events')
        .insert({
          event_type: 'blog_post_view',
          page_path: `/blog/${slug}`,
          metadata: { slug, post_id: post.id, post_title: post.title },
          referrer: document.referrer || null,
          user_agent: navigator.userAgent || null,
        })
        .then(() => {});
    }
  }, [post, slug]);

  // Fetch related posts
  const { data: relatedPosts } = useQuery({
    queryKey: ['related-posts', post?.id, post?.tags],
    queryFn: async () => {
      if (!post) return [];
      const { data, error } = await supabase
        .from('blog_posts')
        .select('id, title, slug, excerpt, featured_image, published_at')
        .eq('status', 'published')
        .neq('id', post.id)
        .limit(3);

      if (error) throw error;
      return data;
    },
    enabled: !!post,
  });

  // Calculate reading time
  const readingTime = post?.content
    ? Math.ceil(post.content.trim().split(/\s+/).length / 200)
    : 0;

  // Share URLs
  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';
  const shareTitle = post?.title || '';
  const shareLinks = {
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`,
    twitter: `https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(shareTitle)}`,
    linkedin: `https://www.linkedin.com/shareArticle?mini=true&url=${encodeURIComponent(shareUrl)}&title=${encodeURIComponent(shareTitle)}`,
  };

  // Generate Schema.org structured data
  const articleSchema = useMemo(() => {
    if (!post) return null;
    return generateArticleSchema(post);
  }, [post]);

  const faqSchema = useMemo(() => {
    if (!post?.content) return null;
    const faqItems = extractFAQFromContent(post.content);
    return faqItems.length > 0 ? generateFAQSchema(faqItems) : null;
  }, [post?.content]);

  const breadcrumbSchema = useMemo(() => {
    if (!post) return null;
    return generateBreadcrumbSchema([
      { name: 'Accueil', url: 'https://weid.education' },
      { name: 'Blog', url: 'https://weid.education/blog' },
      { name: post.title, url: `https://weid.education/blog/${post.slug}` }
    ]);
  }, [post]);

  useDocumentHead({
    title: post?.meta_title || (post?.title ? post.title + ' | WeiD Education, prépa privée' : 'Blog | WeiD Education, prépa privée'),
    description: post?.meta_description || post?.excerpt || "Découvrez nos articles sur les classes préparatoires et l'orientation post-bac.",
    canonicalUrl: 'https://weid.education/blog/' + (post?.slug || ''),
    ogImage: post?.featured_image || undefined,
    ogType: 'article',
  });

  if (isLoading) {
    return (
      <main className="min-h-screen bg-background">
        <Navbar />
        <div className="pt-32 pb-16">
          <div className="container mx-auto px-6">
            <div className="max-w-3xl mx-auto">
              <div className="animate-pulse space-y-4">
                <div className="h-8 bg-muted rounded w-3/4" />
                <div className="h-4 bg-muted rounded w-1/4" />
                <div className="aspect-video bg-muted rounded-xl" />
                <div className="space-y-2">
                  <div className="h-4 bg-muted rounded" />
                  <div className="h-4 bg-muted rounded" />
                  <div className="h-4 bg-muted rounded w-2/3" />
                </div>
              </div>
            </div>
          </div>
        </div>
        <Footer />
      </main>
    );
  }

  if (error || !post) {
    return (
      <main className="min-h-screen bg-background">
        <Navbar />
        <div className="pt-32 pb-16">
          <div className="container mx-auto px-6 text-center">
            <h1 className="text-3xl font-serif font-bold text-foreground mb-4">
              Article non trouvé
            </h1>
            <p className="text-muted-foreground mb-8">
              L'article que vous recherchez n'existe pas ou a été supprimé.
            </p>
            <Button asChild>
              <Link to="/blog">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Retour au blog
              </Link>
            </Button>
          </div>
        </div>
        <Footer />
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-background">
      <Navbar />

      {/* Schema.org JSON-LD Structured Data */}
      {articleSchema && <SchemaJsonLd schema={articleSchema} />}
      {faqSchema && <SchemaJsonLd schema={faqSchema} />}
      {breadcrumbSchema && <SchemaJsonLd schema={breadcrumbSchema} />}

      {/* Hero with featured image */}
      <section className="pt-24 pb-8">
        <div className="container mx-auto px-6">
          <div className="max-w-4xl mx-auto">
            {/* Back link */}
            <Link
              to="/blog"
              className="inline-flex items-center text-muted-foreground hover:text-primary transition-colors mb-6"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Retour aux articles
            </Link>

            <motion.article
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              {/* Brochure CTA Banner */}
              <BlogBrochureBanner formationTags={post.formation_tags || []} />

              {/* Tags */}
              {post.tags && post.tags.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-4">
                  {post.tags.map((tag: string) => (
                    <Badge key={tag} variant="secondary">
                      {tag}
                    </Badge>
                  ))}
                </div>
              )}

              {/* Title */}
              <h1 className="text-3xl md:text-4xl lg:text-5xl font-serif font-bold text-foreground mb-4">
                {post.title}
              </h1>

              {/* Meta info */}
              <div className="flex flex-wrap items-center gap-4 text-muted-foreground mb-8">
                {post.published_at && (
                  <span className="flex items-center gap-1">
                    <Calendar size={16} />
                    {new Date(post.published_at).toLocaleDateString('fr-FR', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                    })}
                  </span>
                )}
                <span className="flex items-center gap-1">
                  <Clock size={16} />
                  {readingTime} min de lecture
                </span>
              </div>

              {/* Featured image */}
              {post.featured_image && (
                <div className="aspect-video rounded-xl overflow-hidden mb-8">
                  <img
                    src={post.featured_image}
                    alt={post.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              {/* Excerpt */}
              {post.excerpt && (
                <p className="text-lg text-muted-foreground mb-8 font-medium leading-relaxed">
                  {post.excerpt}
                </p>
              )}

              {/* Content */}
              <div
                className="prose prose-lg max-w-none dark:prose-invert
                  prose-headings:font-serif prose-headings:text-foreground
                  prose-p:text-foreground/80 prose-li:text-foreground/80
                  prose-strong:text-foreground prose-a:text-primary
                  prose-img:rounded-xl prose-img:shadow-lg
                  prose-blockquote:border-primary/50 prose-blockquote:text-muted-foreground"
                dangerouslySetInnerHTML={{ __html: markdownToHtml(post.content || '') }}
              />

              {/* Share buttons */}
              <div className="flex items-center gap-4 mt-12 pt-8 border-t border-border">
                <span className="text-sm text-muted-foreground flex items-center gap-2">
                  <Share2 size={16} />
                  Partager
                </span>
                <a
                  href={shareLinks.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 rounded-full bg-muted hover:bg-primary/10 transition-colors"
                >
                  <Facebook size={18} className="text-foreground" />
                </a>
                <a
                  href={shareLinks.twitter}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 rounded-full bg-muted hover:bg-primary/10 transition-colors"
                >
                  <Twitter size={18} className="text-foreground" />
                </a>
                <a
                  href={shareLinks.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 rounded-full bg-muted hover:bg-primary/10 transition-colors"
                >
                  <Linkedin size={18} className="text-foreground" />
                </a>
              </div>

              {/* CTAs based on formation tags */}
              <div className="mt-12">
                <BlogCTA formationTags={post.formation_tags || []} />
              </div>
            </motion.article>
          </div>
        </div>
      </section>

      {/* Related posts */}
      {relatedPosts && relatedPosts.length > 0 && (
        <section className="py-16 bg-section-light-bg">
          <div className="container mx-auto px-6">
            <h2 className="text-2xl font-serif font-bold text-foreground mb-8 text-center">
              Articles suggérés
            </h2>
            <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
              {relatedPosts.map((relatedPost) => (
                <Link
                  key={relatedPost.id}
                  to={`/blog/${relatedPost.slug}`}
                  className="group bg-card rounded-xl overflow-hidden border border-border hover:border-primary/50 transition-all"
                >
                  <div className="aspect-video overflow-hidden">
                    <img
                      src={relatedPost.featured_image || blogDefaultImage}
                      alt={relatedPost.title}
                      className={`w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 ${!relatedPost.featured_image ? 'object-[center_65%]' : ''}`}
                    />
                  </div>
                  <div className="p-4">
                    <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors line-clamp-2">
                      {relatedPost.title}
                    </h3>
                    {relatedPost.excerpt && (
                      <p className="text-sm text-muted-foreground mt-2 line-clamp-2">
                        {relatedPost.excerpt}
                      </p>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <Footer />
    </main>
  );
};

export default BlogPost;
