import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Sheet, SheetContent } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Check, Plus, Phone, UserCheck, CornerDownRight, Mail, FileText, RotateCcw, Users } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import {
  ASCENSION_FLOW_STAGES,
  ASCENSION_STAGE_ORDER,
  ASCENSION_PROFIL_LABELS,
  ASCENSION_PERTE_MOTIFS,
  ASCENSION_RELANCE_PRODUITS,
  getAscensionStageConfig,
  isAscensionLostStage,
  type AscensionStage,
} from '@/lib/ascensionPipeStatus';
import {
  useAscensionNotes,
  useAddAscensionNote,
  useSetAscensionProfil,
  useSetAscensionSuite,
  useToggleAscensionFlag,
  type AscensionLead,
} from '@/hooks/useAscensionPipe';

interface Props {
  lead: AscensionLead | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function AscensionDossierSheet({ lead, open, onOpenChange }: Props) {
  const notesQuery = useAscensionNotes(lead?.dossier?.id);
  const addNote = useAddAscensionNote();
  const setProfil = useSetAscensionProfil();
  const setSuite = useSetAscensionSuite();
  const toggle = useToggleAscensionFlag();
  const [draft, setDraft] = useState('');

  const candidatureQuery = useQuery({
    queryKey: ['ascension-candidature', lead?.contact.id],
    enabled: !!lead?.contact.id && open,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('candidatures')
        .select('program, status, niveau, majeures, specialites, submitted_at, bulletins_urls, copies_bac_urls, cv_url, lettre_motivation_url')
        .eq('contact_id', lead!.contact.id)
        .order('submitted_at', { ascending: false })
        .limit(1)
        .maybeSingle();
      if (error) throw error;
      return data as {
        program?: string | null;
        status?: string | null;
        niveau?: string | null;
        majeures?: string[] | null;
        specialites?: string[] | null;
        bulletins_urls?: string[] | null;
        copies_bac_urls?: string[] | null;
        cv_url?: string | null;
        lettre_motivation_url?: string | null;
      } | null;
    },
  });

  if (!lead) return null;

  const { contact, profil, stage, parents, dossier } = lead;
  const initials = `${contact.first_name?.[0] ?? ''}${contact.last_name?.[0] ?? ''}`.toUpperCase() || '?';
  const stageCfg = getAscensionStageConfig(stage);
  const currentOrder = ASCENSION_STAGE_ORDER[stage];
  const isTerminal = stage === 'gagne' || stage === 'perdu' || stage === 'vivier';

  const submitNote = () => {
    const body = draft.trim();
    if (!body) return;
    addNote.mutate(
      { lead, body, stage },
      { onSuccess: () => setDraft('') },
    );
  };

  const cand = candidatureQuery.data;

  const docs: { path: string; label: string }[] = [
    ...(cand?.bulletins_urls ?? []).map((p, i) => ({ path: p, label: `Bulletin ${i + 1}` })),
    ...(cand?.copies_bac_urls ?? []).map((p, i) => ({ path: p, label: `Copie ${i + 1}` })),
    ...(cand?.cv_url ? [{ path: cand.cv_url, label: 'CV' }] : []),
    ...(cand?.lettre_motivation_url ? [{ path: cand.lettre_motivation_url, label: 'Lettre de motivation' }] : []),
  ];

