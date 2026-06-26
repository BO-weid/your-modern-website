import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import AdminLayout from '@/components/admin/AdminLayout';
import { useCampaign, useDeleteCampaign, useUpsertCampaign } from '@/hooks/useCampaigns';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import {
  ArrowLeft, Mail, MailCheck, MailOpen, MousePointerClick, AlertTriangle, Search,
  UserMinus, MessageSquareWarning, Trash2, Pencil, Check, X, Eye,
} from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { toast } from 'sonner';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { markdownToEmailHtml } from '@/lib/markdownToEmailHtml';
import { wrapVariantPreview, francoisLibertRdvCardPreview, type WrapperVariant } from '@/lib/emailWrapperPreview';
import { injectRdvCard } from '@/components/admin/campaigns/templateUtils';

type Recipient = {
  id: string;
  email: string;
  contact_id: string | null;
  status: string;
  sent_at: string | null;
  delivered_at: string | null;
  opened_at: string | null;
  last_opened_at: string | null;
  open_count: number;
  clicked_at: string | null;
  last_clicked_at: string | null;
  click_count: number;
  last_clicked_url: string | null;
  bounced_at: string | null;
  bounce_reason: string | null;
  bounce_type: string | null;
  complained_at: string | null;
  error_message: string | null;
  personalization_data: any;
};

const STATUS_FILTERS = [
  { key: 'all', label: 'Tous' },
  { key: 'pending', label: 'En attente' },
  { key: 'sent', label: 'Envoyés' },
  { key: 'delivered', label: 'Délivrés' },
  { key: 'opened', label: 'Ouverts' },
  { key: 'clicked', label: 'Cliqués' },
  { key: 'unsubscribed', label: 'Désabonnés' },
  { key: 'bounced', label: 'Bounces' },
  { key: 'complained', label: 'Plaintes' },
  { key: 'failed', label: 'Erreurs' },
];

const STATUS_BADGE: Record<string, string> = {
  pending: 'bg-amber-500/10 text-amber-400',
  sent: 'bg-slate-500/10 text-slate-300',
  delivered: 'bg-blue-500/10 text-blue-400',
  opened: 'bg-emerald-500/10 text-emerald-400',
  clicked: 'bg-indigo-500/10 text-indigo-400',
  unsubscribed: 'bg-orange-500/15 text-orange-400 border-orange-500/30',
  bounced: 'bg-red-500/10 text-red-400',
  complained: 'bg-pink-500/10 text-pink-400',
  failed: 'bg-red-500/10 text-red-400',
};

const STATUS_LABEL: Record<string, string> = {
  pending: 'pending',
  sent: 'sent',
  delivered: 'delivered',
  opened: 'opened',
  clicked: 'clicked',
  unsubscribed: 'unsubscribed',
  bounced: 'bounced',
  complained: 'complained',
  failed: 'failed',
};

const PAGE_SIZE = 50;

// Priority order: highest priority status wins for display
const STATUS_PRIORITY: Record<string, number> = {
  unsubscribed: 100,
  complained: 90,
  bounced: 80,
  clicked: 70,
  opened: 60,
  delivered: 50,
  sent: 40,
  pending: 30,
  failed: 20,
};

function effectiveStatus(r: Recipient, contactUnsubscribed: boolean): string {
  if (contactUnsubscribed) return 'unsubscribed';
  return r.status;
}

