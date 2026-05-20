# Plan — 3 ajustements CRM

## 1. Définition de la khôlle dans le mail de relance JPO

Fichier : `supabase/functions/send-jpo-reminder/index.ts` (ligne 168-169)

Le bloc "16h00 — Khôlle en direct" existe déjà. J'ajoute une courte définition pédagogique juste après le titre, avant la phrase actuelle, pour les destinataires (souvent parents/élèves découvrant la prépa) qui ne connaissent pas le mot.

Nouvelle formulation proposée :

> **16h00 — Khôlle en direct**
> La khôlle est un **oral individuel d'une vingtaine de minutes** face à un professeur, au cours duquel l'élève répond à un sujet qui lui est posé, en dix minutes, avant que l'examinateur ne lui pose des questions. C'est l'occasion d'avoir une démonstration en conditions réelles et de vous plonger dans l'un des moments-clés de la vie en prépa.

## 2. Carte "À recontacter" — n'afficher que les rappels du jour

Fichier : `src/components/admin/CRMDashboard.tsx` (lignes 454-502)

Aujourd'hui le grand chiffre = `todayFollowUps.length + noAnswerOverdue.length` (ex : 22 + 42 = 64). C'est trompeur.

Changements :

- Grand chiffre = `kpis.todayFollowUps.length` uniquement
- Suppression du bouton/ligne "Sans réponse depuis +21j" (le tableau Brochures reste accessible par le filtre `no_answer` si besoin)
- On garde l'indicateur "+N demain" déjà présent
- On garde le bouton "À rappeler aujourd'hui" qui détaille (ou on le simplifie puisque le grand chiffre est déjà celui-là — à choisir : voir question)

Le calcul `noAnswerOverdue` reste en place dans `useMemo` au cas où on le ré-utilise ailleurs, mais il n'est plus rendu.

## 3. Carte "Conversion appels" — passer en semaine fixe lundi→dimanche

Fichier : `src/components/admin/CRMDashboard.tsx` (lignes 360-365 et 603-637)

### Problème actuel

- `callsThisWeek` = appels des **7 derniers jours glissants** (`subDays(new Date(), 7)`)
- `callsLastWeek` = appels entre J-14 et J-7
- → la "baisse de 5" vient du fait qu'un appel d'il y a 8 jours sort de la fenêtre dès qu'un jour passe, et compare des périodes mouvantes
- Le taux de conversion (`callConversionRate`) est calculé sur **toute l'année** (`calledTotal` cumulé depuis `yearStart`), donc il ne bouge pas si on appelle 75 personnes de plus sur un dénominateur de plusieurs centaines

### Comportement souhaité

- **Cette semaine** = du **lundi 00h00 de la semaine en cours** à **maintenant** (date-fns `startOfWeek(now, { weekStartsOn: 1 })`)
- **Semaine précédente comparable** = du **lundi précédent 00h00** au **même jour/même heure de la semaine d'avant** (ex : si on est jeudi 11h, on compare lundi 00h → jeudi 11h cette semaine vs lundi 00h → jeudi 11h la semaine d'avant)
- `weeklyDelta` = `callsThisWeek - callsLastWeekToSameMoment`
- Libellé sous-titre clarifié : "appels (sem. en cours)" au lieu de "(7j)" et "vs sem. préc. (à date)"

### Sur le taux de conversion

Le taux 15% reste **un cumul annuel** par construction (numérateur = appelés ayant candidaté depuis le début d'année). Il bouge peu en absolu car le dénominateur est gros. Je propose d'**ajouter un second taux "cette semaine"** : appels effectifs faits cette semaine → contacts ayant candidaté dans la foulée. Ce ratio est plus parlant pour mesurer l'effort de la semaine. À confirmer (voir question).

## Détails techniques

- Aucun changement de schéma DB ni de RLS
- `submit-jpo-registration` (mail de confirmation à l'inscription) n'est pas modifié : la définition khôlle n'est ajoutée que dans le mail de relance/rappel envoyé depuis le CRM
- Les calculs `noAnswerOverdue` et `callConversionRate` (annuel) ne sont pas supprimés du `useMemo`, juste plus rendus / accompagnés d'un second indicateur hebdo

## Questions ouvertes

1. **Carte "À recontacter"** : je supprime aussi le sous-bouton "À rappeler aujourd'hui" (devenu redondant avec le grand chiffre) ou je le garde pour la cohérence visuelle avec la carte JPO ? retire le 
2. **Conversion appels** : j'ajoute le taux hebdo "appels cette semaine → candidats cette semaine" en complément du taux annuel actuel, ou je remplace carrément le taux annuel par le taux hebdo ? en complément !