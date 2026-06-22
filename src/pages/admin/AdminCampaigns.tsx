import { useNavigate } from 'react-router-dom';
import { useState, useMemo } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import { useCampaigns, useDeleteCampaign, useDuplicateCampaign } from '@/hooks/useCampaigns';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Plus, Search, Pencil, Trash2, Send, Clock, FileEdit, CheckCircle2, BarChart3, Copy } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { toast } from 'sonner';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

const STATUS_META: Record<string, { label: string; icon: any; cls: string }> = {
  draft: { label: 'Brouillon', icon: FileEdit, cls: 'text-amber-400 bg-amber-500/10' },
  scheduled: { label: 'Programmée', icon: Clock, cls: 'text-blue-400 bg-blue-500/10' },
  sending: { label: 'Envoi en cours', icon: Send, cls: 'text-indigo-400 bg-indigo-500/10' },
  sent: { label: 'Envoyée', icon: CheckCircle2, cls: 'text-emerald-400 bg-emerald-500/10' },
};

type HealthLevel = 'excellent' | 'correct' | 'watch' | 'critical';

const HEALTH_META: Record<HealthLevel, { label: string; dot: string; border: string; description: string }> = {
  excellent: {
    label: 'Excellent',
    dot: 'bg-emerald-500',
    border: 'border-l-4 border-l-emerald-500',
    description: 'Ouverture > 30% • désabo < 0,5%',
  },
  correct: {
    label: 'Correct',
    dot: 'bg-yellow-400',
    border: 'border-l-4 border-l-yellow-400',
    description: 'Ouverture 15–30% • désabo 0,5–1%',
  },
  watch: {
    label: 'À surveiller',
    dot: 'bg-orange-500',
    border: 'border-l-4 border-l-orange-500',
    description: 'Ouverture < 15% OU désabo 1–2%',
  },
  critical: {
    label: 'Critique',
    dot: 'bg-red-500',
    border: 'border-l-4 border-l-red-500',
    description: 'Désabo > 2% OU bounces > 5%',
  },
};

function computeHealth(c: any): HealthLevel | null {
  if (c.status !== 'sent') return null;
  const sent = c.recipient_count ?? 0;
  if (sent === 0) return null;
  const openRate = ((c.opened_count ?? 0) / sent) * 100;
  const unsubRate = ((c.unsubscribe_count ?? 0) / sent) * 100;
  const bounceRate = ((c.bounce_count ?? 0) / sent) * 100;

  if (unsubRate > 2 || bounceRate > 5) return 'critical';
  if (openRate < 15 || (unsubRate >= 1 && unsubRate <= 2)) return 'watch';
  if (openRate >= 15 && openRate <= 30 && unsubRate <= 1) return 'correct';
  if (openRate > 30 && unsubRate < 0.5) return 'excellent';
  return 'correct';
}

const CampaignsContainer = ({ embedded, children }: { embedded: boolean; children: React.ReactNode }) =>
  embedded ? <>{children}</> : (
    <AdminLayout title="Campagnes Email" description="Création et envoi de campagnes ciblées">{children}</AdminLayout>
  );

