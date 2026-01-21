import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

// SIGEM Rankings data
const sigemRankings = [
  { rank: 1, evolution: null, name: 'Lycée privé Sainte Geneviève (VERSAILLES)', score: 1299 },
  { rank: 2, evolution: null, name: 'Lycée Louis Le Grand (PARIS)', score: 1260 },
  { rank: 3, evolution: 2, name: 'Lycée Henri IV (PARIS)', score: 1236 },
  { rank: 4, evolution: -1, name: 'Centre Madeleine Daniélou (RUEIL-MALMAISON)', score: 1221 },
  { rank: 5, evolution: 2, name: 'Lycée Sainte-Marie (LYON)', score: 1088 },
  { rank: 6, evolution: null, name: 'Lycée Stanislas (PARIS)', score: 1087 },
  { rank: 7, evolution: -3, name: 'Lycée Notre Dame du Grandchamp (VERSAILLES)', score: 1002 },
  { rank: 8, evolution: null, name: 'Lycée Saint-Louis De Gonzague (PARIS)', score: 985 },
  { rank: 9, evolution: 6, name: 'WeiD Prépa (PARIS)', score: 958 },
  { rank: 10, evolution: 2, name: 'Lycée Notre Dame de Sainte Croix (NEUILLY-SUR-SEINE)', score: 951 },
  { rank: 11, evolution: null, name: 'Lycée Saint-Louis (PARIS)', score: 949 },
  { rank: 12, evolution: -2, name: 'Lycée Hoche (VERSAILLES)', score: 830 },
  { rank: 13, evolution: 4, name: 'Institution des Chartreux (LYON)', score: 828 },
  { rank: 14, evolution: 10, name: 'Lycée Chateaubriand (RENNES)', score: 828 },
  { rank: 15, evolution: 14, name: 'Lycée Pierre de Fermat (TOULOUSE)', score: 807 },
  { rank: 16, evolution: 6, name: 'Lycée Notre Dame des Minimes (LYON)', score: 796 },
  { rank: 17, evolution: 19, name: 'Lycée Michelet (VANVES)', score: 775 },
  { rank: 18, evolution: 16, name: 'Lycée Joffre (MONTPELLIER)', score: 762 },
  { rank: 19, evolution: -3, name: 'Lycée du Parc (LYON)', score: 751 },
  { rank: 20, evolution: null, name: 'Lycée Ampère (LYON)', score: 742 },
];

// Major-Prépa Value Added Rankings data
const valueAddedRankings = [
  { rank: 1, name: 'WeiD Prépa (PARIS)', note: 98.8, rmi: 4335, rmf: 1347 },
  { rank: 2, name: 'Lycée Jacques Decour (PARIS)', note: 97.6, rmi: 5341, rmf: 3956 },
  { rank: 3, name: 'Lycée Teilhard De Chardin (SAINT-MAUR-DES-FOSSES)', note: 96.8, rmi: 5247, rmf: 3743 },
  { rank: 4, name: 'Lycée Claude Monet (PARIS)', note: 95.4, rmi: 4342, rmf: 3367 },
  { rank: 5, name: 'Lycée Pontus De Tyard (CHALON-SUR-SAÔNE)', note: 93.6, rmi: 4771, rmf: 3408 },
  { rank: 6, name: 'Lycée Louis Pergaud (BESANÇON)', note: 93.5, rmi: 4171, rmf: 3082 },
  { rank: 7, name: "Lycée Jeanne D'Albret (SAINT-GERMAIN-EN-LAYE)", note: 93, rmi: 4822, rmf: 3474 },
  { rank: 8, name: 'Lycée Hector Berlioz (VINCENNES)', note: 92.8, rmi: 5021, rmf: 4267 },
  { rank: 9, name: 'Lycée Dupuy De Lôme (LORIENT)', note: 91.3, rmi: 4987, rmf: 4043 },
  { rank: 10, name: 'Lycée La Folie Saint-James (NEUILLY-SUR-SEINE)', note: 90.1, rmi: 4286, rmf: 3719 },
  { rank: 11, name: 'Lycée Descartes (ANTONY)', note: 90.1, rmi: 5313, rmf: 4093 },
  { rank: 12, name: 'Lycée Gustave Courbet (BELFORT)', note: 89.8, rmi: 5317, rmf: 4330 },
];

const formatEvolution = (evolution: number | null): string => {
  if (evolution === null) return '=';
  if (evolution > 0) return `+${evolution}`;
  return `${evolution}`;
};

