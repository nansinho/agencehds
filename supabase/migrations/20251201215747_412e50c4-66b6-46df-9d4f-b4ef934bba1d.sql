-- Insérer les templates d'emails pour le formulaire de contact
INSERT INTO public.email_templates (template_key, subject, html_content, description, variables, is_active)
VALUES 
(
  'contact_confirmation',
  'Nous avons bien reçu votre message - {{siteName}}',
  '<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background: linear-gradient(135deg, #0F172A 0%, #1E40AF 100%); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
    .content { background: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px; }
    .button { display: inline-block; background: #0F172A; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
    .footer { text-align: center; padding: 20px; color: #6b7280; font-size: 12px; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>{{siteName}}</h1>
    </div>
    <div class="content">
      <h2>Bonjour {{name}},</h2>
      <p>Nous avons bien reçu votre message concernant : <strong>{{subject}}</strong></p>
      <p>Notre équipe va l''examiner et vous répondra dans les plus brefs délais.</p>
      <p><strong>Récapitulatif de votre message :</strong></p>
      <div style="background: white; padding: 15px; border-left: 4px solid #0F172A; margin: 20px 0;">
        <p><strong>Sujet :</strong> {{subject}}</p>
        <p><strong>Message :</strong><br>{{message}}</p>
      </div>
      <p>Si vous avez d''autres questions, n''hésitez pas à nous contacter.</p>
    </div>
    <div class="footer">
      {{footerText}}
    </div>
  </div>
</body>
</html>',
  'Template de confirmation pour le formulaire de contact (envoyé au client)',
  '["name", "email", "subject", "message", "siteName", "footerText"]',
  true
),
(
  'contact_admin_notification',
  'Nouveau message de contact - {{name}}',
  '<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background: linear-gradient(135deg, #0F172A 0%, #1E40AF 100%); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
    .content { background: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px; }
    .info-box { background: white; padding: 15px; border-left: 4px solid #0F172A; margin: 15px 0; }
    .button { display: inline-block; background: #0F172A; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 20px 0; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>🔔 Nouveau message de contact</h1>
    </div>
    <div class="content">
      <h2>Informations du contact</h2>
      <div class="info-box">
        <p><strong>Nom :</strong> {{name}}</p>
        <p><strong>Email :</strong> <a href="mailto:{{email}}">{{email}}</a></p>
        {{#if phone}}
        <p><strong>Téléphone :</strong> {{phone}}</p>
        {{/if}}
      </div>
      
      <h3>Sujet : {{subject}}</h3>
      <div class="info-box">
        <p>{{message}}</p>
      </div>
      
      <p style="margin-top: 30px; color: #6b7280; font-size: 14px;">
        Message reçu le {{timestamp}}
      </p>
    </div>
  </div>
</body>
</html>',
  'Template de notification pour les admins lors d''un nouveau message de contact',
  '["name", "email", "phone", "subject", "message", "timestamp"]',
  true
)
ON CONFLICT (template_key) DO UPDATE SET
  subject = EXCLUDED.subject,
  html_content = EXCLUDED.html_content,
  description = EXCLUDED.description,
  variables = EXCLUDED.variables,
  is_active = EXCLUDED.is_active,
  updated_at = now();