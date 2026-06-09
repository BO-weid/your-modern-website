/**
 * Libellés + couleurs lisibles des statuts de candidature, pour un affichage
 * READ-ONLY hors de la page Candidatures (ex. badge « proches au même nom » dans
 * la fiche contact).
 *
 * Source d'origine : `allStatuses` dans `src/pages/admin/AdminCandidatures.tsx`.
 * Volontairement dupliqué ici (liste statique, à garder en phase manuellement)
 * pour rester isolé : un composant d'affichage ne doit pas dépendre de la grosse
 * page d'admin. Toute valeur inconnue retombe sur un libellé brut neutre.
 */
export interface CandidatureStatusMeta {
  label: string;
  /** Classes Tailwind (fond + texte), thème sombre du CRM. */
  color: string;
}

const STATUS_META: Record<string, CandidatureStatusMeta> = {
  en_cours: { label: 'En cours', color: 'bg-yellow-500/20 text-yellow-400' },
  contacte: { label: 'Contacté', color: 'bg-sky-500/20 text-sky-400' },
  a_ete_recontacte: { label: 'A été recontacté(e)', color: 'bg-cyan-500/20 text-cyan-400' },
  recontacte_apres_ps: { label: 'Nous a recontacté après PS', color: 'bg-blue-400/20 text-blue-300' },
  entretien_fixe: { label: 'Entretien fixé', color: 'bg-violet-500/20 text-violet-400' },
  test_maths_fixe: { label: 'Test de maths fixé', color: 'bg-indigo-500/20 text-indigo-400' },
  entretien_planifie: { label: 'Entretien planifié', color: 'bg-purple-500/20 text-purple-400' },
  entretien_passe: { label: 'Entretien passé', color: 'bg-purple-600/20 text-purple-300' },
  admissible: { label: 'Admissible', color: 'bg-teal-500/20 text-teal-400' },
  en_attente: { label: 'En attente', color: 'bg-orange-400/20 text-orange-300' },
  attend_resultats_admission: { label: "Attend résultats d'admission", color: 'bg-orange-500/20 text-orange-400' },
  attend_post_ps: { label: 'Attend encore post PS', color: 'bg-orange-600/20 text-orange-300' },
  attend_resultats_parcoursup: { label: 'Attend résultats Parcoursup', color: 'bg-amber-600/20 text-amber-300' },
  attend_resultats_bac: { label: 'Attend résultats bac', color: 'bg-yellow-600/20 text-yellow-300' },
  liste_attente: { label: "Liste d'attente", color: 'bg-amber-500/20 text-amber-400' },
  proposition_acceptation: { label: "Proposition d'acceptation", color: 'bg-lime-500/20 text-lime-400' },
  proposition_acceptee: { label: 'Proposition acceptée', color: 'bg-green-500/20 text-green-400' },
  acompte_verse: { label: 'Acompte versé', color: 'bg-emerald-500/20 text-emerald-400' },
  inscription_finalisee: { label: 'Inscription finalisée', color: 'bg-green-600/20 text-green-400' },
  inscrit: { label: 'Inscrit', color: 'bg-green-700/20 text-green-300' },
  accepte: { label: 'Acceptée', color: 'bg-green-500/20 text-green-400' },
  complete: { label: 'Complète', color: 'bg-blue-500/20 text-blue-400' },
  en_review: { label: 'En review', color: 'bg-blue-600/20 text-blue-300' },
  delai_depasse: { label: 'Délai dépassé sans réponse', color: 'bg-rose-500/20 text-rose-400' },
  proposition_declinee: { label: 'Proposition déclinée', color: 'bg-red-400/20 text-red-300' },
  refuse: { label: 'Refusée', color: 'bg-red-500/20 text-red-400' },
  desinscription: { label: 'Désinscription', color: 'bg-gray-500/20 text-gray-400' },
  abandonne: { label: 'Abandonné', color: 'bg-gray-600/20 text-gray-300' },
};

export function getCandidatureStatusMeta(status?: string | null): CandidatureStatusMeta {
  if (!status) return { label: 'Statut inconnu', color: 'bg-gray-500/20 text-gray-400' };
  return STATUS_META[status] || { label: status, color: 'bg-gray-500/20 text-gray-400' };
}
