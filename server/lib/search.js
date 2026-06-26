/**
 * Recherche hybride dans embeddings.json :
 *   score_final = 0.65 × similarité_cosinus + 0.35 × score_keyword
 *
 * Inclut :
 *  - Expansion de synonymes (acronymes et abréviations) avant tokenisation
 *  - Filtre de chunks non informatifs (navigation, confirmation, UI)
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { embedQuery } from './embedder.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const EMBEDDINGS_FILE = path.resolve(__dirname, '../../embeddings.json');

// ── Poids hybride ─────────────────────────────────────────────────────────────
const SEMANTIC_WEIGHT = 0.65;
const KEYWORD_WEIGHT  = 0.35;

// ── Chunks à exclure ──────────────────────────────────────────────────────────
// Pages sans contenu utile pour le chatbot : navigation, confirmations, légal
const SKIP_TITLE_PATTERNS = [
  // UI navigation
  /Footer/i, /Navbar/i, /NavLink/i, /SEOHead/i, /SchemaJsonLd/i,
  /ScrollToTop/i, /CookieConsent/i, /RankingsDownloadDialog/i,
  /Unsubscribe/i, /Layout/i, /RedirectHandler/i,
  // Pages légales
  /PolitiqueConfidentialite/i, /MentionsLegales/i,
  // Pages 404
  /NotFound/i,
  // Bug 1 — Pages de confirmation JPO sans contenu de dates
  /JPOConfirmation/i,
  /JPOBanner/i,
  /EvenementInscription/i,
];

// ── Expansion de synonymes ────────────────────────────────────────────────────
// Appliquée AVANT la tokenisation pour que les acronymes courts (< 4 chars)
// se traduisent en termes longs qui passent le filtre.
// Clé = forme normalisée (minuscule, sans accent) telle qu'elle apparaît dans la requête.
const QUERY_SYNONYMS = {
  // Bug 1 — "JPO" (3 chars, filtré) → termes qui matchent PortesOuvertes.tsx
  'jpo':     'journee portes ouvertes dates',

  // Bug 2 — distinguer "talents" (School Talents) de "classes préparatoires"
  'talents': 'school talents bachelor artiste sportif weid',

  // Tarifs / prix — termes courants que les visiteurs utilisent
  'prix':    'frais scolarite tarif cout annuel echelon bourse',
  'tarif':   'frais scolarite prix cout annuel echelon',
  'coute':   'frais scolarite tarif prix annuel',
  'cout':    'frais scolarite tarif prix annuel',
  'combien': 'frais scolarite tarif prix annuel',

  // Professeurs — "profs" est une abréviation non présente dans les chunks Supabase
  'profs':       'professeurs equipe pedagogique weid prepa ecg scientifique',
  'prof':        'professeur equipe pedagogique weid prepa',
  'enseignants': 'professeurs equipe pedagogique weid prepa ecg scientifique',
  'equipe':      'professeurs pedagogique supabase weid prepa ecg',

  // Hébergement — "internat" crée un faible signal sémantique car la KB dit "pas d'internat"
  'internat':  'hebergement logement resident youfirst foyer studio',
  'cantine':   'restauration repas nourriture alimentation digitale chef',
  'logement':  'hebergement resident youfirst foyer studio proprietaire',
  'restauration': 'cantine repas nourriture alimentation',

  // Stages
  'stage':   'pre-rentree pré-rentrée maths appliquées summer camp ascension dates tarif',
  'stages':  'pre-rentree pré-rentrée maths appliquées summer camp ascension dates tarif',

  // Autres acronymes courants sur le site
  'ecg':     'prepa economique commerciale grandes ecoles commerce hec',
  'mpsi':    'prepa scientifique mathematiques physique ingenieur',
  'pcsi':    'prepa scientifique physique chimie ingenieur',
  'bce':     'concours grandes ecoles commerce banque',
  'cpge':    'classe preparatoire grandes ecoles',
  'rncp':    'reconnaissance nationale certification professionnelle diplome',
};

// ── Mots vides français ───────────────────────────────────────────────────────
const FRENCH_STOP_WORDS = new Set([
  'les', 'des', 'une', 'pour', 'dans', 'est', 'que', 'qui', 'vous',
  'avec', 'sur', 'par', 'mais', 'sont', 'leur', 'tout', 'plus',
  'cette', 'aussi', 'comme', 'bien', 'notre', 'vos', 'nos', 'aux',
  'ces', 'pas', 'ont', 'avoir', 'etre', 'nous', 'tres',
]);

function isSearchable(chunk) {
  return !SKIP_TITLE_PATTERNS.some(re => re.test(chunk.title));
}

let _index = null;

function loadIndex() {
  if (_index) return _index;
  if (!fs.existsSync(EMBEDDINGS_FILE)) {
    throw new Error('embeddings.json introuvable — lance node scripts/build-embeddings.js');
  }
  _index = JSON.parse(fs.readFileSync(EMBEDDINGS_FILE, 'utf-8'));
  return _index;
}

// ── Scores ────────────────────────────────────────────────────────────────────

/** Produit scalaire = cosinus pour vecteurs normalisés. */
function dotProduct(a, b) {
  let sum = 0;
  for (let i = 0; i < a.length; i++) sum += a[i] * b[i];
  return sum;
}

