import { useState } from 'react';
import { firecrawlApi } from '@/lib/api/firecrawl';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface ImportedArticle {
  title: string;
  slug: string;
  content: string;
  excerpt: string;
  meta_title: string;
  meta_description: string;
  featured_image: string | null;
  formation_tags: string[];
  status: 'draft' | 'published';
  sourceUrl: string;
}

export interface ImportProgress {
  current: number;
  total: number;
  currentUrl: string;
  status: 'idle' | 'scraping' | 'processing' | 'saving' | 'done' | 'error';
  error?: string;
}

export const useBlogImport = () => {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [progress, setProgress] = useState<ImportProgress>({
    current: 0,
    total: 0,
    currentUrl: '',
    status: 'idle'
  });
  const [importedArticles, setImportedArticles] = useState<ImportedArticle[]>([]);
  const [blogUrls, setBlogUrls] = useState<string[]>([]);

  // Extract slug from URL
  const extractSlugFromUrl = (url: string): string => {
    try {
      const urlObj = new URL(url);
      const pathParts = urlObj.pathname.split('/').filter(Boolean);
      // Get the last path segment as slug
      const slug = pathParts[pathParts.length - 1] || 'article';
      return slug.replace(/\.[^/.]+$/, ''); // Remove file extension if any
    } catch {
      return 'article-' + Date.now();
    }
  };

  // Extract excerpt from content (first 160 chars)
  const extractExcerpt = (content: string): string => {
    // Remove markdown formatting
    const plainText = content
      .replace(/#{1,6}\s/g, '')
      .replace(/\*\*|__/g, '')
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
      .replace(/!\[[^\]]*\]\([^)]+\)/g, '')
      .replace(/\n+/g, ' ')
      .trim();
    
    return plainText.substring(0, 160) + (plainText.length > 160 ? '...' : '');
  };

  // Parse scraped data into article format
  const parseScrapedData = (data: any, sourceUrl: string): ImportedArticle => {
    const metadata = data.metadata || {};
    const markdown = data.markdown || '';
    
    // Extract title from metadata or first h1
    let title = metadata.title || metadata.ogTitle || '';
    if (!title) {
      const h1Match = markdown.match(/^#\s+(.+)$/m);
      title = h1Match ? h1Match[1] : 'Article sans titre';
    }
    
    // Clean title (remove site name suffix)
    title = title.replace(/\s*[-|]\s*WeiD.*$/i, '').trim();
    
    return {
      title,
      slug: extractSlugFromUrl(sourceUrl),
      content: markdown,
      excerpt: metadata.description || metadata.ogDescription || extractExcerpt(markdown),
      meta_title: metadata.title || title,
      meta_description: metadata.description || metadata.ogDescription || '',
      featured_image: metadata.ogImage || null,
      formation_tags: [],
      status: 'draft',
      sourceUrl
    };
  };

  // Scrape a single URL
  const scrapeUrl = async (url: string): Promise<ImportedArticle | null> => {
    setProgress(prev => ({ ...prev, status: 'scraping', currentUrl: url }));
    
    const response = await firecrawlApi.scrape(url, {
      formats: ['markdown', 'html'],
      onlyMainContent: true
    });
    
    if (!response.success || !response.data) {
      throw new Error(response.error || 'Failed to scrape URL');
    }
    
    setProgress(prev => ({ ...prev, status: 'processing' }));
    return parseScrapedData(response.data, url);
  };

  // Map blog URLs from a site
  const mapBlogUrls = async (siteUrl: string): Promise<string[]> => {
    setIsLoading(true);
    setProgress({ current: 0, total: 0, currentUrl: siteUrl, status: 'scraping' });
    
    try {
      const response = await firecrawlApi.map(siteUrl, {
        search: 'blog',
        limit: 100
      });
      
      const responseData = response.data || response;
      const links = (responseData as any)?.links || [];
      
      if (!response.success || links.length === 0) {
        throw new Error(response.error || 'Failed to map blog URLs');
      }
      
      // Filter only blog URLs
      const filteredBlogUrls = links.filter((url: string) => 
        url.includes('/blog/') && !url.endsWith('/blog') && !url.endsWith('/blog/')
      );
      
      setBlogUrls(filteredBlogUrls);
      setProgress({ current: 0, total: blogUrls.length, currentUrl: '', status: 'done' });
      
      return blogUrls;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to map URLs';
      setProgress(prev => ({ ...prev, status: 'error', error: message }));
      toast({
        title: 'Erreur',
        description: message,
        variant: 'destructive'
      });
      return [];
    } finally {
      setIsLoading(false);
    }
  };

  // Import a single article
  const importSingleArticle = async (url: string): Promise<ImportedArticle | null> => {
    setIsLoading(true);
    setProgress({ current: 0, total: 1, currentUrl: url, status: 'scraping' });
    
    try {
      const article = await scrapeUrl(url);
      if (article) {
        setImportedArticles([article]);
        setProgress({ current: 1, total: 1, currentUrl: '', status: 'done' });
      }
      return article;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to import article';
      setProgress(prev => ({ ...prev, status: 'error', error: message }));
      toast({
        title: 'Erreur',
        description: message,
        variant: 'destructive'
      });
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  // Import multiple articles
  const importMultipleArticles = async (urls: string[]): Promise<ImportedArticle[]> => {
    setIsLoading(true);
    setProgress({ current: 0, total: urls.length, currentUrl: '', status: 'scraping' });
    
    const articles: ImportedArticle[] = [];
    
    for (let i = 0; i < urls.length; i++) {
      const url = urls[i];
      setProgress(prev => ({ ...prev, current: i, currentUrl: url }));
      
      try {
        const article = await scrapeUrl(url);
        if (article) {
          articles.push(article);
        }
      } catch (error) {
        console.error(`Failed to import ${url}:`, error);
        // Continue with other URLs
      }
      
      // Small delay to avoid rate limiting
      await new Promise(resolve => setTimeout(resolve, 500));
    }
    
    setImportedArticles(articles);
    setProgress({ current: urls.length, total: urls.length, currentUrl: '', status: 'done' });
    setIsLoading(false);
    
    return articles;
  };

  // Save article to database
  const saveArticleToDb = async (article: ImportedArticle): Promise<boolean> => {
    try {
      // Check for duplicate slug
      const { data: existing } = await supabase
        .from('blog_posts')
        .select('id')
        .eq('slug', article.slug)
        .maybeSingle();
      
      if (existing) {
        toast({
          title: 'Article existant',
          description: `Un article avec le slug "${article.slug}" existe déjà`,
          variant: 'destructive'
        });
        return false;
      }
      
      const { error } = await supabase
        .from('blog_posts')
        .insert({
          title: article.title,
          slug: article.slug,
          content: article.content,
          excerpt: article.excerpt,
          meta_title: article.meta_title,
          meta_description: article.meta_description,
          featured_image: article.featured_image,
          formation_tags: article.formation_tags.length > 0 ? article.formation_tags : null,
          status: article.status
        });
      
      if (error) throw error;
      
      toast({
        title: 'Article importé',
        description: `"${article.title}" a été ajouté à la base de données`
      });
      
      return true;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to save article';
      toast({
        title: 'Erreur',
        description: message,
        variant: 'destructive'
      });
      return false;
    }
  };

  // Save multiple articles
  const saveMultipleArticles = async (articles: ImportedArticle[]): Promise<number> => {
    let savedCount = 0;
    
    for (const article of articles) {
      const saved = await saveArticleToDb(article);
      if (saved) savedCount++;
    }
    
    return savedCount;
  };

  // Reset state
  const reset = () => {
    setIsLoading(false);
    setProgress({ current: 0, total: 0, currentUrl: '', status: 'idle' });
    setImportedArticles([]);
    setBlogUrls([]);
  };

  return {
    isLoading,
    progress,
    importedArticles,
    blogUrls,
    mapBlogUrls,
    importSingleArticle,
    importMultipleArticles,
    saveArticleToDb,
    saveMultipleArticles,
    setImportedArticles,
    reset
  };
};
