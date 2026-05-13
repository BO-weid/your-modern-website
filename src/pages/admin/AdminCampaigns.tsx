import { useNavigate } from 'react-router-dom';
import { useState, useMemo } from 'react';
import AdminLayout from '@/components/admin/AdminLayout';
import { useCampaigns, useDeleteCampaign } from '@/hooks/useCampaigns';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Plus, Search, Pencil, Trash2, Send, Clock, FileEdit, CheckCircle2, BarChart3 } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { toast } from 'sonner';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';

const STATUS_META: Record<string, { label: string; icon: any; cls: string }> = {
  draft: { label: 'Brouillon', icon: FileEdit, cls: 'text-amber-400 bg-amber-500/10' },
  scheduled: { label: 'Programmée', icon: Clock, cls: 'text-blue-400 bg-blue-500/10' },
  sending: { label: 'Envoi en cours', icon: Send, cls: 'text-indigo-400 bg-indigo-500/10' },
  sent: { label: 'Envoyée', icon: CheckCircle2, cls: 'text-emerald-400 bg-emerald-500/10' },
};

export default function AdminCampaigns() {
  const navigate = useNavigate();
  const { data: campaigns, isLoading } = useCampaigns();
  const del = useDeleteCampaign();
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

  return (
    <AdminLayout title="Campagnes Email" description="Création et envoi de campagnes ciblées">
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
                  <TableHead>Sujet</TableHead>
                  <TableHead>Statut</TableHead>
                  <TableHead>Destinataires</TableHead>
                  <TableHead>Test envoyé</TableHead>
                  <TableHead>Créée le</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableRow><TableCell colSpan={7} className="text-center py-10 text-muted-foreground">Chargement…</TableCell></TableRow>
                ) : filtered.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-10 text-muted-foreground">
                      Aucune campagne. Cliquez sur « Nouvelle campagne » pour commencer.
                    </TableCell>
                  </TableRow>
                ) : (
                  filtered.map((c) => {
                    const meta = STATUS_META[c.status] ?? STATUS_META.draft;
                    const Icon = meta.icon;
                    return (
                      <TableRow key={c.id} className="border-[hsl(220,20%,18%)]">
                        <TableCell className="font-medium text-foreground">{c.name}</TableCell>
                        <TableCell className="max-w-[280px] truncate text-muted-foreground">{c.subject || '—'}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className={`${meta.cls} gap-1`}>
                            <Icon className="h-3 w-3" />
                            {meta.label}
                          </Badge>
                        </TableCell>
                        <TableCell>{c.recipient_count ?? 0}</TableCell>
                        <TableCell className="text-xs text-muted-foreground">
                          {c.test_sent_at ? format(new Date(c.test_sent_at), 'dd MMM HH:mm', { locale: fr }) : '—'}
                        </TableCell>
                        <TableCell className="text-xs text-muted-foreground">
                          {format(new Date(c.created_at), 'dd MMM yyyy', { locale: fr })}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex justify-end gap-1">
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => navigate(`/admin/campaigns/${c.id}/edit`)}
                              disabled={c.status === 'sent' || c.status === 'sending'}
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => setConfirmId(c.id)}
                              disabled={c.status === 'sending'}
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
    </AdminLayout>
  );
}
