// Frontend helper to preview WeiD email wrappers (mirror of supabase/functions/_shared/email-templates.ts).
// Used uniquement pour l'aperçu dans l'éditeur de templates.

export interface PreviewWrapperSettings {
  greetingTemplate?: string;
  signatureHtml?: string;
  footerAddress?: string;
}

export type WrapperVariant = 'prepa' | 'talents' | 'talents_artiste';

const VARIANT_BANNERS: Record<WrapperVariant, { url: string; alt: string }> = {
  prepa: {
    url: '/__l5e/assets-v1/eeef0983-d36a-4cc2-a6f5-bfdbf89aab17/email-prepa-banner-2026.png',
    alt: "WeiD — Le monde change, l'éducation aussi. Classes préparatoires ECG, MPSI, PCSI",
  },
  talents: {
    url: '/__l5e/assets-v1/0219b613-67b7-4582-91b2-f1f50e1cb918/email-talents-banner-2026.png',
    alt: "WeiD Talents — Faire d'un talent le capital d'une vie",
  },
  talents_artiste: {
    url: '/__l5e/assets-v1/5d5f0d34-db96-49ea-9388-0696e26574ed/email-talents-artiste-banner-2026.png',
    alt: "WeiD Talents — Faire d'un talent le capital d'une vie — Bachelor Artistes",
  },
};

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

const footerBlock = (year: number) => `
  <div style="background:#0E2235;padding:24px 32px;text-align:center;font-family:Georgia,serif;border-radius:0 0 12px 12px;margin-top:0;">
    <div style="color:#ffffff;font-size:14px;font-weight:bold;margin-bottom:8px;letter-spacing:0.15em;">W e i D</div>
    <div style="color:#b8b8c4;font-size:12px;line-height:1.6;">
      Des questions ? <a href="mailto:contact@weid.one" style="color:#ed7e33;text-decoration:none;">contact@weid.one</a><br/>
      67 avenue Raymond Poincaré, 75016 Paris<br/>
      © ${year} WeiD
    </div>
  </div>`;

export function wrapVariantPreview(contentHtml: string, variant: WrapperVariant): string {
  const banner = VARIANT_BANNERS[variant];
  const year = new Date().getFullYear();
  return `
<div style="background:#f4f1ea;padding:24px 12px;font-family:Georgia,serif;">
  <div style="max-width:600px;margin:0 auto;background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,0.08);">
    <img src="${banner.url}" alt="${banner.alt}" style="display:block;width:100%;height:auto;"/>
    <div style="padding:32px 36px 28px;color:#2a2a2a;font-size:15px;line-height:1.6;font-family:Georgia,serif;">
      <h2 style="color:#1a1a2e;font-size:22px;margin:0 0 20px 0;font-family:Georgia,serif;">Madame, Monsieur,</h2>
      <div>${contentHtml}</div>
    </div>
    ${footerBlock(year)}
  </div>
</div>`;
}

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
