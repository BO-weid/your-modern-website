-- Update the JPO confirmation email template to fix text contrast on dark background
UPDATE email_templates 
SET html_content = '<h2 style="color: #1a1a2e; font-size: 24px; margin: 0 0 20px 0;">
  {{civilite}} {{firstName}} {{lastName}},
</h2>

<p style="color: #333; font-size: 16px; line-height: 1.6; margin: 0 0 20px 0;">
  Nous avons bien reçu votre inscription à notre <strong>Journée Portes Ouvertes</strong>.<br>
  Nous avons hâte de vous accueillir !
</p>

<div style="background-color: #1a1a2e; border-radius: 8px; padding: 24px; margin: 30px 0;">
  <h3 style="color: #b8860b; font-size: 14px; letter-spacing: 1px; margin: 0 0 16px 0; text-transform: uppercase;">🗓 VOTRE RENDEZ-VOUS</h3>
  <table style="width: 100%; border-collapse: collapse;">
    <tr>
      <td style="padding: 10px 0; color: #ffffff; font-size: 14px; border-bottom: 1px solid rgba(255,255,255,0.1);">Date</td>
      <td style="padding: 10px 0; color: #b8860b; font-size: 14px; font-weight: bold; text-align: right; border-bottom: 1px solid rgba(255,255,255,0.1);">{{eventDate}}</td>
    </tr>
    <tr>
      <td style="padding: 10px 0; color: #ffffff; font-size: 14px; border-bottom: 1px solid rgba(255,255,255,0.1);">Horaire</td>
      <td style="padding: 10px 0; color: #b8860b; font-size: 14px; font-weight: bold; text-align: right; border-bottom: 1px solid rgba(255,255,255,0.1);">14h30 - 17h</td>
    </tr>
    <tr>
      <td style="padding: 10px 0; color: #ffffff; font-size: 14px; border-bottom: 1px solid rgba(255,255,255,0.1);">Programme</td>
      <td style="padding: 10px 0; color: #b8860b; font-size: 14px; font-weight: bold; text-align: right; border-bottom: 1px solid rgba(255,255,255,0.1);">{{program}}</td>
    </tr>
    <tr>
      <td style="padding: 10px 0; color: #ffffff; font-size: 14px;">Personnes</td>
      <td style="padding: 10px 0; color: #b8860b; font-size: 14px; font-weight: bold; text-align: right;">{{nombrePersonnes}}</td>
    </tr>
  </table>
</div>

<div style="background-color: #f8f7f4; border-left: 4px solid #b8860b; border-radius: 4px; padding: 20px; margin: 30px 0;">
  <h3 style="color: #b8860b; font-size: 14px; letter-spacing: 1px; margin: 0 0 12px 0; text-transform: uppercase;">📍 Lieu de l''événement</h3>
  <p style="color: #1a1a2e; font-size: 14px; line-height: 1.6; margin: 0;">
    <strong>WeiD</strong><br>
    67 avenue Raymond Poincaré, 75016 Paris
  </p>
</div>

<p style="color: #333; font-size: 16px; line-height: 1.6; margin: 20px 0;">
  Lors de cette journée, vous pourrez :
</p>
<ul style="color: #333; font-size: 15px; line-height: 1.8; margin: 0; padding-left: 20px;">
  <li>Découvrir notre beau campus</li>
  <li>Rencontrer nos professeurs et nos équipes</li>
  <li>Échanger avec nos étudiants actuels</li>
  <li>Assister à une présentation de nos formations</li>
</ul>

<p style="color: #333; font-size: 16px; line-height: 1.6; margin: 30px 0 0 0;">
  Nous avons hâte de vous accueillir !
</p>',
updated_at = now()
WHERE name = 'Confirmation JPO';