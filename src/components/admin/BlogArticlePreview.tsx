import { Badge } from '@/components/ui/badge';
import { Calendar, Clock } from 'lucide-react';
import BlogCTA from '@/components/BlogCTA';
import { FORMATION_TAGS } from './FormationTagsSelect';

interface BlogArticlePreviewProps {
  formData: {
    title: string;
    excerpt: string;
    content: string;
    featured_image: string;
    tags: string[];
    formation_tags: string[];
    status: string;
  };
  readingTime: number;
}

const BlogArticlePreview = ({ formData, readingTime }: BlogArticlePreviewProps) => {
  // Render markdown content to HTML
  const renderContent = (content: string) => {
    if (!content.trim()) {
      return (
        <p className="text-muted-foreground italic">
          Le contenu de l'article apparaîtra ici...
        </p>
      );
    }

    let html = content
      // Escape HTML
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      // Images - MUST be processed BEFORE links (because ![text](url) contains [text](url))
      .replace(/!\[([^\]]*)\]\(([^)]+)\)/g, '<figure class="my-8"><img src="$2" alt="$1" class="rounded-xl w-full shadow-lg" /><figcaption class="text-center text-sm text-muted-foreground mt-3">$1</figcaption></figure>')
      // Headers
      .replace(/^### (.+)$/gm, '<h3 class="text-xl font-semibold mt-8 mb-4 font-serif text-foreground">$1</h3>')
      .replace(/^## (.+)$/gm, '<h2 class="text-2xl font-semibold mt-10 mb-5 font-serif text-foreground">$1</h2>')
      .replace(/^# (.+)$/gm, '<h1 class="text-3xl font-bold mt-12 mb-6 font-serif text-foreground">$1</h1>')
      // Bold and italic
      .replace(/\*\*\*(.+?)\*\*\*/g, '<strong><em>$1</em></strong>')
      .replace(/\*\*(.+?)\*\*/g, '<strong class="text-foreground">$1</strong>')
      .replace(/\*(.+?)\*/g, '<em>$1</em>')
      // Code
      .replace(/`(.+?)`/g, '<code class="bg-muted px-1.5 py-0.5 rounded text-sm font-mono">$1</code>')
      // Links
      .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" class="text-primary underline hover:no-underline" target="_blank">$1</a>')
      // Blockquotes - with special styling for highlighted quotes
      .replace(/^&gt; \*\*💡 (.+?)\*\*$/gm, '<div class="border-l-4 border-primary bg-primary/10 pl-6 py-4 my-6 rounded-r-xl"><span class="text-xl">💡</span> <strong class="text-foreground text-lg">$1</strong></div>')
      .replace(/^&gt; (.+)$/gm, '<blockquote class="border-l-4 border-primary/50 pl-6 italic my-6 text-lg text-muted-foreground">$1</blockquote>')
      // Unordered lists
      .replace(/^- (.+)$/gm, '<li class="ml-6 list-disc text-foreground/80 leading-relaxed">$1</li>')
      // Ordered lists
      .replace(/^\d+\. (.+)$/gm, '<li class="ml-6 list-decimal text-foreground/80 leading-relaxed">$1</li>')
      // Tables
      .replace(/\|(.+)\|/g, (match, content) => {
        const cells = content.split('|').map((cell: string) => cell.trim());
        if (cells.every((cell: string) => /^-+$/.test(cell))) {
          return '';
        }
        const cellsHtml = cells.map((cell: string) => `<td class="border border-border px-4 py-3">${cell}</td>`).join('');
        return `<tr>${cellsHtml}</tr>`;
      })
      // Paragraphs
      .replace(/\n\n/g, '</p><p class="my-4 text-foreground/80 leading-relaxed text-lg">')
      .replace(/\n/g, '<br />');

    // Wrap in paragraph
    html = `<p class="my-4 text-foreground/80 leading-relaxed text-lg">${html}</p>`;

    // Clean up empty elements
    html = html.replace(/<p class="my-4 text-foreground\/80 leading-relaxed text-lg"><\/p>/g, '');
    html = html.replace(/<p class="my-4 text-foreground\/80 leading-relaxed text-lg"><br \/>/g, '<p class="my-4 text-foreground/80 leading-relaxed text-lg">');

    // Wrap tables
    html = html.replace(/(<tr>.*?<\/tr>)+/gs, '<table class="w-full border-collapse my-6 text-base">$&</table>');

    // Wrap consecutive list items
    html = html.replace(/(<li class="ml-6 list-disc[^>]*>.*?<\/li>\s*)+/gs, '<ul class="my-4 space-y-2">$&</ul>');
    html = html.replace(/(<li class="ml-6 list-decimal[^>]*>.*?<\/li>\s*)+/gs, '<ol class="my-4 space-y-2">$&</ol>');

    return (
      <div 
        className="prose prose-lg max-w-none"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  };

  const getFormationTagLabels = (tags: string[]) => {
    return tags
      .map(tag => FORMATION_TAGS.find(ft => ft.value === tag)?.label)
      .filter(Boolean);
  };

  return (
    <div className="bg-background rounded-xl overflow-hidden">
      {/* Article header simulation */}
      <div className="max-w-3xl mx-auto p-6">
        {/* Tags */}
        {formData.tags && formData.tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-4">
            {formData.tags.map((tag: string) => (
              <Badge key={tag} variant="secondary">
                {tag}
              </Badge>
            ))}
          </div>
        )}

        {/* Title */}
        <h1 className="text-3xl md:text-4xl font-serif font-bold text-foreground mb-4">
          {formData.title || "Titre de l'article"}
        </h1>

        {/* Meta info */}
        <div className="flex flex-wrap items-center gap-4 text-muted-foreground mb-8">
          <span className="flex items-center gap-1.5">
            <Calendar size={16} />
            {new Date().toLocaleDateString('fr-FR', {
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            })}
          </span>
          <span className="flex items-center gap-1.5">
            <Clock size={16} />
            {readingTime} min de lecture
          </span>
        </div>

        {/* Featured image */}
        {formData.featured_image ? (
          <div className="aspect-video rounded-xl overflow-hidden mb-8 bg-muted">
            <img
              src={formData.featured_image}
              alt={formData.title}
              className="w-full h-full object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).src = '/placeholder.svg';
              }}
            />
          </div>
        ) : (
          <div className="aspect-video rounded-xl mb-8 bg-[hsl(220,20%,20%)] flex items-center justify-center text-muted-foreground">
            <span className="text-sm">Image mise en avant</span>
          </div>
        )}

        {/* Excerpt */}
        {formData.excerpt && (
          <p className="text-xl text-muted-foreground mb-8 font-medium leading-relaxed border-l-4 border-primary pl-6">
            {formData.excerpt}
          </p>
        )}

        {/* Content */}
        <div className="mb-12">
          {renderContent(formData.content)}
        </div>

        {/* CTAs based on formation tags */}
        {formData.formation_tags && formData.formation_tags.length > 0 && (
          <div className="mt-12 pt-8 border-t border-border">
            <h4 className="text-sm font-medium text-muted-foreground mb-4 uppercase tracking-wide">
              Appels à l'action affichés
            </h4>
            <BlogCTA formationTags={formData.formation_tags} />
          </div>
        )}

        {/* Formation tags indicator */}
        {formData.formation_tags && formData.formation_tags.length > 0 && (
          <div className="mt-6 p-4 bg-[hsl(220,20%,16%)] rounded-lg">
            <p className="text-xs text-muted-foreground">
              <strong>Formations associées :</strong>{' '}
              {getFormationTagLabels(formData.formation_tags).join(', ')}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default BlogArticlePreview;
