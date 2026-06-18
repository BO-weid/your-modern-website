import { useState, useEffect, useMemo } from 'react';
import { useProperty, usePropertyConfig, type SelectOption } from './usePropertyConfig';
import { PropertyContextMenu } from './PropertyContextMenu';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';

import ContactActivityTimeline from '@/components/admin/ContactActivityTimeline';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { Trash2, Type, AtSign, Phone, Calendar, ChevronDown, Eye, EyeOff, Send, Plus } from 'lucide-react';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import type { CRMTalent } from './CRMTalentsTable';
import { NIVEAU_OPTIONS, ARTISTE_SPORTIF_OPTIONS } from './talentFormConfig';
import { undoHistory } from './useUndoHistory';
import { computeNiveauActuel } from '@/lib/niveauActuel';

interface Props {
  talent: CRMTalent | null;
  onClose: () => void;
  siblings?: CRMTalent[];
  onSwitch?: (t: CRMTalent) => void;
}

const PRIORITE_OPTIONS = [
  { value: "P3 don't know", label: "P3 (don't know)", cls: 'bg-purple-100 text-purple-800 border-purple-200' },
  { value: 'P2 MQL potentiel', label: 'P2 (MQL potentiel)', cls: 'bg-blue-100 text-blue-800 border-blue-200' },
  { value: 'P1 MQL', label: 'P1 (MQL)', cls: 'bg-green-100 text-green-800 border-green-200' },
];

const NEXT_STEP_OPTIONS = [
  { value: 'Appel', cls: 'bg-[#D9EFD9] text-[#2F6B2F] border-[#BFE0BF]' },
  { value: 'Appel si pas de réponse', cls: 'bg-[#FBDBC8] text-[#A8451B] border-[#F4C4A8]' },
  { value: 'Mail', cls: 'bg-[#D0E8F5] text-[#1B6B9C] border-[#B2D6EC]' },
  { value: 'Mail followup', cls: 'bg-[#EADEF5] text-[#6B3FA0] border-[#D6C4ED]' },
  { value: 'Mail si appel manqué', cls: 'bg-[#FBF0C8] text-[#8A6D1B] border-[#EFE3A6]' },
];

const STATUT_CONTACT_OPTIONS = [
  { value: 'Eu au téléphone', cls: 'bg-[#D9EFD9] text-[#2F6B2F] border-[#BFE0BF]' },
  { value: 'Message sur le répondeur', cls: 'bg-[#FBE0CC] text-[#9C5A1B] border-[#F4D6AB]' },
  { value: 'SMS envoyé', cls: 'bg-[#FBF0C8] text-[#8A6D1B] border-[#EFE3A6]' },
  { value: 'Appelé sans réponse', cls: 'bg-[#FBDBC8] text-[#A8451B] border-[#F4C4A8]' },
  { value: 'Vu en direct', cls: 'bg-[#CCE9E8] text-[#1F6F6B] border-[#AFD9D8]' },
  { value: 'Faux numéro', cls: 'bg-[#FCE4E4] text-[#A8302D] border-[#F5C9C9]' },
  { value: 'Mail envoyé', cls: 'bg-[#D0E8F5] text-[#1B6B9C] border-[#B2D6EC]' },
  { value: 'Déchet', cls: 'bg-[#EFEFEF] text-[#3F3F3F] border-[#DCDCDC]' },
];

const QUALIFICATION_OPTIONS = [
  { value: 'Déchet', cls: 'bg-[#FCE4E4] text-[#A8302D] border-[#F5C9C9]' },
  { value: 'Deal mort', cls: 'bg-[#F8D7DB] text-[#9B2D4F] border-[#F0BFC6]' },
  { value: 'Candidature refusée', cls: 'bg-[#FBE4D0] text-[#9C4A1B] border-[#F4CFAF]' },
  { value: 'Contact intéressant', cls: 'bg-[#EFEFEF] text-[#3F3F3F] border-[#DCDCDC]' },
  { value: 'A qualifier', cls: 'bg-[#F5EFE0] text-[#7A6027] border-[#E6DCC0]' },
  { value: 'MQL potentiel (dans 1 an min)', cls: 'bg-[#FBF8C8] text-[#8A6D1B] border-[#EFE8A6]' },
  { value: 'MQL potentiel (année pro)', cls: 'bg-[#EADEF5] text-[#6B3FA0] border-[#D6C4ED]' },
  { value: 'MQL validé', cls: 'bg-[#D6E4F5] text-[#1E4A8C] border-[#BBD0EC]' },
  { value: 'MQL validé +++', cls: 'bg-[#CCE9E3] text-[#1F6F6B] border-[#AFD9D2]' },
  { value: 'Candidature en cours', cls: 'bg-[#FBDBC8] text-[#A8451B] border-[#F4C4A8]' },
  { value: 'Candidature effectuée', cls: 'bg-[#E8DAF5] text-[#4F3F8C] border-[#D2C0EC]' },
  { value: 'Entretien planifié', cls: 'bg-[#F8D2E2] text-[#A03868] border-[#F0B8CD]' },
  { value: 'En attente de confirmation', cls: 'bg-[#FBE8CC] text-[#9C5A1B] border-[#F4D6AB]' },
  { value: 'Confirmation - sans acompte', cls: 'bg-[#D0E8F5] text-[#1B6B9C] border-[#B2D6EC]' },
  { value: 'Confirmation finale', cls: 'bg-[#D9EFD9] text-[#2F6B2F] border-[#BFE0BF]' },
];

const BEIGE = 'bg-amber-50 text-amber-900 border-amber-200';
const ORANGE = 'bg-orange-100 text-orange-800 border-orange-200';
const PINK = 'bg-pink-100 text-pink-800 border-pink-200';
const PURPLE = 'bg-purple-100 text-purple-800 border-purple-200';
const GREEN = 'bg-green-100 text-green-800 border-green-200';

const NATURE_OPTIONS = [
  { value: 'Je suis élève', cls: PINK },
  { value: 'Je suis parent', cls: ORANGE },
  { value: 'Je suis une entreprise', cls: ORANGE },
  { value: 'Autre', cls: BEIGE },
];

const NIVEAU_ETUDES_OPTIONS = [
  { value: 'Post-Bac', cls: PURPLE },
  { value: 'Terminale', cls: ORANGE },
  { value: 'Première', cls: PINK },
  { value: 'Seconde', cls: GREEN },
  { value: 'Autre', cls: BEIGE },
];

