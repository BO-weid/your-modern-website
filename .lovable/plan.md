## Vue d'ensemble

Deux modifications complémentaires autour des JPO :

1. **CRM Prépa → onglet Événements** : envoi d'un email de relance JPO avec mention dynamique « J-X jours » + 2 boutons cliquables dans l'email (« Je confirme ma présence » / « Je ne pourrai pas venir ») qui mettent à jour automatiquement les colonnes de confirmation de la ligne dans `interactions`.
2. **Fiche contact (SendRecapEmailDialog)** : nouveau mode d'envoi « Relance / Réactivation » qui supprime le ton « suite à votre demande » et propose une inscription JPO en 1 clic depuis l'email.

---

## Modification 1 — Email de relance JPO + confirmation 1-clic

### A. Base de données — migration

Sur la table `interactions`, ajouter deux colonnes pour gérer la confirmation publique sécurisée :

- `confirmation_token` (text, unique, nullable) — jeton aléatoire généré lors de l'envoi du mail de relance, utilisé comme clé d'authentification publique du lien.
- `confirmation_token_expires_at` (timestamptz, nullable) — expiration (J+1 après la date de la JPO).
- `reminder_sent_at` (timestamptz, nullable) — horodatage du dernier envoi, pour éviter le spam et afficher un badge.
- `reminder_response_at` (timestamptz, nullable) — horodatage de la réponse du contact via le lien.

Index : `CREATE UNIQUE INDEX ON interactions(confirmation_token) WHERE confirmation_token IS NOT NULL;`

RLS : pas de nouvelle policy nécessaire pour l'admin (déjà couvert par `is_admin()`). L'endpoint de confirmation public utilisera la `SERVICE_ROLE_KEY` côté edge function, donc pas d'exposition RLS.

### B. Edge function `send-jpo-reminder` (nouvelle)

Input (POST JSON, admin authentifié) :

```ts
{ interactionId: string }
```

Logique :

1. Charge l'interaction + le contact + la `jpo_dates` correspondant à `event_date`.
2. Calcule `daysUntilJpo = Math.max(0, diffDays(eventDate, today))` → texte dynamique : `J-X`, `demain`, `aujourd'hui`.
3. Génère `confirmation_token = crypto.randomUUID()`, `expires_at = eventDate + 1 day`, écrit dans `interactions`.
4. Construit deux URLs publiques :
  - `https://{SUPABASE_URL}/functions/v1/confirm-jpo-attendance?token={token}&action=confirm`
  - `https://{SUPABASE_URL}/functions/v1/confirm-jpo-attendance?token={token}&action=decline`
5. Envoie via Resend (`from: WeiD <contact@weid.education>`, `reply_to: contact@weid.one`) avec un template HTML cohérent (réutilise `getEmailWrapper`).
6. Loggue dans `email_events` (`email_type='jpo_reminder'`) + met à jour `interactions.reminder_sent_at`.

Contenu type :

> « Bonjour {prénom}, votre JPO arrive dans **J-{X}** jours, le {date longue}. Pouvez-vous confirmer votre présence en un clic ? » + 2 boutons.

### C. Edge function `confirm-jpo-attendance` (nouvelle, publique)

`verify_jwt = false` (déclaré dans `supabase/config.toml`).

Query params : `token` (uuid) + `action` (`confirm` | `decline`).

Logique :

1. Validation stricte des params (Zod).
2. Recherche `interactions WHERE confirmation_token = token AND confirmation_token_expires_at > now()`.
3. Si `action='confirm'` → `call_confirmed=true, attended=false, no_response=false, reminder_response_at=now()`.
  Si `action='decline'` → `attended=true, call_confirmed=false, no_response=false, reminder_response_at=now()` (la colonne `attended` est déjà utilisée comme « ne participe pas » dans le code existant).
4. Renvoie une page HTML standalone WeiD-brandée : « Merci, votre {présence|absence} est enregistrée » + lien vers `weid.education`.
5. Si token invalide/expiré → page d'erreur HTML.

### D. UI — `JPOConfirmationTable`

Dans chaque ligne, ajouter une nouvelle action (icône `Send`) entre les colonnes « Notes » et « Supprimer » :

