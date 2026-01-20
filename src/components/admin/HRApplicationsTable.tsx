import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Briefcase, Search, Eye, FileText, ExternalLink } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Link } from 'react-router-dom';

const statusLabels: Record<string, { label: string; color: string }> = {
  nouveau: { label: 'Nouveau', color: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/30' },
  en_review: { label: 'En review', color: 'bg-blue-500/10 text-blue-400 border-blue-500/30' },
  entretien_planifie: { label: 'Entretien', color: 'bg-purple-500/10 text-purple-400 border-purple-500/30' },
  entretien_passe: { label: 'Entretien passé', color: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30' },
  accepte: { label: 'Embauché', color: 'bg-green-500/10 text-green-400 border-green-500/30' },
  refuse: { label: 'Refusé', color: 'bg-red-500/10 text-red-400 border-red-500/30' },
  archive: { label: 'Archivé', color: 'bg-gray-500/10 text-gray-400 border-gray-500/30' },
};

const positionLabels: Record<string, string> = {
  'professeur-maths': 'Prof. Mathématiques',
  'professeur-esh': 'Prof. ESH',
  'professeur-hgg': 'Prof. HGG',
  'professeur-culture-generale': 'Prof. Culture Générale',
  'professeur-langues': 'Prof. Langues',
  'administratif': 'Administratif',
  'autre': 'Autre',
};

interface HRApplicationsTableProps {
  onContactClick?: (contact: any) => void;
}

const HRApplicationsTable = ({ onContactClick }: HRApplicationsTableProps) => {
  const [searchTerm, setSearchTerm] = useState('');

  const { data: applications, isLoading } = useQuery({
    queryKey: ['crm-hr-applications'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('hr_applications')
        .select(`
          *,
          contacts (
            id,
            first_name,
            last_name,
            email,
            phone,
            status
          )
        `)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      return data;
    },
  });

  const filteredApplications = applications?.filter(a => {
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();
    return (
      a.contacts?.first_name?.toLowerCase().includes(term) ||
      a.contacts?.last_name?.toLowerCase().includes(term) ||
      a.contacts?.email?.toLowerCase().includes(term) ||
      a.position_type?.toLowerCase().includes(term)
    );
  });

  const getDocumentUrl = async (path: string) => {
    const { data } = await supabase.storage
      .from('hr-documents')
      .createSignedUrl(path, 3600);
    return data?.signedUrl;
  };

  if (isLoading) {
    return (
      <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
        <CardContent className="p-8 text-center text-muted-foreground">
          Chargement...
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Rechercher par nom, email ou poste..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="pl-10 bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]"
          />
        </div>
        <Button asChild variant="outline" size="sm">
          <Link to="/admin/recrutement">
            Voir le Kanban complet
            <ExternalLink className="ml-2 h-4 w-4" />
          </Link>
        </Button>
      </div>

      <Card className="bg-[hsl(220,20%,14%)] border-[hsl(220,20%,20%)]">
        <CardContent className="p-0">
          {filteredApplications && filteredApplications.length > 0 ? (
            <div className="divide-y divide-[hsl(220,20%,20%)]">
              {filteredApplications.map((application: any) => (
                <div
                  key={application.id}
                  className="p-4 flex items-center justify-between hover:bg-[hsl(220,20%,16%)] cursor-pointer"
                  onClick={() => application.contacts && onContactClick?.(application.contacts)}
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3">
                      <h3 className="font-medium text-foreground">
                        {application.contacts?.first_name} {application.contacts?.last_name}
                      </h3>
                      <Badge variant="outline" className={statusLabels[application.status]?.color || statusLabels.nouveau.color}>
                        {statusLabels[application.status]?.label || application.status}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-4 mt-1">
                      <span className="text-sm text-muted-foreground">
                        {application.contacts?.email}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {format(new Date(application.created_at), "d MMM yyyy", { locale: fr })}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 mt-2">
                      <Badge variant="outline" className="text-xs">
                        <Briefcase className="w-3 h-3 mr-1" />
                        {positionLabels[application.position_type] || application.position_type || 'Non spécifié'}
                      </Badge>
                      {application.cv_url && (
                        <Badge variant="outline" className="text-xs text-primary border-primary/30">
                          <FileText className="w-3 h-3 mr-1" />
                          CV
                        </Badge>
                      )}
                    </div>
                  </div>
                  <Button size="icon" variant="ghost">
                    <Eye className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-8 text-center text-muted-foreground">
              Aucune candidature RH
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default HRApplicationsTable;
