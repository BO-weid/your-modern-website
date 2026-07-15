import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useStageEnrollments, Stage } from '@/hooks/useStages';
import { supabase } from '@/integrations/supabase/client';
import { Search, Users, Euro, CheckCircle, XCircle, Clock, FileText, ExternalLink, Mail, RefreshCw, Loader2, Link, Copy, Check } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { toast } from 'sonner';
import { useQueryClient } from '@tanstack/react-query';
import { useContactProfile } from '@/hooks/useContactProfile';

interface StageEnrollmentsCRMProps {
  stage: Stage;
}

const paymentStatusConfig = {
  pending: { label: 'En attente', color: 'bg-yellow-500/10 text-yellow-600', icon: Clock },
  paid: { label: 'Payé', color: 'bg-green-500/10 text-green-600', icon: CheckCircle },
  failed: { label: 'Échoué', color: 'bg-red-500/10 text-red-600', icon: XCircle },
  refunded: { label: 'Remboursé', color: 'bg-purple-500/10 text-purple-600', icon: Euro },
};

const enrollmentStatusConfig = {
  pending: { label: 'En attente', color: 'bg-yellow-500/10 text-yellow-600' },
  confirmed: { label: 'Confirmé', color: 'bg-green-500/10 text-green-600' },
  cancelled: { label: 'Annulé', color: 'bg-red-500/10 text-red-600' },
};

