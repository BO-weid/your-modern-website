import { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { UserMinus, RotateCcw, Search } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { toast } from '@/hooks/use-toast';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

interface UnsubRow {
  id: string;
  email: string;
  contact_id: string | null;
  unsubscribed_at: string;
  reason: string | null;
  source: string | null;
}

export default function UnsubscribesTab() {
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [pending, setPending] = useState<UnsubRow | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ['email-unsubscribes-list'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('email_unsubscribes')
        .select('id, email, contact_id, unsubscribed_at, reason, source')
        .order('unsubscribed_at', { ascending: false })
        .limit(2000);
      if (error) throw error;
      return (data ?? []) as UnsubRow[];
    },
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return data ?? [];
    return (data ?? []).filter((r) => r.email?.toLowerCase().includes(q));
  }, [data, search]);

  const reactivate = useMutation({
    mutationFn: async (row: UnsubRow) => {
      const { error } = await supabase.from('email_unsubscribes').delete().eq('id', row.id);
      if (error) throw error;
    },
    onSuccess: (_d, row) => {
      toast({ title: 'Contact réactivé', description: `${row.email} peut à nouveau recevoir des emails.` });
      qc.invalidateQueries({ queryKey: ['email-unsubscribes-list'] });
      qc.invalidateQueries({ queryKey: ['mkt-unsubs-30'] });
      setPending(null);
    },
    onError: (e: any) => {
      toast({ title: 'Erreur', description: e?.message ?? 'Impossible de réactiver.', variant: 'destructive' });
    },
  });

  return (
    <Card className="bg-[hsl(220,20%,12%)] border-[hsl(220,20%,18%)]">
      <CardContent className="p-4 space-y-4">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            <UserMinus className="h-4 w-4 text-amber-400" />
            <h3 className="font-serif text-lg text-foreground">Désinscriptions</h3>
            <span className="text-xs text-muted-foreground">({filtered.length})</span>
          </div>
          <div className="relative">
            <Search className="h-4 w-4 absolute left-2 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Rechercher un email…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-8 w-72 bg-[hsl(220,20%,10%)] border-[hsl(220,20%,18%)]"
            />
          </div>
        </div>

        <Table>
          <TableHeader>
            <TableRow className="border-[hsl(220,20%,18%)] hover:bg-transparent">
              <TableHead>Email</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Source</TableHead>
              <TableHead>Raison</TableHead>
              <TableHead className="text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading && (
              <TableRow><TableCell colSpan={5} className="text-center text-muted-foreground py-6">Chargement…</TableCell></TableRow>
            )}
            {!isLoading && filtered.length === 0 && (
              <TableRow><TableCell colSpan={5} className="text-center text-muted-foreground py-6">Aucune désinscription</TableCell></TableRow>
            )}
            {filtered.map((r) => (
              <TableRow key={r.id} className="border-[hsl(220,20%,18%)]">
                <TableCell className="font-medium text-foreground">{r.email}</TableCell>
                <TableCell className="text-xs text-muted-foreground">
                  {r.unsubscribed_at ? format(new Date(r.unsubscribed_at), 'dd MMM yyyy HH:mm', { locale: fr }) : '—'}
                </TableCell>
                <TableCell className="text-xs text-muted-foreground">{r.source ?? '—'}</TableCell>
                <TableCell className="text-xs text-muted-foreground max-w-[280px] truncate">{r.reason ?? '—'}</TableCell>
                <TableCell className="text-right">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setPending(r)}
                    className="border-[hsl(220,20%,25%)]"
                  >
                    <RotateCcw className="h-3.5 w-3.5 mr-1.5" />
                    Réactiver
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>

      <AlertDialog open={!!pending} onOpenChange={(o) => !o && setPending(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Réactiver {pending?.email} ?</AlertDialogTitle>
            <AlertDialogDescription>
              Ce contact pourra de nouveau recevoir des emails (campagnes et workflows). À n'utiliser que si la personne en a fait la demande explicite.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => pending && reactivate.mutate(pending)}
              disabled={reactivate.isPending}
            >
              {reactivate.isPending ? 'Réactivation…' : 'Confirmer'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
}