export default function AdminCampaigns({ embedded = false }: { embedded?: boolean } = {}) {


  const navigate = useNavigate();
  const { data: campaigns, isLoading } = useCampaigns();
  const del = useDeleteCampaign();
  const dup = useDuplicateCampaign();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [confirmId, setConfirmId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    if (!campaigns) return [];
    return campaigns.filter((c) => {
      const matchSearch =
        !search ||
        c.name.toLowerCase().includes(search.toLowerCase()) ||
        c.subject.toLowerCase().includes(search.toLowerCase());
      const matchStatus = statusFilter === 'all' || c.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [campaigns, search, statusFilter]);

  const handleDelete = async () => {
    if (!confirmId) return;
    try {
      await del.mutateAsync(confirmId);
      toast.success('Campagne supprimée');
    } catch (e: any) {
      toast.error(`Erreur : ${e.message}`);
    } finally {
      setConfirmId(null);
    }
  };

  const handleDuplicate = async (c: any) => {
    try {
      const copy = await dup.mutateAsync(c);
      toast.success('Campagne dupliquée');
      navigate(`/admin/campaigns/${copy.id}/edit`);
    } catch (e: any) {
      toast.error(`Erreur : ${e.message}`);
    }
  };

  return (
    <CampaignsContainer embedded={embedded}>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-serif text-foreground">Campagnes Email</h1>
            <p className="text-sm text-muted-foreground mt-1">
              Créez, testez et envoyez des campagnes ciblées à vos contacts.
            </p>
          </div>
          <Button onClick={() => navigate('/admin/campaigns/new')} className="gap-2">
            <Plus className="h-4 w-4" />
            Nouvelle campagne
          </Button>
        </div>

        <div className="flex gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Rechercher par nom ou sujet..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]"
            />
          </div>
          <div className="flex gap-1">
            {['all', 'draft', 'scheduled', 'sending', 'sent'].map((s) => (
              <Button
                key={s}
                size="sm"
                variant={statusFilter === s ? 'default' : 'outline'}
                onClick={() => setStatusFilter(s)}
              >
                {s === 'all' ? 'Toutes' : STATUS_META[s]?.label ?? s}
              </Button>
            ))}
          </div>
        </div>

        <Card className="bg-[hsl(220,20%,12%)] border-[hsl(220,20%,18%)]">
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow className="border-[hsl(220,20%,18%)] hover:bg-transparent">
                  <TableHead>Nom</TableHead>
                  <TableHead>Statut</TableHead>
                  <TableHead className="text-right">Envoyés</TableHead>
                  <TableHead className="text-right">Délivrés</TableHead>
                  <TableHead className="text-right">Ouverts</TableHead>
                  <TableHead className="text-right">Cliqués</TableHead>
                  <TableHead className="text-right">Bounces</TableHead>
                  <TableHead className="text-right">Désabos</TableHead>
                  <TableHead>Créée le</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow><TableCell colSpan={10} className="text-center py-10 text-muted-foreground">Chargement…</TableCell></TableRow>
                ) : filtered.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={10} className="text-center py-10 text-muted-foreground">
                      Aucune campagne. Cliquez sur « Nouvelle campagne » pour commencer.
                    </TableCell>
                  </TableRow>
                ) : (
                  filtered.map((c: any) => {
                    const meta = STATUS_META[c.status] ?? STATUS_META.draft;
                    const Icon = meta.icon;
                    const sent = c.recipient_count ?? 0;
                    const rawDelivered = c.delivered_count ?? 0;
                    const opened = c.opened_count ?? 0;
                    const clicked = c.clicked_count ?? 0;
                    const bounces = c.bounce_count ?? 0;
                    // Rapprochement : un mail ouvert ou cliqué a forcément été délivré.
                    // delivered affiché = max(delivered_count, opened, clicked, sent - bounces),
                    // borné par le nombre d'envoyés. Compense les webhooks `email.delivered`
                    // manqués ou arrivés dans le désordre côté Resend.
                    const reconciledDelivered = Math.min(
                      sent > 0 ? sent : Number.MAX_SAFE_INTEGER,
                      Math.max(rawDelivered, opened, clicked, sent > 0 ? sent - bounces : 0),
                    );
                    const deliveredAdjusted = reconciledDelivered > rawDelivered;
                    const pct = (n: number) => sent > 0 ? `${Math.round((n / sent) * 100)}%` : '—';
                    const Cell = ({ n }: { n: number }) => (
                      <TableCell className="text-right tabular-nums">
                        <div className="font-medium">{n}</div>
                        <div className="text-[10px] text-muted-foreground">{pct(n)}</div>
                      </TableCell>
                    );
                    const health = computeHealth(c);
                    return (
                      <TableRow
                        key={c.id}
                        className={`border-[hsl(220,20%,18%)] cursor-pointer hover:bg-[hsl(220,20%,14%)] ${health ? HEALTH_META[health].border : ''}`}
                        onClick={() => navigate(`/admin/campaigns/${c.id}`)}
                      >
                        <TableCell className="font-medium text-foreground">
                          <div className="flex items-center gap-2">
                            {health && (
                              <TooltipProvider>
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <span
                                      className={`inline-block h-2.5 w-2.5 rounded-full shrink-0 ${HEALTH_META[health].dot}`}
                                      aria-label={HEALTH_META[health].label}
                                    />
                                  </TooltipTrigger>
                                  <TooltipContent>
                                    <p className="text-xs font-semibold">{HEALTH_META[health].label}</p>
                                    <p className="text-[10px] text-muted-foreground">{HEALTH_META[health].description}</p>
                                  </TooltipContent>
                                </Tooltip>
                              </TooltipProvider>
                            )}
                            <span>{c.name}</span>
                          </div>
                          <div className="text-xs text-muted-foreground truncate max-w-[280px]">{c.subject || '—'}</div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline" className={`${meta.cls} gap-1`}>
                            <Icon className="h-3 w-3" />
                            {meta.label}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right tabular-nums font-medium">{sent}</TableCell>
                        <TableCell className="text-right tabular-nums">
                          <div className="font-medium flex items-center justify-end gap-1">
                            {reconciledDelivered}
                            {deliveredAdjusted && (
                              <TooltipProvider>
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <span className="text-[10px] text-muted-foreground cursor-help">≈</span>
                                  </TooltipTrigger>
                                  <TooltipContent>
                                    <p className="text-xs max-w-[240px]">
                                      Compteur ajusté : Resend a rapporté {rawDelivered} livraison{rawDelivered > 1 ? 's' : ''} mais {Math.max(opened, clicked)} ouverture{Math.max(opened, clicked) > 1 ? 's' : ''}/clic{Math.max(opened, clicked) > 1 ? 's' : ''}. Un mail ouvert ayant forcément été livré, on affiche le max cohérent.
                                    </p>
                                  </TooltipContent>
                                </Tooltip>
                              </TooltipProvider>
                            )}
                          </div>
                          <div className="text-[10px] text-muted-foreground">{pct(reconciledDelivered)}</div>
                        </TableCell>
                        <Cell n={opened} />
                        <Cell n={clicked} />
                        <Cell n={bounces} />
                        <Cell n={c.unsubscribe_count ?? 0} />
                        <TableCell className="text-xs text-muted-foreground">
                          {format(new Date(c.created_at), 'dd MMM yyyy', { locale: fr })}
                        </TableCell>
                        <TableCell className="text-right" onClick={(e) => e.stopPropagation()}>
                          <div className="flex justify-end gap-1">
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => navigate(`/admin/campaigns/${c.id}`)}
                              title="Voir le détail"
                            >
                              <BarChart3 className="h-4 w-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => navigate(`/admin/campaigns/${c.id}/edit`)}
                              disabled={c.status === 'sent' || c.status === 'sending'}
                              title="Modifier"
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleDuplicate(c)}
                              disabled={dup.isPending}
                              title="Dupliquer"
                            >
                              <Copy className="h-4 w-4 text-blue-400" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => setConfirmId(c.id)}
                              disabled={c.status === 'sending'}
                              title="Supprimer"
                            >
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>

      <AlertDialog open={!!confirmId} onOpenChange={(o) => !o && setConfirmId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Supprimer cette campagne ?</AlertDialogTitle>
            <AlertDialogDescription>
              Cette action est irréversible. Les statistiques d'envoi associées seront perdues.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive">
              Supprimer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </CampaignsContainer>
  );
}
