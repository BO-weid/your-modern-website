#!/usr/bin/env node
/**
 * Extrait le contenu textuel français des composants React/Vite de WeiD Education
 * et génère un fichier connaissances-weid.md à la racine du projet.
 *
 * Usage : node scripts/extract-content.js
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ── Configuration ─────────────────────────────────────────────────────────────

const PROJECT_ROOT = path.resolve(__dirname, '..');
const SRC_DIR = path.join(PROJECT_ROOT, 'src');
const OUTPUT_FILE = path.join(PROJECT_ROOT, 'connaissances-weid.md');
// Connaissances officielles absentes du code du site, maintenues à la main
const MANUAL_FILE = path.join(PROJECT_ROOT, 'docs', 'connaissances-manuelles.md');

// Sous-dossiers à ignorer (pas du contenu destiné aux visiteurs)
const SKIP_DIRS = new Set([
  'admin', 'ui', 'hooks', 'lib', 'integrations',
  'types', 'utils', 'assets', 'math-test',
]);

// Fichiers à ignorer explicitement
const SKIP_FILES = new Set([
  'main.tsx', 'main.jsx', 'vite-env.d.ts', 'App.css', 'index.css',
]);

// Clés d'objets dont la valeur est du contenu textuel destiné à l'affichage
// Exclure: category, tag (valeurs souvent techniques/enum en anglais)
const CONTENT_KEYS = [
  'title', 'subtitle', 'description', 'text', 'content', 'quote', 'label',
  'highlight', 'body', 'excerpt', 'summary', 'heading', 'subheading',
  'message', 'caption', 'note', 'detail', 'role', 'school',
  'author', 'position', 'subject', 'tip', 'question', 'answer',
  'stat', 'program', 'feature',
];

// Mots CSS/techniques connus à ignorer
const CSS_KEYWORDS = new Set([
  'flex', 'block', 'hidden', 'grid', 'absolute', 'relative', 'fixed',
  'sticky', 'static', 'inline', 'table', 'overflow', 'pointer', 'cursor',
  'none', 'auto', 'start', 'end', 'center', 'stretch', 'normal',
  'bold', 'italic', 'underline', 'uppercase', 'lowercase', 'capitalize',
  'true', 'false', 'null', 'undefined', 'string', 'number', 'boolean',
  'object', 'array', 'void', 'never', 'any',
]);

// Mots techniques anglais qui ne sont pas du contenu français
const ENGLISH_TECH_WORDS = new Set([
  'student', 'teacher', 'admin', 'user', 'email', 'phone', 'form',
  'submit', 'cancel', 'delete', 'update', 'create', 'read', 'write',
  'loading', 'error', 'success', 'warning', 'info', 'default',
  'primary', 'secondary', 'danger', 'light', 'dark', 'close',
  'open', 'toggle', 'modal', 'dialog', 'button', 'input', 'select',
  'search', 'filter', 'sort', 'page', 'next', 'prev', 'first', 'last',
]);

// ── Prétraitement de la source ────────────────────────────────────────────────

/**
 * Supprime les balises de formatage inline (strong, em, b, i...)
 * en gardant leur contenu. Cela évite les fragments de mots comme "isdom"
 * quand le JSX fait <strong>W</strong>isdom.
 */
function preprocessSource(source) {
  let s = source;
  const inlineTags = ['strong', 'em', 'b', 'i', 'mark', 'sup', 'sub', 'del', 's', 'u', 'abbr'];

  // Appliquer 3 fois pour couvrir l'imbrication typique
  for (let iter = 0; iter < 3; iter++) {
    for (const tag of inlineTags) {
      s = s.replace(
        new RegExp(`<${tag}(?:\\s[^>]*)?>([^<]*)<\\/${tag}>`, 'g'),
        '$1'
      );
    }
  }

  // Remplacer <br /> par un espace
  s = s.replace(/<br\s*\/?>/g, ' ');

  // Supprimer les <span> qui encapsulent du texte court sans balises enfants
  // (ex: <span class="text-primary">nos formations</span>)
  // Ces spans servent de formatage inline (couleur, gras) et cassent les phrases
  for (let iter = 0; iter < 3; iter++) {
    s = s.replace(/<span(?:\s[^>]*)?>([^<]{1,80})<\/span>/g, '$1');
  }

  return s;
}

// ── Filtrage du bruit ─────────────────────────────────────────────────────────

