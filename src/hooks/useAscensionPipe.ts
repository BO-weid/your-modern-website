/**
 * Données du pipe CRM Ascension (tables ascension_dossiers / ascension_notes).
 *
 * Les tables ne sont pas encore dans les types Supabase générés → on utilise le
 * cast `.from('table' as never)` (même pattern que le chatbot dans AdminLayout)
 * et on type les résultats à la main ci-dessous.
 *
 * Un « lead » du pipe = un contact + son dossier. Deux origines :
 *  - dossier réel (ascension_dossiers) → position = son étape ;
 *  - contact ayant une interaction Ascension mais pas encore de dossier → lead
 *    « virtuel » affiché en colonne Brochure ; il se matérialise (création du
 *    dossier) au premier geste (drag ou 1ʳᵉ note).
 */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import {
  ASCENSION_PROGRAM_SLUG,
  isValidAscensionStage,
  inferProfil,
  type AscensionStage,
  type AscensionSourceEntry,
  type AscensionProfil,
} from '@/lib/ascensionPipeStatus';

export interface AscensionContactLite {
  id: string;
  first_name: string | null;
  last_name: string | null;
  email: string | null;
  phone: string | null;
  classe: string | null;
  profil: string | null;
}

export interface AscensionDossier {
  id: string;
  contact_id: string;
  candidature_id: string | null;
  stage: string;
  source_entry: string | null;
  profil: string | null;
  rdv_date: string | null;
  /** Conservées pour l'historique (étapes fusionnées dans « Réflexion » en v2). */
  plan_travail_at: string | null;
  rdv_parents_at: string | null;
  reflexion_at: string | null;
  outcome_at: string | null;
  outcome_reason: string | null;
  /** Sortie de tunnel : pourquoi, quoi lui proposer, et quand le relancer. */
  perte_motif: string | null;
  relance_produit: string | null;
  relance_at: string | null;
  entered_at: string | null;
}

export interface AscensionNote {
  id: string;
  dossier_id: string;
  author: string | null;
  body: string;
  stage: string | null;
  created_at: string;
}

/** Représentant légal renseigné sur la candidature (table `parents`). */
export interface AscensionParent {
  civilite: string | null;
  prenom: string | null;
  nom: string | null;
  email: string | null;
  telephone: string | null;
  relation: string | null;
}

export interface AscensionLead {
  contact: AscensionContactLite;
  dossier: AscensionDossier | null;
  stage: AscensionStage;
  virtual: boolean;
  sourceEntry: AscensionSourceEntry | null;
  profil: AscensionProfil | null;
  lastSignal: Date | null;
  /** Parents renseignés sur la candidature (email/téléphone), s'il y en a. */
  parents: AscensionParent[];
}

export const ASCENSION_LEADS_KEY = ['ascension-leads'] as const;