const ARTISTE_SPORTIF_COLORED_OPTIONS = [
  { value: 'Artiste', cls: ORANGE },
  { value: 'Sportif', cls: PURPLE },
  { value: 'Autre', cls: BEIGE },
];

// ---------- Notion-style primitives ----------

const inputBase =
  "h-8 text-[13px] bg-white border border-[#EAEAEA] rounded-md px-2.5 text-[#1A1A1A] " +
  "placeholder:text-[#B0B0B0] placeholder:italic " +
  "focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:border-[#9CA3AF]";

function FieldLabel({
  icon: Icon, children, menu,
}: { icon: React.ComponentType<{ className?: string }>; children: React.ReactNode; menu?: React.ReactNode }) {
  return (
    <div className="group flex items-center gap-1.5 mb-1 text-[12px] text-[#6B6B6B] font-medium">
      <Icon className="h-3.5 w-3.5 text-[#9CA3AF]" />
      <span>{children}</span>
      {menu}
    </div>
  );
}

function PropField({
  fieldKey, defaultLabel, defaultOptions, icon, children,
}: {
  fieldKey: string;
  defaultLabel: string;
  defaultOptions?: SelectOption[];
  icon: React.ComponentType<{ className?: string }>;
  children: (opts?: SelectOption[]) => React.ReactNode;
}) {
  const p = useProperty(fieldKey, defaultLabel, defaultOptions);
  if (p.hidden) return null;
  return (
    <div>
      <FieldLabel
        icon={icon}
        menu={
          <PropertyContextMenu
            fieldKey={fieldKey}
            label={p.label}
            hidden={p.hidden}
            options={p.options}
            onRename={p.rename}
            onHide={p.hide}
            onShow={p.show}
            onSetOptions={defaultOptions ? p.setOptions : undefined}
            onReset={p.reset}
          />
        }
      >
        {p.label}
      </FieldLabel>
      {children(p.options)}
    </div>
  );
}

// Registry of all configurable properties — must match PropField usages below
const PROPERTY_REGISTRY: { key: string; defaultLabel: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { key: 'prenom', defaultLabel: 'Prénom', icon: Type },
  { key: 'nom', defaultLabel: 'Nom', icon: Type },
  { key: 'email', defaultLabel: 'Email', icon: AtSign },
  { key: 'telephone', defaultLabel: 'Téléphone', icon: Phone },
  { key: 'statut_contact', defaultLabel: 'Statut Contact', icon: ChevronDown },
  { key: 'qualification', defaultLabel: 'Qualification', icon: ChevronDown },
  { key: 'priorite', defaultLabel: 'Priorité', icon: ChevronDown },
  { key: 'dernier_contact', defaultLabel: 'Dernier contact', icon: Calendar },
  { key: 'nature_lead', defaultLabel: 'Nature du lead', icon: ChevronDown },
  { key: 'niveau_etudes', defaultLabel: "Niveau d'études", icon: ChevronDown },
  { key: 'artiste_ou_sportif', defaultLabel: 'Artiste / Sportif', icon: ChevronDown },
  { key: 'discipline', defaultLabel: 'Discipline / Commentaire', icon: Type },
  { key: 'commentaires', defaultLabel: 'Message du candidat', icon: Type },
  { key: 'commentaire_francois', defaultLabel: 'Commentaire de François', icon: Type },
  { key: 'next_step', defaultLabel: 'Next Step', icon: Type },
  { key: 'date_next_step', defaultLabel: 'Date Next Step', icon: Calendar },
  { key: 'priorite_tasks', defaultLabel: 'Priorité', icon: ChevronDown },
];

