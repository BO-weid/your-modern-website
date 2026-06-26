#!/usr/bin/env node
/**
 * Test du nouveau prompt système (ton sharp + boutons d'action).
 * Usage : node scripts/test-tone.js
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname  = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, '..');

function loadEnv() {
  const envPath = path.join(PROJECT_ROOT, '.env');
  if (!fs.existsSync(envPath)) return;
  fs.readFileSync(envPath, 'utf-8').split('\n').forEach(line => {
    const eq = line.indexOf('=');
    if (eq < 1) return;
    const key = line.slice(0, eq).trim();
    const val = line.slice(eq + 1).trim().replace(/^["']|["']$/g, '');
    if (key) process.env[key] = val;
  });
}
loadEnv();

import { searchChunks } from '../server/lib/search.js';
import { chat }          from '../server/lib/anthropic.js';

const QUESTIONS = [
  'Quels sont les résultats aux concours ?',
  'Je suis sportif de haut niveau, est-ce que WeiD me convient ?',
  'Comment candidater ?',
  'Tu peux me rédiger ma dissertation ?',
  'Quels sont les frais de scolarité ?',
  'C\'est quoi les majeures en prépa ECG ?',
];

async function main() {
  for (const question of QUESTIONS) {
    console.log('\n' + '═'.repeat(65));
    console.log(`❓  ${question}`);
    console.log('─'.repeat(65));

    const chunks  = await searchChunks(question, 5);
    const context = chunks.map(c => `[Source : ${c.title}]\n${c.text}`).join('\n\n---\n\n');
    const result  = await chat(question, context, []);

    // Séparer texte et bloc [ACTIONS] pour l'affichage
    const actionsMatch = result.answer.match(/\[ACTIONS\]([\s\S]*?)\[\/ACTIONS\]/);
    const cleanText    = result.answer.replace(/\[ACTIONS\][\s\S]*?\[\/ACTIONS\]/, '').trim();
    const actionsRaw   = actionsMatch ? actionsMatch[1].trim() : null;

    console.log('💬  Réponse :');
    console.log(cleanText);

    if (actionsRaw) {
      console.log('\n🔗  Boutons [ACTIONS] :');
      actionsRaw.split('\n').filter(Boolean).forEach(line => {
        try {
          const a = JSON.parse(line);
          console.log(`    → "${a.label}"  →  ${a.url}`);
        } catch { console.log(`    ⚠️  JSON invalide : ${line}`); }
      });
    } else {
      console.log('\n    (pas de boutons pour cette question)');
    }

    console.log(`\n📊  in=${result.usage.inputTokens} cacheW=${result.usage.cacheWriteTokens} cacheR=${result.usage.cacheReadTokens} out=${result.usage.outputTokens} | $${result.cost.totalUSD.toFixed(4)} | ${result.cacheStatus}`);
  }

  process.exit(0);
}

main().catch(err => { console.error('Erreur:', err.message); process.exit(1); });
