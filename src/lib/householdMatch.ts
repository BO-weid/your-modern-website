/**
 * Rapprochement « foyer » — détecte que deux contacts appartiennent
 * vraisemblablement à la même famille (parent/enfant, fratrie).
 *
 * À quoi ça sert (deux usages, une seule brique) :
 *   1. Liste Priorité : ne pas reproposer en « prioritaire » un parent venu en
 *      JPO alors que SON ENFANT a déjà candidaté (faux prioritaire / double appel).
 *   2. Compteur de conversion : créditer un appel passé à un membre du foyer
 *      quand un AUTRE membre de ce foyer candidate (mère appelée, fils candidat).
 *
 * ⚠️ 100 % LECTURE SEULE : aucune écriture en base, on ne FUSIONNE rien.
 * On se contente de SIGNALER un lien probable ; la décision reste humaine.
 * On expose toujours le membre rapproché (nom) pour vérification à l'œil.
 *
 * Signaux de rapprochement, du plus fiable au moins fiable :
 *   - téléphone identique (normalisé en chiffres)        → confiance « haute » ;
 *   - même nom de famille (normalisé) + même code postal → confiance « moyenne ».
 */

export type HouseholdConfidence = 'high' | 'medium';

export interface HouseholdContact {
  id: string;
  first_name?: string | null;
  last_name?: string | null;
  code_postal?: string | null;
  phone?: string | null;
}

export interface HouseholdMatch {
  /** Contact rapproché (l'autre membre présumé du foyer). */
  contactId: string;
  /** Nom affichable du membre rapproché (pour vérification humaine). */
  name: string;
  confidence: HouseholdConfidence;
  /** Comment le rapprochement a été fait (pour l'affichage / l'audit). */
  via: 'phone' | 'name_zip';
}

/** Normalise un nom : minuscules, sans accents, ponctuation → espace, compacté. */
export function normalizeName(s?: string | null): string {
  if (!s) return '';
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // retire les accents (combining marks)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/**
 * Normalise un téléphone en chiffres significatifs.
 * On garde les 9 derniers chiffres pour faire correspondre « 06 12 34 56 78 »
 * et « +33 6 12 34 56 78 ». En-dessous de 9 chiffres, on considère le numéro
 * trop court pour être un signal fiable (renvoie '').
 */
export function normalizePhone(s?: string | null): string {
  if (!s) return '';
  const digits = s.replace(/\D+/g, '');
  return digits.length >= 9 ? digits.slice(-9) : '';
}

/** Code postal normalisé (chiffres/lettres, sans espaces). */
function normalizeZip(s?: string | null): string {
  if (!s) return '';
  return s.replace(/\s+/g, '').toLowerCase().trim();
}

function displayName(c?: HouseholdContact): string {
  if (!c) return 'Contact';
  const n = `${c.first_name ?? ''} ${c.last_name ?? ''}`.trim();
  return n || 'Contact sans nom';
}

/**
 * Construit, pour CHAQUE contact, la liste des contacts de `targetIds`
 * (différents de lui-même) avec qui il partage vraisemblablement un foyer.
 *
 * @param allContacts tous les contacts (sert à retrouver noms / CP / tél)
 * @param targetIds   sous-ensemble qui nous intéresse côté « cible »
 *                    (ex. : contacts ayant une candidature COMPLÈTE)
 *
 * Implémentation : on indexe d'abord les cibles par téléphone et par
 * « nom|code_postal » (petits buckets), puis on parcourt tous les contacts.
 * Coût ~ O(n) avec des buckets de taille faible.
 */
export function indexHouseholdMatches(
  allContacts: HouseholdContact[],
  targetIds: Set<string>,
): Map<string, HouseholdMatch[]> {
  const byId = new Map<string, HouseholdContact>();
  for (const c of allContacts) if (c?.id) byId.set(c.id, c);

  // Buckets restreints aux cibles uniquement.
  const phoneBucket = new Map<string, string[]>(); // phone -> [targetId]
  const nameZipBucket = new Map<string, string[]>(); // 'nom|cp' -> [targetId]

  const push = (m: Map<string, string[]>, key: string, id: string) => {
    const arr = m.get(key);
    if (arr) arr.push(id);
    else m.set(key, [id]);
  };

  for (const id of targetIds) {
    const c = byId.get(id);
    if (!c) continue;
    const ph = normalizePhone(c.phone);
    if (ph) push(phoneBucket, ph, id);
    const ln = normalizeName(c.last_name);
    const zip = normalizeZip(c.code_postal);
    if (ln && zip) push(nameZipBucket, `${ln}|${zip}`, id);
  }

  const result = new Map<string, HouseholdMatch[]>();

  for (const c of allContacts) {
    if (!c?.id) continue;
    const found = new Map<string, HouseholdMatch>(); // dédup par contact rapproché

    const ph = normalizePhone(c.phone);
    if (ph) {
      for (const tid of phoneBucket.get(ph) || []) {
        if (tid === c.id) continue;
        found.set(tid, {
          contactId: tid,
          name: displayName(byId.get(tid)),
          confidence: 'high',
          via: 'phone',
        });
      }
    }

    const ln = normalizeName(c.last_name);
    const zip = normalizeZip(c.code_postal);
    if (ln && zip) {
      for (const tid of nameZipBucket.get(`${ln}|${zip}`) || []) {
        if (tid === c.id || found.has(tid)) continue; // le tél (confiance haute) prime
        found.set(tid, {
          contactId: tid,
          name: displayName(byId.get(tid)),
          confidence: 'medium',
          via: 'name_zip',
        });
      }
    }

    if (found.size > 0) result.set(c.id, Array.from(found.values()));
  }

  return result;
}