export const generateRankingsPdf = (): void => {
  const doc = new jsPDF();
  const primaryColor: [number, number, number] = [200, 155, 0]; // Gold color
  const darkColor: [number, number, number] = [30, 30, 30];
  
  // Title
  doc.setFontSize(24);
  doc.setTextColor(...darkColor);
  doc.text('Classements Prépa ECG 2025', 105, 25, { align: 'center' });
  
  doc.setFontSize(12);
  doc.setTextColor(100, 100, 100);
  doc.text('WeiD Prépa - Excellence et progression', 105, 33, { align: 'center' });
  
  // SIGEM Ranking Section
  doc.setFontSize(16);
  doc.setTextColor(...primaryColor);
  doc.text('Classement officiel SIGEM', 14, 48);
  
  doc.setFontSize(10);
  doc.setTextColor(100, 100, 100);
  doc.text('Top 20 des prépas ECG selon le score SIGEM 2023/2024', 14, 55);
  
  // SIGEM Table
  autoTable(doc, {
    startY: 60,
    head: [['Rang', 'Évol.', 'Établissement', 'Score']],
    body: sigemRankings.map(item => [
      item.rank.toString(),
      formatEvolution(item.evolution),
      item.name,
      item.score.toString()
    ]),
    headStyles: {
      fillColor: darkColor,
      textColor: [255, 255, 255],
      fontSize: 9,
      fontStyle: 'bold',
    },
    bodyStyles: {
      fontSize: 8,
      textColor: darkColor,
    },
    alternateRowStyles: {
      fillColor: [245, 245, 245],
    },
    columnStyles: {
      0: { cellWidth: 15, halign: 'center' },
      1: { cellWidth: 15, halign: 'center' },
      2: { cellWidth: 120 },
      3: { cellWidth: 20, halign: 'center', fontStyle: 'bold' },
    },
    didParseCell: (data) => {
      // Highlight WeiD row
      if (data.section === 'body' && data.row.index === 8) {
        data.cell.styles.fillColor = [255, 248, 220];
        data.cell.styles.fontStyle = 'bold';
        if (data.column.index === 2) {
          data.cell.styles.textColor = primaryColor;
        }
      }
    },
    margin: { left: 14, right: 14 },
  });
  
  // New page for Major-Prépa ranking
  doc.addPage();
  
  // Major-Prépa Title
  doc.setFontSize(16);
  doc.setTextColor(...primaryColor);
  doc.text('Classement Major-Prépa (Progression)', 14, 25);
  
  doc.setFontSize(10);
  doc.setTextColor(100, 100, 100);
  doc.text('Top 12 des prépas ECG selon la valeur ajoutée 2025', 14, 32);
  
  // Value Added Table
  autoTable(doc, {
    startY: 40,
    head: [['Rang', 'Établissement', 'Note', 'RMI', 'RMF']],
    body: valueAddedRankings.map(item => [
      item.rank.toString(),
      item.name,
      item.note.toFixed(1),
      item.rmi.toLocaleString(),
      item.rmf.toLocaleString()
    ]),
    headStyles: {
      fillColor: darkColor,
      textColor: [255, 255, 255],
      fontSize: 9,
      fontStyle: 'bold',
    },
    bodyStyles: {
      fontSize: 8,
      textColor: darkColor,
    },
    alternateRowStyles: {
      fillColor: [245, 245, 245],
    },
    columnStyles: {
      0: { cellWidth: 15, halign: 'center' },
      1: { cellWidth: 95 },
      2: { cellWidth: 20, halign: 'center', fontStyle: 'bold' },
      3: { cellWidth: 25, halign: 'center' },
      4: { cellWidth: 25, halign: 'center' },
    },
    didParseCell: (data) => {
      // Highlight WeiD row (first row)
      if (data.section === 'body' && data.row.index === 0) {
        data.cell.styles.fillColor = [255, 248, 220];
        data.cell.styles.fontStyle = 'bold';
        if (data.column.index === 1 || data.column.index === 2) {
          data.cell.styles.textColor = primaryColor;
        }
      }
    },
    margin: { left: 14, right: 14 },
  });
  
  // Legend
  const finalY = (doc as any).lastAutoTable.finalY + 15;
  
  doc.setFontSize(11);
  doc.setTextColor(...darkColor);
  doc.text('Légende :', 14, finalY);
  
  doc.setFontSize(9);
  doc.setTextColor(100, 100, 100);
  doc.text('• RMI : Rang moyen initial (niveau des étudiants à l\'entrée)', 14, finalY + 8);
  doc.text('• RMF : Rang moyen final (performance aux concours)', 14, finalY + 15);
  doc.text('• Note : Indicateur de progression (plus le score est élevé, meilleure est la progression)', 14, finalY + 22);
  
  // Footer
  doc.setFontSize(9);
  doc.setTextColor(...primaryColor);
  doc.text('WeiD Prépa - N°1 de la progression en France', 105, 280, { align: 'center' });
  
  doc.setFontSize(8);
  doc.setTextColor(150, 150, 150);
  doc.text('www.weid.fr | contact@weid.fr', 105, 287, { align: 'center' });
  
  // Save PDF
  doc.save('classements-weid-2025.pdf');
};