/** Score keyword basé sur la fréquence des termes dans le chunk. */
function keywordScore(queryWords, chunkText) {
  if (queryWords.length === 0) return 0;
  const textLower = chunkText.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  let hits = 0;
  for (const word of queryWords) {
    const stem = word.length >= 6 ? word.slice(0, word.length - 2) : word;
    const matches = textLower.match(new RegExp(stem, 'g'));
    if (matches) hits += matches.length;
  }
  const chunkLen = chunkText.split(/\s+/).length;
  return Math.log(1 + hits) / Math.log(1 + chunkLen / 10);
}

/**
 * Tokenise la question :
 * 1. Normalise (minuscule, sans accents)
 * 2. Expanse les synonymes (AVANT le filtre longueur — permet aux acronymes courts d'être traduits)
 * 3. Filtre les mots vides et mots trop courts (< 4 chars)
 */
function tokenizeQuery(question) {
  // 1. Normalisation
  let q = question
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '');

  // 2. Expansion des synonymes
  for (const [abbr, expansion] of Object.entries(QUERY_SYNONYMS)) {
    q = q.replace(new RegExp(`\\b${abbr}\\b`, 'g'), `${abbr} ${expansion}`);
  }

  // 3. Tokenisation + filtre
  return q
    .replace(/[^a-z\s]/g, ' ')
    .split(/\s+/)
    .filter(w => w.length >= 4 && !FRENCH_STOP_WORDS.has(w));
}

// ── API publique ──────────────────────────────────────────────────────────────

export async function searchChunks(question, topK = 5) {
  const index = loadIndex();
  const queryVec   = await embedQuery(question);
  const queryWords = tokenizeQuery(question);

  let kwMin = Infinity, kwMax = -Infinity;
  const searchable = index.chunks.filter(isSearchable);

  const partial = searchable.map(chunk => {
    const sem = dotProduct(queryVec, chunk.embedding);
    const kw  = keywordScore(queryWords, chunk.text + ' ' + chunk.title);
    if (kw < kwMin) kwMin = kw;
    if (kw > kwMax) kwMax = kw;
    return { id: chunk.id, title: chunk.title, text: chunk.text, words: chunk.words, sem, kw };
  });

  const kwRange = kwMax - kwMin || 1;
  const scored = partial.map(c => {
    const kwNorm = (c.kw - kwMin) / kwRange;
    const score  = SEMANTIC_WEIGHT * c.sem + KEYWORD_WEIGHT * kwNorm;
    return { id: c.id, title: c.title, text: c.text, words: c.words,
             score, semanticScore: c.sem, kwScore: kwNorm };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, topK);
}

/**
 * Retourne les N meilleurs chunks Supabase pour une question donnée.
 * Utilisé pour garantir que les données dynamiques (profs, blog…)
 * sont toujours présentes dans le contexte envoyé à Claude.
 */
export async function getTopSupabaseChunks(question, topK = 1) {
  const index = loadIndex();
  const queryVec   = await embedQuery(question);
  const queryWords = tokenizeQuery(question);

  const supaChunks = index.chunks.filter(c => c.title.includes('[Supabase]'));
  if (supaChunks.length === 0) return [];

  let kwMin = Infinity, kwMax = -Infinity;
  const partial = supaChunks.map(chunk => {
    const sem = dotProduct(queryVec, chunk.embedding);
    const kw  = keywordScore(queryWords, chunk.text + ' ' + chunk.title);
    if (kw < kwMin) kwMin = kw;
    if (kw > kwMax) kwMax = kw;
    return { id: chunk.id, title: chunk.title, text: chunk.text, words: chunk.words, sem, kw };
  });

  const kwRange = kwMax - kwMin || 1;
  const scored = partial.map(c => {
    const kwNorm = (c.kw - kwMin) / kwRange;
    const score  = SEMANTIC_WEIGHT * c.sem + KEYWORD_WEIGHT * kwNorm;
    return { id: c.id, title: c.title, text: c.text, words: c.words, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, topK);
}

export async function getContextForPrompt(question, topK = 5) {
  const results = await searchChunks(question, topK);
  return results.map(r => `[Source : ${r.title}]\n${r.text}`).join('\n\n---\n\n');
}

export function getIndexStats() {
  const index = loadIndex();
  return { chunks: index.chunks.length, model: index.model, dimensions: index.dimensions };
}
