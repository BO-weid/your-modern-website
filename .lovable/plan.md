# Modifier le mail de relance des candidatures partielles

Le mail concerné est celui déclenché par le bouton « Email » dans la section **Candidatures partielles** de l'admin. Il est défini en dur dans deux composants (la vue Tableau et la vue Kanban). Aucun envoi serveur n'est en jeu — c'est un `mailto:` pré-rempli.

## Fichiers à modifier

- `src/components/admin/PartialCandidaturesTable.tsx` (lignes ~116-129)
- `src/components/admin/PartialCandidaturesKanban.tsx` (lignes ~122-135)

## Nouveau corps du mail

Salutation, prise de RDV Calendly et signature inchangées. Seul le bloc central change :

```
Bonjour {firstName},

Vous avez commencé une candidature en classe préparatoire ECG chez WeiD. Souhaitez-vous la poursuivre ?

Je vous invite à la finaliser sur : https://weid.education/candidature

En l'état, votre candidature ne peut être étudiée par la commission pédagogique.

Si vous souhaitez en discuter, vous pouvez prendre rendez-vous ici :
https://calendly.com/benedicte-ourbak-weid/30min

À très bientôt,
L'équipe WeiD
+33 7 56 84 67 57
```

Changements vs. version actuelle :
- Suppression du smiley/emoji 👉 devant le lien
- « continuer » → « poursuivre »
- Lien introduit par la phrase « Je vous invite à la finaliser sur : … »
- La mention dynamique du programme (`getProgramLabel(c.program)`) est remplacée par le libellé fixe « classe préparatoire ECG » conformément au texte fourni

Le sujet (`Votre candidature WeiD`) reste identique.

## Vérification

Après modification, ouvrir un candidat dans `/admin/candidatures` (vue Table et vue Kanban), cliquer sur l'icône email et confirmer le nouveau contenu pré-rempli.