export default function AdminCampaignDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data: campaign, isLoading: campaignLoading, refetch: refetchCampaign } = useCampaign(id);
  const del = useDeleteCampaign();
  const upsert = useUpsertCampaign();
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState('');
  const [showPreview, setShowPreview] = useState(false);

  const [recipients, setRecipients] = useState<Recipient[]>([]);
  const [contactUnsubMap, setContactUnsubMap] = useState<Record<string, boolean>>({});
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchRecipients = async () => {
    if (!id) return;
    setLoading(true);
    let q = supabase
      .from('email_campaign_recipients')
      .select('*', { count: 'exact' })
      .eq('campaign_id', id)
      .order('sent_at', { ascending: false, nullsFirst: false })
      .range(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE - 1);
    if (statusFilter !== 'all') q = q.eq('status', statusFilter);
    if (search) q = q.ilike('email', `%${search}%`);
    const { data, count } = await q;
    const recips = (data as any as Recipient[]) || [];
    setRecipients(recips);
    setTotal(count || 0);

    // Fetch contacts.unsubscribed for displayed recipients
    const contactIds = Array.from(new Set(recips.map((r) => r.contact_id).filter(Boolean))) as string[];
    if (contactIds.length > 0) {
      const { data: contacts } = await supabase
        .from('contacts')
        .select('id, unsubscribed')
        .in('id', contactIds);
      const map: Record<string, boolean> = {};
      (contacts || []).forEach((c: any) => { map[c.id] = !!c.unsubscribed; });
      setContactUnsubMap(map);
    } else {
      setContactUnsubMap({});
    }
    setLoading(false);
  };

  useEffect(() => { fetchRecipients(); /* eslint-disable-next-line */ }, [id, page, statusFilter, search]);

  useEffect(() => {
    if (campaign?.status !== 'sending') return;
    const t = setInterval(() => { refetchCampaign(); fetchRecipients(); }, 5000);
    return () => clearInterval(t);
    // eslint-disable-next-line
  }, [campaign?.status]);

  const sent = campaign?.recipient_count ?? 0;
  const kpis = useMemo(() => ([
    { label: 'Envoyés', value: sent, icon: Mail, color: 'text-slate-300' },
    { label: 'Délivrés', value: (campaign as any)?.delivered_count ?? 0, icon: MailCheck, color: 'text-blue-400' },
    { label: 'Ouverts', value: (campaign as any)?.opened_count ?? 0, icon: MailOpen, color: 'text-emerald-400' },
    { label: 'Cliqués', value: (campaign as any)?.clicked_count ?? 0, icon: MousePointerClick, color: 'text-indigo-400' },
    { label: 'Désabonnés', value: campaign?.unsubscribe_count ?? 0, icon: UserMinus, color: 'text-orange-400' },
    { label: 'Bounces', value: campaign?.bounce_count ?? 0, icon: AlertTriangle, color: 'text-red-400' },
    { label: 'Plaintes', value: (campaign as any)?.complained_count ?? 0, icon: MessageSquareWarning, color: 'text-pink-400' },
  ]), [campaign, sent]);

  const pct = (n: number) => sent > 0 ? `${Math.round((n / sent) * 100)}%` : '—';
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  // Sort recipients: cliqués d'abord, puis ouverts, puis le reste
  const sortedRecipients = useMemo(() => {
    const rank = (r: Recipient) => {
      if ((r.click_count || 0) > 0) return 0;
      if ((r.open_count || 0) > 0) return 1;
      return 2;
    };
    return [...recipients].sort((a, b) => {
      const ra = rank(a);
      const rb = rank(b);
      if (ra !== rb) return ra - rb;
      // tie-breaker : ouvertures/clics les plus récents en haut
      const ta = new Date(a.last_opened_at || a.clicked_at || a.sent_at || 0).getTime();
      const tb = new Date(b.last_opened_at || b.clicked_at || b.sent_at || 0).getTime();
      return tb - ta;
    });
  }, [recipients]);

  return (
    <AdminLayout title={campaign?.name || 'Campagne'} description="Statistiques d'envoi en temps réel">
      <div className="space-y-6">
        <Button variant="ghost" onClick={() => navigate('/admin/campaigns')} className="gap-2 -ml-2">
          <ArrowLeft className="h-4 w-4" /> Retour aux campagnes
        </Button>

        <div className="flex items-start justify-between">
          <div className="min-w-0 flex-1">
            {editingName ? (
              <div className="flex items-center gap-2">
                <Input
                  value={nameDraft}
                  onChange={(e) => setNameDraft(e.target.value)}
                  className="text-2xl font-serif h-11 max-w-xl"
                  autoFocus
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      (async () => {
                        const trimmed = nameDraft.trim();
                        if (!trimmed || !id) return;
                        try {
                          await upsert.mutateAsync({ id, name: trimmed });
                          toast.success('Nom mis à jour');
                          setEditingName(false);
                          refetchCampaign();
                        } catch (err: any) {
                          toast.error(err?.message || 'Erreur de mise à jour');
                        }
                      })();
                    } else if (e.key === 'Escape') {
                      setEditingName(false);
                    }
                  }}
                />
                <Button
                  size="icon"
                  variant="outline"
                  onClick={async () => {
                    const trimmed = nameDraft.trim();
                    if (!trimmed || !id) return;
                    try {
                      await upsert.mutateAsync({ id, name: trimmed });
                      toast.success('Nom mis à jour');
                      setEditingName(false);
                      refetchCampaign();
                    } catch (err: any) {
                      toast.error(err?.message || 'Erreur de mise à jour');
                    }
                  }}
                  disabled={upsert.isPending}
                  className="h-9 w-9"
                >
                  <Check className="h-4 w-4" />
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => setEditingName(false)}
                  className="h-9 w-9"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ) : (
              <div className="flex items-center gap-2 group">
                <h1 className="text-3xl font-serif text-foreground">{campaign?.name || '...'}</h1>
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-8 w-8 opacity-60 hover:opacity-100"
                  onClick={() => {
                    setNameDraft(campaign?.name || '');
                    setEditingName(true);
                  }}
                  title="Renommer la campagne"
                >
                  <Pencil className="h-4 w-4" />
                </Button>
              </div>
            )}
            <p className="text-sm text-muted-foreground mt-1">{campaign?.subject || ''}</p>
            {campaign?.sent_at && (
              <p className="text-xs text-muted-foreground mt-1">
                Envoyée le {format(new Date(campaign.sent_at), 'dd MMM yyyy à HH:mm', { locale: fr })}
              </p>
            )}
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowPreview(true)}
              className="gap-1"
            >
              <Eye className="h-4 w-4" /> Aperçu
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate(`/admin/campaigns/${id}/edit`)}
              disabled={campaign?.status === 'sent' || campaign?.status === 'sending'}
              className="gap-1"
            >
              <Pencil className="h-4 w-4" /> Modifier
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowDeleteConfirm(true)}
              disabled={campaign?.status === 'sending'}
              className="gap-1 text-destructive border-destructive/30 hover:bg-destructive/10"
            >
              <Trash2 className="h-4 w-4" /> Supprimer
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
          {kpis.map((k) => (
            <Card key={k.label} className="bg-[hsl(220,20%,12%)] border-[hsl(220,20%,18%)]">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 text-muted-foreground text-xs">
                  <k.icon className={`h-4 w-4 ${k.color}`} />
                  {k.label}
                </div>
                <div className="text-2xl font-semibold mt-2 tabular-nums">{k.value}</div>
                <div className="text-xs text-muted-foreground mt-1">{pct(k.value)}</div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="flex flex-wrap gap-3 items-center">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Rechercher par email..."
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(0); }}
              className="pl-10 bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]"
            />
          </div>
          <div className="flex gap-1 flex-wrap">
            {STATUS_FILTERS.map((s) => (
              <Button
                key={s.key}
                size="sm"
                variant={statusFilter === s.key ? 'default' : 'outline'}
                onClick={() => { setStatusFilter(s.key); setPage(0); }}
              >
                {s.label}
              </Button>
            ))}
          </div>
        </div>

        <Card className="bg-[hsl(220,20%,12%)] border-[hsl(220,20%,18%)]">
          <CardContent className="p-0">
            {/* overflow-x seul + overscroll-contain pour ne pas capturer le scroll vertical */}
            <div className="overflow-x-auto overscroll-x-contain [&>div]:!overflow-visible">
              <Table>
              <TableHeader>
                <TableRow className="border-[hsl(220,20%,18%)] hover:bg-transparent">
                  <TableHead>Destinataire</TableHead>
                  <TableHead className="text-right">Ouvertures</TableHead>
                  <TableHead>1ère ouverture</TableHead>
                  <TableHead>Dernière ouverture</TableHead>
                  <TableHead>1er clic</TableHead>
                  <TableHead className="text-right">Clics</TableHead>
                  <TableHead>Désabonné</TableHead>
                  <TableHead>Erreur / Bounce</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading || campaignLoading ? (
                  <TableRow><TableCell colSpan={8} className="text-center py-10 text-muted-foreground">Chargement…</TableCell></TableRow>
                ) : sortedRecipients.length === 0 ? (
                  <TableRow><TableCell colSpan={8} className="text-center py-10 text-muted-foreground">Aucun destinataire pour ce filtre.</TableCell></TableRow>
                ) : (
                  sortedRecipients.map((r) => {
                    const fmt = (d: string | null) => d ? format(new Date(d), 'dd/MM HH:mm', { locale: fr }) : '—';
                    const pData = r.personalization_data || {};
                    const isUnsub = r.contact_id ? contactUnsubMap[r.contact_id] : false;
                    const eff = effectiveStatus(r, isUnsub);
                    const bounceLabel = r.bounce_type
                      ? `${/hard|permanent/i.test(r.bounce_type) ? 'Hard' : 'Soft'} bounce: ${r.bounce_reason || ''}`
                      : (r.error_message || r.bounce_reason || '—');
                    return (
                      <TableRow key={r.id} className="border-[hsl(220,20%,18%)]">
                        <TableCell>
                          <div className="font-medium text-foreground text-sm">{r.email}</div>
                          {(pData.prenom || pData.nom) && (
                            <div className="text-xs text-muted-foreground">{pData.prenom} {pData.nom}</div>
                          )}
                        </TableCell>
                        <TableCell className="text-right">
                          <Badge variant="outline" className={(r.open_count || 0) > 0 ? 'bg-green-500/10 text-green-400 border-green-500/30' : 'bg-muted text-muted-foreground'}>
                            {r.open_count || 0}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground">{fmt(r.opened_at)}</TableCell>
                        <TableCell className="text-xs text-muted-foreground">{fmt(r.last_opened_at)}</TableCell>
                        <TableCell className="text-xs text-muted-foreground">{fmt(r.clicked_at)}</TableCell>
                        <TableCell className="text-right tabular-nums">{r.click_count || 0}</TableCell>
                        <TableCell>
                          {isUnsub ? (
                            <span className="text-xs font-semibold text-orange-400">Oui</span>
                          ) : (
                            <span className="text-xs text-muted-foreground">—</span>
                          )}
                        </TableCell>
                        <TableCell className="text-xs text-red-400 max-w-[200px] truncate" title={bounceLabel}>
                          {bounceLabel}
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {totalPages > 1 && (
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              {total} destinataire{total > 1 ? 's' : ''} • Page {page + 1} / {totalPages}
            </p>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" disabled={page === 0} onClick={() => setPage((p) => p - 1)}>
                Précédent
              </Button>
              <Button size="sm" variant="outline" disabled={page + 1 >= totalPages} onClick={() => setPage((p) => p + 1)}>
                Suivant
              </Button>
            </div>
          </div>
        )}
      </div>

      <AlertDialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Supprimer cette campagne ?</AlertDialogTitle>
            <AlertDialogDescription>
              Cette action est irréversible. Les statistiques d'envoi et la liste des destinataires seront définitivement supprimées.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setShowDeleteConfirm(false)}>Annuler</AlertDialogCancel>
            <AlertDialogAction
              onClick={async () => {
                if (!id) return;
                try {
                  await del.mutateAsync(id);
                  toast.success('Campagne supprimée');
                  navigate('/admin/campaigns');
                } catch (e: any) {
                  toast.error(`Erreur : ${e.message}`);
                }
              }}
              className="bg-destructive"
            >
              Supprimer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog open={showPreview} onOpenChange={setShowPreview}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-hidden flex flex-col p-0">
          <DialogHeader className="px-6 pt-6 pb-3 border-b border-border/40">
            <DialogTitle className="text-base font-medium">Aperçu du mail envoyé</DialogTitle>
            <div className="text-xs text-muted-foreground mt-1 space-y-0.5">
              <div><span className="opacity-70">De :</span> {campaign?.from_name} &lt;{campaign?.from_email}&gt;</div>
              <div><span className="opacity-70">Objet :</span> {campaign?.subject || '(sans objet)'}</div>
            </div>
          </DialogHeader>
          <div className="flex-1 overflow-auto bg-[#f3f4f6] p-4">
            {(() => {
              const md = (campaign as any)?.body_text ?? '';
              const variant = ((campaign as any)?.wrapper_variant ?? null) as WrapperVariant | null;
              const includeRdv = !!(campaign as any)?.include_rdv_card;
              const bodyHtml = markdownToEmailHtml(md) || '<p style="color:#999;font-style:italic">(contenu vide)</p>';
              const inner = injectRdvCard(bodyHtml, francoisLibertRdvCardPreview(), includeRdv);
              const html = variant ? wrapVariantPreview(inner, variant) : inner;
              return (
                <iframe
                  title="Aperçu campagne"
                  srcDoc={`<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><base target="_blank"></head><body style="margin:0;background:#f3f4f6;">${html}</body></html>`}
                  className="w-full h-[70vh] bg-white rounded border border-border/40"
                  sandbox="allow-same-origin"
                />
              );
            })()}
          </div>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
