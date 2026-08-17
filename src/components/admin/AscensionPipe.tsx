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

  const stats = useMemo(() => {
    const count = (s: string) => leads.filter((l) => l.stage === s).length;
    const gagne = count('gagne');
    const vivier = count('vivier');
    const perdu = count('perdu');
    // « Décidés » = tous ceux qui ont quitté le tunnel, vivier compris (il n'a pas
    // signé cette année) — sinon le taux de signature serait flatté.
    const decided = gagne + vivier + perdu;
    const now = Date.now();
    return {
      total: leads.length,
      enCours: leads.length - decided,
      gagne,
      vivier,
      perdu,
      cubes: leads.filter((l) => l.profil === 'cube').length,
      carres: leads.filter((l) => l.profil === 'carre').length,
      tauxGagne: decided > 0 ? Math.round((gagne / decided) * 100) : null,
      // Vivier dont la date de relance est arrivée : la liste d'appels du jour.
      aRelancer: leads.filter(
        (l) =>
          l.stage === 'vivier' &&
          l.dossier?.relance_at &&
          new Date(l.dossier.relance_at).getTime() <= now,
      ).length,
    };
  }, [leads]);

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
            {leads.length} lead{leads.length > 1 ? 's' : ''} dans le tunnel — brochure, lead
            marketing, RDV, réflexion, puis gagné · vivier · perdu.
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

      {!isLoading && leads.length > 0 && (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {[
            { label: 'Leads', value: stats.total, cls: 'text-foreground' },
            { label: 'En cours', value: stats.enCours, cls: 'text-foreground' },
            { label: 'Gagnés', value: stats.gagne, cls: 'text-emerald-400' },
            { label: 'Taux gagné', value: stats.tauxGagne === null ? '—' : `${stats.tauxGagne} %`, cls: 'text-foreground' },
            { label: 'Vivier', value: stats.vivier, cls: 'text-orange-400' },
            { label: 'À relancer', value: stats.aRelancer, cls: stats.aRelancer > 0 ? 'text-orange-400' : 'text-muted-foreground' },
            { label: 'Perdus', value: stats.perdu, cls: 'text-muted-foreground' },
            { label: 'Cubes / carrés', value: `${stats.cubes} / ${stats.carres}`, cls: 'text-foreground' },
          ].map((k) => (
            <div
              key={k.label}
              className="rounded-lg border border-[hsl(220,20%,18%)] bg-[hsl(220,20%,13%)] p-3"
            >
              <p className="text-[11px] text-muted-foreground">{k.label}</p>
              <p className={`mt-1 text-xl font-semibold ${k.cls}`}>{k.value}</p>
            </div>
          ))}
        </div>
      )}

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
