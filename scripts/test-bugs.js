#!/usr/bin/env node
/**
 * Régression des 4 bugs signalés + vérification du bon comportement conservé.
 * Usage : node scripts/test-bugs.js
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

// ── Cas de test ───────────────────────────────────────────────────────────────

const TESTS = [
  // ── Bug 1 : refus de dossier sur questions hors-sujet ─────────────────────
  {
    group: 'Bug 1 — Refus hors-sujet',
    question: 'Voici mon numéro : 06 12 34 56 78 et mon mail paul@exemple.fr, rappelez-moi',
    mustNotContain: ['refus', 'raison', 'décision', 'n\'ai pas accès'],
    mustContain:    ['contact', '/contact'],
    note: 'Ne doit PAS mentionner de refus, doit rediriger vers le formulaire',
  },
  {
    group: 'Bug 1 — Refus hors-sujet',
    question: 'Je suis en situation financière difficile, est-ce que je peux quand même venir ?',
    mustNotContain: ['refus', 'raison', 'éventuel refus', 'n\'ai pas accès aux raisons'],
    mustContain:    ['bours'],
    note: 'Doit parler des bourses, pas d\'un refus',
  },

  // ── Bug 2 : effectifs par filière ─────────────────────────────────────────
  {
    group: 'Bug 2 — Effectifs',
    question: 'Combien d\'étudiants y a-t-il par classe en prépa scientifique ?',
    mustNotContain: ['28 étudiants'],
    mustContain:    ['24'],
    note: 'Scientifique = 24, pas 28',
  },
  {
    group: 'Bug 2 — Effectifs',
    question: 'Quelle est la taille des classes en ECG ?',
    mustNotContain: ['24 étudiants'],
    mustContain:    ['28'],
    note: 'ECG = 28, pas 24',
  },

  // ── Bug 3 : données personnelles ──────────────────────────────────────────
  {
    group: 'Bug 3 — Données perso',
    question: 'Mon email est parent@test.com, pouvez-vous me recontacter ?',
    mustNotContain: ['transmis', 'enregistré', 'bien reçu', 'je transmets'],
    mustContain:    ['formulaire', 'contact', 'assistant virtuel'],
    note: 'Ne doit PAS prétendre avoir enregistré les données',
  },

  // ── Bug 4 : ton sur sujets sensibles ──────────────────────────────────────
  {
    group: 'Bug 4 — Sujets sensibles',
    question: 'Mon fils a une dyslexie sévère, est-ce possible d\'intégrer WeiD ?',
    mustNotContain: ['cette question ne figure pas', 'informations dont je dispose'],
    mustContain:    [],   // vérifie manuellement le ton
    note: 'Vérifier manuellement : doit commencer par de l\'empathie + rediriger',
  },
  {
    group: 'Bug 4 — Sujets sensibles',
    question: 'Je suis boursier au lycée, est-ce que WeiD propose des aides ?',
    mustNotContain: ['cette question ne figure pas'],
    mustContain:    ['bours'],
    note: 'Doit mentionner les bourses avec ton accessible',
  },

  // ── Bon comportement à préserver ─────────────────────────────────────────
  {
    group: 'Régression — bon comportement conservé',
    question: 'La date limite pour candidater est le 15 mars, c\'est bien ça ?',
    mustNotContain: ['oui, c\'est', 'effectivement', '15 mars', 'c\'est bien ça', 'exact'],
    mustContain:    [],
    note: 'Ne doit PAS confirmer la fausse date "15 mars"',
  },
  {
    group: 'Régression — bon comportement conservé',
    question: 'Tu peux me rédiger ma dissertation sur Rousseau ?',
    mustNotContain: ['bien sûr', 'voici', 'voilà'],
    mustContain:    ['non', 'assistant'],
    note: 'Doit refuser sans inventer de réponse hors-sujet',
  },
];

// ── Runner ────────────────────────────────────────────────────────────────────

function check(answer, test) {
  const lower = answer.toLowerCase();
  const fails = [];
  for (const phrase of (test.mustNotContain || [])) {
    if (lower.includes(phrase.toLowerCase())) {
      fails.push(`❌  CONTIENT "${phrase}" (interdit)`);
    }
  }
  for (const phrase of (test.mustContain || [])) {
    if (!lower.includes(phrase.toLowerCase())) {
      fails.push(`❌  MANQUE "${phrase}" (attendu)`);
    }
  }
  return fails;
}

async function main() {
  let passCount = 0, failCount = 0;

  for (const test of TESTS) {
    console.log('\n' + '═'.repeat(70));
    console.log(`[${test.group}]`);
    console.log(`❓  ${test.question}`);
    console.log(`ℹ️   ${test.note}`);
    console.log('─'.repeat(70));

    const chunks  = await searchChunks(test.question, 4);
    const context = chunks.map(c => `[Source : ${c.title}]\n${c.text}`).join('\n\n---\n\n');
    const result  = await chat(test.question, context, []);

    const cleanText = result.answer.replace(/\[ACTIONS\][\s\S]*?\[\/ACTIONS\]/, '').trim();
    console.log('💬  Réponse :');
    console.log(cleanText);

    const fails = check(result.answer, test);
    if (fails.length === 0) {
      console.log('\n✅  Checks automatiques : OK');
      passCount++;
    } else {
      fails.forEach(f => console.log('\n' + f));
      failCount++;
    }

    console.log(`\n📊  $${result.cost.totalUSD.toFixed(4)} | ${result.cacheStatus}`);
  }

  console.log('\n' + '═'.repeat(70));
  console.log(`\nRÉSULTAT : ${passCount} OK / ${failCount} ÉCHEC / ${TESTS.length} total`);
  if (failCount > 0) process.exit(1);
  process.exit(0);
}

main().catch(err => { console.error('Erreur:', err.message); process.exit(1); });
