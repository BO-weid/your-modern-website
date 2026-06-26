#!/usr/bin/env node
/**
 * Script de validation de la recherche hybride (sémantique + keyword).
 * Usage : node scripts/test-search.js
 */

import { searchChunks, getIndexStats } from '../server/lib/search.js';

const TEST_QUESTIONS = [
  'Comment se passe la khûbe chez WeiD ?',
  "Quels sont les frais d'inscription en Prépa ECG ?",
  'Je suis sportif de haut niveau, est-ce que WeiD me convient ?',
  'Quels sont les résultats aux concours ?',
  'Quelles sont les spécificités pédagogiques de WeiD ?',
  'Comment candidater à WeiD ?',
  'Où se trouve le campus de WeiD ?',
];

async function main() {
  const stats = getIndexStats();
  console.log(`Index : ${stats.chunks} chunks · ${stats.dimensions} dims · ${stats.model}`);
  console.log('Recherche hybride : 65% sémantique + 35% keyword\n');

  for (const question of TEST_QUESTIONS) {
    console.log('═'.repeat(72));
    console.log(`❓  ${question}`);
    console.log('─'.repeat(72));

    const results = await searchChunks(question, 5);

    results.forEach((r, i) => {
      const bar = '█'.repeat(Math.round(r.score * 18));
      console.log(
        `  #${i + 1}  score=${r.score.toFixed(4)}  [sem=${r.semanticScore.toFixed(3)} kw=${r.kwScore.toFixed(3)}]  ${bar}`
      );
      console.log(`       ${r.title}  (${r.words} mots)`);
      const preview = r.text.split('\n').slice(0, 2).join(' ').slice(0, 200);
      console.log(`       "${preview}..."`);
    });
    console.log('');
  }

  process.exit(0);
}

main().catch(err => { console.error('Erreur:', err.message); process.exit(1); });
