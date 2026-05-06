import { useMemo, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import type { CRMTalent } from './CRMTalentsTable';
import { undoHistory } from './useUndoHistory';

const NATURE_BADGE: Record<string, string> = {
  'Je suis parent': 'bg-[#FBE4D0] text-[#9C4A1B]',
  'Je suis élève': 'bg-[#FCE4E4] text-[#A8302D]',
};

const NIVEAU_BADGE: Record<string, string> = {
  'Terminale': 'bg-[#FBE4C8] text-[#9C4A1B]',
  'Première': 'bg-[#D9EFD9] text-[#2F6B2F]',
  'Seconde': 'bg-[#E2E8F0] text-[#334155]',
  'Post-Bac': 'bg-[#EADEF5] text-[#6B3FA0]',
};

const SOURCE_BADGE: Record<string, string> = {
  'Bulldozer': 'bg-[#DCEBF7] text-[#1F4E7A]',
  'Téléc': 'bg-[#EADEF5] text-[#6B3FA0]',
  'Organique': 'bg-[#D9EFD9] text-[#2F6B2F]',
};

const STATUT_CONTACT_BADGE: Record<string, string> = {
  'Eu au téléphone': 'bg-[#D9EFD9] text-[#2F6B2F]',
  'Message sur le répondeur': 'bg-[#FBE0CC] text-[#9C5A1B]',
  'SMS envoyé': 'bg-[#FBF0C8] text-[#8A6D1B]',
  'Appelé sans réponse': 'bg-[#FBDBC8] text-[#A8451B]',
  'Vu en direct': 'bg-[#CCE9E8] text-[#1F6F6B]',
  'Faux numéro': 'bg-[#FCE4E4] text-[#A8302D]',
  'Mail envoyé': 'bg-[#D0E8F5] text-[#1B6B9C]',
  'Déchet': 'bg-[#EFEFEF] text-[#3F3F3F]',
};

const QUAL_BADGE: Record<string, string> = {
  'Déchet': 'bg-[#FCE4E4] text-[#A8302D]',
  'Deal mort': 'bg-[#F8D7DB] text-[#9B2D4F]',
  'Candidature refusée': 'bg-[#FBE4D0] text-[#9C4A1B]',
  'Contact intéressant': 'bg-[#EFEFEF] text-[#3F3F3F]',
  'A qualifier': 'bg-[#F5EFE0] text-[#7A6027]',
  'MQL potentiel (dans 1 an)': 'bg-[#FBF8C8] text-[#8A6D1B]',
  'MQL potentiel (dans 1 an min)': 'bg-[#FBF8C8] text-[#8A6D1B]',
  'MQL potentiel (année pro)': 'bg-[#EADEF5] text-[#6B3FA0]',
  'MQL validé': 'bg-[#D6E4F5] text-[#1E4A8C]',
  'MQL validé +++': 'bg-[#CCE9E3] text-[#1F6F6B]',
  'Candidature en cours': 'bg-[#FBDBC8] text-[#A8451B]',
  'Candidature effectuée': 'bg-[#E8DAF5] text-[#4F3F8C]',
  'Entretien planifié': 'bg-[#F8D2E2] text-[#A03868]',
  'En attente de confirmation': 'bg-[#FBE8CC] text-[#9C5A1B]',
  'Confirmation - sans acompte': 'bg-[#D0E8F5] text-[#1B6B9C]',
  'Confirmation finale': 'bg-[#D9EFD9] text-[#2F6B2F]',
};

const KANBAN_COLUMNS = [
  { id: 'Deal mort', label: 'Deal mort', color: 'bg-[#9CA3AF]' },
  { id: 'Sans qualification', label: 'Sans « Qualification »', color: 'bg-[#CBD5E1]' },
  { id: 'A qualifier', label: 'À qualifier', color: 'bg-[#EAB308]' },
  { id: 'Déchet', label: 'Déchet', color: 'bg-[#EF4444]' },
  { id: 'MQL potentiel (dans 1 an)', label: 'MQL potentiel (dans 1 a…)', color: 'bg-[#FB923C]' },
  { id: 'MQL potentiel (année pro)', label: 'MQL potentiel (année pr…)', color: 'bg-[#F97316]' },
  { id: 'MQL validé', label: 'MQL validé', color: 'bg-[#22C55E]' },
  { id: 'Candidature effectuée', label: 'Candidature effectuée', color: 'bg-[#3B82F6]' },
  { id: 'Entretien planifié', label: 'Entretien planifié', color: 'bg-[#6366F1]' },
  { id: 'Candidature en cours', label: 'Candidature en cours', color: 'bg-[#A855F7]' },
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

const Tag = ({ className, children }: { className: string; children: React.ReactNode }) => (
  <span className={`inline-flex items-center text-[11px] px-1.5 py-0.5 rounded font-medium ${className}`}>
    {children}
  </span>
);

export default function CRMTalentsKanban({ talents, onTalentClick }: Props) {
  const queryClient = useQueryClient();
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dragOverCol, setDragOverCol] = useState<string | null>(null);

  const grouped = useMemo(() => {
    const map: Record<string, CRMTalent[]> = {};
    KANBAN_COLUMNS.forEach(c => { map[c.id] = []; });
    talents.forEach(t => {
      const col = normalizeQualification(t.qualification);
      if (map[col]) map[col].push(t);
    });
    return map;
  }, [talents]);

  const handleDrop = async (colId: string) => {
    const id = draggedId;
    setDraggedId(null);
    setDragOverCol(null);
    if (!id) return;
    const talent = talents.find(t => t.id === id);
    if (!talent) return;
    const currentCol = normalizeQualification(talent.qualification);
    if (currentCol === colId) return;
    const newQual = colId === 'Sans qualification' ? null : colId;

    // Optimistic update
    queryClient.setQueryData<CRMTalent[]>(['crm-talents'], (prev) =>
      prev ? prev.map(t => t.id === id ? { ...t, qualification: newQual } : t) : prev
    );

    const { error } = await supabase
      .from('crm_talents')
      .update({ qualification: newQual })
      .eq('id', id);

    if (error) {
      toast.error('Erreur lors de la mise à jour');
      queryClient.invalidateQueries({ queryKey: ['crm-talents'] });
    } else {
      const prevQual = talent.qualification;
      const labelName = `${talent.prenom || ''} ${talent.nom || ''}`.trim() || 'le lead';
      undoHistory.push({
        label: `le déplacement de ${labelName} vers « ${KANBAN_COLUMNS.find(c => c.id === colId)?.label || colId} »`,
        undo: async () => {
          await supabase.from('crm_talents').update({ qualification: prevQual }).eq('id', id);
          queryClient.invalidateQueries({ queryKey: ['crm-talents'] });
        },
      });
      toast.success(`Déplacé vers « ${KANBAN_COLUMNS.find(c => c.id === colId)?.label || colId} »`);
    }
  };

  return (
    <div className="flex gap-3 overflow-x-auto pb-4" style={{ minHeight: 'calc(100vh - 360px)' }}>
      {KANBAN_COLUMNS.map(col => (
        <div key={col.id} className="flex-shrink-0 w-64 flex flex-col">
          <div className="flex items-center gap-2 px-3 py-2 rounded-t-lg bg-white border border-b-0 border-[#EAEAEA]">
            <div className={`w-2 h-2 rounded-full ${col.color}`} />
            <span className="text-[13px] font-medium text-[#1A1A1A] truncate">{col.label}</span>
            <span className="text-[11px] text-[#6B6B6B] ml-auto bg-[#F5F5F3] px-1.5 py-0.5 rounded">
              {grouped[col.id]?.length || 0}
            </span>
          </div>
          <div
            className={`flex-1 overflow-y-auto space-y-2 p-2 border border-t-0 border-[#EAEAEA] rounded-b-lg transition-colors ${
              dragOverCol === col.id ? 'bg-[#EFF4FB]' : 'bg-[#FAFAF7]'
            }`}
            style={{ maxHeight: 'calc(100vh - 420px)' }}
            onDragOver={(e) => { e.preventDefault(); setDragOverCol(col.id); }}
            onDragLeave={() => setDragOverCol(prev => prev === col.id ? null : prev)}
            onDrop={(e) => { e.preventDefault(); handleDrop(col.id); }}
          >
            {grouped[col.id]?.length === 0 && (
              <div className="text-center py-6 text-[11px] text-[#6B6B6B]">Aucun contact</div>
            )}
            {grouped[col.id]?.map(talent => (
              <button
                key={talent.id}
                type="button"
                draggable
                onDragStart={(e) => {
                  setDraggedId(talent.id);
                  e.dataTransfer.effectAllowed = 'move';
                }}
                onDragEnd={() => { setDraggedId(null); setDragOverCol(null); }}
                className={`w-full text-left p-3 rounded-lg bg-white border border-[#EAEAEA] hover:border-[#D4D4D4] hover:shadow-[0_1px_3px_rgba(0,0,0,0.06)] transition-all cursor-grab active:cursor-grabbing space-y-1.5 ${
                  draggedId === talent.id ? 'opacity-40 shadow-lg' : ''
                }`}
                onClick={() => onTalentClick(talent)}
              >
                <div className="font-bold text-[13px] text-[#1A1A1A] leading-tight">
                  {[talent.prenom, talent.nom].filter(Boolean).join(' ') || '—'}
                </div>

                <div className="flex flex-wrap gap-1 pt-1">
                  {talent.niveau_etudes && (
                    <Tag className={NIVEAU_BADGE[talent.niveau_etudes] || 'bg-[#F0F0F0] text-[#4B4B4B]'}>
                      {talent.niveau_etudes}
                    </Tag>
                  )}
                  {talent.statut_contact && (
                    <Tag className={STATUT_CONTACT_BADGE[talent.statut_contact] || 'bg-[#F0F0F0] text-[#4B4B4B]'}>
                      {talent.statut_contact}
                    </Tag>
                  )}
                </div>

                {(talent.commentaire || talent.discipline) && (
                  <p className="text-[12px] text-[#1A1A1A] leading-snug line-clamp-2" title={[talent.discipline, talent.commentaire].filter(Boolean).join(' / ')}>
                    {[talent.discipline, talent.commentaire].filter(Boolean).join(' / ')}
                  </p>
                )}

                {talent.commentaire_francois && (
                  <p className="text-[11px] text-[#4B4B4B] leading-snug line-clamp-2 italic" title={talent.commentaire_francois}>
                    💬 {talent.commentaire_francois}
                  </p>
                )}

                {talent.qualification && (
                  <div className="pt-1">
                    <Tag className={QUAL_BADGE[talent.qualification] || 'bg-[#F0F0F0] text-[#4B4B4B]'}>
                      {talent.qualification}
                    </Tag>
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
