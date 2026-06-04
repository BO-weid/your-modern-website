import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import * as XLSX from 'xlsx';
import type { CRMTalent } from './CRMTalentsTable';

const HEADERS = [
  'Dernière demande', 'Premier contact', 'Prénom', 'Nom', 'Commentaire', 'Nature du lead', 'Discipline',
  "Niveau d'études", 'Statut Contact', 'Qualification', 'Source',
  'Email', 'Téléphone', 'Commentaires', 'Date Next Step', 'Artiste / Sportif',
  'Dernier contact', 'Next Step', 'Quelle classe ?', 'Boucle mail ?', 'Priorité',
];

const KEYS: (keyof CRMTalent)[] = [
  'last_activity_at', 'date_contact', 'prenom', 'nom', 'commentaire', 'nature_lead', 'discipline',
  'niveau_etudes', 'statut_contact', 'qualification', 'source',
  'email', 'telephone', 'commentaires', 'date_next_step', 'artiste_ou_sportif',
  'dernier_contact', 'next_step', 'quelle_classe', 'boucle_mail', 'priorite',
];

const formatVal = (key: keyof CRMTalent, val: any): string => {
  if (val == null) return '';
  if (['date_contact', 'last_activity_at'].includes(key)) {
    try { return format(new Date(val), 'dd/MM/yyyy HH:mm', { locale: fr }); } catch { return String(val); }
  }
  if (['date_next_step', 'dernier_contact'].includes(key)) {
    try { return format(new Date(val), 'dd/MM/yyyy', { locale: fr }); } catch { return String(val); }
  }
  return String(val);
};

const toRows = (talents: CRMTalent[]) =>
  talents.map(t => KEYS.map(k => formatVal(k, t[k])));

export function exportTalentsCSV(talents: CRMTalent[]) {
  const rows = [HEADERS, ...toRows(talents)];
  const csv = rows.map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
  const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `crm-talents-${format(new Date(), 'yyyy-MM-dd')}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export function exportTalentsXLSX(talents: CRMTalent[]) {
  const data = [HEADERS, ...toRows(talents)];
  const ws = XLSX.utils.aoa_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'CRM Talents');
  XLSX.writeFile(wb, `crm-talents-${format(new Date(), 'yyyy-MM-dd')}.xlsx`);
}