function HiddenPropertiesPanel() {
  const { config, update } = usePropertyConfig();
  const [open, setOpen] = useState(false);
  const hidden = PROPERTY_REGISTRY.filter(p => config[p.key]?.hidden);
  if (hidden.length === 0) return null;
  return (
    <div className="mt-4 pt-3 border-t border-[#EAEAEA]">
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        className="text-[11px] text-[#6B6B6B] hover:text-[#1A1A1A] inline-flex items-center gap-1.5"
      >
        <EyeOff className="h-3 w-3" />
        Propriétés masquées ({hidden.length})
        <ChevronDown className={`h-3 w-3 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="mt-2 rounded-md bg-[#F7F7F5] border border-[#EAEAEA] p-2 space-y-1">
          {hidden.map(p => {
            const label = config[p.key]?.label ?? p.defaultLabel;
            const Icon = p.icon;
            return (
              <div key={p.key} className="flex items-center justify-between px-2 py-1.5 rounded hover:bg-white">
                <div className="flex items-center gap-1.5 text-[12px] text-[#1A1A1A]">
                  <Icon className="h-3.5 w-3.5 text-[#9CA3AF]" />
                  <span>{label}</span>
                </div>
                <button
                  type="button"
                  onClick={() => update(p.key, { hidden: false })}
                  className="inline-flex items-center gap-1 text-[11px] text-[#1A1A1A] hover:text-[#000] px-2 py-0.5 rounded border border-[#EAEAEA] bg-white"
                >
                  <Eye className="h-3 w-3" /> Afficher
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function SectionHeader({ children }: { children: React.ReactNode }) {
  return (
    <div className="text-[11px] font-semibold uppercase tracking-wider text-[#1A1A1A] mb-2">
      {children}
    </div>
  );
}

function NotionInput(props: React.ComponentProps<'input'>) {
  return <Input {...props} placeholder={props.placeholder ?? 'Vide'} className={inputBase} />;
}

function NotionSelect({
  value, onChange, options, placeholder,
}: {
  value?: string;
  onChange: (v: string) => void;
  options: { value: string; label?: string; cls?: string }[];
  placeholder?: string;
}) {
  const current = options.find(o => o.value === value);
  return (
    <Select value={value || ''} onValueChange={onChange}>
      <SelectTrigger
        className={`h-8 text-[13px] bg-white border border-[#EAEAEA] rounded-md px-2.5 text-[#1A1A1A] focus:ring-0 focus:ring-offset-0 data-[placeholder]:text-[#B0B0B0] data-[placeholder]:italic`}
      >
        {current && current.cls ? (
          <span className={`inline-block px-2 py-0.5 rounded border text-xs ${current.cls}`}>
            {current.label || current.value}
          </span>
        ) : (
          <SelectValue placeholder={placeholder ?? 'Vide'} />
        )}
      </SelectTrigger>
      <SelectContent className="max-h-64 bg-white">
        {options.map(o => (
          <SelectItem key={o.value} value={o.value} className="text-[13px]">
            {o.cls ? (
              <span className={`inline-block px-2 py-0.5 rounded border text-xs ${o.cls}`}>
                {o.label || o.value}
              </span>
            ) : (
              o.label || o.value
            )}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

// ---------- Component ----------

export default function EditTalentSheet({ talent, onClose, siblings, onSwitch }: Props) {
  const queryClient = useQueryClient();
  const [form, setForm] = useState<Record<string, string>>({});

  // Fetch unsubscribed status from linked contact
  const { data: linkedContact } = useQuery({
    queryKey: ['talent-contact-unsub', talent?.contact_id],
    enabled: !!talent?.contact_id,
    queryFn: async () => {
      const { data } = await supabase
        .from('contacts')
        .select('id, unsubscribed, unsubscribed_at')
        .eq('id', talent!.contact_id!)
        .maybeSingle();
      return data as { id: string; unsubscribed: boolean; unsubscribed_at: string | null } | null;
    },
  });

  // Stats : nb d'envois de brochure + nb total d'ouvertures de mails
  const { data: engagementStats } = useQuery({
    queryKey: ['talent-engagement-stats', talent?.id, talent?.email],
    enabled: !!talent?.id,
    queryFn: async () => {
      const [brochureRes, emailRes] = await Promise.all([
        supabase
          .from('talent_activity_logs')
          .select('id', { count: 'exact', head: true })
          .eq('talent_id', talent!.id)
          .in('action_type', ['brochure_request', 'brochure_re_request']),
        talent?.email
          ? supabase
              .from('email_events')
              .select('open_count')
              .eq('recipient_email', talent.email)
          : Promise.resolve({ data: [] as Array<{ open_count: number | null }>, error: null }),
      ]);
      const brochureCount = brochureRes.count || 0;
      const emailOpens = (emailRes.data || []).reduce(
        (sum: number, r: any) => sum + (r.open_count || 0),
        0,
      );
      const emailsWithOpens = (emailRes.data || []).filter((r: any) => (r.open_count || 0) > 0).length;
      return { brochureCount, emailOpens, emailsWithOpens };
    },
  });

  useEffect(() => {
    if (talent) {
      const f: Record<string, string> = {};
      Object.entries(talent).forEach(([k, v]) => { if (v != null) f[k] = String(v); });
      const c = (talent.commentaire ?? '').toString().trim();
      const d = (talent.discipline ?? '').toString().trim();
      f.discipline = [c, d].filter(Boolean).join(' / ');
      delete f.commentaire;
      setForm(f);
    }
  }, [talent]);

  // ---- Commentaires history (all submissions) ----
  const { data: snapshotLogs = [] } = useQuery({
    queryKey: ['talent-snapshot-logs', talent?.id],
    enabled: !!talent?.id,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('talent_activity_logs')
        .select('id, occurred_at, metadata, action_type, description')
        .eq('talent_id', talent!.id)
        .order('occurred_at', { ascending: false });
      if (error) throw error;
      return data || [];
    },
  });

  type CommentEntry = { id: string; date: string; text: string; source: string | null };
  const commentEntries: CommentEntry[] = useMemo(() => {
    if (!talent) return [];
    const entries: CommentEntry[] = [];
    const seen = new Set<string>();
    const push = (id: string, date: string, raw: any, source: string | null) => {
      const text = (raw ?? '').toString().trim();
      if (!text) return;
      const key = `${(date || '').slice(0, 10)}::${text}`;
      if (seen.has(key)) return;
      seen.add(key);
      entries.push({ id, date, text, source });
    };
    for (const log of snapshotLogs as any[]) {
      const meta = log.metadata || {};
      const snap = meta.submission_snapshot || {};
      const text =
        snap.commentaire ||
        snap.commentaires ||
        meta.commentaire ||
        meta.commentaires ||
        meta.comments ||
        null;
      push(log.id, log.occurred_at, text, snap.source || meta.source || meta.form_source || null);
    }
    // Fallback: include current talent comment if no log captured it
    const currentText = (talent.commentaire || (talent as any).commentaires || '').toString().trim();
    if (currentText) {
      push(
        'current',
        (talent as any).last_activity_at || talent.date_contact || (talent as any).updated_at || '',
        currentText,
        (talent as any).source || null,
      );
    }
    for (const sib of (siblings || []).filter(s => s.id !== talent.id)) {
      push(
        `sib-${sib.id}`,
        sib.date_contact || '',
        sib.commentaire || (sib as any).commentaires || '',
        (sib as any).source || null,
      );
    }
    entries.sort((a, b) => new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime());
    return entries;
  }, [talent, snapshotLogs, siblings]);

  const display = form;

  const fmtSubDate = (iso: string) => {
    if (!iso) return '—';
    try {
      const d = new Date(iso);
      const months = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
      return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
    } catch { return iso; }
  };




  const updateMutation = useMutation({
    mutationFn: async (data: Record<string, string>) => {
      const before = talent!;
      const { error } = await supabase.from('crm_talents').update({
        prenom: data.prenom || null,
        nom: data.nom || null,
        email: data.email || null,
        telephone: data.telephone || null,
        commentaire: null,
        nature_lead: data.nature_lead || null,
        discipline: data.discipline || null,
        niveau_etudes: data.niveau_etudes || null,
        statut_contact: data.statut_contact || null,
        qualification: data.qualification || null,
        commentaires: data.commentaires || null,
        artiste_ou_sportif: data.artiste_ou_sportif || null,
        priorite: data.priorite || null,
        next_step: data.next_step || null,
        date_next_step: data.date_next_step || null,
        dernier_contact: data.dernier_contact || null,
        commentaire_francois: data.commentaire_francois || null,
      }).eq('id', talent!.id);
      if (error) throw error;
      return before;
    },
    onSuccess: (before) => {
      undoHistory.push({
        label: `la modification de ${(before.prenom || '') + ' ' + (before.nom || '')}`.trim(),
        undo: async () => {
          const { id, created_at, updated_at, ...rest } = before as any;
          await supabase.from('crm_talents').update(rest).eq('id', id);
          queryClient.invalidateQueries({ queryKey: ['crm-talents'] });
        },
      });
      queryClient.invalidateQueries({ queryKey: ['crm-talents'] });
      toast.success('Talent mis à jour');
      onClose();
    },
    onError: () => toast.error('Erreur lors de la mise à jour'),
  });

  const deleteMutation = useMutation({
    mutationFn: async () => {
      const before = talent!;
      const { error } = await supabase.from('crm_talents').delete().eq('id', talent!.id);
      if (error) throw error;
      return before;
    },
    onSuccess: (before) => {
      undoHistory.push({
        label: `la suppression de ${(before.prenom || '') + ' ' + (before.nom || '')}`.trim(),
        undo: async () => {
          const { id, created_at, updated_at, ...rest } = before as any;
          await supabase.from('crm_talents').insert([{ id, ...rest }]);
          queryClient.invalidateQueries({ queryKey: ['crm-talents'] });
        },
      });
      queryClient.invalidateQueries({ queryKey: ['crm-talents'] });
      toast.success('Talent supprimé');
      onClose();
    },
    onError: () => toast.error('Erreur lors de la suppression'),
  });

  const unsubscribeMutation = useMutation({
    mutationFn: async () => {
      const email = (talent?.email || '').trim().toLowerCase();
      if (!email) throw new Error('Email manquant');
      const now = new Date().toISOString();
      const { data: existing } = await supabase
        .from('email_unsubscribes').select('id').eq('email', email).maybeSingle();
      if (!existing) {
        await supabase.from('email_unsubscribes').insert({
          contact_id: talent?.contact_id || null,
          email,
          source: 'manual_admin',
        });
      }
      if (talent?.contact_id) {
        await supabase.from('contacts').update({
          unsubscribed: true, unsubscribed_at: now, updated_at: now,
        }).eq('id', talent.contact_id);
        await supabase.from('contact_activity_logs').insert({
          contact_id: talent.contact_id,
          action_type: 'campaign_unsubscribed',
          notes: 'Désabonné manuellement depuis le CRM',
          metadata: { source: 'manual_admin' },
        });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['talent-contact-unsub', talent?.contact_id] });
      queryClient.invalidateQueries({ queryKey: ['crm-talents'] });
      toast.success('Contact désabonné');
    },
    onError: (e: any) => toast.error(e?.message || 'Erreur lors du désabonnement'),
  });

  const resubscribeMutation = useMutation({
    mutationFn: async () => {
      const email = (talent?.email || '').trim().toLowerCase();
      if (!email) throw new Error('Email manquant');
      await supabase.from('email_unsubscribes').delete().eq('email', email);
      if (talent?.contact_id) {
        await supabase.from('contacts').update({
          unsubscribed: false, unsubscribed_at: null, updated_at: new Date().toISOString(),
        }).eq('id', talent.contact_id);
        await supabase.from('contact_activity_logs').insert({
          contact_id: talent.contact_id,
          action_type: 'manual_crm',
          notes: 'Ré-abonné manuellement depuis le CRM',
          metadata: { source: 'manual_admin' },
        });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['talent-contact-unsub', talent?.contact_id] });
      queryClient.invalidateQueries({ queryKey: ['crm-talents'] });
      toast.success('Contact ré-abonné');
    },
    onError: (e: any) => toast.error(e?.message || 'Erreur lors du ré-abonnement'),
  });

  const set = (key: string, val: string) => setForm(prev => ({ ...prev, [key]: val }));

  return (
    <Sheet open={!!talent} onOpenChange={open => !open && onClose()}>
      <SheetContent
        className="w-[920px] sm:max-w-[920px] bg-white border-l border-[#EAEAEA] p-0 flex flex-col h-screen"
      >
        <Tabs defaultValue="details" className="flex-1 flex flex-col min-h-0">
        <SheetHeader className="px-6 pt-5 pb-0 border-b border-[#EAEAEA]">
          <div className="flex items-center justify-between mb-3">
            <SheetTitle className="font-serif text-[18px] text-[#1A1A1A]">Modifier le talent</SheetTitle>
            <div className="flex items-center gap-2">
              {linkedContact?.unsubscribed ? (
                <>
                  <span
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-orange-100 text-orange-800 border border-orange-200 text-[11px] font-semibold"
                    title={linkedContact.unsubscribed_at ? `Désabonné le ${new Date(linkedContact.unsubscribed_at).toLocaleString('fr-FR')}` : 'Désabonné'}
                  >
                    ⛔ Désabonné
                    {linkedContact.unsubscribed_at && (
                      <span className="font-normal opacity-75">· {new Date(linkedContact.unsubscribed_at).toLocaleDateString('fr-FR')}</span>
                    )}
                  </span>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button size="sm" variant="outline" className="h-7 text-[11px]">Ré-abonner</Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Ré-abonner ce contact ?</AlertDialogTitle>
                        <AlertDialogDescription>
                          {talent?.email} pourra de nouveau recevoir des campagnes d'emailing.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Annuler</AlertDialogCancel>
                        <AlertDialogAction onClick={() => resubscribeMutation.mutate()}>Ré-abonner</AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </>
              ) : (
                talent?.email && (
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button size="sm" variant="outline" className="h-7 text-[11px] text-orange-700 border-orange-200 hover:bg-orange-50">
                        Désinscrire
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Désinscrire ce contact ?</AlertDialogTitle>
                        <AlertDialogDescription>
                          {talent.email} sera ajouté à la liste des désabonnés et exclu de toutes les prochaines campagnes d'emailing.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Annuler</AlertDialogCancel>
                        <AlertDialogAction onClick={() => unsubscribeMutation.mutate()}>Désinscrire</AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                )
              )}
            </div>
          </div>
          <TabsList className="bg-transparent p-0 h-auto justify-start gap-4 border-b-0 -mb-px">
            <TabsTrigger
              value="details"
              className="rounded-none border-b-2 border-transparent data-[state=active]:border-[#1A1A1A] data-[state=active]:bg-transparent data-[state=active]:shadow-none px-1 pb-2 text-[13px] text-[#6B6B6B] data-[state=active]:text-[#1A1A1A]"
            >
              Détails
            </TabsTrigger>
            <TabsTrigger
              value="activity"
              className="rounded-none border-b-2 border-transparent data-[state=active]:border-[#1A1A1A] data-[state=active]:bg-transparent data-[state=active]:shadow-none px-1 pb-2 text-[13px] text-[#6B6B6B] data-[state=active]:text-[#1A1A1A]"
            >
              Activité
            </TabsTrigger>
          </TabsList>
        </SheetHeader>

        <TabsContent value="details" className="flex-1 overflow-y-auto px-6 py-4 mt-0 data-[state=inactive]:hidden" forceMount>
          {/* Commentaires — historique chronologique de toutes les soumissions */}
          {commentEntries.length > 0 && (
            <div className="mb-4 rounded-lg border border-[#EAEAEA] bg-[#FAFAF7] p-3">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] uppercase tracking-wider text-[#6B6B6B] font-semibold">
                  Commentaires
                </span>
                {commentEntries.length > 1 && (
                  <span
                    className="inline-flex items-center text-[10px] px-1.5 py-0.5 rounded-full font-medium bg-[#FFE4CC] text-[#9C4A1B] border border-[#F4C49B]"
                    title={`${commentEntries.length} demandes`}
                  >
                    ↻ Revient
                  </span>
                )}
              </div>
              <ul className="space-y-2">
                {commentEntries.map((e) => (
                  <li key={e.id} className="text-[13px] text-[#1A1A1A]">
                    <span className="text-[11px] font-semibold text-[#6B6B6B] mr-2">
                      {fmtSubDate(e.date)}{e.source ? ` · ${e.source}` : ''} :
                    </span>
                    <span className="whitespace-pre-wrap">{e.text}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="grid grid-cols-2 gap-x-6 gap-y-5">

            {/* Engagement stats */}
            <div className="col-span-2 grid grid-cols-2 gap-3">
              <div className="rounded-lg border border-[#EAEAEA] bg-white px-4 py-3">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#6B6B6B]">Brochure envoyée</div>
                <div className="mt-1 text-[20px] font-semibold text-[#1A1A1A]">
                  {engagementStats?.brochureCount ?? 0}
                  <span className="ml-1 text-[12px] font-normal text-[#6B6B6B]">
                    fois
                  </span>
                </div>
              </div>
              <div className="rounded-lg border border-[#EAEAEA] bg-white px-4 py-3">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#6B6B6B]">Mails ouverts</div>
                <div className="mt-1 text-[20px] font-semibold text-[#1A1A1A]">
                  {engagementStats?.emailOpens ?? 0}
                  <span className="ml-1 text-[12px] font-normal text-[#6B6B6B]">
                    {engagementStats?.emailsWithOpens
                      ? `(sur ${engagementStats.emailsWithOpens} mail${engagementStats.emailsWithOpens > 1 ? 's' : ''})`
                      : 'fois'}
                  </span>
                </div>
              </div>
            </div>


            {/* Identité */}
            <section>
              <SectionHeader>Identité</SectionHeader>
              <div className="grid grid-cols-2 gap-3">
                <PropField fieldKey="prenom" defaultLabel="Prénom" icon={Type}>
                  {() => <NotionInput value={display.prenom || ''} onChange={e => set('prenom', e.target.value)} />}
                </PropField>
                <PropField fieldKey="nom" defaultLabel="Nom" icon={Type}>
                  {() => <NotionInput value={display.nom || ''} onChange={e => set('nom', e.target.value)} />}
                </PropField>
                <PropField fieldKey="email" defaultLabel="Email" icon={AtSign}>
                  {() => <NotionInput type="email" value={display.email || ''} onChange={e => set('email', e.target.value)} />}
                </PropField>
                <PropField fieldKey="telephone" defaultLabel="Téléphone" icon={Phone}>
                  {() => <NotionInput value={display.telephone || ''} onChange={e => set('telephone', e.target.value)} />}
                </PropField>
              </div>
            </section>

            {/* Suivi commercial */}
            <section>
              <SectionHeader>Suivi commercial</SectionHeader>
              <div className="grid grid-cols-2 gap-3">
                <PropField fieldKey="statut_contact" defaultLabel="Statut Contact" icon={ChevronDown} defaultOptions={STATUT_CONTACT_OPTIONS}>
                  {opts => <NotionSelect value={display.statut_contact} onChange={v => set('statut_contact', v)} options={opts!} />}
                </PropField>
                <PropField fieldKey="qualification" defaultLabel="Qualification" icon={ChevronDown} defaultOptions={QUALIFICATION_OPTIONS}>
                  {opts => <NotionSelect value={display.qualification} onChange={v => set('qualification', v)} options={opts!} />}
                </PropField>
                <PropField fieldKey="priorite" defaultLabel="Priorité" icon={ChevronDown} defaultOptions={PRIORITE_OPTIONS}>
                  {opts => <NotionSelect value={display.priorite} onChange={v => set('priorite', v)} options={opts!} />}
                </PropField>
                <PropField fieldKey="dernier_contact" defaultLabel="Dernier contact" icon={Calendar}>
                  {() => <NotionInput type="date" value={display.dernier_contact || ''} onChange={e => set('dernier_contact', e.target.value)} />}
                </PropField>
              </div>
            </section>

            {/* Profil candidat */}
            <section className="col-span-2 pt-1 border-t border-[#EAEAEA]">
              <div className="pt-4">
                <SectionHeader>Profil candidat</SectionHeader>
                <div className="grid grid-cols-2 gap-3">
                  <PropField fieldKey="nature_lead" defaultLabel="Nature du lead" icon={ChevronDown} defaultOptions={NATURE_OPTIONS}>
                    {opts => <NotionSelect value={display.nature_lead} onChange={v => set('nature_lead', v)} options={opts!} />}
                  </PropField>
                  <PropField fieldKey="niveau_etudes" defaultLabel="Niveau d'études" icon={ChevronDown} defaultOptions={NIVEAU_ETUDES_OPTIONS}>
                    {opts => {
                      const promo = computeNiveauActuel(display.niveau_etudes, talent?.date_contact || (talent as any)?.created_at);
                      return (
                        <div className="space-y-1">
                          <NotionSelect value={display.niveau_etudes} onChange={v => set('niveau_etudes', v)} options={opts!} />
                          {promo.promu && (
                            <div className="flex items-center gap-1.5 text-[11px] text-emerald-700 bg-emerald-50 border border-emerald-200 rounded px-2 py-1">
                              <span>↗</span>
                              <span>Niveau actuel : <strong>{promo.actuel}</strong> (initial : {promo.initial})</span>
                            </div>
                          )}
                        </div>
                      );
                    }}
                  </PropField>
                  <PropField fieldKey="artiste_ou_sportif" defaultLabel="Artiste / Sportif" icon={ChevronDown} defaultOptions={ARTISTE_SPORTIF_COLORED_OPTIONS}>
                    {opts => <NotionSelect value={display.artiste_ou_sportif} onChange={v => set('artiste_ou_sportif', v)} options={opts!} />}
                  </PropField>
                  <div className="col-span-2">
                    <PropField fieldKey="discipline" defaultLabel="Discipline / Commentaire" icon={Type}>
                      {() => (
                        <Textarea
                          value={display.discipline || ''}
                          onChange={e => set('discipline', e.target.value)}
                          rows={5}
                          placeholder="Vide"
                          className="bg-white border border-[#EAEAEA] rounded-md text-[15px] leading-relaxed text-[#1A1A1A] placeholder:text-[#B0B0B0] placeholder:italic min-h-[140px] focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:border-[#9CA3AF]"
                        />
                      )}
                    </PropField>
                  </div>
                  <div className="col-span-2">
                    <PropField fieldKey="commentaires" defaultLabel="Message du candidat" icon={Type}>
                      {() => (
                        <Textarea
                          value={display.commentaires || ''}
                          onChange={e => set('commentaires', e.target.value)}
                          rows={3}
                          placeholder="Vide"
                          className="bg-white border border-[#EAEAEA] rounded-md text-[13px] text-[#1A1A1A] placeholder:text-[#B0B0B0] placeholder:italic min-h-[70px] focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:border-[#9CA3AF]"
                        />
                      )}
                    </PropField>
                  </div>
                </div>
              </div>
            </section>

            {/* Notes internes */}
            <section className="col-span-2 pt-1 border-t border-[#EAEAEA]">
              <div className="pt-4">
                <SectionHeader>Notes internes</SectionHeader>
                <PropField fieldKey="commentaire_francois" defaultLabel="Commentaire de François" icon={Type}>
                  {() => (
                    <Textarea
                      value={display.commentaire_francois || ''}
                      onChange={e => set('commentaire_francois', e.target.value)}
                      rows={6}
                      placeholder="Vide"
                      className="bg-white border border-[#EAEAEA] rounded-md text-[13px] text-[#1A1A1A] placeholder:text-[#B0B0B0] placeholder:italic min-h-[160px] focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:border-[#9CA3AF]"
                    />
                  )}
                </PropField>
              </div>
            </section>

            {/* Tâches */}
            <section className="pt-1 border-t border-[#EAEAEA]">
              <div className="pt-4">
                <div className="flex items-center gap-1.5 mb-2">
                  <Calendar className="h-3.5 w-3.5 text-[#1A1A1A]" />
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#1A1A1A]">Tâches</span>
                </div>
                <div className="space-y-3">
                  <PropField fieldKey="next_step" defaultLabel="Next Step" icon={ChevronDown} defaultOptions={NEXT_STEP_OPTIONS}>
                    {opts => (
                      <NotionSelect
                        value={display.next_step}
                        onChange={v => set('next_step', v)}
                        options={opts!}
                      />
                    )}
                  </PropField>
                  <div className="grid grid-cols-2 gap-3">
                    <PropField fieldKey="date_next_step" defaultLabel="Date Next Step" icon={Calendar}>
                      {() => (
                        <NotionInput
                          type="date"
                          value={display.date_next_step || ''}
                          onChange={e => set('date_next_step', e.target.value)}
                        />
                      )}
                    </PropField>
                    <PropField fieldKey="priorite_tasks" defaultLabel="Priorité" icon={ChevronDown} defaultOptions={PRIORITE_OPTIONS}>
                      {opts => <NotionSelect value={display.priorite} onChange={v => set('priorite', v)} options={opts!} />}
                    </PropField>
                  </div>
                </div>
              </div>
            </section>

            <div className="col-span-2">
              <HiddenPropertiesPanel />
            </div>
          </div>
          
        </TabsContent>


        <TabsContent value="activity" className="flex-1 overflow-y-auto px-6 py-4 mt-0 data-[state=inactive]:hidden" forceMount>
          <TalentActivityTab talent={talent} />
        </TabsContent>


        <div className="flex justify-between items-center px-6 py-4 border-t border-[#EAEAEA] bg-white">
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className="bg-white border border-red-300 text-red-600 hover:bg-red-50 hover:text-red-700"
              >
                <Trash2 className="h-4 w-4 mr-1.5" /> Supprimer
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent className="bg-white">
              <AlertDialogHeader>
                <AlertDialogTitle>Supprimer ce talent ?</AlertDialogTitle>
                <AlertDialogDescription>Cette action est irréversible.</AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Annuler</AlertDialogCancel>
                <AlertDialogAction
                  onClick={() => deleteMutation.mutate()}
                  className="bg-red-600 hover:bg-red-700 text-white"
                >
                  Supprimer
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>

          <Button
            onClick={() => updateMutation.mutate(form)}
            disabled={updateMutation.isPending}
            className="bg-[#1A1A1A] hover:bg-black text-white px-5 disabled:opacity-60"
          >
            {updateMutation.isPending ? 'Enregistrement...' : 'Enregistrer'}
          </Button>


        </div>
        </Tabs>
      </SheetContent>
    </Sheet>
  );
}

function TalentActivityTab({ talent }: { talent: CRMTalent | null }) {
  const email = talent?.email || null;
  const queryClient = useQueryClient();
  const [createdContactId, setCreatedContactId] = useState<string | null>(null);

  const { data: contact, isLoading } = useQuery({
    queryKey: ['talent-activity-contact', email],
    queryFn: async () => {
      if (!email) return null;
      const { data, error } = await supabase
        .from('contacts')
        .select('id, email')
        .ilike('email', email.trim())
        .maybeSingle();
      if (error) throw error;
      return data;
    },
    enabled: !!email,
  });

  const createContactMutation = useMutation({
    mutationFn: async () => {
      if (!email || !talent) throw new Error('Missing data');
      const { data, error } = await supabase
        .from('contacts')
        .insert({
          email: email.trim(),
          first_name: talent.prenom || '',
          last_name: talent.nom || '',
          phone: talent.telephone || null,
          status: 'Nouveau',
          source: 'school-talents',
        })
        .select('id, email')
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      setCreatedContactId(data.id);
      queryClient.invalidateQueries({ queryKey: ['talent-activity-contact', email] });
    },
  });

  const effectiveContact = contact || (createdContactId ? { id: createdContactId, email: email! } : null);

  if (!email) {
    return (
      <div className="text-center py-12 text-[#6B6B6B] text-sm">
        Ajoutez une adresse email pour consulter l'activité.
      </div>
    );
  }

  if (isLoading) {
    return <div className="text-center py-12 text-[#6B6B6B] text-sm">Chargement…</div>;
  }

  if (!effectiveContact && createContactMutation.isPending) {
    return <div className="text-center py-12 text-[#6B6B6B] text-sm">Création du contact…</div>;
  }

  if (!effectiveContact) {
    // No contact exists yet — show buttons + empty state, create contact on interaction
    return (
      <div className="space-y-6">
        <div className="space-y-2">
          <Button
            className="w-full gap-2 bg-[#1A1A1A] text-white hover:bg-[#333333] border-none"
            onClick={() => createContactMutation.mutate()}
            disabled={createContactMutation.isPending}
          >
            <Send className="h-4 w-4" />
            Renvoyer la brochure
          </Button>
          <Button
            className="w-full bg-white text-[#1A1A1A] border border-[#EAEAEA] hover:bg-[#F5F5F3] hover:text-[#1A1A1A]"
            onClick={() => createContactMutation.mutate()}
            disabled={createContactMutation.isPending}
          >
            <Plus className="h-4 w-4 mr-2" />
            Ajouter une activité
          </Button>
        </div>
        <TalentActivityLog talentId={talent?.id || null} />
        <div className="text-center py-8 text-[#6B6B6B] text-xs text-[#9CA3AF]">
          Aucun contact n'a encore été créé dans le CRM principal pour <span className="font-medium">{email}</span>.
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <TalentActivityLog talentId={talent?.id || null} />
      <ContactActivityTimeline contactId={effectiveContact.id} contactEmail={effectiveContact.email} />
    </div>
  );
}

function TalentActivityLog({ talentId }: { talentId: string | null }) {
  const { data: logs = [], isLoading } = useQuery({
    queryKey: ['talent-activity-logs', talentId],
    queryFn: async () => {
      if (!talentId) return [] as any[];
      const { data, error } = await supabase
        .from('talent_activity_logs')
        .select('id, action_type, description, occurred_at, metadata')
        .eq('talent_id', talentId)
        .order('occurred_at', { ascending: false });
      if (error) throw error;
      return data || [];
    },
    enabled: !!talentId,
  });

  if (!talentId || isLoading || logs.length === 0) return null;

  const fmt = (iso: string) => {
    try {
      const d = new Date(iso);
      const months = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
      return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
    } catch { return iso; }
  };

  return (
    <div className="border border-[#EAEAEA] rounded-lg bg-white">
      <div className="px-4 py-3 border-b border-[#EAEAEA]">
        <h3 className="text-sm font-semibold text-[#1A1A1A]">Historique des demandes</h3>
        <p className="text-xs text-[#6B6B6B] mt-0.5">{logs.length} interaction{logs.length > 1 ? 's' : ''} enregistrée{logs.length > 1 ? 's' : ''}</p>
      </div>
      <ul className="divide-y divide-[#EFEFEF]">
        {logs.map((log: any, idx: number) => (
          <TalentLogRow key={log.id} log={log} isLast={idx === logs.length - 1} fmt={fmt} />
        ))}
      </ul>
    </div>
  );
}

function TalentLogRow({ log, isLast, fmt }: { log: any; isLast: boolean; fmt: (s: string) => string }) {
  const [open, setOpen] = useState(false);
  const isReturning = log.action_type === 'brochure_re_request';
  const snap = log.metadata?.submission_snapshot as Record<string, any> | undefined;
  const prev = log.metadata?.previous_snapshot as Record<string, any> | undefined;
  const hasDetails = !!snap;
  const fieldsOrder: Array<[string, string]> = [
    ['Prénom', 'prenom'],
    ['Nom', 'nom'],
    ['Téléphone', 'telephone'],
    ["Niveau d'études", 'niveau_etudes'],
    ['Classe', 'quelle_classe'],
    ['Artiste / Sportif', 'artiste_ou_sportif'],
    ['Discipline', 'discipline'],
    ['Nature lead', 'nature_lead'],
    ['Commentaire', 'commentaire'],
    ['Source', 'source'],
  ];
  return (
    <li className="px-4 py-2.5">
      <button
        type="button"
        onClick={() => hasDetails && setOpen(o => !o)}
        className={`w-full flex items-start gap-3 text-left ${hasDetails ? 'cursor-pointer' : 'cursor-default'}`}
      >
        <span className={`mt-1 inline-block w-2 h-2 rounded-full shrink-0 ${isReturning ? 'bg-[#E0871D]' : (isLast ? 'bg-[#9CA3AF]' : 'bg-emerald-400')}`} />
        <div className="flex-1 min-w-0">
          <div className="text-[13px] text-[#1A1A1A]">
            <span className="font-medium">{fmt(log.occurred_at)}</span>
            <span className="text-[#6B6B6B]"> — </span>
            <span>{log.description || log.action_type}</span>
            {hasDetails && (
              <ChevronDown className={`inline-block ml-1 h-3 w-3 text-[#9CA3AF] transition-transform ${open ? 'rotate-180' : ''}`} />
            )}
          </div>
          {log.metadata?.source && (
            <div className="text-[11px] text-[#9CA3AF] mt-0.5">Source : {log.metadata.source}</div>
          )}
        </div>
      </button>
      {open && hasDetails && (
        <div className="mt-2 ml-5 grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1.5 bg-[#FAFAF7] border border-[#EAEAEA] rounded-md p-3">
          {fieldsOrder.map(([label, key]) => {
            const v = snap?.[key];
            const pv = prev?.[key];
            const changed = prev && (pv ?? null) !== (v ?? null);
            if (v == null || v === '') return null;
            return (
              <div key={key} className="text-[12px]">
                <div className="text-[#6B7280] uppercase tracking-wide text-[10px]">{label}</div>
                <div className="text-[#1A1A1A]">{String(v)}</div>
                {changed && pv != null && pv !== '' && (
                  <div className="text-[10px] text-[#9CA3AF] italic">avant : {String(pv)}</div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </li>
  );
}

function ProvenanceSection({ talent }: { talent: any }) {
  const [open, setOpen] = useState(false);
  if (!talent) return null;
  const fields: Array<[string, string | null | undefined]> = [
    ['Source', talent.source],
    ['Campagne', talent.meta_campaign_name || talent.meta_campaign_id],
    ['Adset', talent.meta_adset_name || talent.meta_adset_id],
    ['Ad', talent.meta_ad_name || talent.meta_ad_id],
    ['Placement', talent.meta_placement],
    ['Form ID', talent.meta_form_id],
    ['Lead ID Meta', talent.meta_lead_id],
    ['Date soumission Meta', talent.meta_submission_date],
    ['UTM source', talent.utm_source],
    ['UTM medium', talent.utm_medium],
    ['UTM campaign', talent.utm_campaign],
    ['UTM content', talent.utm_content],
  ];
  const hasAny = fields.some(([, v]) => v != null && v !== '');
  return (
    <section className="pt-1 border-t border-[#EAEAEA]">
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        className="w-full pt-4 flex items-center justify-between group"
      >
        <span className="text-[11px] font-semibold uppercase tracking-wider text-[#1A1A1A]">
          Provenance{!hasAny && <span className="ml-2 text-[#9CA3AF] normal-case font-normal">(aucune métadonnée)</span>}
        </span>
        <ChevronDown className={`h-4 w-4 text-[#6B7280] transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="mt-3 grid grid-cols-2 gap-x-6 gap-y-2 bg-white border border-[#EAEAEA] rounded-md p-4">
          {fields.map(([label, value]) => (
            <div key={label} className="text-[12px]">
              <div className="text-[#6B7280] uppercase tracking-wide text-[10px]">{label}</div>
              <div className="text-[#1A1A1A] truncate" title={value || ''}>{value || <span className="text-[#B0B0B0] italic">—</span>}</div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

function OtherEntriesSection({
  currentId,
  siblings,
  onSwitch,
}: {
  currentId?: string;
  siblings?: CRMTalent[];
  onSwitch?: (t: CRMTalent) => void;
}) {
  const [open, setOpen] = useState(true);
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const others = (siblings || [])
    .filter(s => s.id !== currentId)
    .sort((a, b) => {
      const da = a.date_contact ? new Date(a.date_contact).getTime() : 0;
      const db = b.date_contact ? new Date(b.date_contact).getTime() : 0;
      return db - da;
    });
  if (others.length === 0) return null;

  const toggleExpand = (id: string) => {
    setExpanded(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const fmtDate = (iso: string | null) => {
    if (!iso) return '—';
    return new Date(iso).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  const fieldRows = (o: CRMTalent): Array<[string, string | null]> => ([
    ['Source', o.source],
    ['Nature du lead', o.nature_lead],
    ["Niveau d'études", o.niveau_etudes || o.quelle_classe],
    ['Artiste / Sportif', o.artiste_ou_sportif],
    ['Discipline', o.discipline],
    ['Message du candidat', o.commentaires],
    ['Statut contact (à l\'époque)', o.statut_contact],
    ['Qualification (à l\'époque)', o.qualification],
    ['Téléphone', o.telephone],
    ['Email', o.email],
  ]);

  return (
    <section className="mt-4 pt-3 border-t border-[#EAEAEA]">
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between group"
      >
        <span className="text-[11px] font-semibold uppercase tracking-wider text-[#1A1A1A] inline-flex items-center gap-2">
          Historique des demandes
          <span className="inline-flex items-center text-[10px] px-1.5 py-0.5 rounded-full bg-[#FBE8CC] text-[#9C5A1B] border border-[#F4D6AB] normal-case font-medium">
            ↻ {others.length} ancienne{others.length > 1 ? 's' : ''} demande{others.length > 1 ? 's' : ''}
          </span>
        </span>
        <ChevronDown className={`h-4 w-4 text-[#6B7280] transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="mt-3 space-y-2">
          <div className="text-[11px] text-[#6B6B6B] italic">
            La fiche affiche la demande la plus récente. Cliquez sur une demande antérieure pour voir toutes les infos du formulaire à ce moment-là.
          </div>
          {others.map(o => {
            const isExp = expanded.has(o.id);
            return (
              <div
                key={o.id}
                className="bg-white border border-[#EAEAEA] rounded-md text-[12px] overflow-hidden"
              >
                <div className="flex items-center justify-between px-3 py-2">
                  <button
                    type="button"
                    onClick={() => toggleExpand(o.id)}
                    className="flex-1 min-w-0 flex items-center gap-3 text-left"
                  >
                    <ChevronDown className={`h-3 w-3 text-[#9CA3AF] transition-transform shrink-0 ${isExp ? 'rotate-0' : '-rotate-90'}`} />
                    <span className="text-[#6B7280] shrink-0 w-24">{fmtDate(o.date_contact)}</span>
                    <span className="text-[#1A1A1A] truncate flex-1">{o.source || <span className="text-[#B0B0B0] italic">Sans source</span>}</span>
                    {o.qualification && (
                      <span className="text-[11px] px-1.5 py-0.5 rounded bg-[#F0F0F0] text-[#4B4B4B] truncate max-w-[160px]">
                        {o.qualification}
                      </span>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => onSwitch?.(o)}
                    className="ml-2 text-[11px] text-[#1F4E7A] hover:underline shrink-0"
                  >
                    Ouvrir
                  </button>
                </div>
                {isExp && (
                  <div className="px-3 pb-3 pt-1 border-t border-[#F0F0F0] bg-[#FAFAFA] grid grid-cols-2 gap-x-4 gap-y-2">
                    {fieldRows(o).map(([label, value]) => (
                      <div key={label} className="text-[11px]">
                        <div className="text-[#6B7280] uppercase tracking-wide text-[10px]">{label}</div>
                        <div className="text-[#1A1A1A] whitespace-pre-wrap break-words">
                          {value && String(value).trim() ? value : <span className="text-[#B0B0B0] italic">—</span>}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}


