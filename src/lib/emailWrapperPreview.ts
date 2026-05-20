// Frontend helper to preview the WeiD email wrapper (mirror of supabase/functions/_shared/email-templates.ts).
// Used only for the template editor preview. Server uses its own copy.

export interface PreviewWrapperSettings {
  greetingTemplate?: string;
  signatureHtml?: string;
  footerAddress?: string;
}

const buildGreeting = (firstName: string, template?: string): string => {
  const f = (firstName || '').trim();
  if (template && template.trim()) {
    return (
      template
        .replace(/\{\{\s*prenom\s*\}\}/gi, f)
        .replace(/\s+,/g, ',')
        .replace(/\s{2,}/g, ' ')
        .trim() || 'Bonjour,'
    );
  }
  return f ? `Bonjour ${f},` : 'Bonjour,';
};

export function wrapEmailPreview(
  contentHtml: string,
  firstName: string,
  settings?: PreviewWrapperSettings,
): string {
  const greeting = buildGreeting(firstName, settings?.greetingTemplate);
  const signature =
    settings?.signatureHtml?.trim() ||
    `<p>À très bientôt,</p><p><strong>L'équipe WeiD School Talents</strong></p>`;
  const footerAddress = settings?.footerAddress?.trim() || '67 avenue Raymond Poincaré, 75016 Paris';

  return `
<div style="background:#f8f7f4;padding:40px 20px;font-family:Georgia,serif;">
  <div style="max-width:600px;margin:0 auto;">
    <div style="text-align:center;margin-bottom:40px;">
      <h1 style="color:#0d2138;font-size:28px;margin:0;font-family:Georgia,serif;">WeiD</h1>
    </div>
    <div style="background:#fff;border-radius:12px;padding:40px;box-shadow:0 4px 20px rgba(0,0,0,0.08);">
      <h2 style="color:#0d2138;font-size:22px;margin:0 0 20px;font-family:Georgia,serif;">${greeting}</h2>
      <div style="color:#333;font-family:Georgia,serif;">${contentHtml}</div>
      ${signature}
    </div>
    <div style="text-align:center;margin-top:40px;padding:20px;">
      <p style="color:#666;font-size:14px;margin:0 0 10px;font-family:Georgia,serif;">
        Des questions ? Contactez-nous à<br>
        <a href="mailto:contact@weid.one" style="color:#e67e22;text-decoration:none;font-family:Georgia,serif;">contact@weid.one</a>
      </p>
      <p style="color:#999;font-size:12px;margin:20px 0 0;font-family:Georgia,serif;">
        © ${new Date().getFullYear()} WeiD<br>
        ${footerAddress}
      </p>
    </div>
  </div>
</div>`;
}
