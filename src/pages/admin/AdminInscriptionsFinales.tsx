import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import AdminLayout from '@/components/admin/AdminLayout';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';
import { ClipboardList, Eye, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import ManualInscriptionDialog from '@/components/admin/inscriptions/ManualInscriptionDialog';
import * as XLSX from 'xlsx';

const mentionLabels: Record<string, string> = {
  felicitations: 'Félicitations du jury',
  tres_bien: 'Très bien',
  bien: 'Bien',
  assez_bien: 'Assez bien',
  sans_mention: 'Sans mention',
  pas_encore: 'Pas encore de résultats',
};

const niveauLabels: Record<string, string> = {
  premiere_annee: '1ère année',
  carre: 'Carré (2e année)',
  cube: 'Cube',
};

const AdminInscriptionsFinales = () => {
  const [selectedInscription, setSelectedInscription] = useState<any>(null);

  const { data: inscriptions, isLoading, refetch } = useQuery({
    queryKey: ['inscriptions_finales'],
    queryFn: async () => {
      const { data, error } = await (supabase.from('inscriptions_finales' as any).select('*').order('created_at', { ascending: false }) as any);
      if (error) throw error;
      return data as any[];
    },
  });

  const updateStatus = async (id: string, status: string) => {
    const { error } = await (supabase.from('inscriptions_finales' as any).update({ status } as any).eq('id', id) as any);
    if (error) {
      toast.error('Erreur lors de la mise à jour');
      return;
    }
    toast.success('Statut mis à jour');
    refetch();
  };

  const statusColor = (status: string) => {
    switch (status) {
      case 'nouveau': return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
      case 'traite': return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
      case 'archive': return 'bg-gray-500/10 text-gray-400 border-gray-500/20';
      default: return 'bg-gray-500/10 text-gray-400 border-gray-500/20';
    }
  };

  const exportXLSX = () => {
    if (!inscriptions?.length) return;
    const rows = inscriptions.map((i: any) => ({
      'Nom': i.nom,
      'Prénom': i.prenom,
      'Email': i.email,
      'Téléphone': i.telephone || '',
      'Programme': i.programme,
      'Niveau': niveauLabels[i.niveau_inscription] || i.niveau_inscription,
      'Option': i.option_choisie || '',
      'Mention Bac': mentionLabels[i.mention_bac] || i.mention_bac || '',
      'LV1': i.lv1 || '',
      'LV2': i.lv2 || '',
      'Taille T-shirt': i.taille_tshirt || '',
      'Majeures': i.majeures_interets?.join(', ') || '',
      'Adresse': i.adresse || '',
      'Ville': i.ville || '',
      'Code postal': i.code_postal || '',
      'Établissement': i.etablissement_actuel || '',
      'Parent 1': [i.parent1_civilite, i.parent1_prenom, i.parent1_nom].filter(Boolean).join(' '),
      'Parent 1 Email': i.parent1_email || '',
      'Parent 1 Tél': i.parent1_telephone || '',
      'Parent 1 Profession': i.parent1_profession || '',
      'Parent 2': [i.parent2_civilite, i.parent2_prenom, i.parent2_nom].filter(Boolean).join(' '),
      'Parent 2 Email': i.parent2_email || '',
      'Parent 2 Tél': i.parent2_telephone || '',
      'Parent 2 Profession': i.parent2_profession || '',
      'Passions': i.passions || '',
      'Commentaires': i.commentaires || '',
      'Statut': i.status,
      'Date inscription': format(new Date(i.created_at), 'dd/MM/yyyy', { locale: fr }),
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Inscriptions');
    XLSX.writeFile(wb, `inscriptions-finales-${format(new Date(), 'yyyy-MM-dd')}.xlsx`);
  };

  return (
    <AdminLayout title="Inscriptions Finales" description="Gestion des inscriptions finalisées par les candidats admis">
      <div className="space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card className="bg-[hsl(220,20%,12%)] border-[hsl(220,20%,18%)]">
            <CardContent className="pt-6">
              <div className="text-2xl font-bold text-foreground">{inscriptions?.length || 0}</div>
              <p className="text-sm text-muted-foreground">Total inscriptions</p>
            </CardContent>
          </Card>
          <Card className="bg-[hsl(220,20%,12%)] border-[hsl(220,20%,18%)]">
            <CardContent className="pt-6">
              <div className="text-2xl font-bold text-blue-400">{inscriptions?.filter((i: any) => i.status === 'nouveau').length || 0}</div>
              <p className="text-sm text-muted-foreground">Nouvelles</p>
            </CardContent>
          </Card>
          <Card className="bg-[hsl(220,20%,12%)] border-[hsl(220,20%,18%)]">
            <CardContent className="pt-6">
              <div className="text-2xl font-bold text-emerald-400">{inscriptions?.filter((i: any) => i.status === 'traite').length || 0}</div>
              <p className="text-sm text-muted-foreground">Traitées</p>
            </CardContent>
          </Card>
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-2">
          <ManualInscriptionDialog onCreated={() => refetch()} />
          <Button variant="outline" size="sm" onClick={exportXLSX} className="gap-2">
            <Download className="h-4 w-4" />
            Exporter XLSX
          </Button>
        </div>

        {/* Table */}
        <Card className="bg-[hsl(220,20%,12%)] border-[hsl(220,20%,18%)]">
          <CardContent className="p-0">
            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin h-6 w-6 border-2 border-primary border-t-transparent rounded-full" />
              </div>
            ) : !inscriptions?.length ? (
              <div className="text-center py-12">
                <ClipboardList className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                <p className="text-muted-foreground">Aucune inscription pour le moment</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="border-[hsl(220,20%,18%)]">
                      <TableHead>Nom</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Programme</TableHead>
                      <TableHead>Niveau</TableHead>
                      <TableHead>Statut</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {inscriptions.map((inscription: any) => (
                      <TableRow key={inscription.id} className="border-[hsl(220,20%,18%)] hover:bg-[hsl(220,20%,14%)]">
                        <TableCell className="font-medium">{inscription.prenom} {inscription.nom}</TableCell>
                        <TableCell className="text-muted-foreground">{inscription.email}</TableCell>
                        <TableCell><Badge variant="outline">{inscription.programme}</Badge></TableCell>
                        <TableCell className="text-muted-foreground">{niveauLabels[inscription.niveau_inscription] || inscription.niveau_inscription}</TableCell>
                        <TableCell>
                          <Badge className={statusColor(inscription.status)}>{inscription.status}</Badge>
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {format(new Date(inscription.created_at), 'dd/MM/yyyy', { locale: fr })}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <Button variant="ghost" size="icon" onClick={() => setSelectedInscription(inscription)}>
                              <Eye className="h-4 w-4" />
                            </Button>
                            <ManualInscriptionDialog editData={inscription} onCreated={() => refetch()} />
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Detail Dialog */}
      <Dialog open={!!selectedInscription} onOpenChange={() => setSelectedInscription(null)}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto bg-[hsl(220,20%,12%)] border-[hsl(220,20%,20%)]">
          {selectedInscription && (
            <>
              <DialogHeader>
                <DialogTitle className="text-foreground">
                  {selectedInscription.prenom} {selectedInscription.nom}
                </DialogTitle>
              </DialogHeader>
              <div className="space-y-6 text-sm">
                {/* Status */}
                <div className="flex items-center gap-3">
                  <span className="text-muted-foreground">Statut :</span>
                  <Select value={selectedInscription.status} onValueChange={(v) => { updateStatus(selectedInscription.id, v); setSelectedInscription({ ...selectedInscription, status: v }); }}>
                    <SelectTrigger className="w-40">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="nouveau">Nouveau</SelectItem>
                      <SelectItem value="traite">Traité</SelectItem>
                      <SelectItem value="archive">Archivé</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Personal */}
                <div>
                  <h3 className="font-semibold text-foreground mb-2">Informations personnelles</h3>
                  <div className="grid grid-cols-2 gap-2 text-muted-foreground">
                    <div>Civilité : <span className="text-foreground">{selectedInscription.civilite}</span></div>
                    <div>Date de naissance : <span className="text-foreground">{selectedInscription.date_naissance ? format(new Date(selectedInscription.date_naissance), 'dd/MM/yyyy') : '-'}</span></div>
                    <div>Lieu de naissance : <span className="text-foreground">{selectedInscription.lieu_naissance || '-'}</span></div>
                    <div>Téléphone : <span className="text-foreground">{selectedInscription.telephone || '-'}</span></div>
                    <div className="col-span-2">Adresse : <span className="text-foreground">{selectedInscription.adresse} {selectedInscription.code_postal} {selectedInscription.ville}</span></div>
                    <div>Email : <span className="text-foreground">{selectedInscription.email}</span></div>
                    <div>Établissement : <span className="text-foreground">{selectedInscription.etablissement_actuel || '-'}</span></div>
                  </div>
                </div>

                {/* Academic */}
                <div>
                  <h3 className="font-semibold text-foreground mb-2">Scolarité</h3>
                  <div className="grid grid-cols-2 gap-2 text-muted-foreground">
                    <div>Programme : <span className="text-foreground">{selectedInscription.programme}</span></div>
                    <div>Niveau : <span className="text-foreground">{niveauLabels[selectedInscription.niveau_inscription] || selectedInscription.niveau_inscription}</span></div>
                    {selectedInscription.option_choisie && <div>Option : <span className="text-foreground">{selectedInscription.option_choisie}</span></div>}
                    <div>LV1 : <span className="text-foreground">{selectedInscription.lv1 || '-'}</span></div>
                    <div>LV2 : <span className="text-foreground">{selectedInscription.lv2 || '-'}</span></div>
                    <div>Mention bac : <span className="text-foreground">{mentionLabels[selectedInscription.mention_bac] || selectedInscription.mention_bac}</span></div>
                    {selectedInscription.option_maths_cube && <div>Option maths cube : <span className="text-foreground">{selectedInscription.option_maths_cube}</span></div>}
                    {selectedInscription.majeures_interets?.length > 0 && <div className="col-span-2">Majeures : <span className="text-foreground">{selectedInscription.majeures_interets.join(', ')}</span></div>}
                    <div>Taille t-shirt : <span className="text-foreground">{selectedInscription.taille_tshirt}</span></div>
                  </div>
                </div>

                {/* Parents */}
                {(selectedInscription.parent1_nom || selectedInscription.parent1_prenom) && (
                  <div>
                    <h3 className="font-semibold text-foreground mb-2">Responsable légal 1</h3>
                    <div className="grid grid-cols-2 gap-2 text-muted-foreground">
                      <div>Nom : <span className="text-foreground">{selectedInscription.parent1_civilite} {selectedInscription.parent1_prenom} {selectedInscription.parent1_nom}</span></div>
                      <div>Email : <span className="text-foreground">{selectedInscription.parent1_email || '-'}</span></div>
                      <div>Téléphone : <span className="text-foreground">{selectedInscription.parent1_telephone || '-'}</span></div>
                      <div>Profession : <span className="text-foreground">{selectedInscription.parent1_profession || '-'}</span></div>
                    </div>
                  </div>
                )}
                {(selectedInscription.parent2_nom || selectedInscription.parent2_prenom) && (
                  <div>
                    <h3 className="font-semibold text-foreground mb-2">Responsable légal 2</h3>
                    <div className="grid grid-cols-2 gap-2 text-muted-foreground">
                      <div>Nom : <span className="text-foreground">{selectedInscription.parent2_civilite} {selectedInscription.parent2_prenom} {selectedInscription.parent2_nom}</span></div>
                      <div>Email : <span className="text-foreground">{selectedInscription.parent2_email || '-'}</span></div>
                      <div>Téléphone : <span className="text-foreground">{selectedInscription.parent2_telephone || '-'}</span></div>
                      <div>Profession : <span className="text-foreground">{selectedInscription.parent2_profession || '-'}</span></div>
                    </div>
                  </div>
                )}

                {/* Extra */}
                {(selectedInscription.passions || selectedInscription.commentaires) && (
                  <div>
                    <h3 className="font-semibold text-foreground mb-2">Informations complémentaires</h3>
                    {selectedInscription.passions && <div className="text-muted-foreground mb-2">Passions : <span className="text-foreground">{selectedInscription.passions}</span></div>}
                    {selectedInscription.commentaires && <div className="text-muted-foreground">Commentaires : <span className="text-foreground">{selectedInscription.commentaires}</span></div>}
                  </div>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
};

export default AdminInscriptionsFinales;
