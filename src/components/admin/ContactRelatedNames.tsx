/**
 * Bandeau « Nom de famille similaire » dans la fiche contact.
 *
 * Besoin métier : la personne qui a téléchargé une brochure / est venue en JPO
 * n'est souvent PAS celle qui candidate (mère vs fille, p. ex. les « Lautrette »).
 * Même foyer, mais tél/mail différents → invisible. Le seul fil rouge est le NOM.
 *
 * Ce composant signale, à l'ouverture de la fiche, les AUTRES contacts au même
 * nom de famille QUI ONT DÉJÀ UN DOSSIER (candidature, JPO ou stage). On n'affiche
 * pas les homonymes « vides » (pas de bruit type « Martin »). Objectif : voir d'un
 * coup d'œil « inutile de rappeler, la famille a déjà candidaté / décliné ».
 *
 * 100 % LECTURE SEULE : aucune écriture, aucune fusion. Cliquer un proche ouvre
 * simplement sa fiche. La décision reste humaine.
 */
import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { AlertTriangle, ChevronRight } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { supabase } from '@/integrations/supabase/client';
import { normalizeName, normalizePhone } from '@/lib/householdMatch';
import { getCandidatureStatusMeta } from '@/lib/candidatureStatusLabel';
import { useContactProfile } from '@/hooks/useContactProfile';

interface ContactRelatedNamesProps {
  contactId: string;
  lastName?: string | null;
  phone?: string | null;
  codePostal?: string | null;
  ville?: string | null;
}

interface RelatedContactRow {
  id: string;
  first_name: string | null;
  last_name: string | null;
  email: string | null;
  phone: string | null;
  code_postal: string | null;
  ville: string | null;
}

interface Dossier {
  candidatures: { program: string | null; status: string | null }[];
  jpoCount: number;
  stageCount: number;
}

const ContactRelatedNames = ({ contactId, lastName, phone, codePostal, ville }: ContactRelatedNamesProps) => {
  const { openContactProfile } = useContactProfile();
  const normLast = normalizeName(lastName);

  // 1) Autres contacts au même nom de famille (match exact insensible à la casse,
  //    affiné côté client sur le nom normalisé pour absorber casse/espaces).
  const { data: sameName = [] } = useQuery({
    queryKey: ['related-lastname', contactId, normLast],
    enabled: !!contactId && normLast.length >= 2,
    queryFn: async () => {
      // select('*') : on récupère la ligne complète pour que, au clic sur un
      // proche, sa fiche s'ouvre entièrement renseignée (statut, classe, notes…).
      const { data, error } = await supabase
        .from('contacts')
        .select('*')
        .ilike('last_name', (lastName || '').trim())
        .neq('id', contactId)
        .limit(50);
      if (error) throw error;
      return ((data as RelatedContactRow[] | null) || []).filter(
        (c) => normalizeName(c.last_name) === normLast,
      );
    },
  });

  const ids = useMemo(() => sameName.map((c) => c.id), [sameName]);
  const idsKey = ids.join(',');

  // 2) Pour ces contacts, on récupère leurs dossiers (candidatures / JPO / stages).
  const { data: dossierMap } = useQuery({
    queryKey: ['related-lastname-dossiers', idsKey],
    enabled: ids.length > 0,
    queryFn: async () => {
      const [candRes, jpoRes, stageRes] = await Promise.all([
        supabase.from('candidatures').select('contact_id, program, status, created_at').in('contact_id', ids),
        supabase
          .from('interactions')
          .select('contact_id, interaction_type, event_type')
          .in('contact_id', ids)
          .or('interaction_type.eq.jpo,event_type.ilike.%jpo%'),
        supabase.from('stage_enrollments').select('contact_id').in('contact_id', ids),
      ]);
      if (candRes.error) throw candRes.error;
      if (jpoRes.error) throw jpoRes.error;
      if (stageRes.error) throw stageRes.error;

      const map: Record<string, Dossier> = {};
      const ensure = (id: string) => (map[id] ||= { candidatures: [], jpoCount: 0, stageCount: 0 });
      (candRes.data || []).forEach((r: any) => ensure(r.contact_id).candidatures.push({ program: r.program, status: r.status }));
      (jpoRes.data || []).forEach((r: any) => { ensure(r.contact_id).jpoCount += 1; });
      (stageRes.data || []).forEach((r: any) => { ensure(r.contact_id).stageCount += 1; });
      return map;
    },
  });

  // 3) On ne garde que les proches AYANT un dossier (sinon : homonyme « vide »).
  const related = useMemo(() => {
    if (!dossierMap) return [];
    return sameName
      .map((c) => ({ contact: c, dossier: dossierMap[c.id] }))
      .filter((x) => x.dossier && (x.dossier.candidatures.length > 0 || x.dossier.jpoCount > 0 || x.dossier.stageCount > 0));
  }, [sameName, dossierMap]);

  if (related.length === 0) return null;

  const myPhone = normalizePhone(phone);
  const myZip = (codePostal || '').replace(/\s+/g, '').toLowerCase();
  const myVille = normalizeName(ville);

  // Indice de proximité (du plus fort au plus faible), pour aider la vérif à l'œil.
  const proximityHint = (c: RelatedContactRow): string => {
    if (myPhone && myPhone === normalizePhone(c.phone)) return 'même téléphone';
    const cZip = (c.code_postal || '').replace(/\s+/g, '').toLowerCase();
    if (myZip && cZip && myZip === cZip) return 'même code postal';
    if (myVille && normalizeName(c.ville) === myVille) return 'même ville';
    return 'même nom de famille';
  };

  return (
    <Card className="border border-amber-500/40 bg-amber-500/10">
      <CardContent className="p-3 space-y-2">
        <div className="flex items-center gap-2 text-amber-300">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span className="text-sm font-semibold">Nom de famille similaire</span>
        </div>
        <p className="text-xs text-amber-200/80">
          {related.length === 1
            ? '1 contact au même nom a déjà un dossier'
            : `${related.length} contacts au même nom ont déjà un dossier`}{' '}
          (candidature, JPO ou stage). Même foyer&nbsp;? Vérifiez avant de rappeler.
        </p>
        <div className="space-y-2">
          {related.map(({ contact: c, dossier }) => (
            <button
              key={c.id}
              type="button"
              onClick={() => openContactProfile(c as any)}
              className="w-full text-left rounded-md border border-amber-500/20 bg-[hsl(220,20%,12%)] hover:bg-[hsl(220,20%,16%)] p-2 transition-colors"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-medium text-foreground truncate">
                  {c.first_name} {c.last_name}
                </span>
                <ChevronRight className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
              </div>
              <div className="mt-1 flex flex-wrap gap-1">
                {dossier.candidatures.map((cand, i) => {
                  const meta = getCandidatureStatusMeta(cand.status);
                  return (
                    <Badge key={i} className={cn('text-[10px] font-normal', meta.color)}>
                      Candidature · {meta.label}
                    </Badge>
                  );
                })}
                {dossier.jpoCount > 0 && (
                  <Badge className="text-[10px] font-normal bg-blue-500/15 text-blue-300">
                    JPO ({dossier.jpoCount})
                  </Badge>
                )}
                {dossier.stageCount > 0 && (
                  <Badge className="text-[10px] font-normal bg-emerald-500/15 text-emerald-300">
                    Stage ({dossier.stageCount})
                  </Badge>
                )}
              </div>
              <p className="mt-1 text-[10px] text-muted-foreground">{proximityHint(c)}</p>
            </button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default ContactRelatedNames;
