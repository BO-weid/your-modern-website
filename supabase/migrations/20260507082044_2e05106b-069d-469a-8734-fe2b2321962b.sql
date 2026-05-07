UPDATE email_templates
SET subject = 'Votre Programme Officiel {{filiere}} - WeiD',
    html_content = '<div class="content">
  <p>Merci de l''intérêt que vous portez à la <strong>prépa {{filiere}} de WeiD</strong>.</p>
  <p>Vous trouverez en pièce jointe le <strong>programme officiel {{filiere}}</strong> tel que défini par le Ministère de l''Enseignement Supérieur.</p>
  <p>Ce document vous permettra de découvrir :</p>
  <ul>
    <li>Le programme complet des disciplines enseignées</li>
    <li>Les objectifs pédagogiques de chaque matière</li>
    <li>L''organisation des enseignements sur les 2 années</li>
    <li>Les compétences visées pour les concours</li>
  </ul>
</div>
<div class="cta">
  <a href="https://weid.education" class="button">Découvrir nos prépas</a>
</div>
<p>Chez WeiD, nous allons au-delà du programme officiel en proposant <strong>+1h de langues et de français</strong> par semaine, des <strong>classes de 24 étudiants maximum</strong> et un accompagnement personnalisé.</p>',
    updated_at = now()
WHERE name = 'Téléchargement programme officiel';