import { Badge } from '@/components/ui/badge';
import { Calendar, Clock } from 'lucide-react';
import BlogCTA from '@/components/BlogCTA';
import { FORMATION_TAGS } from './FormationTagsSelect';
import { markdownToHtml } from '@/lib/markdownToHtml';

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
  // Render content using the same engine as the live blog page so the preview
  // matches exactly what visitors will see.
  const renderContent = (content: string) => {
    if (!content.trim()) {
      return (
        <p className="text-muted-foreground italic">
          Le contenu de l'article apparaîtra ici...
        </p>
      );
    }

    return (
      <div
        className="prose prose-lg max-w-none dark:prose-invert
          prose-headings:font-serif prose-headings:text-foreground
          prose-p:text-foreground/80 prose-li:text-foreground/80
          prose-strong:text-foreground prose-a:text-primary
          prose-img:rounded-xl prose-img:shadow-lg
          prose-blockquote:border-primary/50 prose-blockquote:text-muted-foreground"
        dangerouslySetInnerHTML={{ __html: markdownToHtml(content) }}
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
