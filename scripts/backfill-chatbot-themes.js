#!/usr/bin/env node
/**
 * Backfill : classe par thème les conversations chatbot déjà enregistrées
 * (celles dont le champ `theme` est encore vide), avec le même prompt et le
 * même modèle (claude-haiku-4-5) que l'Edge Function weid-chat.
 *
 * Nécessite la clé service_role (l'update contourne la RLS) :
 *   SUPABASE_SERVICE_ROLE_KEY=xxx node scripts/backfill-chatbot-themes.js
 *
 * SUPABASE_URL et ANTHROPIC_API_KEY sont lus depuis .env (ou l'environnement).
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createClient } from '@supabase/supabase-js';
import Anthropic from '@anthropic-ai/sdk';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, '..');

function loadEnv() {
  const envPath = path.join(PROJECT_ROOT, '.env');
  if (!fs.existsSync(envPath)) return;
  fs.readFileSync(envPath, 'utf-8').split('\n').forEach((line) => {
    const eq = line.indexOf('=');
    if (eq < 1) return;
    const key = line.slice(0, eq).trim();
    const val = line.slice(eq + 1).trim().replace(/^["']|["']$/g, '');
    if (key && process.env[key] === undefined) process.env[key] = val;
  });
}
loadEnv();

const SUPABASE_URL = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;

if (!SUPABASE_URL || !SERVICE_KEY || !ANTHROPIC_API_KEY) {
  console.error(
    '❌ Variables manquantes. Requis : SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, ANTHROPIC_API_KEY.\n' +
    '   Ex : SUPABASE_SERVICE_ROLE_KEY=xxx node scripts/backfill-chatbot-themes.js',
  );
  process.exit(1);
}

const THEMES = [
  'Bourses & tarifs',
  'Admission & concours',
  'Hébergement',
  'Reconnaissance / CPGE',
  'Formations',
  'Vie étudiante',
  'Autre',
];

const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim();
function matchTheme(out) {
  const o = norm(out);
  return (
    THEMES.find((t) => norm(t) === o) ??
    THEMES.find((t) => o.includes(norm(t)) || norm(t).includes(o)) ??
    'Autre'
  );
}

const anthropic = new Anthropic({ apiKey: ANTHROPIC_API_KEY });
const supabase = createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false } });

const SYSTEM =
  "Tu es un classifieur pour le site d'une prépa (WeiD Education). " +
  'Classe la question du visiteur dans EXACTEMENT une de ces catégories :\n' +
  THEMES.map((t) => `- ${t}`).join('\n') +
  '\nRéponds UNIQUEMENT par le libellé exact de la catégorie, sans ponctuation ni phrase.';

async function classify(question) {
  try {
    const msg = await anthropic.messages.create({
      model: 'claude-haiku-4-5',
      max_tokens: 24,
      system: SYSTEM,
      messages: [{ role: 'user', content: question }],
    });
    const raw = (msg.content.find((b) => b.type === 'text')?.text ?? '').trim();
    return matchTheme(raw);
  } catch (e) {
    console.warn('  ⚠️ classification échouée, thème = Autre :', e.message);
    return 'Autre';
  }
}

async function main() {
  console.log('→ Recherche des conversations sans thème…');
  const { data: rows, error } = await supabase
    .from('chatbot_conversations')
    .select('id, question')
    .is('theme', null)
    .order('created_at', { ascending: true });

  if (error) {
    console.error('❌ Lecture Supabase :', error.message);
    process.exit(1);
  }
  if (!rows || rows.length === 0) {
    console.log('✓ Rien à faire : toutes les conversations ont déjà un thème.');
    return;
  }

  console.log(`   ${rows.length} conversation(s) à classer.`);
  let ok = 0;
  for (const [i, row] of rows.entries()) {
    const theme = await classify(row.question);
    const { error: upErr } = await supabase
      .from('chatbot_conversations')
      .update({ theme })
      .eq('id', row.id);
    if (upErr) {
      console.error(`   [${i + 1}/${rows.length}] update échoué (${row.id}) :`, upErr.message);
    } else {
      ok++;
      console.log(`   [${i + 1}/${rows.length}] "${row.question.slice(0, 45)}" → ${theme}`);
    }
  }
  console.log(`\n✓ Terminé : ${ok}/${rows.length} conversation(s) classées.`);
}

main().catch((e) => {
  console.error('❌ Erreur :', e);
  process.exit(1);
});
