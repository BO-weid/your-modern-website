import { AlertTriangle } from "lucide-react";

/** Bandeau visible rappelant que le mode DRY_RUN est piloté côté serveur.
 *  L'état réel (actif/inactif) apparaît dans les réponses de l'agent et des actions. */
export default function DryRunBanner({ dryRun }: { dryRun?: boolean }) {
  if (dryRun === false) {
    return (
      <div className="flex items-center gap-2 rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
        <AlertTriangle className="h-4 w-4" />
        <span><strong>Écriture réelle Meta ACTIVE</strong> — les actions validées partent réellement vers Meta.</span>
      </div>
    );
  }
  return (
    <div className="flex items-center gap-2 rounded-md border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-800">
      <AlertTriangle className="h-4 w-4" />
      <span>
        <strong>Mode DRY_RUN</strong> — aucune écriture réelle vers Meta. Tout est simulé et journalisé.
        L'activation se fait côté Supabase (variable <code>META_DRY_RUN</code>).
      </span>
    </div>
  );
}
