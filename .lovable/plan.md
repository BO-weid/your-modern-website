## Modifications

### 1. `PourquoiGratuitCard.tsx` — texte "Une philosophie, pas un business"

Remplacer la phrase actuelle :
> "Évaluer un candidat ne doit pas être une source de profit. C'est un acte pédagogique, et non commercial."

Par :
> "Si le processus d'évaluation d'un candidat a un coût, il ne doit jamais devenir un acte commercial."

### 2. `ProcessusCandidatureGrid.tsx` — revenir au style "timeline verticale progressive"

Remplacer la grille 2×2 actuelle par la mise en page verticale utilisée sur `PrepaECGAdmission` : à gauche une pastille ronde orange numérotée reliée par un trait vertical `bg-primary/20` à l'étape suivante, à droite une `glass-card` avec icône + titre + description, animée au scroll (`whileInView`, `x: -30 → 0`, délai `index * 0.1`).

Passer de 4 à **5 étapes** condensées spécifiquement pour la page Candidature (toutes filières confondues, donc plus génériques que les 5 étapes de la page ECG) :

1. **Dossier** — `FileText` — "Vous remplissez votre candidature en ligne et joignez vos bulletins."
2. **Analyse** — `Users` — "Notre équipe pédagogique étudie votre dossier avec attention."
3. **Test / Échange préalable** — *(icône à confirmer, par défaut `ClipboardCheck`)* — "Selon la filière, test écrit ou premier échange pour préciser votre projet."
4. **Entretien** — `MessageSquare` — "Un échange de 45 min à 1h pour mieux nous connaître mutuellement."
5. **Décision** — `CheckCircle` — "Réponse rapide sous quelques jours après votre entretien."

Conserver le titre de section ("PROCESSUS / Le processus de candidature") et l'animation au scroll. Aucun changement d'emplacement dans `Candidature.tsx` ni dans les autres pages.

## Hors scope

- Pas de modification des pages admission (ECG/MPSI/Talents) ni du `CandidatureGratuiteBanner`.
- Pas de modification du formulaire ni de la logique de candidature.