const StageEnrollmentsCRM = ({ stage }: StageEnrollmentsCRMProps) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [isReminding, setIsReminding] = useState<string | null>(null);
  const [isRefunding, setIsRefunding] = useState<string | null>(null);
  const [refundDialogOpen, setRefundDialogOpen] = useState(false);
  const [selectedEnrollment, setSelectedEnrollment] = useState<any>(null);
  const [isSendingAllReminders, setIsSendingAllReminders] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  
  const queryClient = useQueryClient();
  const { data: enrollments, isLoading } = useStageEnrollments(stage.id);
  const { openContactProfile } = useContactProfile();

  const filteredEnrollments = enrollments?.filter(enrollment => {
    const matchesSearch = 
      enrollment.contact?.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      enrollment.contact?.last_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      enrollment.contact?.email?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'all' || enrollment.payment_status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  // Stats
  const totalEnrollments = enrollments?.length || 0;
  const confirmedPayments = enrollments?.filter(e => e.payment_status === 'paid').length || 0;
  const pendingPayments = enrollments?.filter(e => e.payment_status === 'pending').length || 0;
  const totalRevenue = enrollments?.reduce((sum, e) => sum + (e.payment_status === 'paid' ? (e.amount_paid_cents || 0) : 0), 0) || 0;
  const remainingSpots = stage.max_students ? stage.max_students - confirmedPayments : null;

  const formatPrice = (cents: number | null) => {
    if (!cents) return '-';
    return `${(cents / 100).toFixed(2)}€`;
  };

  const handleSendReminder = async (enrollmentId: string) => {
    setIsReminding(enrollmentId);
    try {
      const { data, error } = await supabase.functions.invoke('send-payment-reminder', {
        body: { enrollmentId },
      });

      if (error) throw error;
      toast.success('Relance envoyée avec succès');
    } catch (error) {
      console.error('Error sending reminder:', error);
      toast.error('Erreur lors de l\'envoi de la relance');
    } finally {
      setIsReminding(null);
    }
  };

  const handleSendAllReminders = async () => {
    setIsSendingAllReminders(true);
    try {
      const { data, error } = await supabase.functions.invoke('send-payment-reminder', {
        body: { hoursOld: 24 },
      });

      if (error) throw error;
      toast.success(`${data.totalProcessed} relance(s) envoyée(s)`);
    } catch (error) {
      console.error('Error sending reminders:', error);
      toast.error('Erreur lors de l\'envoi des relances');
    } finally {
      setIsSendingAllReminders(false);
    }
  };

  const handleRefund = async () => {
    if (!selectedEnrollment) return;
    
    setIsRefunding(selectedEnrollment.id);
    try {
      const { data, error } = await supabase.functions.invoke('refund-stage-enrollment', {
        body: { enrollmentId: selectedEnrollment.id },
      });

      if (error) throw error;
      toast.success('Remboursement effectué avec succès');
      queryClient.invalidateQueries({ queryKey: ['stage-enrollments', stage.id] });
      setRefundDialogOpen(false);
      setSelectedEnrollment(null);
    } catch (error: any) {
      console.error('Error processing refund:', error);
      toast.error(error.message || 'Erreur lors du remboursement');
    } finally {
      setIsRefunding(null);
    }
  };

  const openRefundDialog = (enrollment: any) => {
    setSelectedEnrollment(enrollment);
    setRefundDialogOpen(true);
  };

  const paymentUrl = `${window.location.origin}/formations/prepa-ecg/stages/${stage.slug}/paiement`;

  const handleCopyPaymentLink = async () => {
    try {
      await navigator.clipboard.writeText(paymentUrl);
      setCopiedLink(true);
      toast.success('Lien de paiement copié !');
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      toast.error('Erreur lors de la copie');
    }
  };

  if (isLoading) {
    return <div className="text-center py-10 text-muted-foreground">Chargement...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Payment Link Banner */}
      <Card className="border-blue-500/30 bg-blue-500/5">
        <CardContent className="p-4 flex items-center gap-3">
          <div className="p-2 rounded-lg bg-blue-500/10">
            <Link className="w-5 h-5 text-blue-600" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium">Lien de paiement à envoyer aux inscrits</p>
            <p className="text-xs text-muted-foreground truncate">{paymentUrl}</p>
          </div>
            <Button
              variant="outline"
              size="sm"
              onClick={handleCopyPaymentLink}
              className="flex-shrink-0"
            >
              {copiedLink ? (
                <>
                  <Check className="w-4 h-4 mr-1 text-green-600" />
                  Copié !
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 mr-1" />
                  Copier le lien
                </>
              )}
            </Button>
          </CardContent>
        </Card>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary/10">
              <Users className="w-5 h-5 text-primary" />
            </div>
            <div>
              <p className="text-2xl font-bold">{totalEnrollments}</p>
              <p className="text-sm text-muted-foreground">Inscrits</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-green-500/10">
              <CheckCircle className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{confirmedPayments}</p>
              <p className="text-sm text-muted-foreground">Payés</p>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-blue-500/10">
              <Euro className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <p className="text-2xl font-bold">{formatPrice(totalRevenue)}</p>
              <p className="text-sm text-muted-foreground">Encaissé</p>
            </div>
          </CardContent>
        </Card>
        {remainingSpots !== null && (
          <Card>
            <CardContent className="p-4 flex items-center gap-3">
              <div className="p-2 rounded-lg bg-orange-500/10">
                <Users className="w-5 h-5 text-orange-600" />
              </div>
              <div>
                <p className="text-2xl font-bold">{remainingSpots}</p>
                <p className="text-sm text-muted-foreground">Places restantes</p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Actions & Filters */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="flex flex-col sm:flex-row gap-4 flex-1">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
            <Input
              placeholder="Rechercher par nom ou email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Statut paiement" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tous les statuts</SelectItem>
              <SelectItem value="pending">En attente</SelectItem>
              <SelectItem value="paid">Payé</SelectItem>
              <SelectItem value="failed">Échoué</SelectItem>
              <SelectItem value="refunded">Remboursé</SelectItem>
            </SelectContent>
          </Select>
        </div>
        
        {pendingPayments > 0 && (
          <Button
            variant="outline"
            onClick={handleSendAllReminders}
            disabled={isSendingAllReminders}
          >
            {isSendingAllReminders ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <Mail className="w-4 h-4 mr-2" />
            )}
            Relancer tous ({pendingPayments})
          </Button>
        )}
      </div>

      {/* Table */}
      {filteredEnrollments?.length === 0 ? (
        <Card>
          <CardContent className="p-10 text-center text-muted-foreground">
            Aucune inscription trouvée
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Contact</TableHead>
                  <TableHead>Date inscription</TableHead>
                  <TableHead>Statut</TableHead>
                  <TableHead>Paiement</TableHead>
                  <TableHead>Montant</TableHead>
                  <TableHead>Facture</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredEnrollments?.map((enrollment) => {
                  const paymentConfig = paymentStatusConfig[enrollment.payment_status as keyof typeof paymentStatusConfig] || paymentStatusConfig.pending;
                  const statusConfig = enrollmentStatusConfig[enrollment.status as keyof typeof enrollmentStatusConfig] || enrollmentStatusConfig.pending;
                  const PaymentIcon = paymentConfig.icon;

                  return (
                    <TableRow key={enrollment.id}>
                      <TableCell 
                        className="cursor-pointer hover:text-primary"
                        onClick={() => enrollment.contact && openContactProfile(enrollment.contact)}
                      >
                        <div>
                          <p className="font-medium">
                            {enrollment.contact?.first_name} {enrollment.contact?.last_name}
                          </p>
                          <p className="text-sm text-muted-foreground">{enrollment.contact?.email}</p>
                          {enrollment.contact?.phone && (
                            <p className="text-sm text-muted-foreground">{enrollment.contact?.phone}</p>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        {format(new Date(enrollment.created_at), 'dd MMM yyyy HH:mm', { locale: fr })}
                      </TableCell>
                      <TableCell>
                        <Badge className={statusConfig.color}>
                          {statusConfig.label}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge className={paymentConfig.color}>
                          <PaymentIcon className="w-3 h-3 mr-1" />
                          {paymentConfig.label}
                        </Badge>
                        {enrollment.paid_at && (
                          <p className="text-xs text-muted-foreground mt-1">
                            {format(new Date(enrollment.paid_at), 'dd/MM/yyyy', { locale: fr })}
                          </p>
                        )}
                      </TableCell>
                      <TableCell>
                        {formatPrice(enrollment.amount_paid_cents)}
                        {enrollment.promo_code && (
                          <p className="text-xs text-muted-foreground mt-1">
                            Code {enrollment.promo_code}
                            {enrollment.promo_discount_cents ? ` (-${formatPrice(enrollment.promo_discount_cents)})` : ''}
                          </p>
                        )}
                      </TableCell>
                      <TableCell>
                        {enrollment.invoice_url ? (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => window.open(enrollment.invoice_url!, '_blank')}
                          >
                            <FileText className="w-4 h-4 mr-1" />
                            <ExternalLink className="w-3 h-3" />
                          </Button>
                        ) : (
                          <span className="text-muted-foreground text-sm">-</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          {enrollment.payment_status === 'pending' && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleSendReminder(enrollment.id)}
                              disabled={isReminding === enrollment.id}
                              title="Envoyer une relance"
                            >
                              {isReminding === enrollment.id ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                              ) : (
                                <Mail className="w-4 h-4" />
                              )}
                            </Button>
                          )}
                          {enrollment.payment_status === 'paid' && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => openRefundDialog(enrollment)}
                              title="Rembourser"
                              className="text-destructive hover:text-destructive"
                            >
                              <RefreshCw className="w-4 h-4" />
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {/* Refund Dialog */}
      <Dialog open={refundDialogOpen} onOpenChange={setRefundDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirmer le remboursement</DialogTitle>
            <DialogDescription>
              Vous êtes sur le point de rembourser l'inscription de{' '}
              <strong>{selectedEnrollment?.contact?.first_name} {selectedEnrollment?.contact?.last_name}</strong>.
            </DialogDescription>
          </DialogHeader>
          
          <div className="py-4">
            <div className="bg-destructive/10 rounded-lg p-4 text-sm">
              <p className="font-medium text-destructive mb-2">Cette action est irréversible</p>
              <ul className="text-muted-foreground space-y-1 list-disc list-inside">
                <li>Le montant de <strong>{formatPrice(selectedEnrollment?.amount_paid_cents)}</strong> sera remboursé</li>
                <li>L'inscription sera annulée</li>
                <li>Un email de confirmation sera envoyé au participant</li>
              </ul>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setRefundDialogOpen(false)}>
              Annuler
            </Button>
            <Button 
              variant="destructive" 
              onClick={handleRefund}
              disabled={isRefunding === selectedEnrollment?.id}
            >
              {isRefunding === selectedEnrollment?.id ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Remboursement...
                </>
              ) : (
                'Confirmer le remboursement'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default StageEnrollmentsCRM;