- Tooltip dynamique : « Envoyer un email de relance (J-X) »
- Désactivé si pas de `contact.email` ou si `eventDate` est passée
- Au clic, ouvre une mini-confirmation (`AlertDialog`) : « Envoyer la relance à {prénom nom} pour la JPO du {date} ? »
- À la confirmation → `supabase.functions.invoke('send-jpo-reminder', { body: { interactionId } })` → toast + invalidation `event-confirmations`
- Si `reminder_sent_at` non null, afficher un petit badge « Relance envoyée le {date} » sous le bouton.
  &nbsp;

---

## Modification 2 — Mode « Relance / Réactivation » dans SendRecapEmailDialog

### A. UI — `SendRecapEmailDialog`

En haut du dialog, ajouter un sélecteur de **ton** (2 boutons radio horizontaux) :

- « Suite à notre échange » (`tone='followup'`, défaut — comportement actuel inchangé)
- « Réactivation / Première prise de contact » (`tone='cold'`)

Quand `tone='cold'` est sélectionné :

- Pré-sélectionne `includeJPODates=true` et `includeEventsLink=true` (déjà le cas).
- Affiche une note d'aide : « L'email ne mentionnera pas d'échange précédent. Chaque date JPO sera cliquable pour inscription directe. »

### B. Edge function `send-recap-email` — ajustements

Ajout du champ `tone` dans le payload (default `'followup'`).

Différences de rendu quand `tone='cold'` :

- **Sujet** : `"Découvrez WeiD — nos prochaines Journées Portes Ouvertes"` (ou `"Vos brochures + dates JPO — WeiD"` si brochures sélectionnées).
- **Intro** remplace la ligne « Suite à notre échange, voici un récapitulatif… » par :
  > « Bonjour, nous souhaitions partager avec vous nos prochaines dates de Journées Portes Ouvertes ainsi que nos brochures, afin de voir si notre école correspond à votre projet. »
- **Outro** remplace « N'hésitez pas à revenir vers nous… » par : « Si vous souhaitez en discuter ou réserver une visite, il suffit de répondre à ce mail ou de cliquer sur l'une des dates ci-dessous. »
- **Bloc JPO** : chaque date devient un bouton CTA individuel cliquable, vers `https://weid.education/portes-ouvertes?date={YYYY-MM-DD}` (la page prefill déjà le champ `date` via `useSearchParams`). Conserve aussi le CTA global « S'inscrire à une JPO → ».
- Log : `email_events.email_type='recap_cold'` et `interactions.comments` annoté « (mode réactivation) ».

Le mode `followup` reste strictement identique à l'existant — aucune régression.

---

## Détails techniques

### Fichiers créés

- `supabase/migrations/{timestamp}_jpo_confirmation_tokens.sql`
- `supabase/functions/send-jpo-reminder/index.ts`
- `supabase/functions/confirm-jpo-attendance/index.ts`

### Fichiers modifiés

- `supabase/config.toml` — déclarer `verify_jwt = false` pour `confirm-jpo-attendance`
- `supabase/functions/send-recap-email/index.ts` — gérer `tone`
- `src/components/admin/JPOConfirmationTable.tsx` — colonne action + dialog de confirmation d'envoi
- `src/components/admin/SendRecapEmailDialog.tsx` — sélecteur de ton + transmission au backend

### Sécurité

- Token UUID v4 (entropie 122 bits) + expiration à J+1 après la JPO → impossibilité de brute-force ou de réutilisation tardive.
- Endpoint public en GET (compatible cliquage email) mais idempotent côté résultat (relance du même lien retourne la même décision).
- Aucune donnée PII exposée dans l'URL ou la page de confirmation.

### Reply-to

- L'email de relance utilise `reply_to: contact@weid.one` pour que toute réponse libre arrive dans la boîte UI (déjà ingérée par `resend-inbound`). Les boutons restent la voie privilégiée mais une réponse texte reste possible.

### Préservation de l'existant

- Le workflow JPO automatique (`email_workflows` trigger_type='jpo') n'est pas touché.
- `send-jpo-confirmation` (email d'inscription initial) n'est pas modifié.
- Le mode actuel du `SendRecapEmailDialog` (`tone='followup'`) reste le défaut et le rendu est strictement identique.