async function fetchAscensionLeads(): Promise<AscensionLead[]> {
  // 1. Dossiers réels.
  const { data: dossiersRaw, error: dErr } = await supabase
    .from('ascension_dossiers' as never)
    .select('*');
  if (dErr) throw dErr;
  const dossiers = (dossiersRaw ?? []) as unknown as AscensionDossier[];

  // 2. Interactions Ascension (brochure / demande de rappel).
  const { data: interRaw, error: iErr } = await supabase
    .from('interactions')
    .select('contact_id, program, comments, submitted_at, created_at')
    .eq('program', ASCENSION_PROGRAM_SLUG);
  if (iErr) throw iErr;

  const interByContact = new Map<string, { source: AscensionSourceEntry; signal: Date | null }>();
  for (const r of (interRaw ?? []) as Array<Record<string, unknown>>) {
    const contactId = r.contact_id as string | null;
    if (!contactId) continue;
    const comments = typeof r.comments === 'string' ? r.comments : '';
    const isRappel = comments.toUpperCase().includes('DEMANDE DE RAPPEL');
    const raw = (r.submitted_at as string) || (r.created_at as string) || null;
    const signal = raw ? new Date(raw) : null;
    const prev = interByContact.get(contactId);
    if (!prev) {
      interByContact.set(contactId, { source: isRappel ? 'rappel' : 'brochure', signal });
    } else if (signal && (!prev.signal || signal > prev.signal)) {
      interByContact.set(contactId, { source: isRappel ? 'rappel' : prev.source, signal });
    }
  }

  const dossierContactIds = new Set(dossiers.map((d) => d.contact_id));
  const allContactIds = Array.from(
    new Set<string>([...dossiers.map((d) => d.contact_id), ...interByContact.keys()]),
  );
  if (allContactIds.length === 0) return [];

  // 3. Contacts (union).
  const { data: contactsRaw, error: cErr } = await supabase
    .from('contacts')
    .select('id, first_name, last_name, email, phone, classe, profil')
    .in('id', allContactIds);
  if (cErr) throw cErr;
  const contactsById = new Map<string, AscensionContactLite>(
    ((contactsRaw ?? []) as unknown as AscensionContactLite[]).map((c) => [c.id, c]),
  );

  // 4. Parents renseignés sur la candidature (table `parents`, liée au contact).
  //    Sert à afficher email/téléphone du représentant légal dans le pipe.
  const parentsByContact = new Map<string, AscensionParent[]>();
  {
    // Non bloquant : si `parents` est indisponible (RLS/schéma), on affiche le
    // pipe sans les coordonnées parents plutôt que de tout casser.
    const { data: parentsRaw, error: pErr } = await supabase
      .from('parents')
      .select('contact_id, civilite, prenom, nom, email, telephone, relation')
      .in('contact_id', allContactIds);
    if (pErr) console.warn('[ascension] lecture parents impossible:', pErr.message);
    for (const p of (parentsRaw ?? []) as Array<Record<string, unknown>>) {
      const cid = p.contact_id as string | null;
      if (!cid) continue;
      // On ne garde que les parents porteurs d'une coordonnée exploitable.
      if (!p.email && !p.telephone) continue;
      const arr = parentsByContact.get(cid) ?? [];
      arr.push({
        civilite: (p.civilite as string) ?? null,
        prenom: (p.prenom as string) ?? null,
        nom: (p.nom as string) ?? null,
        email: (p.email as string) ?? null,
        telephone: (p.telephone as string) ?? null,
        relation: (p.relation as string) ?? null,
      });
      parentsByContact.set(cid, arr);
    }
  }

  const leads: AscensionLead[] = [];

  for (const d of dossiers) {
    const contact = contactsById.get(d.contact_id);
    if (!contact) continue;
    leads.push({
      contact,
      dossier: d,
      stage: isValidAscensionStage(d.stage) ? d.stage : 'brochure',
      virtual: false,
      sourceEntry: (d.source_entry as AscensionSourceEntry) ?? null,
      profil: (d.profil as AscensionProfil) ?? inferProfil(contact.classe) ?? inferProfil(contact.profil),
      lastSignal: d.entered_at ? new Date(d.entered_at) : null,
      parents: parentsByContact.get(d.contact_id) ?? [],
    });
  }

  for (const [contactId, meta] of interByContact) {
    if (dossierContactIds.has(contactId)) continue;
    const contact = contactsById.get(contactId);
    if (!contact) continue;
    leads.push({
      contact,
      dossier: null,
      stage: 'brochure',
      virtual: true,
      sourceEntry: meta.source,
      profil: inferProfil(contact.classe) ?? inferProfil(contact.profil),
      lastSignal: meta.signal,
      parents: parentsByContact.get(contactId) ?? [],
    });
  }

  return leads;
}

export function useAscensionLeads() {
  return useQuery({ queryKey: ASCENSION_LEADS_KEY, queryFn: fetchAscensionLeads });
}

/** Crée le dossier d'un lead virtuel (matérialisation) et renvoie son id. */
async function ensureDossierId(lead: AscensionLead): Promise<string> {
  if (lead.dossier) return lead.dossier.id;
  const payload = {
    contact_id: lead.contact.id,
    stage: lead.stage,
    source_entry: lead.sourceEntry ?? 'brochure',
    profil: lead.profil ?? null,
  };
  const { data, error } = await supabase
    .from('ascension_dossiers' as never)
    .upsert(payload as never, { onConflict: 'contact_id' } as never)
    .select('id')
    .single();
  if (error) throw error;
  return (data as unknown as { id: string }).id;
}

export function useUpdateAscensionStage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ lead, stage }: { lead: AscensionLead; stage: AscensionStage }) => {
      const dossierId = await ensureDossierId(lead);
      const now = new Date().toISOString();
      const patch: Record<string, unknown> = { stage };
      if (stage === 'rdv' && !lead.dossier?.rdv_date) patch.rdv_date = now;
      if (stage === 'reflexion' && !lead.dossier?.reflexion_at) patch.reflexion_at = now;
      if (stage === 'gagne' || stage === 'vivier' || stage === 'perdu') patch.outcome_at = now;
      const { error } = await supabase
        .from('ascension_dossiers' as never)
        .update(patch as never)
        .eq('id', dossierId);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ASCENSION_LEADS_KEY }),
    onError: (e: unknown) => toast.error(`Erreur : ${(e as Error)?.message ?? 'inconnue'}`),
  });
}

