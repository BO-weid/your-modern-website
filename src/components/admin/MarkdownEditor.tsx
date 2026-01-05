import { useState, useRef, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Bold, Italic, Heading1, Heading2, Heading3, 
  List, ListOrdered, Quote, Link2, Image, 
  Table, Code, Eye, Edit3, Loader2
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface MarkdownEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

const MarkdownEditor = ({ value, onChange, placeholder }: MarkdownEditorProps) => {
  const [activeTab, setActiveTab] = useState<'edit' | 'preview'>('edit');
  const [isUploading, setIsUploading] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  // Insert text at cursor position
  const insertAtCursor = useCallback((before: string, after: string = '', placeholder: string = '') => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = value.substring(start, end) || placeholder;
    
    const newValue = 
      value.substring(0, start) + 
      before + selectedText + after + 
      value.substring(end);
    
    onChange(newValue);

    // Set cursor position after insertion
    setTimeout(() => {
      textarea.focus();
      const newCursorPos = start + before.length + selectedText.length;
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
      action: () => insertAtCursor('\n# ', '\n', 'Titre principal') 
    },
    { 
      icon: Heading2, 
      label: 'Titre 2', 
      action: () => insertAtCursor('\n## ', '\n', 'Sous-titre') 
    },
    { 
      icon: Heading3, 
      label: 'Titre 3', 
      action: () => insertAtCursor('\n### ', '\n', 'Section') 
    },
    { type: 'separator' as const },
    { 
      icon: List, 
      label: 'Liste à puces', 
      action: () => insertAtCursor('\n- ', '\n', 'Élément de liste') 
    },
    { 
      icon: ListOrdered, 
      label: 'Liste numérotée', 
      action: () => insertAtCursor('\n1. ', '\n', 'Élément de liste') 
    },
    { 
      icon: Quote, 
      label: 'Citation', 
      action: () => insertAtCursor('\n> ', '\n', 'Citation') 
    },
    { type: 'separator' as const },
    { 
      icon: Link2, 
      label: 'Lien', 
      action: () => insertAtCursor('[', '](https://exemple.com)', 'texte du lien') 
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
        '\n| Colonne 1 | Colonne 2 | Colonne 3 |\n|-----------|-----------|----------|\n| Cellule 1 | Cellule 2 | Cellule 3 |\n| Cellule 4 | Cellule 5 | Cellule 6 |\n',
        '',
        ''
      ) 
    },
    { 
      icon: Code, 
      label: 'Code', 
      action: () => insertAtCursor('`', '`', 'code') 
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
      insertAtCursor(`\n![`, `](${urlData.publicUrl})\n`, 'Description de l\'image');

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

  // Handle keyboard shortcuts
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
      }
    }
  };

  // Render markdown preview
  const renderPreview = () => {
    if (!value.trim()) {
      return (
        <div className="text-muted-foreground italic">
          Aucun contenu à prévisualiser
        </div>
      );
    }

    // Simple markdown to HTML conversion
    let html = value
      // Escape HTML
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      // Headers
      .replace(/^### (.+)$/gm, '<h3 class="text-lg font-semibold mt-4 mb-2">$1</h3>')
      .replace(/^## (.+)$/gm, '<h2 class="text-xl font-semibold mt-6 mb-3">$1</h2>')
      .replace(/^# (.+)$/gm, '<h1 class="text-2xl font-bold mt-8 mb-4">$1</h1>')
      // Bold and italic
      .replace(/\*\*\*(.+?)\*\*\*/g, '<strong><em>$1</em></strong>')
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.+?)\*/g, '<em>$1</em>')
      // Code
      .replace(/`(.+?)`/g, '<code class="bg-muted px-1 py-0.5 rounded text-sm">$1</code>')
      // Links
      .replace(/\[(.+?)\]\((.+?)\)/g, '<a href="$2" class="text-primary underline" target="_blank">$1</a>')
      // Images
      .replace(/!\[(.+?)\]\((.+?)\)/g, '<img src="$2" alt="$1" class="rounded-lg my-4 max-w-full" />')
      // Blockquotes
      .replace(/^> (.+)$/gm, '<blockquote class="border-l-4 border-primary pl-4 italic my-4">$1</blockquote>')
      // Unordered lists
      .replace(/^- (.+)$/gm, '<li class="ml-4">$1</li>')
      // Ordered lists
      .replace(/^\d+\. (.+)$/gm, '<li class="ml-4 list-decimal">$1</li>')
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
      .replace(/\n\n/g, '</p><p class="my-3">')
      .replace(/\n/g, '<br />');

    // Wrap in paragraph
    html = `<p class="my-3">${html}</p>`;

    // Clean up empty elements
    html = html.replace(/<p class="my-3"><\/p>/g, '');
    html = html.replace(/<p class="my-3"><br \/>/g, '<p class="my-3">');

    // Wrap tables
    html = html.replace(/(<tr>.*?<\/tr>)+/gs, '<table class="w-full border-collapse my-4">$&</table>');

    return (
      <div 
        className="prose prose-sm max-w-none dark:prose-invert text-foreground"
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

        {/* Edit/Preview toggle */}
        <div className="flex items-center gap-1 bg-[hsl(220,20%,12%)] rounded-md p-0.5">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setActiveTab('edit')}
            className={`h-7 px-2 ${activeTab === 'edit' ? 'bg-[hsl(220,20%,22%)]' : ''}`}
          >
            <Edit3 className="h-3 w-3 mr-1" />
            Éditer
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setActiveTab('preview')}
            className={`h-7 px-2 ${activeTab === 'preview' ? 'bg-[hsl(220,20%,22%)]' : ''}`}
          >
            <Eye className="h-3 w-3 mr-1" />
            Aperçu
          </Button>
        </div>
      </div>

      {/* Content area */}
      <div className="min-h-[400px]">
        {activeTab === 'edit' ? (
          <Textarea
            ref={textareaRef}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder || "Rédigez votre article en Markdown...\n\n# Titre principal\n\nVotre contenu ici..."}
            className="min-h-[400px] border-0 rounded-none resize-none bg-[hsl(220,20%,18%)] font-mono text-sm focus-visible:ring-0 focus-visible:ring-offset-0"
          />
        ) : (
          <div className="p-4 min-h-[400px] bg-[hsl(220,20%,18%)] overflow-auto">
            {renderPreview()}
          </div>
        )}
      </div>

      {/* Help text */}
      <div className="px-3 py-2 bg-[hsl(220,20%,12%)] border-t border-[hsl(220,20%,25%)] text-xs text-muted-foreground">
        <span className="font-medium">Raccourcis :</span> Ctrl+B (gras) • Ctrl+I (italique) • Ctrl+K (lien)
      </div>
    </div>
  );
};

export default MarkdownEditor;
