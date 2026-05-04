WITH src(email, nom, prenom, commentaire) AS (VALUES
('evelyne.menaud@orange.fr','menaud','evelyne','J''ai eu la mère au téléphone. Elle ne voulait clairement pas parler. Son fils est actuellement danseur en compagnie et il n''a pas le temps pour un autre projet.'),
('lescanomaelyne@gmail.com','lescano','maelyne','Ancien lead bulldozer de seconde. App sans rep (28/04) / Répondeur (29/04) et message laissé'),
('m.guyomard.gp@forumeco.com','guyomard','michel','A téléchargé aussi les programmes de prépa avant. Répondeur (29/04)'),
('vicat-rasocy@orange.fr','ray','lionel','Faux num donc mail envoyé (29/04)'),
('salomejudo63@orange.fr','jallat gaudin','salomé','Eue au tel (29/04), très bon lead.

Elle est actuellement en L1 Staps mais ce n''est pas du tout adapté pour elle et c''est 25 à 30 heures d''entraînement par semaine. Elle est actuellement 10ème française dans sa catégorie en junior, ce qui n''est pas dingue.

Niveau académique, apparemment elle n''a jamais trop bossé mais elle a eu le bac en terminale avec des facilités. Elle avait déjà bien regardé la brochure. La mère avait plein de questions et je lui envoie un mail pour lui proposer différents créneaux la semaine prochaine.  / Message envoyé (04/05)'),
('christelleviguier@wanadoo.fr','viguier','christelle','M''a raccroché au nez'),
('clxm.cdb@gmail.com','chaminade bougé','clémence','A téléchargé la brochure suite à la vidéo d''Ann. app sans rep (29/04)'),
('hemerynoemie@gmail.com','hemery','noémie','Répondeur (22/04). Elle avait initié très rapidement une candidature le 21/04')
)
UPDATE public.crm_talents t
SET commentaire_francois = s.commentaire
FROM src s
WHERE (s.email <> '' AND lower(trim(t.email)) = s.email)
   OR (s.email = '' AND lower(trim(coalesce(t.nom,''))) = s.nom AND lower(trim(coalesce(t.prenom,''))) = s.prenom);