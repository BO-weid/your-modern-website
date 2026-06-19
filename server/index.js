/**
 * Serveur API WeiD Chatbot — Express sur le port 3001.
 *
 * Le site Vite (port 8080) proxifie /api/* vers ce serveur,
 * de sorte que la clé API Anthropic ne transite jamais par le navigateur.
 *
 * Démarrage :
 *   node server/index.js
 * ou avec les deux serveurs en parallèle :
 *   npm run dev:full
 */

import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname  = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, '..');

// ── Chargement du .env ───────────────────────────────────────────────────────

function loadEnv() {
  const envPath = path.join(PROJECT_ROOT, '.env');
  if (!fs.existsSync(envPath)) return;
  fs.readFileSync(envPath, 'utf-8')
    .split('\n')
    .forEach(line => {
      const eq = line.indexOf('=');
      if (eq < 1) return;
      const key = line.slice(0, eq).trim();
      const val = line.slice(eq + 1).trim().replace(/^["']|["']$/g, '');
      if (key) process.env[key] = val; // dernière valeur gagne (écrase les doublons)
    });
}
loadEnv();

// ── Imports internes (après chargement du .env) ───────────────────────────────

import { searchChunks, getContextForPrompt } from './lib/search.js';
import { chat }                               from './lib/anthropic.js';
import { getExtractor }                       from './lib/embedder.js';

const app  = express();
const PORT = process.env.API_PORT || 3001;

// ── Middleware ────────────────────────────────────────────────────────────────

// En production (SERVE_STATIC=true), on sert le build React depuis dist/
// En dev, Vite s'en charge et proxifie /api vers ce serveur
const SERVE_STATIC = process.env.SERVE_STATIC === 'true'
  || fs.existsSync(path.join(PROJECT_ROOT, 'dist', 'index.html'));

app.use(cors({
  origin: '*',  // tunnel public → on accepte toutes les origines
  methods: ['POST', 'GET'],
}));
app.use(express.json({ limit: '50kb' }));

// ── Validation entrée ─────────────────────────────────────────────────────────

function validateChatBody(body) {
  const errors = [];
  if (typeof body.question !== 'string' || !body.question.trim()) {
    errors.push('"question" (string) est requis');
  }
  if (body.question && body.question.length > 500) {
    errors.push('"question" doit faire moins de 500 caractères');
  }
  if (body.history !== undefined && !Array.isArray(body.history)) {
    errors.push('"history" doit être un tableau');
  }
  if (Array.isArray(body.history) && body.history.length > 20) {
    errors.push('"history" ne peut contenir plus de 20 messages');
  }
  return errors;
}

// ── POST /api/chat ────────────────────────────────────────────────────────────

app.post('/api/chat', async (req, res) => {
  const errors = validateChatBody(req.body);
  if (errors.length) {
    return res.status(400).json({ error: errors.join('; ') });
  }

  const { question, history = [] } = req.body;

  try {
    // 1. Recherche des chunks pertinents (4 = meilleur équilibre signal/bruit)
    const chunks    = await searchChunks(question, 4);
    const context   = chunks.map(c => `[Source : ${c.title}]\n${c.text}`).join('\n\n---\n\n');

    // 2. Appel Anthropic avec caching
    const result = await chat(question, context, history);

    // 3. Log console (utile en développement)
    const cacheIcon = result.cacheStatus === 'hit' ? '💾 CACHE HIT' :
                      result.cacheStatus === 'write' ? '✍  CACHE WRITE' : '○ no cache';
    console.log(
      `[chat] "${question.slice(0, 60)}..." | ` +
      `in=${result.usage.inputTokens} out=${result.usage.outputTokens} ` +
      `cacheW=${result.usage.cacheWriteTokens} cacheR=${result.usage.cacheReadTokens} ` +
      `| $${result.cost.totalUSD.toFixed(5)} | ${cacheIcon}`
    );

    // 4. Réponse au frontend
    res.json({
      answer:      result.answer,
      chunks:      chunks.map(c => ({ id: c.id, title: c.title, score: c.score })),
      // Métriques exposées uniquement (pas les clés, pas le contexte complet)
      meta: {
        model:            result.model,
        inputTokens:      result.usage.inputTokens,
        outputTokens:     result.usage.outputTokens,
        cacheWriteTokens: result.usage.cacheWriteTokens,
        cacheReadTokens:  result.usage.cacheReadTokens,
        costUSD:          result.cost.totalUSD,
        cacheStatus:      result.cacheStatus,
      },
    });

  } catch (err) {
    console.error('[chat] erreur :', err.message);

    // Messages d'erreur sécurisés (pas de stack trace en prod)
    if (err.message.includes('ANTHROPIC_API_KEY')) {
      return res.status(500).json({ error: 'Clé API Anthropic non configurée côté serveur.' });
    }
    if (err.status === 429) {
      return res.status(429).json({ error: 'Trop de requêtes. Réessaie dans quelques secondes.' });
    }
    if (err.status === 401) {
      return res.status(500).json({ error: 'Clé API invalide.' });
    }
    res.status(500).json({ error: 'Erreur interne du serveur de chat.' });
  }
});

// ── GET /api/health ───────────────────────────────────────────────────────────

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    anthropicKeySet: !!process.env.ANTHROPIC_API_KEY,
    timestamp: new Date().toISOString(),
  });
});

// ── Fichiers statiques (build production) ────────────────────────────────────

const DIST_DIR = path.join(PROJECT_ROOT, 'dist');

if (SERVE_STATIC) {
  // Sert les assets (JS, CSS, images...)
  app.use(express.static(DIST_DIR));
  // Toutes les routes non-API → index.html (React Router SPA)
  app.get(/^(?!\/api).*$/, (_req, res) => {
    res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
}

// ── Démarrage ─────────────────────────────────────────────────────────────────

async function start() {
  console.log('→ Chargement du modèle d\'embeddings...');
  await getExtractor();
  console.log('   Modèle prêt ✓');

  if (SERVE_STATIC) {
    console.log('   Mode production : fichiers statiques servis depuis dist/');
  }

  app.listen(PORT, () => {
    console.log(`\n🟢  Serveur WeiD lancé sur http://localhost:${PORT}`);
    console.log(`   POST /api/chat   — chatbot`);
    console.log(`   GET  /api/health — healthcheck`);
    if (SERVE_STATIC) console.log(`   GET  /*          — site React (build)\n`);
  });
}

start().catch(err => {
  console.error('❌ Erreur au démarrage :', err.message);
  process.exit(1);
});
