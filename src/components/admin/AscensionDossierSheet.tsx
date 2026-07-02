import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Sheet, SheetContent } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Check, Plus, Phone, UserCheck, CornerDownRight, Mail } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import {
  ASCENSION_FLOW_STAGES,
  ASCENSION_STAGE_ORDER,
  ASCENSION_PROFIL_LABELS,
  getAscensionStageConfig,
  type AscensionStage,
} from '@/lib/ascensionPipeStatus';
import {
  useAscensionNotes,
  useAddAscensionNote,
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
  const [draft, setDraft] = useState('');

  const candidatureQuery = useQuery({
    queryKey: ['ascension-candidature', lead?.contact.id],
    enabled: !!lead?.contact.id && open,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('candidatures')
        .select('program, status, niveau, majeures, specialites, submitted_at')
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
      } | null;
    },
  });

  if (!lead) return null;

  const { contact, profil, stage } = lead;
  const initials = `${contact.first_name?.[0] ?? ''}${contact.last_name?.[0] ?? ''}`.toUpperCase() || '?';
  const stageCfg = getAscensionStageConfig(stage);
  const currentOrder = ASCENSION_STAGE_ORDER[stage];
  const isTerminal = stage === 'gagne' || stage === 'perdu';

  const submitNote = () => {
    const body = draft.trim();
    if (!body) return;
    addNote.mutate(
      { lead, body, stage },
      { onSuccess: () => setDraft('') },
    );
  };

  const cand = candidatureQuery.data;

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
                isTerminal
                  ? stage === 'gagne'
                    ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-400'
                    : 'bg-gray-500/20 border-gray-500/40 text-gray-400'
                  : 'border-[hsl(220,20%,26%)] text-muted-foreground',
              )}
            >
              {isTerminal ? <Check className="h-3 w-3" /> : <span className="w-1.5 h-1.5 rounded-full bg-current" />}
            </div>
            <span className={cn('text-[10px] mt-1', isTerminal ? 'text-foreground' : 'text-muted-foreground')}>
              {isTerminal ? stageCfg.label : 'Décision'}
            </span>
          </div>
        </div>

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