  const openDoc = async (path: string) => {
    if (/^https?:\/\//.test(path)) {
      window.open(path, '_blank');
      return;
    }
    const { data } = await supabase.storage.from('candidatures-documents').createSignedUrl(path, 3600);
    if (data?.signedUrl) window.open(data.signedUrl, '_blank');
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="w-full sm:max-w-xl overflow-y-auto bg-[hsl(220,20%,10%)] border-[hsl(220,20%,20%)] text-foreground"
      >
        {/* En-tête */}
        <div className="flex items-center gap-3 pr-8">
          <div className="w-11 h-11 rounded-full bg-primary/15 text-primary flex items-center justify-center font-medium text-sm shrink-0">
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-base font-medium truncate">
              {contact.first_name} {contact.last_name}
            </h2>
            <p className="text-xs text-muted-foreground truncate">
              {profil ? ASCENSION_PROFIL_LABELS[profil] : 'Profil ?'}
              {contact.classe ? ` · ${contact.classe}` : ''}
            </p>
          </div>
          <Badge variant="outline" className={cn('text-xs shrink-0', stageCfg.badgeClass)}>
            {stageCfg.label}
          </Badge>
        </div>

        {(contact.email || contact.phone) && (
          <div className="flex flex-wrap gap-3 mt-3 text-xs text-muted-foreground">
            {contact.email && (
              <span className="flex items-center gap-1">
                <Mail className="h-3 w-3" /> {contact.email}
              </span>
            )}
            {contact.phone && (
              <span className="flex items-center gap-1">
                <Phone className="h-3 w-3" /> {contact.phone}
              </span>
            )}
          </div>
        )}

        {parents && parents.length > 0 && (
          <div className="mt-3 rounded-md border border-[hsl(220,20%,20%)] bg-[hsl(220,20%,12%)] px-3 py-2">
            <p className="text-[11px] uppercase tracking-wide text-muted-foreground/70 flex items-center gap-1 mb-1.5">
              <Users className="h-3 w-3" /> Parent{parents.length > 1 ? 's' : ''} (candidature)
            </p>
            <div className="space-y-1.5">
              {parents.map((p, i) => {
                const name = [p.civilite, p.prenom, p.nom].filter(Boolean).join(' ').trim();
                return (
                  <div key={i} className="text-xs">
                    {name && <span className="text-foreground">{name}</span>}
                    <div className="flex flex-wrap gap-3 text-muted-foreground mt-0.5">
                      {p.email && (
                        <a href={`mailto:${p.email}`} className="flex items-center gap-1 hover:text-primary">
                          <Mail className="h-3 w-3" /> {p.email}
                        </a>
                      )}
                      {p.telephone && (
                        <a href={`tel:${p.telephone}`} className="flex items-center gap-1 hover:text-primary">
                          <Phone className="h-3 w-3" /> {p.telephone}
                        </a>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Profil carré / cube — éditable (corrige le kanban + les KPIs) */}
        <div className="mt-4 flex items-center gap-2">
          <span className="text-xs text-muted-foreground">Profil :</span>
          {(['carre', 'cube'] as const).map((p) => (
            <Button
              key={p}
              size="sm"
              variant={profil === p ? 'default' : 'outline'}
              className="h-7 text-xs"
              disabled={setProfil.isPending}
              onClick={() => setProfil.mutate({ lead, profil: p })}
            >
              {ASCENSION_PROFIL_LABELS[p]}
            </Button>
          ))}
        </div>

        {/* Frise */}
        <div className="mt-6 flex items-start justify-between gap-1">
          {ASCENSION_FLOW_STAGES.map((s) => {
            const os = ASCENSION_STAGE_ORDER[s.id];
            const done = isTerminal || os < currentOrder;
            const current = !isTerminal && os === currentOrder;
            return (
              <div key={s.id} className="flex flex-col items-center flex-1 text-center">
                <div
                  className={cn(
                    'w-6 h-6 rounded-full flex items-center justify-center border',
                    done && 'bg-emerald-500/20 border-emerald-500/40 text-emerald-400',
                    current && 'border-primary text-primary',
                    !done && !current && 'border-[hsl(220,20%,26%)] text-muted-foreground',
                  )}
                >
                  {done ? <Check className="h-3 w-3" /> : <span className="w-1.5 h-1.5 rounded-full bg-current" />}
                </div>
                <span className={cn('text-[10px] mt-1', current ? 'text-foreground' : 'text-muted-foreground')}>
                  {s.short}
                </span>
              </div>
            );
          })}
          <div className="flex flex-col items-center flex-1 text-center">
            <div
              className={cn(
                'w-6 h-6 rounded-full flex items-center justify-center border',
                !isTerminal && 'border-[hsl(220,20%,26%)] text-muted-foreground',
                isTerminal && stage === 'gagne' && 'bg-emerald-500/20 border-emerald-500/40 text-emerald-400',
                isTerminal && stage === 'vivier' && 'bg-orange-500/20 border-orange-500/40 text-orange-400',
                isTerminal && stage === 'perdu' && 'bg-gray-500/20 border-gray-500/40 text-gray-400',
              )}
            >
              {isTerminal ? <Check className="h-3 w-3" /> : <span className="w-1.5 h-1.5 rounded-full bg-current" />}
            </div>
            <span className={cn('text-[10px] mt-1', isTerminal ? 'text-foreground' : 'text-muted-foreground')}>
              {isTerminal ? stageCfg.label : 'Décision'}
            </span>
          </div>
        </div>

        {/* Suite à donner — n'apparaît qu'en sortie de tunnel (Vivier / Perdu).
            C'est ce qui rend le vivier exploitable en campagne mail : on sait
            POURQUOI on ne l'a pas signé et QUOI lui proposer. */}
        {isAscensionLostStage(stage) && (
          <div className="mt-6 rounded-lg border border-orange-500/25 bg-orange-500/[0.04] p-4">
            <p className="text-xs font-medium text-orange-400 mb-3">
              {stage === 'vivier' ? 'Suite à donner' : 'Motif de la perte'}
            </p>

            <div className="space-y-3">
              <div>
                <p className="text-[11px] text-muted-foreground mb-1.5">Pourquoi</p>
                <div className="flex flex-wrap gap-1.5">
                  {ASCENSION_PERTE_MOTIFS.map((m) => (
                    <Button
                      key={m.id}
                      size="sm"
                      variant={dossier?.perte_motif === m.id ? 'default' : 'outline'}
                      className="h-7 text-xs"
                      disabled={setSuite.isPending}
                      onClick={() =>
                        setSuite.mutate({
                          lead,
                          motif: dossier?.perte_motif === m.id ? null : m.id,
                        })
                      }
                    >
                      {m.label}
                    </Button>
                  ))}
                </div>
              </div>

              {stage === 'vivier' && (
                <>
                  <div>
                    <p className="text-[11px] text-muted-foreground mb-1.5">Quoi lui proposer</p>
                    <div className="flex flex-wrap gap-1.5">
                      {ASCENSION_RELANCE_PRODUITS.map((p) => (
                        <Button
                          key={p.id}
                          size="sm"
                          variant={dossier?.relance_produit === p.id ? 'default' : 'outline'}
                          className="h-7 text-xs"
                          disabled={setSuite.isPending}
                          onClick={() =>
                            setSuite.mutate({
                              lead,
                              produit: dossier?.relance_produit === p.id ? null : p.id,
                            })
                          }
                        >
                          {p.label}
                        </Button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="text-[11px] text-muted-foreground mb-1.5">Le recontacter le</p>
                    <input
                      type="date"
                      value={dossier?.relance_at ? dossier.relance_at.slice(0, 10) : ''}
                      disabled={setSuite.isPending}
                      onChange={(e) =>
                        setSuite.mutate({
                          lead,
                          relanceAt: e.target.value ? new Date(e.target.value).toISOString() : null,
                        })
                      }
                      className="h-8 rounded-md border border-[hsl(220,20%,22%)] bg-[hsl(220,20%,13%)] px-2 text-xs text-foreground"
                    />
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* Journal de suivi */}
        <div className="mt-6 border-t border-[hsl(220,20%,18%)] pt-4">
          <p className="text-xs text-muted-foreground mb-2">Journal de suivi</p>

          <div className="rounded-lg border border-[hsl(220,20%,20%)] bg-[hsl(220,20%,13%)] p-2">
            <Textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Noter un CR d'appel, un point d'étape…"
              rows={2}
              className="resize-none border-0 bg-transparent focus-visible:ring-0 text-sm px-1"
            />
            <div className="flex items-center justify-end gap-2 mt-1">
              <span className="text-[10px] text-muted-foreground">Rattaché à : {stageCfg.label}</span>
              <Button size="sm" className="h-7 text-xs" onClick={submitNote} disabled={!draft.trim() || addNote.isPending}>
                <Plus className="h-3 w-3 mr-1" /> Ajouter
              </Button>
            </div>
          </div>

          <div className="mt-3 space-y-3">
            {notesQuery.data?.map((note) => {
              const noteCfg = note.stage ? getAscensionStageConfig(note.stage) : null;
              return (
                <div key={note.id} className="flex gap-2.5">
                  <div className="w-7 h-7 rounded-full bg-[hsl(220,20%,15%)] text-muted-foreground flex items-center justify-center shrink-0">
                    <UserCheck className="h-3.5 w-3.5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] text-muted-foreground">
                      {format(new Date(note.created_at), 'd MMM · HH:mm', { locale: fr })}
                      {note.author ? ` · ${note.author}` : ''}
                    </p>
                    <p className="text-sm text-foreground/90 mt-0.5 whitespace-pre-wrap">{note.body}</p>
                    {noteCfg && (
                      <Badge variant="outline" className="mt-1 text-[10px] px-1.5 py-0 border-[hsl(220,20%,26%)] text-muted-foreground">
                        {noteCfg.label}
                      </Badge>
                    )}
                  </div>
                </div>
              );
            })}
            {(!notesQuery.data || notesQuery.data.length === 0) && (
              <p className="text-xs text-muted-foreground italic py-2">
                {lead.virtual
                  ? 'Ajoutez une première note pour démarrer le suivi de ce lead.'
                  : 'Aucune note pour le moment.'}
              </p>
            )}
          </div>
        </div>

        {/* Éléments de candidature */}
        <div className="mt-6 border-t border-[hsl(220,20%,18%)] pt-4">
          <p className="text-xs text-muted-foreground mb-2">Éléments de candidature</p>
          {cand ? (
            <>
              <dl className="space-y-1.5 text-sm">
                <Row k="Niveau" v={cand.niveau} />
                <Row k="Programme" v={cand.program} />
                <Row k="Statut" v={cand.status} />
                <Row k="Majeures" v={cand.majeures?.join(' · ')} />
                <Row k="Spécialités" v={cand.specialites?.join(' · ')} />
              </dl>

              {docs.length > 0 && (
                <div className="mt-3">
                  <p className="text-[11px] text-muted-foreground mb-1.5">Documents</p>
                  <div className="flex flex-wrap gap-2">
                    {docs.map((d) => (
                      <button
                        key={d.path}
                        type="button"
                        onClick={() => openDoc(d.path)}
                        className="inline-flex items-center gap-1.5 rounded-md border border-[hsl(220,20%,22%)] bg-[hsl(220,20%,13%)] px-2.5 py-1 text-xs text-foreground/90 hover:border-primary/50"
                      >
                        <FileText className="h-3 w-3 text-primary" /> {d.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <p className="text-[11px] text-muted-foreground mt-3 flex items-center gap-1.5">
                <CornerDownRight className="h-3 w-3" /> Repris de sa candidature prépa — rien n'est perdu.
              </p>
            </>
          ) : (
            <p className="text-xs text-muted-foreground italic">
              Pas de candidature prépa reliée.
            </p>
          )}
        </div>

        {/* Renvoyer dans les candidatures normales — retire le contact du pipe Ascension.
            Uniquement pour un vrai dossier (un lead « virtuel » n'est pas basculé). */}
        {!lead.virtual && (
          <div className="mt-6 border-t border-[hsl(220,20%,18%)] pt-4">
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground hover:text-foreground">
                  <RotateCcw className="h-3.5 w-3.5" /> Renvoyer dans les candidatures
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent className="bg-[hsl(220,20%,12%)] border-[hsl(220,20%,18%)]">
                <AlertDialogHeader>
                  <AlertDialogTitle>Renvoyer dans les candidatures normales ?</AlertDialogTitle>
                  <AlertDialogDescription>
                    {contact.first_name} {contact.last_name} sortira du pipe Ascension et réapparaîtra
                    dans les candidatures et les listes prépa. Son suivi Ascension (le journal de notes
                    de ce dossier) sera supprimé.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel className="bg-[hsl(220,20%,16%)] border-[hsl(220,20%,22%)] hover:bg-[hsl(220,20%,20%)]">
                    Annuler
                  </AlertDialogCancel>
                  <AlertDialogAction
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                    disabled={toggle.isPending}
                    onClick={() =>
                      toggle.mutate(
                        { contactId: contact.id, on: false },
                        { onSuccess: () => onOpenChange(false) },
                      )
                    }
                  >
                    Renvoyer
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}

function Row({ k, v }: { k: string; v?: string | null }) {
  if (!v) return null;
  return (
    <div className="flex items-start justify-between gap-4">
      <dt className="text-muted-foreground">{k}</dt>
      <dd className="text-right text-foreground/90">{v}</dd>
    </div>
  );
}
