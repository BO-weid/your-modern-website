INSERT INTO public.landing_pages (
  slug, status, title, hero_title, hero_subtitle, hero_image, hero_cta_text,
  form_program, form_source, form_title, form_subtitle,
  show_navbar, show_footer,
  meta_title, meta_description,
  hero_images,
  sections
) VALUES (
  'summer-camp',
  'published',
  'Summer Camp WeiD',
  'WeiD Summer Camp',
  'Du 22 au 29 août à Blois — Stage intensif de mathématiques et sport pour les futurs préparationnaires',
  '/images/landing/summer-camp-hero.jpg',
  'Télécharger la brochure',
  'summer-camp',
  'landing_page_summer-camp',
  'Recevoir la brochure Summer Camp',
  'Recevez gratuitement la plaquette détaillée du stage',
  false,
  false,
  'WeiD Summer Camp — Stage Maths & Sport à Blois',
  'Stage intensif de 8 jours alliant mathématiques et sport (tennis ou aventure) pour les futurs préparationnaires. Du 22 au 29 août à Blois.',
  '[
    {"url": "/images/landing/summer-camp-tennis.jpg", "alt": "Tennis au Summer Camp"},
    {"url": "/images/landing/summer-camp-aventure.jpg", "alt": "Activités aventure"},
    {"url": "/images/landing/summer-camp-maths.jpg", "alt": "Cours de mathématiques"}
  ]'::jsonb,
  '[
    {
      "type": "text_image",
      "title": "Au Programme",
      "text": "<p>Le <strong>WeiD Summer Camp</strong> est un stage intensif de <strong>8 jours</strong> destiné aux élèves de Terminale qui souhaitent préparer sereinement leur entrée en classe préparatoire.</p><p>Chaque journée alterne entre <strong>cours de mathématiques</strong> le matin (4h) et <strong>activités sportives</strong> l''après-midi, pour un équilibre optimal entre travail intellectuel et détente physique.</p><p>Les cours couvrent le programme de début de prépa : logique, raisonnement, calcul algébrique, analyse et géométrie. Les élèves repartent avec des bases solides et une longueur d''avance.</p>",
      "image_url": "/images/landing/summer-camp-maths.jpg",
      "image_position": "right",
      "cta_text": "Recevoir la brochure"
    },
    {
      "type": "features",
      "title": "Deux formules, un objectif",
      "items": [
        {
          "icon": "target",
          "title": "Formule Tennis",
          "description": "3h de tennis par jour au club AAJ Tennis de Blois. Tous niveaux acceptés, encadrement par des moniteurs diplômés d''État."
        },
        {
          "icon": "shield",
          "title": "Formule Aventure",
          "description": "Activités outdoor variées : accrobranche, canoë-kayak, randonnée, escalade. Encadrement professionnel et sensations garanties."
        },
        {
          "icon": "book",
          "title": "Mathématiques",
          "description": "4h de cours chaque matin avec des professeurs de classes préparatoires. Petits groupes, pédagogie interactive, exercices ciblés."
        }
      ]
    },
    {
      "type": "text_image",
      "title": "À qui s''adresse le Summer Camp ?",
      "text": "<p>Le stage s''adresse aux <strong>élèves de Terminale</strong> (générale ou technologique) qui envisagent une classe préparatoire :</p><ul><li><strong>ECG</strong> (prépa économique et commerciale)</li><li><strong>MPSI / PCSI</strong> (prépas scientifiques)</li><li>Toute filière sélective nécessitant un bon niveau en mathématiques</li></ul><p>Aucun niveau sportif particulier n''est requis : les activités sont adaptées à tous les profils.</p>",
      "image_url": "/images/landing/summer-camp-aventure.jpg",
      "image_position": "left",
      "cta_text": "En savoir plus"
    },
    {
      "type": "text_image",
      "title": "Le cadre : Blois, Val de Loire",
      "text": "<p>Le stage se déroule à <strong>Blois</strong>, ville historique au cœur du Val de Loire, dans un cadre idéal pour apprendre et se détendre.</p><ul><li><strong>Hébergement</strong> : Auberge de jeunesse de Blois, en pension complète</li><li><strong>Sport</strong> : Club AAJ Tennis (courts couverts et extérieurs) et sites naturels pour les activités aventure</li><li><strong>Transferts</strong> : Navette en mini-van depuis la gare de Blois incluse</li></ul><p>Les élèves sont encadrés 24h/24 dans un environnement sécurisé et convivial.</p>",
      "image_url": "/images/landing/summer-camp-blois.jpg",
      "image_position": "right",
      "cta_text": "Télécharger la brochure"
    },
    {
      "type": "text_image",
      "title": "Un encadrement d''excellence",
      "text": "<p>L''équipe pédagogique est composée de <strong>professeurs de classes préparatoires</strong> en exercice, garantissant un enseignement au plus proche des exigences de la prépa.</p><p>Les activités sportives sont encadrées par des <strong>moniteurs diplômés d''État</strong>, assurant sécurité et progression pour chaque participant.</p><p>Le ratio encadrant/élève est volontairement limité pour un suivi personnalisé et une ambiance de groupe chaleureuse.</p>",
      "image_url": "/images/landing/summer-camp-tennis.jpg",
      "image_position": "left"
    },
    {
      "type": "stats",
      "title": "Le Summer Camp en chiffres",
      "items": [
        {"value": "8", "label": "jours de stage intensif"},
        {"value": "2", "label": "formules sportives au choix"},
        {"value": "4h", "label": "de maths chaque matin"},
        {"value": "3h", "label": "de sport chaque après-midi"}
      ]
    },
    {
      "type": "cta_banner",
      "title": "Inscriptions ouvertes jusqu''au 15 mai 2026",
      "subtitle": "Places limitées — Réservez dès maintenant pour garantir la place de votre enfant au Summer Camp WeiD.",
      "cta_text": "Télécharger la brochure"
    },
    {
      "type": "faq",
      "title": "Questions fréquentes",
      "items": [
        {
          "question": "À quel public s''adresse le Summer Camp ?",
          "answer": "Le stage est conçu pour les élèves de Terminale (générale ou technologique) qui préparent leur entrée en classe préparatoire (ECG, MPSI, PCSI ou autre filière sélective)."
        },
        {
          "question": "Faut-il un niveau sportif particulier ?",
          "answer": "Non, aucun niveau sportif minimum n''est requis. Les activités (tennis comme aventure) sont adaptées à tous les niveaux, du débutant au confirmé."
        },
        {
          "question": "Où sont logés les élèves ?",
          "answer": "Les élèves sont hébergés à l''Auberge de jeunesse de Blois, en pension complète (petit-déjeuner, déjeuner, dîner). L''hébergement est encadré 24h/24."
        },
        {
          "question": "Comment s''inscrire ?",
          "answer": "Téléchargez la brochure via le formulaire sur cette page. Vous recevrez toutes les informations pratiques et le dossier d''inscription par email. Les inscriptions sont ouvertes jusqu''au 15 mai 2026, dans la limite des places disponibles."
        },
        {
          "question": "Les transferts sont-ils inclus ?",
          "answer": "Oui, une navette en mini-van assure les transferts entre la gare de Blois et le lieu du stage. Les horaires sont communiqués avec le dossier d''inscription."
        }
      ]
    }
  ]'::jsonb
);