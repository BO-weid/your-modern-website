import { useMemo, useState } from 'react';
import { Input } from '@/components/ui/input';
import { Search, Loader2 } from 'lucide-react';
import { useAscensionLeads, type AscensionLead } from '@/hooks/useAscensionPipe';
import AscensionKanbanView from './AscensionKanbanView';
import AscensionDossierSheet from './AscensionDossierSheet';

export default function AscensionPipe() {
  const { data: leads = [], isLoading } = useAscensionLeads();
  const [search, setSearch] = useState('');
  const [selectedContactId, setSelectedContactId] = useState<string | null>(null);
  const [open, setOpen] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return leads;
    return leads.filter((l) => {
      const name = `${l.contact.first_name ?? ''} ${l.contact.last_name ?? ''}`.toLowerCase();
      return (
        name.includes(q) ||
        (l.contact.email ?? '').toLowerCase().includes(q) ||
        (l.contact.phone ?? '').includes(q)
      );
    });
  }, [leads, search]);

  const selectedLead = useMemo(
    () => leads.find((l) => l.contact.id === selectedContactId) ?? null,
    [leads, selectedContactId],
  );

  const openLead = (lead: AscensionLead) => {
    setSelectedContactId(lead.contact.id);
    setOpen(true);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h3 className="text-sm font-medium">Pipe Ascension</h3>
          <p className="text-xs text-muted-foreground">
            {leads.length} lead{leads.length > 1 ? 's' : ''} dans le tunnel — brochure, RDV, plan de
            travail, RDV parents, décision.
          </p>
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher un lead"
            className="pl-8 h-9 bg-[hsl(220,20%,13%)] border-[hsl(220,20%,20%)]"
          />
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center gap-2 text-sm text-muted-foreground py-10 justify-center">
          <Loader2 className="h-4 w-4 animate-spin" /> Chargement du pipe…
        </div>
      ) : leads.length === 0 ? (
        <div className="text-center py-12 text-sm text-muted-foreground">
          Aucun lead Ascension pour l'instant. Ils apparaîtront ici dès une demande de brochure ou de
          rappel, ou en basculant un contact depuis sa fiche.
        </div>
      ) : (
        <AscensionKanbanView leads={filtered} onLeadClick={openLead} />
      )}

      <AscensionDossierSheet lead={selectedLead} open={open} onOpenChange={setOpen} />
    </div>
  );
}
