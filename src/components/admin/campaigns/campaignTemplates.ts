export type CampaignTemplate = { id: string; label: string; subject: string; body: string };

export const CAMPAIGN_TEMPLATES: CampaignTemplate[] = [
  {
    id: 'jpo',
    label: 'Invitation JPO',
    subject: 'Invitation : JPO WeiD School Talents',
    body: `# Invitation : JPO WeiD School Talents

Bonjour {{prenom}},

WeiD School Talents organise sa prochaine **Journée Portes Ouvertes** le **[DATE À COMPLÉTER]** au 67 avenue Raymond Poincaré, Paris 16e.

## Au programme

- Présentation du Bachelor (4 ans, RNCP niveau 6)
- Témoignages d'élèves sportifs et artistes
- Visite du campus
- Échanges avec l'équipe pédagogique

[BOUTON: Je m'inscris à la JPO](https://weid.education/jpo)

À très bientôt,
L'équipe WeiD School Talents`,
  },
  {
    id: 'relance',
    label: 'Relance candidature',
    subject: 'Reprenons ton projet WeiD Talents',
    body: `# Reprenons ton projet WeiD Talents

Bonjour {{prenom}},

Tu as téléchargé notre brochure il y a quelque temps et nous n'avons pas eu de retour de ta part. C'est l'occasion de faire le point sur ton projet.

En tant que **{{artiste_ou_sportif}}** en **{{niveau_etudes}}**, tu peux poursuivre ton parcours tout en pratiquant ta discipline au plus haut niveau.

[BOUTON: Reprendre ma candidature](https://weid.education/candidature)

Si tu as des questions, réponds directement à ce mail, je suis là pour t'aider.

À bientôt,
François Libert
Directeur — WeiD School Talents`,
  },
  {
    id: 'newsletter',
    label: 'Newsletter mensuelle',
    subject: 'Les nouvelles WeiD Talents',
    body: `# Les nouvelles WeiD Talents

Bonjour {{prenom}},

Voici les actualités du mois.

## [Titre actu 1]

[Paragraphe descriptif]

## [Titre actu 2]

[Paragraphe descriptif]

---

À bientôt,
L'équipe WeiD School Talents`,
  },
];
