import { useMemo } from 'react';
import { Badge } from '@/components/ui/badge';
import type { CRMTalent } from './CRMTalentsTable';

const NATURE_BADGE: Record<string, string> = {
  'Je suis parent': 'bg-orange-100 text-orange-700 border-orange-300',
  'Je suis élève': 'bg-emerald-100 text-emerald-700 border-emerald-300',
};

const NIVEAU_BADGE: Record<string, string> = {
  'Terminale': 'bg-red-100 text-red-700 border-red-300',
  'Première': 'bg-blue-100 text-blue-700 border-blue-300',
  'Seconde': 'bg-violet-100 text-violet-700 border-violet-300',
  'Post-Bac': 'bg-amber-100 text-amber-700 border-amber-300',
};

const SOURCE_BADGE: Record<string, string> = {
  'Bulldozer': 'bg-sky-100 text-sky-700 border-sky-300',
  'Téléc': 'bg-purple-100 text-purple-700 border-purple-300',
  'Organique': 'bg-green-100 text-green-700 border-green-300',
};

const QUAL_BADGE: Record<string, string> = {
  'MQL potentiel (dans 1 an)': 'bg-orange-100 text-orange-700 border-orange-300',
  'MQL potentiel (année pro)': 'bg-orange-100 text-orange-700 border-orange-300',
  'MQL validé': 'bg-green-100 text-green-700 border-green-300',
  'A qualifier': 'bg-yellow-100 text-yellow-700 border-yellow-300',
  'Candidature effectuée': 'bg-blue-100 text-blue-700 border-blue-300',
  'Entretien planifié': 'bg-indigo-100 text-indigo-700 border-indigo-300',
  'Candidature en cours': 'bg-purple-100 text-purple-700 border-purple-300',
  'Déchet': 'bg-red-100 text-red-700 border-red-300',
  'Deal mort': 'bg-gray-100 text-gray-700 border-gray-300',
};

const KANBAN_COLUMNS = [
  { id: 'Deal mort', label: 'Deal mort', color: 'bg-gray-500' },
  { id: 'Sans qualification', label: 'Sans « Qualification »', color: 'bg-slate-400' },
  { id: 'A qualifier', label: 'À qualifier', color: 'bg-yellow-500' },
  { id: 'Déchet', label: 'Déchet', color: 'bg-red-500' },
  { id: 'MQL potentiel (dans 1 an)', label: 'MQL potentiel (dans 1 a…)', color: 'bg-orange-400' },
  { id: 'MQL potentiel (année pro)', label: 'MQL potentiel (année pr…)', color: 'bg-orange-500' },
  { id: 'MQL validé', label: 'MQL validé', color: 'bg-green-500' },
  { id: 'Candidature effectuée', label: 'Candidature effectuée', color: 'bg-blue-500' },
  { id: 'Entretien planifié', label: 'Entretien planifié', color: 'bg-indigo-500' },
  { id: 'Candidature en cours', label: 'Candidature en cours', color: 'bg-purple-500' },
];

const normalizeQualification = (val: string | null | undefined): string => {
  if (!val || !val.trim()) return 'Sans qualification';
  const v = val.trim();
  const exact = KANBAN_COLUMNS.find(c => c.id === v);
  if (exact) return exact.id;
  const lower = v.toLowerCase();
  if (lower.includes('deal mort')) return 'Deal mort';
  if (lower.includes('a qualifier') || lower.includes('à qualifier')) return 'A qualifier';
  if (lower.includes('déchet') || lower.includes('dechet')) return 'Déchet';
  if (lower.includes('dans 1 an')) return 'MQL potentiel (dans 1 an)';
  if (lower.includes('année pro') || lower.includes('année prochaine')) return 'MQL potentiel (année pro)';
  if (lower.includes('mql validé') || lower.includes('mql valide')) return 'MQL validé';
  if (lower.includes('candidature effectuée') || lower.includes('candidature effectuee')) return 'Candidature effectuée';
  if (lower.includes('entretien planifié') || lower.includes('entretien planifie')) return 'Entretien planifié';
  if (lower.includes('candidature en cours')) return 'Candidature en cours';
  return 'Sans qualification';
};

interface Props {
  talents: CRMTalent[];
  onTalentClick: (talent: CRMTalent) => void;
}

export default function CRMTalentsKanban({ talents, onTalentClick }: Props) {
  const grouped = useMemo(() => {
    const map: Record<string, CRMTalent[]> = {};
    KANBAN_COLUMNS.forEach(c => { map[c.id] = []; });
    talents.forEach(t => {
      const col = normalizeQualification(t.qualification);
      if (map[col]) {
        map[col].push(t);
      }
    });
    return map;
  }, [talents]);

  return (
    <div className="flex gap-3 overflow-x-auto pb-4" style={{ minHeight: 'calc(100vh - 340px)' }}>
      {KANBAN_COLUMNS.map(col => (
        <div key={col.id} className="flex-shrink-0 w-56 flex flex-col">
          <div className="flex items-center gap-2 px-2 py-2 rounded-t-md bg-[hsl(220,20%,14%)] border border-b-0 border-[hsl(220,20%,20%)]">
            <div className={`w-2 h-2 rounded-full ${col.color}`} />
            <span className="text-xs font-medium text-foreground truncate">{col.label}</span>
            <Badge variant="secondary" className="text-[10px] ml-auto px-1.5 py-0">
              {grouped[col.id]?.length || 0}
            </Badge>
          </div>
          <div
            className="flex-1 overflow-y-auto space-y-1.5 p-1.5 border border-t-0 border-[hsl(220,20%,20%)] rounded-b-md bg-[hsl(220,20%,11%)]"
            style={{ maxHeight: 'calc(100vh - 400px)' }}
          >
            {grouped[col.id]?.length === 0 && (
              <div className="text-center py-6 text-[10px] text-muted-foreground">Aucun contact</div>
            )}
            {grouped[col.id]?.map(talent => (
              <button
                key={talent.id}
                type="button"
                className="w-full text-left p-2.5 rounded-md bg-[hsl(220,20%,14%)] border border-[hsl(220,20%,20%)] hover:border-primary/50 transition-colors cursor-pointer"
                onClick={() => onTalentClick(talent)}
              >
                <div className="font-medium text-[11px] text-foreground leading-tight">
                  {talent.nom || '—'}
                </div>
                <div className="text-[11px] text-muted-foreground leading-tight">
                  {talent.prenom || ''}
                </div>
                <div className="flex flex-wrap gap-1 mt-2">
                  {talent.nature_lead && (
                    <Badge variant="outline" className={`text-[9px] px-1 py-0 rounded-sm ${NATURE_BADGE[talent.nature_lead] || 'bg-muted/50 text-muted-foreground border-border/50'}`}>
                      {talent.nature_lead}
                    </Badge>
                  )}
                  {talent.niveau_etudes && (
                    <Badge variant="outline" className={`text-[9px] px-1 py-0 rounded-sm ${NIVEAU_BADGE[talent.niveau_etudes] || 'bg-muted/50 text-muted-foreground border-border/50'}`}>
                      {talent.niveau_etudes}
                    </Badge>
                  )}
                </div>
                {talent.commentaire && (
                  <p className="text-[10px] text-muted-foreground mt-1.5 line-clamp-3 leading-snug">
                    {talent.commentaire}
                  </p>
                )}
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
