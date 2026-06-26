#!/usr/bin/env node
/**
 * Extrait les données dynamiques de Supabase (professeurs, blog…)
 * et les ajoute à connaissances-weid.md pour que le chatbot les connaisse.
 *
 * Usage : node scripts/extract-supabase.js
 * Appelé automatiquement par npm run build.
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createClient } from '@supabase/supabase-js';

const __filename = fileURLToPath(import.meta.url);
const __dirname  = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, '..');

// ── Chargement du .env ────────────────────────────────────────────────────────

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

const SUPABASE_URL = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_PUBLISHABLE_KEY || process.env.VITE_SUPABASE_PUBLISHABLE_KEY;

if (!SUPABASE_URL || !SUPABASE_KEY) {
  console.error('❌  SUPABASE_URL ou SUPABASE_PUBLISHABLE_KEY manquant dans .env');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

const OUTPUT_FILE = path.join(PROJECT_ROOT, 'connaissances-weid.md');

// ── Helpers ───────────────────────────────────────────────────────────────────

function programLabel(programs) {
  if (!programs || programs.length === 0) return '';
  return programs.join(', ');
}

// ── Extraction ────────────────────────────────────────────────────────────────

async function extractProfessors() {
  const { data, error } = await supabase
    .from('professors')
    .select('name, title, subject, bio, qualifications, programs')
    .eq('status', 'active')
    .order('sort_order', { ascending: true });

  if (error) {
    console.warn('   ⚠️  Impossible de récupérer les professeurs :', error.message);
    return '';
  }
  if (!data || data.length === 0) return '';

  const lines = ['## [Supabase] Équipe pédagogique WeiD', ''];

  const byProgram = {};
  for (const prof of data) {
    const progs = prof.programs || ['Tous'];
    for (const prog of progs) {
      if (!byProgram[prog]) byProgram[prog] = [];
      byProgram[prog].push(prof);
    }
  }

  const PROG_LABELS = {
    'prepa-ecg':          'Prépa ECG (Économique et Commerciale)',
    'prepa-scientifique': 'Prépa Scientifique (MPSI / PCSI)',
    'school-talents':     'WeiD School Talents (Bachelor)',
  };

  for (const [prog, profs] of Object.entries(byProgram)) {
    const label = PROG_LABELS[prog] || prog;
    lines.push(`### Professeurs de la ${label}`, '');
    for (const p of profs) {
      lines.push(`**${p.name}**`);
      if (p.title)          lines.push(`- Titre : ${p.title}`);
      if (p.subject)        lines.push(`- Matière : ${p.subject}`);
      if (p.qualifications) lines.push(`- Qualifications : ${p.qualifications}`);
      if (p.bio)            lines.push(`- Biographie : ${p.bio.replace(/\n/g, ' ').slice(0, 500)}`);
      lines.push('');
    }
  }

  return lines.join('\n');
}

async function extractBlogPosts() {
  // Tente de récupérer les articles de blog récents (titre + résumé suffit)
  const { data, error } = await supabase
    .from('blog_posts')
    .select('title, excerpt, category, published_at')
    .eq('status', 'active')
    .order('published_at', { ascending: false })
    .limit(20);

  if (error || !data || data.length === 0) return '';

  const lines = ['## [Supabase] Articles de blog récents', ''];
  for (const post of data) {
    lines.push(`**${post.title}**`);
    if (post.category)     lines.push(`- Catégorie : ${post.category}`);
    if (post.excerpt)      lines.push(`- Résumé : ${post.excerpt.slice(0, 200)}`);
    if (post.published_at) lines.push(`- Publié le : ${post.published_at.slice(0, 10)}`);
    lines.push('');
  }
  return lines.join('\n');
}

async function extractJpoDates() {
  const today = new Date().toISOString().slice(0, 10);
  const { data, error } = await supabase
    .from('jpo_dates')
    .select('date_evenement, event_type, heure_debut, heure_fin, lieu, description, program, allow_registration')
    .eq('is_active', true)
    .gte('date_evenement', today)
    .order('date_evenement', { ascending: true })
    .limit(10);

  if (error) {
    console.warn('   ⚠️  Impossible de récupérer les JPO :', error.message);
    return '';
  }
  if (!data || data.length === 0) return '';

  const lines = ['## [Supabase] Journées Portes Ouvertes (JPO)', ''];
  lines.push('Les prochaines Journées Portes Ouvertes WeiD :');
  lines.push('');

  for (const j of data) {
    const dateStr = new Date(j.date_evenement).toLocaleDateString('fr-FR', {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
    });
    const heures = j.heure_debut
      ? `${j.heure_debut}${j.heure_fin ? ` – ${j.heure_fin}` : ''}`
      : null;
    const label = j.event_type === 'online' ? 'Format en ligne' : `${j.lieu || 'Campus WeiD, 67 avenue Raymond Poincaré, Paris 16ème'}`;

    lines.push(`- **${dateStr}**`);
    if (heures) lines.push(`  - Horaires : ${heures}`);
    lines.push(`  - Format : ${label}`);
    if (j.description) lines.push(`  - Détail : ${j.description.slice(0, 200)}`);
    if (j.program) lines.push(`  - Programme : ${j.program}`);
    if (j.allow_registration) lines.push('  - Inscription possible sur le site');
    lines.push('');
  }

  lines.push('Page d\'inscription : /portes-ouvertes');
  return lines.join('\n');
}

async function extractEvenements() {
  const today = new Date().toISOString().slice(0, 10);
  const { data, error } = await supabase
    .from('evenements')
    .select('titre, date_evenement, type_evenement, resume')
    .eq('status', 'active')
    .gte('date_evenement', today)
    .order('date_evenement', { ascending: true })
    .limit(8);

  if (error || !data || data.length === 0) return '';

  const lines = ['## [Supabase] Événements à venir', ''];
  for (const e of data) {
    const dateStr = new Date(e.date_evenement).toLocaleDateString('fr-FR', {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
    });
    lines.push(`**${e.titre}**`);
    lines.push(`- Date : ${dateStr}`);
    if (e.type_evenement) lines.push(`- Type : ${e.type_evenement}`);
    if (e.resume) lines.push(`- Résumé : ${e.resume.slice(0, 200)}`);
    lines.push('');
  }
  return lines.join('\n');
}

async function extractStudentResults() {
  const { data, error } = await supabase
    .from('student_results')
    .select('student_name, school_integrated, student_type, year, detail')
    .eq('status', 'active')
    .order('sort_order', { ascending: true })
    .limit(40);

  if (error || !data || data.length === 0) return '';

  const byYear = {};
  for (const r of data) {
    const y = r.year || 'N/A';
    if (!byYear[y]) byYear[y] = [];
    byYear[y].push(r);
  }

  const lines = ['## [Supabase] Résultats aux concours — WeiD Prépa ECG', ''];
  lines.push('WeiD publie l\'intégralité de ses résultats étudiant par étudiant :');
  lines.push('');

  const years = Object.keys(byYear).sort().reverse();
  for (const year of years) {
    lines.push(`### Promotion ${year}`);
    for (const r of byYear[year]) {
      const detail = r.detail ? ` (${r.detail.slice(0, 80)})` : '';
      lines.push(`- ${r.student_name} → ${r.school_integrated}${detail}`);
    }
    lines.push('');
  }

  return lines.join('\n');
}

async function extractTestimonials() {
  const { data, error } = await supabase
    .from('testimonials')
    .select('author_first_name, quote, role, program, school_integrated, year')
    .in('status', ['active', 'published'])
    .eq('featured', true)
    .order('sort_order', { ascending: true })
    .limit(12);

  if (error || !data || data.length === 0) return '';

  const lines = ['## [Supabase] Témoignages d\'étudiants WeiD', ''];
  for (const t of data) {
    lines.push(`**${t.author_first_name}**`);
    if (t.role) lines.push(`- ${t.role}${t.school_integrated ? ` — ${t.school_integrated}` : ''}${t.year ? ` (${t.year})` : ''}`);
    if (t.program) lines.push(`- Programme : ${t.program}`);
    lines.push(`- « ${t.quote.slice(0, 300)} »`);
    lines.push('');
  }
  return lines.join('\n');
}

async function extractStages() {
  const { data, error } = await supabase
    .from('stages')
    .select('title, subtitle, description, target_audience, price_display, price_cents, price_cents_member, price_on_request, duration, duration_hours, dates_text, start_date, end_date, location, address, is_remote, features, benefits, slug, status')
    .eq('status', 'active')
    .order('created_at', { ascending: true });

  if (error) {
    console.warn('   ⚠️  Impossible de récupérer les stages :', error.message);
    return '';
  }
  if (!data || data.length === 0) return '';

  const lines = ['## [Supabase] Stages et accompagnements WeiD', ''];

  for (const s of data) {
    lines.push(`### ${s.title}`);
    if (s.subtitle) lines.push(`*${s.subtitle}*`);
    lines.push('');

    // Prix
    if (s.price_on_request) {
      lines.push('- **Tarif** : Sur demande');
    } else if (s.price_display) {
      lines.push(`- **Tarif** : ${s.price_display}`);
      if (s.price_cents_member && s.price_cents && s.price_cents_member !== s.price_cents) {
        const memberPrice = (s.price_cents_member / 100).toFixed(0);
        lines.push(`  (Tarif étudiant WeiD : ${memberPrice} €)`);
      }
    } else if (s.price_cents) {
      lines.push(`- **Tarif** : ${(s.price_cents / 100).toFixed(0)} €`);
    }

    // Dates
    if (s.dates_text) {
      lines.push(`- **Dates** : ${s.dates_text}`);
    } else if (s.start_date) {
      const start = s.start_date.slice(0, 10);
      const end   = s.end_date ? s.end_date.slice(0, 10) : '';
      lines.push(`- **Dates** : ${start}${end ? ` au ${end}` : ''}`);
    }

    // Durée
    if (s.duration) {
      lines.push(`- **Durée** : ${s.duration}`);
    } else if (s.duration_hours) {
      lines.push(`- **Durée** : ${s.duration_hours} heures`);
    }

    // Lieu
    if (s.is_remote) {
      lines.push('- **Lieu** : Distanciel');
    } else if (s.address) {
      lines.push(`- **Lieu** : ${s.location || 'Présentiel'} — ${s.address}`);
    } else if (s.location) {
      lines.push(`- **Lieu** : ${s.location}`);
    }

    // Description
    if (s.description) {
      lines.push(`- **Description** : ${s.description.replace(/\n/g, ' ').slice(0, 400)}`);
    }

    // Public cible
    if (s.target_audience) {
      lines.push(`- **Public** : ${s.target_audience.replace(/\n/g, ' ').slice(0, 300)}`);
    }

    // Points clés
    const features = Array.isArray(s.features) ? s.features : (s.features ? JSON.parse(s.features) : []);
    if (features.length > 0) {
      lines.push('- **Ce que comprend le stage** :');
      for (const f of features.slice(0, 6)) lines.push(`  - ${f}`);
    }

    // URL de la page
    lines.push(`- **Page** : /formations/prepa-ecg/stages/${s.slug}`);
    lines.push('');
  }

  return lines.join('\n');
}

// ── Main ──────────────────────────────────────────────────────────────────────

async function main() {
  console.log('→ Extraction des données Supabase...');

  const [professors, blog, stages, jpoDates, evenements, results, testimonials] = await Promise.all([
    extractProfessors(),
    extractBlogPosts(),
    extractStages(),
    extractJpoDates(),
    extractEvenements(),
    extractStudentResults(),
    extractTestimonials(),
  ]);

  const sections = [professors, blog, stages, jpoDates, evenements, results, testimonials].filter(Boolean).join('\n\n');

  if (!sections) {
    console.log('   Aucune donnée Supabase à ajouter.');
    return;
  }

  // Lire le fichier existant et supprimer les anciennes sections Supabase
  let existing = fs.existsSync(OUTPUT_FILE)
    ? fs.readFileSync(OUTPUT_FILE, 'utf-8')
    : '';

  // Supprimer les sections [Supabase] précédentes (pour éviter les doublons)
  existing = existing.replace(/\n*## \[Supabase\][\s\S]*$/m, '');

  const updated = existing.trimEnd() + '\n\n' + sections;
  fs.writeFileSync(OUTPUT_FILE, updated, 'utf-8');

  const profCount = professors ? (professors.match(/^\*\*/gm) || []).length : 0;
  const blogCount = blog ? (blog.match(/^\*\*/gm) || []).length : 0;

  console.log(`✅  Supabase extrait`);
  const stageCount = stages     ? (stages.match(/^### /gm)       || []).length : 0;
  const jpoCount   = jpoDates   ? (jpoDates.match(/^- \*\*/gm)   || []).length : 0;
  const evtCount   = evenements ? (evenements.match(/^\*\*/gm)    || []).length : 0;
  const resCount   = results    ? (results.match(/^- /gm)         || []).length : 0;
  const testimCount= testimonials ? (testimonials.match(/^\*\*/gm) || []).length : 0;
  if (profCount)   console.log(`   Professeurs ajoutés : ${profCount}`);
  if (blogCount)   console.log(`   Articles de blog    : ${blogCount}`);
  if (stageCount)  console.log(`   Stages ajoutés      : ${stageCount}`);
  if (jpoCount)    console.log(`   Dates JPO           : ${jpoCount}`);
  if (evtCount)    console.log(`   Événements          : ${evtCount}`);
  if (resCount)    console.log(`   Résultats concours  : ${resCount}`);
  if (testimCount) console.log(`   Témoignages         : ${testimCount}`);
}

main().catch(err => {
  console.error('❌  Erreur extraction Supabase :', err.message);
  process.exit(1);
});
