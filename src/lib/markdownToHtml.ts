/**
 * Converts markdown content to HTML with proper styling
 */
export const markdownToHtml = (content: string): string => {
  // If content already contains HTML block elements, return as-is (no escaping needed)
  if (/<(?:h[1-6]|p|div|ul|ol|table|blockquote|section|article|figure|details|summary)[s>]/i.test(content)) {
    return content;
  }

  let html = content
    // Escape HTML
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    // Headers
    .replace(/^### (.+)$/gm, '<h3 class="text-xl font-semibold mt-6 mb-3 font-serif text-foreground">$1</h3>')
    .replace(/^## (.+)$/gm, '<h2 class="text-2xl font-semibold mt-8 mb-4 font-serif text-foreground">$1</h2>')
    .replace(/^# (.+)$/gm, '<h1 class="text-3xl font-bold mt-10 mb-5 font-serif text-foreground">$1</h1>')
    // Bold and italic
    .replace(/\*\*\*(.+?)\*\*\*/g, '<strong><em>$1</em></strong>')
    .replace(/\*\*(.+?)\*\*/g, '<strong class="text-foreground">$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    // Code
    .replace(/`(.+?)`/g, '<code class="bg-muted px-1.5 py-0.5 rounded text-sm font-mono">$1</code>')
    // Images - MUST be processed BEFORE links
    .replace(/!\[([^\]]*)\]\(([^)]+)\)/g, '<img src="$2" alt="$1" class="rounded-xl my-6 max-w-full shadow-lg" />')
    // Links
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" class="text-primary underline hover:no-underline" target="_blank" rel="noopener noreferrer">$1</a>')
    // Blockquotes - with special styling for highlighted quotes
    .replace(/^&gt; \*\*💡 (.+?)\*\*$/gm, '<div class="border-l-4 border-primary bg-primary/10 pl-4 py-3 my-6 rounded-r-lg"><span class="text-lg">💡</span> <strong class="text-foreground">$1</strong></div>')
    .replace(/^&gt; (.+)$/gm, '<blockquote class="border-l-4 border-primary/50 pl-4 italic my-6 text-muted-foreground">$1</blockquote>')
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
      const cellsHtml = cells.map((cell: string) => `<td class="border border-border px-4 py-2">${cell}</td>`).join('');
      return `<tr>${cellsHtml}</tr>`;
    })
    // Horizontal rule
    .replace(/^---$/gm, '<hr class="my-8 border-border" />')
    // Paragraphs
    .replace(/\n\n/g, '</p><p class="my-4 text-foreground/80 leading-relaxed">')
    .replace(/\n/g, '<br />');

  // Wrap in paragraph
  html = `<p class="my-4 text-foreground/80 leading-relaxed">${html}</p>`;

  // Clean up empty elements
  html = html.replace(/<p class="my-4 text-foreground\/80 leading-relaxed"><\/p>/g, '');
  html = html.replace(/<p class="my-4 text-foreground\/80 leading-relaxed"><br \/>/g, '<p class="my-4 text-foreground/80 leading-relaxed">');

  // Wrap tables
  html = html.replace(/(<tr>.*?<\/tr>)+/gs, '<table class="w-full border-collapse my-6">$&</table>');

  // Wrap consecutive list items in ul/ol
  html = html.replace(/(<li class="ml-4 list-disc[^>]*>.*?<\/li>\s*)+/gs, '<ul class="my-4 space-y-2 pl-4">$&</ul>');
  html = html.replace(/(<li class="ml-4 list-decimal[^>]*>.*?<\/li>\s*)+/gs, '<ol class="my-4 space-y-2 pl-4">$&</ol>');

  return html;
};
/**
 * Converts markdown content to HTML with proper styling
 */
export const markdownToHtml = (content: string): string => {
  let html = content
    // Escape HTML
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    // Headers
    .replace(/^### (.+)$/gm, '<h3 class="text-xl font-semibold mt-6 mb-3 font-serif text-foreground">$1</h3>')
    .replace(/^## (.+)$/gm, '<h2 class="text-2xl font-semibold mt-8 mb-4 font-serif text-foreground">$1</h2>')
    .replace(/^# (.+)$/gm, '<h1 class="text-3xl font-bold mt-10 mb-5 font-serif text-foreground">$1</h1>')
    // Bold and italic
    .replace(/\*\*\*(.+?)\*\*\*/g, '<strong><em>$1</em></strong>')
    .replace(/\*\*(.+?)\*\*/g, '<strong class="text-foreground">$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    // Code
    .replace(/`(.+?)`/g, '<code class="bg-muted px-1.5 py-0.5 rounded text-sm font-mono">$1</code>')
    // Images - MUST be processed BEFORE links
    .replace(/!\[([^\]]*)\]\(([^)]+)\)/g, '<img src="$2" alt="$1" class="rounded-xl my-6 max-w-full shadow-lg" />')
    // Links
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" class="text-primary underline hover:no-underline" target="_blank" rel="noopener noreferrer">$1</a>')
    // Blockquotes - with special styling for highlighted quotes
    .replace(/^&gt; \*\*💡 (.+?)\*\*$/gm, '<div class="border-l-4 border-primary bg-primary/10 pl-4 py-3 my-6 rounded-r-lg"><span class="text-lg">💡</span> <strong class="text-foreground">$1</strong></div>')
    .replace(/^&gt; (.+)$/gm, '<blockquote class="border-l-4 border-primary/50 pl-4 italic my-6 text-muted-foreground">$1</blockquote>')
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
      const cellsHtml = cells.map((cell: string) => `<td class="border border-border px-4 py-2">${cell}</td>`).join('');
      return `<tr>${cellsHtml}</tr>`;
    })
    // Horizontal rule
    .replace(/^---$/gm, '<hr class="my-8 border-border" />')
    // Paragraphs
    .replace(/\n\n/g, '</p><p class="my-4 text-foreground/80 leading-relaxed">')
    .replace(/\n/g, '<br />');

  // Wrap in paragraph
  html = `<p class="my-4 text-foreground/80 leading-relaxed">${html}</p>`;

  // Clean up empty elements
  html = html.replace(/<p class="my-4 text-foreground\/80 leading-relaxed"><\/p>/g, '');
  html = html.replace(/<p class="my-4 text-foreground\/80 leading-relaxed"><br \/>/g, '<p class="my-4 text-foreground/80 leading-relaxed">');

  // Wrap tables
  html = html.replace(/(<tr>.*?<\/tr>)+/gs, '<table class="w-full border-collapse my-6">$&</table>');

  // Wrap consecutive list items in ul/ol
  html = html.replace(/(<li class="ml-4 list-disc[^>]*>.*?<\/li>\s*)+/gs, '<ul class="my-4 space-y-2 pl-4">$&</ul>');
  html = html.replace(/(<li class="ml-4 list-decimal[^>]*>.*?<\/li>\s*)+/gs, '<ol class="my-4 space-y-2 pl-4">$&</ol>');

  return html;
};
