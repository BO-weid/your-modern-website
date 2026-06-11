#!/usr/bin/env node
/**
 * Test de l'API Anthropic avec RAG + Prompt Caching.
 * Appel direct (sans serveur HTTP) pour valider la Phase 3.
 *
 * Usage : node scripts/test-api.js
 * Prérequis : ANTHROPIC_API_KEY dans .env
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname  = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, '..');

// Charger le .env
function loadEnv() {
  const envPath = path.join(PROJECT_ROOT, '.env');
  if (!fs.existsSync(envPath)) return;
  fs.readFileSync(envPath, 'utf-8').split('\n').forEach(line => {
    const eq = line.indexOf('=');
    if (eq < 1) return;
    const key = line.slice(0, eq).trim();
    const val = line.slice(eq + 1).trim().replace(/^["']|["']$/g, '');
    if (key) process.env[key] = val; // dernière valeur gagne
  });
}
loadEnv();

import { searchChunks } from '../server/lib/search.js';
import { chat }          from '../server/lib/anthropic.js';

// ── Questions de test ─────────────────────────────────────────────────────────

const TESTS = [
  {
    label: 'Question 1 (cache write attendu)',
    question: 'Comment se passe la khûbe chez WeiD ?',
  },
  {
    label: 'Question 2 (même sujet → cache hit possible)',
    question: 'Quels sont les avantages de faire sa khûbe à WeiD plutôt qu\'ailleurs ?',
    history: [
      { role: 'user',      content: 'Comment se passe la khûbe chez WeiD ?' },
      { role: 'assistant', content: 'La khûbe chez WeiD est une troisième année conçue comme une opportunité...' },
    ],
  },
  {
    label: 'Question 3 (sujet différent → cache miss)',
    question: 'Je suis sportif de haut niveau, est-ce que WeiD School Talents me convient ?',
  },
  {
    label: 'Question 4 (résultats aux concours)',
    question: 'Quels sont les résultats de WeiD aux concours des grandes écoles ?',
  },
];

// ── Helpers ───────────────────────────────────────────────────────────────────

function formatCost(usd) {
  if (usd < 0.001) return `$${(usd * 1000).toFixed(3)}m` + ' (millièmes de dollar)';
  return `$${usd.toFixed(4)}`;
}

function cacheIcon(status) {
  return status === 'hit' ? '💾 CACHE HIT' : status === 'write' ? '✍  CACHE WRITE' : '○  pas de cache';
}

// ── Main ──────────────────────────────────────────────────────────────────────

async function main() {
  if (!process.env.ANTHROPIC_API_KEY) {
    console.error('❌  ANTHROPIC_API_KEY absent du .env');
    process.exit(1);
  }
  console.log('Clé API chargée ✓  (préfixe : ' + process.env.ANTHROPIC_API_KEY.slice(0, 15) + '...)');
  console.log('');

  let totalCost = 0;

  for (const test of TESTS) {
    console.log('═'.repeat(70));
    console.log(`🧪  ${test.label}`);
    console.log(`❓  ${test.question}`);
    if (test.history) console.log(`    (avec ${test.history.length} messages d'historique)`);
    console.log('─'.repeat(70));

    // Recherche RAG
    const chunks = await searchChunks(test.question, 5);
    console.log('Chunks récupérés :');
    chunks.forEach((c, i) =>
      console.log(`  #${i + 1} score=${c.score.toFixed(4)} — ${c.title} (${c.words}w)`)
    );

    // Construction du contexte
    const context = chunks.map(c => `[Source : ${c.title}]\n${c.text}`).join('\n\n---\n\n');
    const contextTokensEst = Math.round(context.split(/\s+/).length * 1.3);

    console.log(`\nContexte : ~${contextTokensEst} tokens estimés`);
    console.log('Appel Anthropic...');

    // Appel API
    const t0     = Date.now();
    const result = await chat(test.question, context, test.history || []);
    const elapsed = ((Date.now() - t0) / 1000).toFixed(1);

    totalCost += result.cost.totalUSD;

    // Affichage
    console.log('\n💬  Réponse :');
    console.log(result.answer);
    console.log('\n📊  Métriques :');
    console.log(`   Modèle         : ${result.model}`);
    console.log(`   Input tokens   : ${result.usage.inputTokens}`);
    console.log(`   Output tokens  : ${result.usage.outputTokens}`);
    console.log(`   Cache write    : ${result.usage.cacheWriteTokens}`);
    console.log(`   Cache read     : ${result.usage.cacheReadTokens}`);
    console.log(`   Statut cache   : ${cacheIcon(result.cacheStatus)}`);
    console.log(`   Coût           : ${formatCost(result.cost.totalUSD)}`);
    console.log(`   Temps réponse  : ${elapsed}s`);

    if (result.usage.cacheReadTokens > 0) {
      const savedTokens = result.usage.cacheReadTokens;
      const savedUSD = savedTokens * (3.00 - 0.30) / 1_000_000;
      console.log(`   Économie cache : ${formatCost(savedUSD)} ($${(3.00/1e6*savedTokens).toFixed(5)} → $${(0.30/1e6*savedTokens).toFixed(5)})`);
    }
    console.log('');
  }

  console.log('═'.repeat(70));
  console.log(`💰  Coût total des ${TESTS.length} appels : ${formatCost(totalCost)}`);
  console.log(`    Estimation pour 100 questions : ${formatCost(totalCost / TESTS.length * 100)}`);
  process.exit(0);
}

main().catch(err => {
  console.error('❌ Erreur :', err.message);
  if (err.status) console.error('   Status HTTP :', err.status);
  process.exit(1);
});
