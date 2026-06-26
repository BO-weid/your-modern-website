#!/usr/bin/env node
/**
 * Découpe connaissances-weid.md en chunks thématiques et génère des embeddings
 * locaux via @huggingface/transformers (modèle Xenova/multilingual-e5-small).
 *
 * Aucune clé API requise — le modèle tourne entièrement en local (RGPD ✓).
 * Premier lancement : télécharge ~117 Mo depuis HuggingFace Hub (une seule fois).
 *
 * Usage : node scripts/build-embeddings.js
 * Résultat : embeddings.json à la racine du projet
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PROJECT_ROOT = path.resolve(__dirname, '..');
const KNOWLEDGE_FILE = path.join(PROJECT_ROOT, 'connaissances-weid.md');
const OUTPUT_FILE = path.join(PROJECT_ROOT, 'embeddings.json');

// ── Paramètres ────────────────────────────────────────────────────────────────

const MODEL_NAME = 'Xenova/multilingual-e5-small';
const MAX_WORDS_PER_CHUNK = 450;
const MIN_WORDS_PER_CHUNK = 30;

// Les modèles E5 demandent un préfixe "passage:" pour les documents
// et "query:" pour les questions (au moment de la recherche)
const PASSAGE_PREFIX = 'passage: ';

// ── Chunking ──────────────────────────────────────────────────────────────────

function wordCount(text) {
  return text.split(/\s+/).filter(Boolean).length;
}

function cleanText(text) {
  return text
    .split('\n')
    .map(line => (line.startsWith('- ') ? line.slice(2) : line))
    .filter(line => line.trim())
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function splitLongSection(title, text) {
  const lines = text.split('\n').filter(l => l.trim());
  const subChunks = [];
  let current = [];
  let part = 1;

  for (const line of lines) {
    current.push(line);
    if (wordCount(current.join('\n')) >= MAX_WORDS_PER_CHUNK) {
      subChunks.push({ title: `${title} (${part})`, text: cleanText(current.join('\n')) });
      current = [];
      part++;
    }
  }
  if (current.length > 0 && wordCount(current.join('\n')) >= MIN_WORDS_PER_CHUNK) {
    subChunks.push({ title: `${title} (${part})`, text: cleanText(current.join('\n')) });
  }
  return subChunks;
}

function buildChunks(content) {
  const lines = content.split('\n');
  const sections = [];
  let currentTitle = 'Introduction';
  let currentLines = [];

  for (const line of lines) {
    if (line.startsWith('## ')) {
      if (currentLines.length > 0) {
        sections.push({ title: currentTitle, text: currentLines.join('\n').trim() });
      }
      currentTitle = line.replace('## ', '').trim();
      currentLines = [];
    } else if (!line.startsWith('<!--') && !line.startsWith('# ') && !line.startsWith('>')) {
      currentLines.push(line);
    }
  }
  if (currentLines.length > 0) {
    sections.push({ title: currentTitle, text: currentLines.join('\n').trim() });
  }

  // Découper les sections trop longues, ignorer les trop courtes
  const chunks = [];
  for (const section of sections) {
    const words = wordCount(section.text);
    if (words < MIN_WORDS_PER_CHUNK) continue;
    if (words <= MAX_WORDS_PER_CHUNK) {
      chunks.push({ title: section.title, text: cleanText(section.text) });
    } else {
      chunks.push(...splitLongSection(section.title, section.text));
    }
  }

  // Fusionner les chunks consécutifs trop courts avec leur voisin suivant
  const merged = [];
  let buffer = null;
  for (const chunk of chunks) {
    if (!buffer) {
      buffer = { ...chunk };
    } else if (wordCount(buffer.text) < MIN_WORDS_PER_CHUNK * 2) {
      const shortName = chunk.title.split('/').pop().replace('.tsx', '').replace('.ts', '');
      buffer.text += '\n\n' + chunk.text;
      buffer.title += ' + ' + shortName;
    } else {
      merged.push(buffer);
      buffer = { ...chunk };
    }
  }
  if (buffer) merged.push(buffer);

  return merged;
}

// ── Embeddings locaux ─────────────────────────────────────────────────────────

async function loadModel() {
  // Import dynamique pour éviter un chargement au top-level
  const { pipeline, env } = await import('@huggingface/transformers');

  // Stocker le cache dans le dossier du projet pour faciliter la gestion
  env.cacheDir = path.join(PROJECT_ROOT, '.hf-cache');

  console.log(`   Chargement du modèle ${MODEL_NAME}...`);
  console.log('   (Premier lancement : téléchargement ~117 Mo depuis HuggingFace Hub)');

  const extractor = await pipeline('feature-extraction', MODEL_NAME, {
    dtype: 'fp32',
  });

  return extractor;
}

async function embedTexts(extractor, texts) {
  const embeddings = [];
  for (const text of texts) {
    const output = await extractor(text, { pooling: 'mean', normalize: true });
    // output.data est un Float32Array
    embeddings.push(Array.from(output.data));
  }
  return embeddings;
}

// ── Main ──────────────────────────────────────────────────────────────────────

async function main() {
  console.log('→ Lecture de connaissances-weid.md...');
  const content = fs.readFileSync(KNOWLEDGE_FILE, 'utf-8');

  console.log('→ Découpage en chunks...');
  const chunks = buildChunks(content);

  const sizes = chunks.map(c => wordCount(c.text));
  const avg = Math.round(sizes.reduce((a, b) => a + b, 0) / sizes.length);
  console.log(`   ${chunks.length} chunks — taille : min=${Math.min(...sizes)}, max=${Math.max(...sizes)}, moyenne=${avg} mots`);

  console.log('\n→ Initialisation du modèle d\'embeddings local...');
  const extractor = await loadModel();
  console.log('   Modèle prêt ✓');

  console.log('\n→ Génération des embeddings...');
  const start = Date.now();

  const chunkEmbeddings = [];
  for (let i = 0; i < chunks.length; i++) {
    process.stdout.write(`\r   Chunk ${i + 1}/${chunks.length}...`);
    const text = PASSAGE_PREFIX + chunks[i].title + '\n' + chunks[i].text;
    const [embedding] = await embedTexts(extractor, [text]);
    chunkEmbeddings.push(embedding);
  }
  const elapsed = ((Date.now() - start) / 1000).toFixed(1);
  console.log(`\r   ${chunks.length} embeddings générés en ${elapsed}s ✓`);

  const output = {
    model: MODEL_NAME,
    dimensions: chunkEmbeddings[0].length,
    passage_prefix: PASSAGE_PREFIX,
    query_prefix: 'query: ',
    generated_at: new Date().toISOString(),
    chunks: chunks.map((chunk, i) => ({
      id: i,
      title: chunk.title,
      text: chunk.text,
      words: wordCount(chunk.text),
      embedding: chunkEmbeddings[i],
    })),
  };

  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(output), 'utf-8');
  const fileSizeKB = Math.round(fs.statSync(OUTPUT_FILE).size / 1024);

  console.log('\n✅ Embeddings générés');
  console.log(`   Chunks             : ${chunks.length}`);
  console.log(`   Dimensions         : ${chunkEmbeddings[0].length}`);
  console.log(`   Fichier de sortie  : embeddings.json (${fileSizeKB} KB)`);
  console.log(`   Coût               : $0.00 (modèle local)`);
}

main().catch(err => {
  console.error('\n❌ Erreur :', err.message);
  if (err.message.includes('Cannot find package')) {
    console.error('   → Installe les dépendances : npm install @huggingface/transformers');
  }
  process.exit(1);
});
