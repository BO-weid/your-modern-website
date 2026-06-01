import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import AdminLayout from '@/components/admin/AdminLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Download, Tent, Users, Trophy } from 'lucide-react';
import { useMemo, useState } from 'react';
import * as XLSX from 'xlsx';

const AdminSummerCamp = () => {
  const [selected, setSelected] = useState<any | null>(null);
  const { data, isLoading } = useQuery({
    queryKey: ['summer_camp_registrations'],
    queryFn: async () => {
      const { data, error } = await (supabase as any)
        .from('summer_camp_registrations')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data as any[];
    },
  });

  const stats = useMemo(() => {
    if (!data) return { total: 0, aventure: 0, tennis: 0 };
    return {
      total: data.length,
      aventure: data.filter((d) => d.formule === 'aventure').length,
      tennis: data.filter((d) => d.formule === 'tennis').length,
    };
  }, [data]);

  const exportXLSX = () => {
    if (!data?.length) return;
    const rows = data.map((r) => ({
      'Date': format(new Date(r.created_at), 'dd/MM/yyyy HH:mm', { locale: fr }),
      'Prénom': r.first_name,
      'Nom': r.last_name,
      'Email': r.email,
      'Téléphone': r.phone,
      'Classe': r.classe,
      'Filière prépa 2026': r.filiere_prepa,
      'Formule': r.formule,
      'Commentaires': r.comments || '',
      'UTM Source': r.utm_source || '',
      'UTM Campaign': r.utm_campaign || '',
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Summer Camp');
    XLSX.writeFile(wb, `summer-camp-${format(new Date(), 'yyyy-MM-dd')}.xlsx`);
  };

  const StatCard = ({ label, value, icon: Icon }: { label: string; value: number; icon: any }) => (
    <Card className="bg-[hsl(220,20%,12%)] border-[hsl(220,20%,18%)]">
      <CardContent className="pt-5 pb-4 flex items-center gap-3">
        <Icon className="h-5 w-5 text-foreground shrink-0" />
        <div>
          <div className="text-xl font-bold">{value}</div>
          <p className="text-xs text-muted-foreground">{label}</p>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <AdminLayout title="Summer Camp" description="Inscriptions au Summer Camp WeiD (Blois, août 2026)">
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <StatCard label="Total inscriptions" value={stats.total} icon={Users} />
          <StatCard label="Formule Aventure" value={stats.aventure} icon={Tent} />
          <StatCard label="Formule Tennis" value={stats.tennis} icon={Trophy} />
        </div>

        <div className="flex justify-end">
          <Button onClick={exportXLSX} disabled={!data?.length} variant="outline" className="gap-2">
            <Download className="h-4 w-4" /> Exporter Excel
          </Button>
        </div>

        <Card className="bg-[hsl(220,20%,12%)] border-[hsl(220,20%,18%)]">
          <CardContent className="p-0 overflow-x-auto">
            {isLoading ? (
              <div className="p-8 text-center text-muted-foreground">Chargement…</div>
            ) : !data?.length ? (
              <div className="p-8 text-center text-muted-foreground">Aucune inscription pour le moment.</div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Nom</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Téléphone</TableHead>
                    <TableHead>Classe</TableHead>
                    <TableHead>Filière 2026</TableHead>
                    <TableHead>Formule</TableHead>
                    <TableHead>Commentaires</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.map((r) => (
                    <TableRow key={r.id}>
                      <TableCell className="whitespace-nowrap text-xs text-muted-foreground">
                        {format(new Date(r.created_at), 'dd/MM/yy HH:mm', { locale: fr })}
                      </TableCell>
                      <TableCell className="font-medium">{r.first_name} {r.last_name}</TableCell>
                      <TableCell><a href={`mailto:${r.email}`} className="text-blue-400 hover:underline">{r.email}</a></TableCell>
                      <TableCell><a href={`tel:${r.phone}`} className="hover:underline">{r.phone}</a></TableCell>
                      <TableCell>{r.classe}</TableCell>
                      <TableCell>{r.filiere_prepa}</TableCell>
                      <TableCell>
                        <Badge variant="outline" className={r.formule === 'tennis'
                          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                          : 'bg-orange-500/10 text-orange-400 border-orange-500/20'}>
                          {r.formule === 'tennis' ? '🎾 Tennis' : '🏕️ Aventure'}
                        </Badge>
                      </TableCell>
                      <TableCell className="max-w-xs">
                        {r.comments ? (
                          <button
                            type="button"
                            onClick={() => setSelected(r)}
                            className="text-left truncate block w-full max-w-xs text-foreground hover:text-blue-400 hover:underline"
                            title="Cliquer pour voir le message complet"
                          >
                            {r.comments}
                          </button>
                        ) : (
                          '—'
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>

      <Dialog open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              Message de {selected?.first_name} {selected?.last_name}
            </DialogTitle>
            <DialogDescription>
              {selected?.email} · {selected?.classe} · {selected?.filiere_prepa} ·{' '}
              {selected?.formule === 'tennis' ? '🎾 Tennis' : '🏕️ Aventure'}
            </DialogDescription>
          </DialogHeader>
          <div className="whitespace-pre-wrap text-sm text-foreground max-h-[60vh] overflow-y-auto">
            {selected?.comments}
          </div>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
};

export default AdminSummerCamp;
