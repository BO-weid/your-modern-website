import { useMemo } from 'react';
import { Badge } from '@/components/ui/badge';
import type { CRMTalent } from './CRMTalentsTable';

const NATURE_BADGE: Record<string, string> = {
  'Je suis parent': 'bg-orange-500/20 text-orange-300 border-orange-500/40',
  'Je suis élève': 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
};

const NIVEAU_BADGE: Record<string, string> = {
  'Terminale': 'bg-red-500/20 text-red-300 border-red-500/40',
  'Première': 'bg-blue-500/20 text-blue-300 border-blue-500/40',
  'Seconde': 'bg-violet-500/20 text-violet-300 border-violet-500/40',
  'Post-Bac': 'bg-amber-500/20 text-amber-300 border-amber-500/40',
};

const SOURCE_BADGE: Record<string, string> = {
  'Bulldozer': 'bg-sky-500/20 text-sky-300 border-sky-500/40',
  'Téléc': 'bg-purple-500/20 text-purple-300 border-purple-500/40',
  'Organique': 'bg-green-500/20 text-green-300 border-green-500/40',
};

const QUAL_BADGE: Record<string, string> = {
  'MQL potentiel (dans 1 an)': 'bg-orange-500/20 text-orange-300 border-orange-500/40',
  'MQL potentiel (année pro)': 'bg-orange-500/20 text-orange-300 border-orange-500/40',
  'MQL validé': 'bg-green-500/20 text-green-300 border-green-500/40',
  'A qualifier': 'bg-yellow-500/20 text-yellow-300 border-yellow-500/40',
  'Candidature effectuée': 'bg-blue-500/20 text-blue-300 border-blue-500/40',
  'Entretien planifié': 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40',
  'Candidature en cours': 'bg-purple-500/20 text-purple-300 border-purple-500/40',
  'Déchet': 'bg-red-500/20 text-red-300 border-red-500/40',
  'Deal mort': 'bg-gray-500/20 text-gray-300 border-gray-500/40',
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
        <div key={col.id} className="flex-shrink-0 w-60 flex flex-col">
          <div className="flex items-center gap-2 px-2 py-2 rounded-t-md bg-[hsl(220,20%,14%)] border border-b-0 border-[hsl(220,20%,20%)]">
            <div className={`w-2 h-2 rounded-full ${col.color}`} />
            <span className="text-xs font-medium text-foreground truncate">{col.label}</span>
            <Badge variant="secondary" className="text-[10px] ml-auto px-1.5 py-0">
              {grouped[col.id]?.length || 0}
            </Badge>
          </div>
          <div
            className="flex-1 overflow-y-auto space-y-2 p-2 border border-t-0 border-[hsl(220,20%,20%)] rounded-b-md bg-[hsl(220,20%,11%)]"
            style={{ maxHeight: 'calc(100vh - 400px)' }}
          >
            {grouped[col.id]?.length === 0 && (
              <div className="text-center py-6 text-[10px] text-muted-foreground">Aucun contact</div>
            )}
            {grouped[col.id]?.map(talent => (
              <button
                key={talent.id}
                type="button"
                className="w-full text-left p-3 rounded-lg bg-[hsl(220,20%,14%)] border border-[hsl(220,20%,20%)] hover:border-primary/50 transition-all cursor-pointer space-y-1.5"
                onClick={() => onTalentClick(talent)}
              >
                {/* Name */}
                <div className="font-semibold text-xs text-foreground leading-tight">
                  {talent.nom || '—'}
                </div>
                <div className="text-xs text-muted-foreground leading-tight">
                  {talent.prenom || ''}
                </div>

                {/* Badges row */}
                <div className="flex flex-wrap gap-1 pt-1">
                  {talent.niveau_etudes && (
                    <Badge variant="outline" className={`text-[9px] px-1.5 py-0 rounded-full font-medium ${NIVEAU_BADGE[talent.niveau_etudes] || 'bg-muted text-muted-foreground border-border'}`}>
                      {talent.niveau_etudes}
                    </Badge>
                  )}
                  {talent.source && (
                    <Badge variant="outline" className={`text-[9px] px-1.5 py-0 rounded-full font-medium ${SOURCE_BADGE[talent.source] || 'bg-muted text-muted-foreground border-border'}`}>
                      {talent.source}
                    </Badge>
                  )}
                  {talent.nature_lead && (
                    <Badge variant="outline" className={`text-[9px] px-1.5 py-0 rounded-full font-medium ${NATURE_BADGE[talent.nature_lead] || 'bg-muted text-muted-foreground border-border'}`}>
                      {talent.nature_lead}
                    </Badge>
                  )}
                </div>

                {/* Discipline */}
                {talent.discipline && (
                  <p className="text-[11px] text-foreground/80 leading-snug">
                    {talent.discipline}
                  </p>
                )}

                {/* Comment */}
                {talent.commentaire && (
                  <p className="text-[10px] text-muted-foreground leading-snug line-clamp-4">
                    {talent.commentaire}
                  </p>
                )}

                {/* Qualification badge at bottom */}
                {talent.qualification && (
                  <div className="pt-1">
                    <Badge variant="outline" className={`text-[9px] px-1.5 py-0 rounded-full font-medium ${QUAL_BADGE[talent.qualification] || 'bg-muted text-muted-foreground border-border'}`}>
                      {talent.qualification}
                    </Badge>
                  </div>
                )}
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
