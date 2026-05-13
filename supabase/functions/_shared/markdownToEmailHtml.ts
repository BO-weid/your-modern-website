// @ts-nocheck
// Convertit du Markdown étendu (avec syntaxe [BOUTON: texte](url)) en HTML
// avec styles INLINE compatibles clients mail (Gmail, Outlook, Apple Mail).
// Miroir de src/lib/markdownToEmailHtml.ts — gardé identique.
import { marked } from "npm:marked@12.0.2";

const STYLES = {
  h1: "color:#0d2138;font-family:Georgia,serif;font-size:28px;margin:24px 0 16px;font-weight:bold;line-height:1.25;",
  h2: "color:#0d2138;font-family:Georgia,serif;font-size:22px;margin:20px 0 12px;font-weight:bold;line-height:1.3;",
  h3: "color:#0d2138;font-family:Georgia,serif;font-size:18px;margin:16px 0 10px;font-weight:bold;line-height:1.35;",
  p:  "color:#2c2c2c;font-family:Georgia,serif;font-size:16px;line-height:1.6;margin:0 0 16px;",
  a:  "color:#e67e22;text-decoration:underline;",
  ul: "padding-left:24px;margin:0 0 16px;color:#2c2c2c;font-family:Georgia,serif;font-size:16px;line-height:1.6;",
  ol: "padding-left:24px;margin:0 0 16px;color:#2c2c2c;font-family:Georgia,serif;font-size:16px;line-height:1.6;",
  li: "margin-bottom:6px;",
  hr: "border:none;border-top:1px solid #e0d8c8;margin:24px 0;",
  blockquote: "border-left:3px solid #e67e22;padding:4px 16px;margin:16px 0;color:#555;font-style:italic;font-family:Georgia,serif;",
  img: "max-width:100%;height:auto;border-radius:4px;margin:16px 0;display:block;",
  code: "background:#f3f0e8;padding:2px 6px;border-radius:3px;font-family:Menlo,Consolas,monospace;font-size:14px;",
  pre: "background:#f3f0e8;padding:12px;border-radius:6px;overflow-x:auto;font-family:Menlo,Consolas,monospace;font-size:14px;margin:0 0 16px;",
};

const CTA_PLACEHOLDER_RE = /\[BOUTON:\s*([^\]]+)\]\(([^)]+)\)/g;
const CTA_HTML_PLACEHOLDER_RE = /<!--CTA::([^|]+)\|\|([^>]+?)-->/g;

function escapeAttr(s) {
  return String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
function escapeHtml(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

const renderer = new marked.Renderer();
renderer.heading = function ({ tokens, depth }) {
  const text = this.parser.parseInline(tokens);
  const d = Math.min(Math.max(depth, 1), 3);
  return `<h${d} style="${STYLES[`h${d}`]}">${text}</h${d}>`;
};
renderer.paragraph = function ({ tokens }) {
  return `<p style="${STYLES.p}">${this.parser.parseInline(tokens)}</p>`;
};
renderer.link = function ({ href, title, tokens }) {
  const text = this.parser.parseInline(tokens);
  const t = title ? ` title="${escapeAttr(title)}"` : "";
  return `<a href="${escapeAttr(href)}"${t} style="${STYLES.a}">${text}</a>`;
};
renderer.list = function ({ ordered, items }) {
  const tag = ordered ? "ol" : "ul";
  const style = ordered ? STYLES.ol : STYLES.ul;
  const body = items.map((it) => {
    const itemText = this.parser.parse(it.tokens, !!it.loose);
    return `<li style="${STYLES.li}">${itemText}</li>`;
  }).join("");
  return `<${tag} style="${style}">${body}</${tag}>`;
};
renderer.hr = function () { return `<hr style="${STYLES.hr}">`; };
renderer.blockquote = function ({ tokens }) {
  return `<blockquote style="${STYLES.blockquote}">${this.parser.parse(tokens)}</blockquote>`;
};
renderer.image = function ({ href, title, text }) {
  const alt = escapeAttr(text || "");
  const t = title ? ` title="${escapeAttr(title)}"` : "";
  return `<img src="${escapeAttr(href)}" alt="${alt}"${t} style="${STYLES.img}">`;
};
renderer.strong = function ({ tokens }) {
  return `<strong style="font-weight:bold;">${this.parser.parseInline(tokens)}</strong>`;
};
renderer.em = function ({ tokens }) {
  return `<em style="font-style:italic;">${this.parser.parseInline(tokens)}</em>`;
};
renderer.codespan = function ({ text }) {
  return `<code style="${STYLES.code}">${escapeHtml(text)}</code>`;
};
renderer.code = function ({ text }) {
  return `<pre style="${STYLES.pre}"><code>${escapeHtml(text)}</code></pre>`;
};

marked.use({ renderer, gfm: true, breaks: true });

function preprocessCta(md) {
  return md.replace(CTA_PLACEHOLDER_RE, (_, text, url) =>
    `<!--CTA::${String(text).trim()}||${String(url).trim()}-->`);
}
function postprocessCta(html) {
  return html.replace(CTA_HTML_PLACEHOLDER_RE, (_, text, url) => {
    const t = escapeHtml(String(text).trim());
    const u = escapeAttr(String(url).trim());
    return `<div style="text-align:center;margin:24px 0;"><a href="${u}" style="display:inline-block;background:#e67e22;color:#ffffff;padding:12px 24px;border-radius:6px;text-decoration:none;font-weight:bold;font-family:Georgia,serif;font-size:16px;">${t}</a></div>`;
  });
}

export function markdownToEmailHtml(markdown) {
  if (!markdown) return "";
  const pre = preprocessCta(markdown);
  const html = marked.parse(pre, { async: false });
  return postprocessCta(html);
}
