## Objectif

Le bouton « Envoyer une relance » du CRM doit **renvoyer le mail brochure d'origine** (même sujet, même corps, même pièce jointe) au lieu d'envoyer un mail « relance » différent. Une **mini-mention discrète** sera ajoutée en tête de mail pour que le destinataire comprenne pourquoi il le reçoit à nouveau. Le **sélecteur de brochure** est conservé quand le contact a téléchargé plusieurs brochures.

Côté adresse postale : tous les mails affichent déjà « 67 avenue Raymond Poincaré, 75016 Paris » (wrapper partagé + mail de relance actuel). Aucune autre adresse codée en dur. Rien à corriger sur ce point — le renvoi reprenant le mail original, le sujet sera de toute façon résolu.

## Plan

### 1. Refactor partagé

Création de `supabase/functions/_shared/brochure-email.ts` exposant :

```ts
buildBrochureEmail({ supabase, program, firstName, civilite, resend? })
  → { subject, html, filename, filiere }
```

- Reprend la logique actuelle de `send-brochure` (templates DB `Téléchargement brochure` / `Téléchargement programme officiel`, fallbacks Prépa / School Talents / Programme officiel / Comparatif sportifs, wrapper partagé `getEmailWrapper`).
- Si `resend: true`, insère **en tout début de corps** une mini-mention discrète, en italique, gris clair :

  > *Pour faire suite à votre demande, voici à nouveau notre brochure — au cas où notre précédent envoi vous aurait échappé.*

- Sujet inchangé par rapport à l'envoi initial (préfixe « Re : » non ajouté pour rester strictement identique visuellement).

### 2. Refonte de `send-brochure-reminder` en « renvoi »

L'edge function devient un simple renvoi :

1. Charger le contact (`first_name`, `civilite`, `email`, `programs_interested`).
2. Lister les brochures déjà envoyées (logique actuelle conservée : interactions de type `brochure / brochure_download / programme_officiel / rankings_download`, fallback `programs_interested`, fallback ultime = liste complète).
3. Mode `preview: true` → renvoyer `{ subject, html, program, filiere, recipient, availablePrograms }` construits via `buildBrochureEmail({ resend: true })`.
4. Mode envoi → télécharger la même pièce jointe (`brochures` bucket, même filename), envoyer via Resend depuis `contact@weid.education`, puis tracer dans `email_events` (`email_type: brochure_resend_manual`) et `email_reminders` (`trigger_reason: admin_manual_brochure_resend`).
5. `send-brochure` est lui aussi refactoré pour utiliser `buildBrochureEmail({ resend: false })` — aucun changement visible côté envoi initial.

### 3. UI

`src/components/admin/SendBrochureReminderButton.tsx` :
- Bouton : « Envoyer une relance » → « Renvoyer la brochure »
- Titre dialog : « Relance brochure — prévisualisation » → « Renvoi brochure — prévisualisation »
- Toast : « Relance envoyée » → « Brochure renvoyée »
- Sélecteur de brochure conservé tel quel.

### 4. Test d'envoi vers benedicte.ourbak@weid.one

Une fois le code en place, je déclencherai un envoi réel via `supabase--curl_edge_functions` :
- Cible : un contact existant (ou je crée temporairement un contact `benedicte.ourbak@weid.one` avec une interaction brochure `prepa-ecg`, puis je le supprime après test).
- Appel `POST /send-brochure-reminder` avec `{ contactId, program: "prepa-ecg" }`.
- Vérifications : statut Resend, présence de l'événement dans `email_events`, et confirmation visuelle dans votre boîte mail.

## Vérification finale

1. `/admin/crm` → fiche contact → « Renvoyer la brochure ».
2. L'aperçu affiche le mail brochure d'origine + mini-mention en italique en haut.
3. Sélecteur fonctionnel si plusieurs brochures.
4. Mail reçu sur benedicte.ourbak@weid.one identique à l'original (sujet, corps, PDF), avec la mini-mention discrète en intro.
