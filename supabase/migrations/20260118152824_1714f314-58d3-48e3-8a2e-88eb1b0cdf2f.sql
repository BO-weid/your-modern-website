-- Insert system email templates using gen_random_uuid()
INSERT INTO email_templates (name, category, subject, html_content, status, variables)
VALUES 
  ('Téléchargement brochure', 'system', 'Votre brochure WeiD - {{program}}', 
   '<div class="content">
  <p>Merci de l''intérêt que vous portez à <strong>WeiD</strong> et à notre programme <strong>{{programDisplayName}}</strong>.</p>
  <p>Vous trouverez en pièce jointe notre brochure qui vous permettra de découvrir :</p>
  <ul>
    <li>Notre pédagogie unique et personnalisée</li>
    <li>Nos résultats exceptionnels aux concours</li>
    <li>L''environnement d''études privilégié de notre campus</li>
    <li>Les témoignages de nos anciens élèves</li>
  </ul>
</div>
<div class="cta">
  <a href="https://weid.one/contact" class="button">Nous contacter</a>
</div>
<p>N''hésitez pas à nous contacter pour toute question ou pour planifier une visite de notre campus.</p>', 
   'active', 
   '["firstName", "lastName", "civilite", "program", "programDisplayName"]'::jsonb),

  ('Téléchargement programme officiel', 'system', 'Votre Programme Officiel MPSI - WeiD', 
   '<div class="content">
  <p>Merci de l''intérêt que vous portez à la <strong>prépa MPSI de WeiD</strong>.</p>
  <p>Vous trouverez en pièce jointe le <strong>programme officiel MPSI</strong> tel que défini par le Ministère de l''Enseignement Supérieur.</p>
  <p>Ce document vous permettra de découvrir :</p>
  <ul>
    <li>Le programme complet de mathématiques, physique et chimie</li>
    <li>Les objectifs pédagogiques de chaque discipline</li>
    <li>L''organisation des enseignements sur les 2 années</li>
    <li>Les compétences visées pour les concours</li>
  </ul>
</div>
<div class="cta">
  <a href="https://weid.one/formations/prepa-mpsi" class="button">Découvrir notre prépa MPSI</a>
</div>
<p>Chez WeiD, nous allons au-delà du programme officiel en proposant <strong>+1h de langues et de français</strong> par semaine, des <strong>classes de 24 étudiants maximum</strong> et un accompagnement personnalisé.</p>',
   'active',
   '["firstName", "lastName", "civilite", "program"]'::jsonb),

  ('Confirmation JPO', 'system', 'Confirmation d''inscription - Journée Portes Ouvertes du {{eventDate}}',
   '<h2 style="color: #1a1a2e; font-size: 24px; margin: 0 0 20px 0;">
  {{civilite}} {{firstName}} {{lastName}},
</h2>

<p style="color: #333; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
  Nous avons bien reçu votre inscription à notre <strong>Journée Portes Ouvertes</strong>.
</p>

<div style="background-color: #f8f7f4; border-radius: 8px; padding: 24px; margin: 30px 0;">
  <h3 style="color: #1a1a2e; font-size: 18px; margin: 0 0 16px 0;">📅 Récapitulatif</h3>
  <table style="width: 100%; border-collapse: collapse;">
    <tr>
      <td style="padding: 8px 0; color: #666; font-size: 14px;">Date</td>
      <td style="padding: 8px 0; color: #1a1a2e; font-size: 14px; font-weight: bold; text-align: right;">{{eventDate}}</td>
    </tr>
    <tr>
      <td style="padding: 8px 0; color: #666; font-size: 14px;">Horaire</td>
      <td style="padding: 8px 0; color: #1a1a2e; font-size: 14px; font-weight: bold; text-align: right;">14h30 - 17h00</td>
    </tr>
    <tr>
      <td style="padding: 8px 0; color: #666; font-size: 14px;">Programme</td>
      <td style="padding: 8px 0; color: #1a1a2e; font-size: 14px; font-weight: bold; text-align: right;">{{program}}</td>
    </tr>
    <tr>
      <td style="padding: 8px 0; color: #666; font-size: 14px;">Personnes</td>
      <td style="padding: 8px 0; color: #1a1a2e; font-size: 14px; font-weight: bold; text-align: right;">{{nombrePersonnes}}</td>
    </tr>
  </table>
</div>

<div style="background-color: #1a1a2e; border-radius: 8px; padding: 24px; margin: 30px 0;">
  <h3 style="color: #b8860b; font-size: 16px; margin: 0 0 12px 0;">📍 Lieu</h3>
  <p style="color: #ffffff; font-size: 14px; line-height: 1.6; margin: 0;">
    <strong>WeiD</strong><br>
    67 avenue Raymond Poincaré, 75017 Paris
  </p>
</div>

<p style="color: #333; font-size: 16px; line-height: 1.6; margin: 20px 0;">
  Lors de cette journée, vous pourrez :
</p>
<ul style="color: #333; font-size: 15px; line-height: 1.8; margin: 0; padding-left: 20px;">
  <li>Découvrir notre campus exceptionnel</li>
  <li>Rencontrer nos professeurs et nos équipes</li>
  <li>Échanger avec nos étudiants actuels</li>
  <li>Assister à une présentation de nos formations</li>
</ul>

<p style="color: #333; font-size: 16px; line-height: 1.6; margin: 30px 0 0 0;">
  Nous avons hâte de vous accueillir !
</p>',
   'active',
   '["firstName", "lastName", "civilite", "eventDate", "program", "nombrePersonnes"]'::jsonb),

  ('Confirmation de contact', 'system', 'Nous avons bien reçu votre message - WeiD Education',
   '<h2 style="color: #1a365d; margin: 0 0 20px 0; font-size: 22px;">
  Bonjour {{firstName}},
</h2>

<p style="color: #4a5568; line-height: 1.7; margin: 0 0 20px 0;">
  Nous avons bien reçu votre message et nous vous remercions de nous avoir contactés.
</p>

<div style="background-color: #f7fafc; border-radius: 12px; padding: 20px; margin: 25px 0;">
  <p style="color: #718096; margin: 0 0 10px 0; font-size: 13px; text-transform: uppercase; letter-spacing: 1px;">
    Récapitulatif de votre message
  </p>
  <p style="color: #2d3748; margin: 0 0 8px 0;">
    <strong>Sujet :</strong> {{subjectLabel}}
  </p>
  <p style="color: #4a5568; margin: 0; line-height: 1.6; white-space: pre-wrap;">
    {{message}}
  </p>
</div>

<p style="color: #4a5568; line-height: 1.7; margin: 20px 0;">
  Notre équipe s''engage à vous répondre dans les <strong>48 heures</strong>. 
  En attendant, n''hésitez pas à consulter notre site pour plus d''informations sur nos formations.
</p>

<div style="text-align: center; margin: 30px 0;">
  <a href="https://weid.education" style="display: inline-block; background: linear-gradient(135deg, #c9a227 0%, #d4af37 100%); color: #1a365d; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 14px;">
    Visiter notre site
  </a>
</div>',
   'active',
   '["firstName", "lastName", "subjectLabel", "message"]'::jsonb);