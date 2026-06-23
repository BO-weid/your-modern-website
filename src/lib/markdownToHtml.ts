import { marked } from 'marked';

/**
 * Converts article content to HTML for display.
 *
 * Articles are authored in Markdown but frequently embed raw HTML blocks
 * (appended FAQ sections, Calendly snippets, WordPress import artifacts...).
 * We therefore use a real Markdown parser (marked) which renders Markdown
 * AND passes embedded HTML through untouched.
 *
 * Previously this function bailed out to a raw passthrough as soon as it
 * detected a single HTML block tag, which left all the surrounding Markdown
 * (headings `##`, bold `**`, tables `| |`, lists `-`) unrendered — the cause
 * of articles showing up as one big unstyled block of text.
 *
 * Visual styling is applied by the Tailwind `prose` classes on the container
 * that renders this HTML (see BlogPost.tsx).
 */
marked.setOptions({
  gfm: true, // GitHub-flavored markdown: tables, etc.
  breaks: true, // single newline -> <br>, matching the previous behavior
});

export const markdownToHtml = (content: string): string => {
  if (!content) return '';
  return marked.parse(content, { async: false }) as string;
};
