import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useStageEnrollments, Stage } from '@/hooks/useStages';
import { Search, Users, Euro, CheckCircle, XCircle, Clock, FileText, ExternalLink } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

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
  
  const { data: enrollments, isLoading } = useStageEnrollments(stage.id);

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
  const totalRevenue = enrollments?.reduce((sum, e) => sum + (e.payment_status === 'paid' ? (e.amount_paid_cents || 0) : 0), 0) || 0;
  const remainingSpots = stage.max_students ? stage.max_students - confirmedPayments : null;

  const formatPrice = (cents: number | null) => {
    if (!cents) return '-';
    return `${(cents / 100).toFixed(2)}€`;
  };

  if (isLoading) {
    return <div className="text-center py-10 text-muted-foreground">Chargement...</div>;
  }

  return (
    <div className="space-y-6">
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

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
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
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredEnrollments?.map((enrollment) => {
                  const paymentConfig = paymentStatusConfig[enrollment.payment_status as keyof typeof paymentStatusConfig] || paymentStatusConfig.pending;
                  const statusConfig = enrollmentStatusConfig[enrollment.status as keyof typeof enrollmentStatusConfig] || enrollmentStatusConfig.pending;
                  const PaymentIcon = paymentConfig.icon;

                  return (
                    <TableRow key={enrollment.id}>
                      <TableCell>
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
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default StageEnrollmentsCRM;