function isNoise(str) {
  const s = str.trim();

  // Longueur minimale
  if (!s || s.length < 4) return true;

  // Doit contenir au moins une lettre
  if (!/[a-zA-ZÀ-ÿ]/.test(s)) return true;

  // Commence par de la ponctuation orpheline (fragment de phrase)
  if (/^[.,:;!?·…»«\-–—]+\s/.test(s)) return true;
  // Commence par une virgule ou point seul
  if (/^[.,]\s*$/.test(s)) return true;

  // URLs et chemins
  if (/^https?:\/\//i.test(s)) return true;
  if (/^\/[a-zA-Z]/.test(s)) return true;

  // Couleurs et identifiants techniques
  if (/^#[0-9a-fA-F]{3,8}$/.test(s)) return true;
  if (/^hsl\(/.test(s) || /^rgb[a]?\(/.test(s)) return true;

  // Expressions JSX/template
  if (s.startsWith('{') || s.endsWith('}')) return true;

  // Mots techniques CSS connus
  if (CSS_KEYWORDS.has(s.toLowerCase())) return true;

  // Mots techniques anglais (énumérations, valeurs de status)
  if (ENGLISH_TECH_WORDS.has(s.toLowerCase())) return true;

  // Pattern Tailwind : classes kebab-case pures (ex: "items-center", "text-sm")
  if (/^[a-z][a-z0-9]*(-[a-z0-9]+)+$/.test(s)) return true;

  // Classe Tailwind avec préfixe numérique (ex: "p-4", "w-96")
  if (/^[a-z]+-\d+(\.\d+)?$/.test(s)) return true;

  // Plusieurs classes CSS collées (mots en kebab-case séparés par espaces)
  if (/^([a-z][a-z0-9-]*\s+){2,}[a-z][a-z0-9-]*$/.test(s)) return true;

  // Noms de fichiers et extensions
  if (/\.(jpg|jpeg|png|svg|gif|webp|mp4|pdf|ts|tsx|js|jsx|css)$/i.test(s)) return true;

  // Mots-clés JavaScript/TypeScript
  if (/^(import|export|const|let|var|function|class|return|interface|type|extends|implements|from|async|await)\b/.test(s)) return true;

  // Expressions et opérateurs JavaScript (expressions conditionnelles, accesseurs)
  if (/===|!==|=>|\.length\b|\.map\(|\.filter\(|\.reduce\(/.test(s)) return true;
  if (/\)\s*:\s*[a-z][a-zA-Z]/.test(s)) return true; // expression ternaire : ) : variable

  // Ratio lettres/total trop faible (ex: "px-6 py-4 gap-2")
  const letterCount = (s.match(/[a-zA-ZÀ-ÿ]/g) || []).length;
  if (letterCount / s.length < 0.35 && s.length > 8) return true;

  return false;
}

// ── Extraction ────────────────────────────────────────────────────────────────

function extractStrings(rawSource) {
  const source = preprocessSource(rawSource);
  const seen = new Set();
  const results = [];

  function add(text) {
    // Normaliser : trim + collapse whitespace + supprimer ponctuation de début orpheline
    let t = text.trim().replace(/\s+/g, ' ');
    // Supprimer la ponctuation orpheline en début de chaîne (. Au-delà → Au-delà)
    t = t.replace(/^[.,:;!?·…»«\-–—]\s+/, '');
    t = t.trim();
    if (!t || seen.has(t) || isNoise(t)) return;
    seen.add(t);
    results.push(t);
  }

  // 1. Texte JSX entre balises (une seule ligne)
  //    Matche : >texte visible<   sans < ni > ni { ni }
  let m;
  const jsxTextRe = />([^<>{}\n]+)</g;
  while ((m = jsxTextRe.exec(source)) !== null) {
    const text = m[1].trim();
    if (!text) continue;
    if (/{[^}]*}/.test(text)) {
      // Extraire les parties statiques autour des expressions {var}
      text.split(/{[^}]*}/).map(p => p.trim()).filter(Boolean).forEach(p => add(p));
    } else {
      add(text);
    }
  }

  // 2. Texte JSX multi-lignes (paragraphes longs sur plusieurs lignes)
  const multilineRe = />\s*\n(\s+[^<>{}\n]+\n(?:\s+[^<>{}\n]+\n)*)\s*</g;
  while ((m = multilineRe.exec(source)) !== null) {
    const lines = m[1].split('\n').map(l => l.trim()).filter(Boolean);
    const joined = lines.join(' ');
    if (joined.length >= 20 && !/{/.test(joined)) {
      add(joined);
    }
  }

  // 3. Valeurs de propriétés sémantiques dans les objets de données
  for (const key of CONTENT_KEYS) {
    // Simple quotes (avec gestion de l'apostrophe échappée \')
    const sqRe = new RegExp(String.raw`\b${key}\s*:\s*'((?:[^'\\]|\\.){4,})'`, 'g');
    while ((m = sqRe.exec(source)) !== null) {
      add(m[1].replace(/\\'/g, "'").replace(/\\n/g, ' '));
    }

    // Double quotes
    const dqRe = new RegExp(String.raw`\b${key}\s*:\s*"((?:[^"\\]|\\.){4,})"`, 'g');
    while ((m = dqRe.exec(source)) !== null) {
      add(m[1].replace(/\\"/g, '"').replace(/\\n/g, ' '));
    }

    // Backticks sans interpolation
    const btRe = new RegExp(String.raw`\b${key}\s*:\s*\`([^$\`]{4,})\``, 'g');
    while ((m = btRe.exec(source)) !== null) {
      add(m[1].trim());
    }
  }

  // 4. Attributs alt des images
  const altRe = /alt=["']([^"']{4,})["']/g;
  while ((m = altRe.exec(source)) !== null) {
    add(m[1]);
  }

  // 5. Attributs placeholder des champs de formulaire
  const placeholderRe = /placeholder=["']([^"']{4,})["']/g;
  while ((m = placeholderRe.exec(source)) !== null) {
    add(m[1]);
  }

  return results;
}

// ── Parcours des fichiers ─────────────────────────────────────────────────────

function collectFiles(dir) {
  const files = [];

  function walk(current) {
    let entries;
    try { entries = fs.readdirSync(current); } catch { return; }

    for (const entry of entries) {
      const full = path.join(current, entry);
      let stat;
      try { stat = fs.statSync(full); } catch { continue; }

      if (stat.isDirectory()) {
        if (!SKIP_DIRS.has(entry)) walk(full);
      } else if (stat.isFile()) {
        const ext = path.extname(entry).toLowerCase();
        if (['.tsx', '.jsx', '.ts', '.js'].includes(ext) && !SKIP_FILES.has(entry)) {
          files.push(full);
        }
      }
    }
  }

  walk(dir);
  return files.sort();
}

// ── Programme principal ───────────────────────────────────────────────────────

function main() {
  const files = collectFiles(SRC_DIR);
  console.log(`→ ${files.length} fichiers source trouvés dans src/`);

  // Déduplication globale : une chaîne identique n'apparaît qu'une seule fois
  const globalSeen = new Set();

  let processedFiles = 0;
  let totalStrings = 0;
  const sections = [];

  for (const filePath of files) {
    let source;
    try { source = fs.readFileSync(filePath, 'utf-8'); } catch {
      console.warn(`  ⚠️  Impossible de lire : ${filePath}`);
      continue;
    }

    const allStrings = extractStrings(source);
    // Filtrer les doublons globaux (même texte déjà vu dans un fichier précédent)
    const strings = allStrings.filter(s => {
      if (globalSeen.has(s)) return false;
      globalSeen.add(s);
      return true;
    });

    if (strings.length === 0) continue;

    processedFiles++;
    totalStrings += strings.length;
    sections.push({ relativePath: path.relative(PROJECT_ROOT, filePath), strings });
  }

  // ── Construction du fichier de sortie ───────────────────────────────────────

  const today = new Date().toISOString().replace('T', ' ').substring(0, 16) + ' UTC';

  const lines = [
    `<!-- Fichier auto-généré le ${today} — ne pas modifier à la main -->`,
    '',
    `# Base de connaissances — WeiD Education`,
    '',
    `> Généré automatiquement le ${today} à partir du code source React/Vite.`,
    `> Source : \`src/\` (composants publics, pages, données).`,
    `> Ne pas modifier manuellement — relancer \`node scripts/extract-content.js\` pour mettre à jour.`,
    '',
    '---',
    '',
  ];

  for (const { relativePath, strings } of sections) {
    lines.push(`## ${relativePath}`);
    lines.push('');
    for (const str of strings) {
      lines.push(`- ${str}`);
    }
    lines.push('');
  }

  // ── Connaissances manuelles ─────────────────────────────────────────────────
  // Contenu de docs/connaissances-manuelles.md recopié tel quel (sections `##`),
  // sans son titre `#` ni ses lignes de citation `>`.
  if (fs.existsSync(MANUAL_FILE)) {
    const manual = fs
      .readFileSync(MANUAL_FILE, 'utf-8')
      .split('\n')
      .filter(line => !line.startsWith('# ') && !line.startsWith('>'))
      .join('\n')
      .trim();
    if (manual) {
      lines.push(manual);
      lines.push('');
    }
  }

  fs.writeFileSync(OUTPUT_FILE, lines.join('\n'), 'utf-8');

  console.log('');
  console.log('✅ Extraction terminée');
  console.log(`   Fichiers traités    : ${processedFiles}`);
  console.log(`   Chaînes extraites   : ${totalStrings}`);
  console.log(`   Fichier de sortie   : connaissances-weid.md`);
}

main();