/** Bascule un contact dans le pipe Ascension (depuis la fiche), ou l'en retire. */
export function useToggleAscensionFlag() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      contactId,
      on,
      profil,
    }: {
      contactId: string;
      on: boolean;
      profil?: AscensionProfil | null;
    }) => {
      if (on) {
        const { error } = await supabase
          .from('ascension_dossiers' as never)
          .upsert(
            { contact_id: contactId, stage: 'brochure', source_entry: 'manuel', profil: profil ?? null } as never,
            { onConflict: 'contact_id' } as never,
          );
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('ascension_dossiers' as never)
          .delete()
          .eq('contact_id', contactId);
        if (error) throw error;
      }
    },
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: ASCENSION_LEADS_KEY });
      qc.invalidateQueries({ queryKey: ['crm-contacts'] });
      toast.success(vars.on ? 'Basculé dans le pipe Ascension' : 'Retiré du pipe Ascension');
    },
    onError: (e: unknown) => toast.error(`Erreur : ${(e as Error)?.message ?? 'inconnue'}`),
  });
}

export function useAscensionNotes(dossierId: string | null | undefined) {
  return useQuery({
    queryKey: ['ascension-notes', dossierId],
    enabled: !!dossierId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('ascension_notes' as never)
        .select('*')
        .eq('dossier_id', dossierId as string)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return (data ?? []) as unknown as AscensionNote[];
    },
  });
}

export function useAddAscensionNote() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      lead,
      body,
      stage,
    }: {
      lead: AscensionLead;
      body: string;
      stage: AscensionStage | null;
    }) => {
      const dossierId = await ensureDossierId(lead);
      const { data: userData } = await supabase.auth.getUser();
      const author = userData?.user?.email ?? null;
      const { error } = await supabase
        .from('ascension_notes' as never)
        .insert({ dossier_id: dossierId, body, stage: stage ?? null, author } as never);
      if (error) throw error;
      return dossierId;
    },
    onSuccess: (dossierId) => {
      qc.invalidateQueries({ queryKey: ['ascension-notes', dossierId] });
      qc.invalidateQueries({ queryKey: ASCENSION_LEADS_KEY });
      toast.success('Note ajoutée');
    },
    onError: (e: unknown) => toast.error(`Erreur : ${(e as Error)?.message ?? 'inconnue'}`),
  });
}

/** Fixe manuellement le profil carré / cube d'un lead (matérialise le dossier au besoin). */
export function useSetAscensionProfil() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ lead, profil }: { lead: AscensionLead; profil: AscensionProfil }) => {
      const dossierId = await ensureDossierId(lead);
      const { error } = await supabase
        .from('ascension_dossiers' as never)
        .update({ profil } as never)
        .eq('id', dossierId);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ASCENSION_LEADS_KEY }),
    onError: (e: unknown) => toast.error(`Erreur : ${(e as Error)?.message ?? 'inconnue'}`),
  });
}

/**
 * Sortie de tunnel : pourquoi on ne l'a pas signé, quel produit connexe lui
 * proposer, et quand le relancer. C'est ce qui rend le vivier exploitable en
 * campagne mail au lieu d'un « perdu » fourre-tout.
 */
export function useSetAscensionSuite() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({
      lead,
      motif,
      produit,
      relanceAt,
    }: {
      lead: AscensionLead;
      motif?: string | null;
      produit?: string | null;
      relanceAt?: string | null;
    }) => {
      const dossierId = await ensureDossierId(lead);
      const patch: Record<string, unknown> = {};
      if (motif !== undefined) patch.perte_motif = motif;
      if (produit !== undefined) patch.relance_produit = produit;
      if (relanceAt !== undefined) patch.relance_at = relanceAt;
      if (Object.keys(patch).length === 0) return;
      const { error } = await supabase
        .from('ascension_dossiers' as never)
        .update(patch as never)
        .eq('id', dossierId);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ASCENSION_LEADS_KEY }),
    onError: (e: unknown) => toast.error(`Erreur : ${(e as Error)?.message ?? 'inconnue'}`),
  });
}
