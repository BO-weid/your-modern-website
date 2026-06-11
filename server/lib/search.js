/**
 * Recherche hybride dans embeddings.json :
 *   score_final = 0.65 × similarité_cosinus + 0.35 × score_keyword
 *
 * Le pur sémantique est parfois trompé par la polysémie (ex: "concours blancs" vs
 * "concours grandes écoles"). Le composant keyword ancre la recherche sur les termes
 * clés de la question, corrigeant ces cas sans dégrader les autres.
 *
 * Vecteurs déjà L2-normalisés → cosinus = produit scalaire.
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

// ── Chunks à exclure : navigation, UI, pages légales/admin ───────────────────
const SKIP_TITLE_PATTERNS = [
  /Footer/i, /Navbar/i, /NavLink/i, /SEOHead/i, /SchemaJsonLd/i,
  /ScrollToTop/i, /CookieConsent/i, /RankingsDownloadDialog/i,
  /Unsubscribe/i, /Layout/i, /RedirectHandler/i,
  /PolitiqueConfidentialite/i, /MentionsLegales/i,
  /NotFound/i,
];

// Mots vides français à ignorer dans le scoring keyword
const FRENCH_STOP_WORDS = new Set([
  'les', 'des', 'une', 'pour', 'dans', 'est', 'que', 'qui', 'vous',
  'avec', 'sur', 'par', 'mais', 'sont', 'leur', 'tout', 'plus',
  'cette', 'aussi', 'comme', 'bien', 'notre', 'vos', 'nos', 'aux',
  'ces', 'pas', 'ont', 'avoir', 'être', 'nous', 'très',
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

/** Produit scalaire = similarité cosinus pour vecteurs normalisés. */
function dotProduct(a, b) {
  let sum = 0;
  for (let i = 0; i < a.length; i++) sum += a[i] * b[i];
  return sum;
}

/**
 * Score keyword basé sur la fréquence des termes de la requête dans le chunk.
 * Retourne une valeur [0, 1] via normalisation log.
 */
function keywordScore(queryWords, chunkText) {
  if (queryWords.length === 0) return 0;
  const textLower = chunkText.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  let hits = 0;
  for (const word of queryWords) {
    // Matching avec troncature (préfixe de 5 chars minimum) pour couvrir les variantes
    const stem = word.length >= 6 ? word.slice(0, word.length - 2) : word;
    const re = new RegExp(stem, 'g');
    const matches = textLower.match(re);
    if (matches) hits += matches.length;
  }
  // Log-normalisation pour atténuer l'effet des chunks très longs
  const chunkLen = chunkText.split(/\s+/).length;
  return Math.log(1 + hits) / Math.log(1 + chunkLen / 10);
}

/** Tokenise la question en mots significatifs (sans stop words, min 4 chars). */
function tokenizeQuery(question) {
  return question
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')   // retirer les accents pour la comparaison
    .replace(/[^a-z\s]/g, ' ')
    .split(/\s+/)
    .filter(w => w.length >= 4 && !FRENCH_STOP_WORDS.has(w));
}

// ── API publique ──────────────────────────────────────────────────────────────

/**
 * Trouve les K chunks les plus pertinents (hybride sémantique + keyword).
 *
 * @param {string} question  - Question de l'utilisateur
 * @param {number} topK      - Nombre de résultats (défaut : 5)
 * @returns {Array<{ id, title, text, words, score, semanticScore, kwScore }>}
 */
export async function searchChunks(question, topK = 5) {
  const index = loadIndex();
  const queryVec = await embedQuery(question);
  const queryWords = tokenizeQuery(question);

  // Bornes min/max du keyword score pour normalisation inter-chunks
  let kwMin = Infinity, kwMax = -Infinity;
  const searchable = index.chunks.filter(isSearchable);

  const partial = searchable.map(chunk => {
    const sem = dotProduct(queryVec, chunk.embedding);
    const kw  = keywordScore(queryWords, chunk.text + ' ' + chunk.title);
    if (kw < kwMin) kwMin = kw;
    if (kw > kwMax) kwMax = kw;
    return { id: chunk.id, title: chunk.title, text: chunk.text, words: chunk.words, sem, kw };
  });

  // Normaliser le score keyword à [0, 1]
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
 * Retourne uniquement les textes des K meilleurs chunks (pour le prompt LLM).
 */
export async function getContextForPrompt(question, topK = 5) {
  const results = await searchChunks(question, topK);
  return results.map(r => `[Source : ${r.title}]\n${r.text}`).join('\n\n---\n\n');
}

/** Stats de l'index. */
export function getIndexStats() {
  const index = loadIndex();
  return { chunks: index.chunks.length, model: index.model, dimensions: index.dimensions };
}
