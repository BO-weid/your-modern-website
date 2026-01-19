import { useState, useRef, useCallback, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { 
  Bold, Italic, Heading1, Heading2, Heading3, 
  List, ListOrdered, Quote, Link2, Image, 
  Table, Code, Loader2, Columns, Maximize2, Quote as QuoteIcon,
  ListTree
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface MarkdownEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  splitView?: boolean;
}

const MarkdownEditor = ({ value, onChange, placeholder, splitView: initialSplitView = true }: MarkdownEditorProps) => {
  const [splitView, setSplitView] = useState(initialSplitView);
  const [isUploading, setIsUploading] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  // Insert text at cursor position - improved for headings
  const insertAtCursor = useCallback((before: string, after: string = '', placeholder: string = '', isBlockElement: boolean = false) => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = value.substring(start, end) || placeholder;
    
    // For block elements (headings, lists, quotes), handle line breaks intelligently
    let prefix = '';
    let suffix = '';
    
    if (isBlockElement) {
      // Check if we're at the start of a line
      const textBeforeCursor = value.substring(0, start);
      const lastNewlineIndex = textBeforeCursor.lastIndexOf('\n');
      const isAtLineStart = lastNewlineIndex === start - 1 || start === 0;
      const isEmptyLine = lastNewlineIndex === start - 1 && (lastNewlineIndex === -1 || textBeforeCursor[lastNewlineIndex - 1] === '\n');
      
      // Only add newline before if not at line start and there's content before
      if (!isAtLineStart && start > 0) {
        prefix = '\n';
        // Add extra newline if previous line has content
        if (!isEmptyLine && textBeforeCursor.trim().length > 0) {
          prefix = '\n\n';
        }
      }
      
      // Remove any trailing \n from the before string as we handle it ourselves
      before = before.replace(/^\n+/, '');
    }
    
    const newValue = 
      value.substring(0, start) + 
      prefix + before + selectedText + after + suffix +
      value.substring(end);
    
    onChange(newValue);

    // Set cursor position after insertion
    setTimeout(() => {
      textarea.focus();
      const newCursorPos = start + prefix.length + before.length + selectedText.length;
      textarea.setSelectionRange(newCursorPos, newCursorPos);
    }, 0);
  }, [value, onChange]);

  // Toolbar actions
  const toolbarActions = [
    { 
      icon: Bold, 
      label: 'Gras', 
      action: () => insertAtCursor('**', '**', 'texte en gras'),
      shortcut: 'Ctrl+B'
    },
    { 
      icon: Italic, 
      label: 'Italique', 
      action: () => insertAtCursor('*', '*', 'texte en italique'),
      shortcut: 'Ctrl+I'
    },
    { type: 'separator' as const },
    { 
      icon: Heading1, 
      label: 'Titre 1', 
      action: () => insertAtCursor('# ', '', 'Titre principal', true),
      shortcut: 'Ctrl+1'
    },
    { 
      icon: Heading2, 
      label: 'Titre 2', 
      action: () => insertAtCursor('## ', '', 'Sous-titre', true),
      shortcut: 'Ctrl+2'
    },
    { 
      icon: Heading3, 
      label: 'Titre 3', 
      action: () => insertAtCursor('### ', '', 'Section', true),
      shortcut: 'Ctrl+3'
    },
    { type: 'separator' as const },
    { 
      icon: List, 
      label: 'Liste à puces', 
      action: () => insertAtCursor('- ', '', 'Élément de liste', true),
      shortcut: 'Ctrl+Shift+L'
    },
    { 
      icon: ListOrdered, 
      label: 'Liste numérotée', 
      action: () => insertAtCursor('1. ', '', 'Élément de liste', true)
    },
    { 
      icon: Quote, 
      label: 'Citation', 
      action: () => insertAtCursor('> ', '', 'Citation', true)
    },
    { 
      icon: QuoteIcon, 
      label: 'Citation mise en avant', 
      action: () => insertAtCursor('> **💡 ', '**', 'Citation mise en avant', true)
    },
    { type: 'separator' as const },
    { 
      icon: Link2, 
      label: 'Lien', 
      action: () => insertAtCursor('[', '](https://exemple.com)', 'texte du lien'),
      shortcut: 'Ctrl+K'
    },
    { 
      icon: Image, 
      label: 'Image', 
      action: () => fileInputRef.current?.click() 
    },
    { type: 'separator' as const },
    { 
      icon: Table, 
      label: 'Tableau', 
      action: () => insertAtCursor(
        '| Colonne 1 | Colonne 2 | Colonne 3 |\n|-----------|-----------|----------|\n| Cellule 1 | Cellule 2 | Cellule 3 |\n| Cellule 4 | Cellule 5 | Cellule 6 |',
        '',
        '',
        true
      ) 
    },
    { 
      icon: Code, 
      label: 'Code', 
      action: () => insertAtCursor('`', '`', 'code') 
    },
    {
      icon: ListTree,
      label: 'Table des matières',
      action: () => insertAtCursor('## Sommaire\n\n1. [Introduction](#introduction)\n2. [Développement](#développement)\n3. [Conclusion](#conclusion)', '', '', true)
    },
  ];

  // Handle image upload
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (!allowedTypes.includes(file.type)) {
      toast({
        variant: 'destructive',
        title: 'Format non supporté',
        description: 'Utilisez JPG, PNG, WebP ou GIF',
      });
      return;
    }

    // Validate file size (5MB max)
    if (file.size > 5 * 1024 * 1024) {
      toast({
        variant: 'destructive',
        title: 'Fichier trop volumineux',
        description: 'La taille maximum est de 5 Mo',
      });
      return;
    }

    setIsUploading(true);

    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `content/${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;

      const { data, error } = await supabase.storage
        .from('blog-images')
        .upload(fileName, file, {
          cacheControl: '3600',
          upsert: false,
        });

      if (error) throw error;

      const { data: urlData } = supabase.storage
        .from('blog-images')
        .getPublicUrl(data.path);

      // Insert image markdown at cursor
      insertAtCursor(`![`, `](${urlData.publicUrl})`, 'Description de l\'image', true);

      toast({
        title: 'Image uploadée',
        description: 'L\'image a été insérée dans l\'article',
      });
    } catch (error: any) {
      console.error('Upload error:', error);
      toast({
        variant: 'destructive',
        title: 'Erreur d\'upload',
        description: error.message || 'Une erreur est survenue',
      });
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  // Handle keyboard shortcuts - extended
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey) {
      switch (e.key.toLowerCase()) {
        case 'b':
          e.preventDefault();
          insertAtCursor('**', '**', 'texte en gras');
          break;
        case 'i':
          e.preventDefault();
          insertAtCursor('*', '*', 'texte en italique');
          break;
        case 'k':
          e.preventDefault();
          insertAtCursor('[', '](https://)', 'texte du lien');
          break;
        case '1':
          e.preventDefault();
          insertAtCursor('# ', '', 'Titre principal', true);
          break;
        case '2':
          e.preventDefault();
          insertAtCursor('## ', '', 'Sous-titre', true);
          break;
        case '3':
          e.preventDefault();
          insertAtCursor('### ', '', 'Section', true);
          break;
        case 'l':
          if (e.shiftKey) {
            e.preventDefault();
            insertAtCursor('- ', '', 'Élément de liste', true);
          }
          break;
      }
    }
  };

  // Render markdown preview - improved
  const renderPreview = () => {
    if (!value.trim()) {
      return (
        <div className="text-muted-foreground italic">
          L'aperçu apparaîtra ici...
        </div>
      );
    }

    // Enhanced markdown to HTML conversion
    let html = value
      // Escape HTML
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      // Headers
      .replace(/^### (.+)$/gm, '<h3 class="text-lg font-semibold mt-4 mb-2 font-serif text-foreground">$1</h3>')
      .replace(/^## (.+)$/gm, '<h2 class="text-xl font-semibold mt-6 mb-3 font-serif text-foreground">$1</h2>')
      .replace(/^# (.+)$/gm, '<h1 class="text-2xl font-bold mt-8 mb-4 font-serif text-foreground">$1</h1>')
      // Bold and italic
      .replace(/\*\*\*(.+?)\*\*\*/g, '<strong><em>$1</em></strong>')
      .replace(/\*\*(.+?)\*\*/g, '<strong class="text-foreground">$1</strong>')
      .replace(/\*(.+?)\*/g, '<em>$1</em>')
      // Code
      .replace(/`(.+?)`/g, '<code class="bg-muted px-1 py-0.5 rounded text-sm font-mono">$1</code>')
      // Images - MUST be processed BEFORE links
      .replace(/!\[([^\]]*)\]\(([^)]+)\)/g, '<img src="$2" alt="$1" class="rounded-lg my-4 max-w-full shadow-md" />')
      // Links
      .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" class="text-primary underline hover:no-underline" target="_blank">$1</a>')
      // Blockquotes - with special styling for highlighted quotes
      .replace(/^&gt; \*\*💡 (.+?)\*\*$/gm, '<div class="border-l-4 border-primary bg-primary/10 pl-4 py-3 my-4 rounded-r-lg"><span class="text-lg">💡</span> <strong class="text-foreground">$1</strong></div>')
      .replace(/^&gt; (.+)$/gm, '<blockquote class="border-l-4 border-primary/50 pl-4 italic my-4 text-muted-foreground">$1</blockquote>')
      // Unordered lists
      .replace(/^- (.+)$/gm, '<li class="ml-4 list-disc text-foreground/80">$1</li>')
      // Ordered lists
      .replace(/^\d+\. (.+)$/gm, '<li class="ml-4 list-decimal text-foreground/80">$1</li>')
      // Tables
      .replace(/\|(.+)\|/g, (match, content) => {
        const cells = content.split('|').map((cell: string) => cell.trim());
        if (cells.every((cell: string) => /^-+$/.test(cell))) {
          return ''; // Skip separator row
        }
        const cellsHtml = cells.map((cell: string) => `<td class="border border-border px-3 py-2">${cell}</td>`).join('');
        return `<tr>${cellsHtml}</tr>`;
      })
      // Paragraphs
      .replace(/\n\n/g, '</p><p class="my-3 text-foreground/80">')
      .replace(/\n/g, '<br />');

    // Wrap in paragraph
    html = `<p class="my-3 text-foreground/80">${html}</p>`;

    // Clean up empty elements
    html = html.replace(/<p class="my-3 text-foreground\/80"><\/p>/g, '');
    html = html.replace(/<p class="my-3 text-foreground\/80"><br \/>/g, '<p class="my-3 text-foreground/80">');

    // Wrap tables
    html = html.replace(/(<tr>.*?<\/tr>)+/gs, '<table class="w-full border-collapse my-4">$&</table>');

    // Wrap consecutive list items in ul
    html = html.replace(/(<li class="ml-4 list-disc[^>]*>.*?<\/li>\s*)+/gs, '<ul class="my-3 space-y-1">$&</ul>');
    html = html.replace(/(<li class="ml-4 list-decimal[^>]*>.*?<\/li>\s*)+/gs, '<ol class="my-3 space-y-1">$&</ol>');

    return (
      <div 
        className="prose prose-sm max-w-none dark:prose-invert"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  };

  return (
    <div className="border border-[hsl(220,20%,25%)] rounded-lg overflow-hidden">
      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        onChange={handleImageUpload}
        className="hidden"
      />

      {/* Toolbar */}
      <div className="flex items-center gap-1 p-2 bg-[hsl(220,20%,16%)] border-b border-[hsl(220,20%,25%)] flex-wrap">
        {toolbarActions.map((action, index) => {
          if ('type' in action && action.type === 'separator') {
            return (
              <div 
                key={`sep-${index}`} 
                className="w-px h-6 bg-[hsl(220,20%,25%)] mx-1"
              />
            );
          }
          
          const Icon = action.icon;
          return (
            <Button
              key={action.label}
              type="button"
              variant="ghost"
              size="sm"
              onClick={action.action}
              className="h-8 w-8 p-0 hover:bg-[hsl(220,20%,22%)]"
              title={action.label + (action.shortcut ? ` (${action.shortcut})` : '')}
              disabled={isUploading}
            >
              {isUploading && action.label === 'Image' ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Icon className="h-4 w-4" />
              )}
            </Button>
          );
        })}

        <div className="flex-1" />

        {/* Split view toggle */}
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => setSplitView(!splitView)}
          className={`h-8 px-2 ${splitView ? 'bg-[hsl(220,20%,22%)]' : ''}`}
          title={splitView ? 'Vue simple' : 'Vue côte à côte'}
        >
          {splitView ? <Maximize2 className="h-4 w-4" /> : <Columns className="h-4 w-4" />}
        </Button>
      </div>

      {/* Content area */}
      <div className={`${splitView ? 'grid grid-cols-2 divide-x divide-[hsl(220,20%,25%)]' : ''}`}>
        {/* Editor */}
        <div className={splitView ? '' : ''}>
          <Textarea
            ref={textareaRef}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder || "Rédigez votre article en Markdown...\n\n# Titre principal\n\nVotre contenu ici..."}
            className="min-h-[400px] border-0 rounded-none resize-none bg-[hsl(220,20%,18%)] font-mono text-sm focus-visible:ring-0 focus-visible:ring-offset-0"
          />
        </div>

        {/* Preview (shown in split view) */}
        {splitView && (
          <div className="p-4 min-h-[400px] bg-[hsl(220,20%,14%)] overflow-auto">
            {renderPreview()}
          </div>
        )}
      </div>

      {/* Help text */}
      <div className="px-3 py-2 bg-[hsl(220,20%,12%)] border-t border-[hsl(220,20%,25%)] text-xs text-muted-foreground">
        <span className="font-medium">Raccourcis :</span> Ctrl+B (gras) • Ctrl+I (italique) • Ctrl+K (lien) • Ctrl+1/2/3 (titres) • Ctrl+Shift+L (liste)
      </div>
    </div>
  );
};

export default MarkdownEditor;
