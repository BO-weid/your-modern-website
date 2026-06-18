// Normalize civility token → full French word
const normalizeCivilite = (raw?: string): string => {
  const c = (raw || "").trim().toLowerCase().replace(/\./g, "");
  if (!c) return "";
  if (["m", "mr", "mister", "monsieur"].includes(c)) return "Monsieur";
  if (["mme", "mrs", "madame"].includes(c)) return "Madame";
  if (["mlle", "miss", "mademoiselle"].includes(c)) return "Mademoiselle";
  // Unknown token → return capitalized as-is
  return c.charAt(0).toUpperCase() + c.slice(1);
};

// Build the polite greeting line based on available identity data.
// If a template is provided (e.g. "Bonjour {{prenom}},") it is rendered with smart
// fallback when prenom is empty (collapses "Bonjour , " → "Bonjour,").
const buildGreeting = (
  firstName?: string,
  civilite?: string,
  lastName?: string,
  template?: string,
): string => {
  const f = (firstName || "").trim();
  const l = (lastName || "").trim();
  const c = normalizeCivilite(civilite);
  if (template && template.trim()) {
    const rendered = template
      .replace(/\{\{\s*prenom\s*\}\}/gi, f)
      .replace(/\{\{\s*nom\s*\}\}/gi, l)
      .replace(/\{\{\s*civilite\s*\}\}/gi, c)
      // Collapse "Bonjour , …" → "Bonjour,"
      .replace(/\s+,/g, ",")
      .replace(/\s{2,}/g, " ")
      .trim();
    return rendered || "Bonjour,";
  }
  if (c && l) return `Bonjour ${c} ${l},`;
  if (f && l) return `Bonjour ${f} ${l},`;
  if (f) return `Bonjour ${f},`;
  return "Bonjour,";
};

export interface WrapperOverrides {
  greetingTemplate?: string;
  signatureHtml?: string;
  footerAddress?: string;
}

// Default email wrapper HTML
export const getEmailWrapper = (
  content: string,
  firstName: string,
  civilite?: string,
  lastName?: string,
  overrides?: WrapperOverrides,
): string => {
  const signature = (overrides?.signatureHtml && overrides.signatureHtml.trim())
    ? overrides.signatureHtml
    : `<p>À très bientôt,</p><p><strong>L'équipe WeiD</strong></p>`;
  const footerAddress = (overrides?.footerAddress && overrides.footerAddress.trim())
    ? overrides.footerAddress
    : `67 avenue Raymond Poincaré, 75016 Paris`;
  const bannerImg = 'https://weid.education/__l5e/assets-v1/ed6a83fd-c21e-4984-a12f-722e96844395/email-weid-banner.png';
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <style>
        body { font-family: 'Georgia', Georgia, serif; background-color: #f4f1ea; margin: 0; padding: 0; }
        * { font-family: 'Georgia', Georgia, serif; }
        .greeting { color: #1a1a2e; font-size: 22px; margin: 0 0 20px 0; font-family: 'Georgia', Georgia, serif; }
        .content p { color: #333; font-size: 16px; line-height: 1.6; margin: 0 0 16px 0; font-family: 'Georgia', Georgia, serif; }
        .content ul { color: #333; font-size: 15px; line-height: 1.8; margin: 0; padding-left: 20px; font-family: 'Georgia', Georgia, serif; }
        .content ol { color: #333; font-size: 15px; line-height: 1.8; margin: 0; padding-left: 20px; font-family: 'Georgia', Georgia, serif; }
        .content li { font-family: 'Georgia', Georgia, serif; margin-bottom: 4px; }
        /* === Encadrés réutilisables === */
        .info-box { background: #fbf6ed; border-left: 4px solid #ed7e33; border-radius: 6px; padding: 18px 22px; margin: 22px 0; }
        .info-box p { margin: 0 0 8px 0; font-size: 15px; color: #2a2a2a; }
        .info-box p:last-child { margin-bottom: 0; }
        .steps-box { background: #ffffff; border: 1px solid #e5e0d6; border-radius: 8px; padding: 22px 24px; margin: 24px 0; }
        .steps-box-title { font-family: 'Georgia', serif; color: #1a1a2e; font-size: 17px; font-weight: bold; margin: 0 0 14px 0; padding-bottom: 10px; border-bottom: 1px solid #ece4d6; }
        .steps-box ol, .steps-box ul { margin: 0; padding-left: 22px; }
        .steps-box li { margin-bottom: 8px; color: #333; font-size: 15px; line-height: 1.55; }
        .quote-box { border-left: 3px solid #99404d; padding: 6px 18px; margin: 22px 0; font-style: italic; color: #555; font-size: 15px; line-height: 1.65; }
        .highlight-box { background: #1a1a2e; border-radius: 8px; padding: 22px 24px; margin: 24px 0; text-align: center; }
        .highlight-box p { color: #ffffff !important; margin: 0 0 10px 0; font-size: 15px; line-height: 1.6; }
        .highlight-box p:last-child { margin-bottom: 0; }
        .highlight-box strong { color: #ed7e33; }
        .cta { text-align: center; margin: 30px 0; }
        .button { background: #ed7e33; color: #1a365d !important; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: normal; font-size: 14px; display: inline-block; font-family: 'Georgia', Georgia, serif; }
        td { font-family: 'Georgia', Georgia, serif; }
        a { font-family: 'Georgia', Georgia, serif; }
        span { font-family: 'Georgia', Georgia, serif; }
      </style>
    </head>
    <body style="margin:0;padding:0;background:#f4f1ea;font-family:Georgia,serif;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#f4f1ea;">
        <tr>
          <td align="center" style="padding:24px 12px;">
            <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px;max-width:100%;background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,0.08);">
              <!-- BANNER -->
              <tr>
                <td style="padding:0;line-height:0;font-size:0;background:#0E2235;">
                  <img src="${bannerImg}" alt="WeiD — Le monde change, l'éducation aussi" width="600" style="display:block;width:100%;max-width:600px;height:auto;border:0;outline:none;text-decoration:none;" />
                </td>
              </tr>
              <!-- CONTENT -->
              <tr>
                <td style="padding:32px 36px 28px;font-family:Georgia,serif;color:#2a2a2a;font-size:15px;line-height:1.6;">
                  <h2 class="greeting">${buildGreeting(firstName, civilite, lastName, overrides?.greetingTemplate)}</h2>
                  <div class="content">
                    ${content}
                  </div>
                  ${signature}
                </td>
              </tr>
              <!-- FOOTER -->
              <tr>
                <td style="background:#0E2235;padding:24px 32px;text-align:center;font-family:Georgia,serif;">
                  <div style="font-family:Georgia,serif;color:#ffffff;font-size:14px;font-weight:bold;margin-bottom:8px;letter-spacing:0.15em;">W e i D</div>
                  <div style="font-family:Georgia,serif;color:#b8b8c4;font-size:12px;line-height:1.6;">
                    Des questions ? <a href="mailto:contact@weid.one" style="color:#ed7e33;text-decoration:none;">contact@weid.one</a><br/>
                    ${footerAddress}<br/>
                    © ${new Date().getFullYear()} WeiD
                  </div>
                  <div style="font-family:Georgia,serif;color:#b8b8c4;font-size:11px;line-height:1.6;margin-top:12px;border-top:1px solid #1f3550;padding-top:12px;">
                    <a href="{{UNSUBSCRIBE_URL}}" style="color:#b8b8c4;text-decoration:underline;">Se désinscrire</a>
                  </div>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;
};

// Ascension email wrapper (programme Ascension by WeiD) — distinct branding:
// navy band + bordeaux accent, Playfair/Inter (Georgia/Helvetica fallbacks),
// signature Bénédicte Ourbak. Kept fully separate from the WeiD wrapper above.
export const getAscensionEmailWrapper = (
  content: string,
  firstName?: string,
  civilite?: string,
  lastName?: string,
): string => {
  const f = (firstName || "").trim();
  const greeting = f ? `Bonjour ${f},` : "Bonjour,";
  return `
    <!DOCTYPE html>
    <html lang="fr">
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <link rel="preconnect" href="https://fonts.googleapis.com">
      <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
      <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@500;600;700&family=Inter:wght@400;500;600&display=swap" rel="stylesheet">
    </head>
    <body style="margin:0; padding:0; background:#ece4d6; -webkit-font-smoothing:antialiased;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#faf6ee;">
        <tr>
          <td align="center" style="padding:32px 20px 44px;">
            <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px; max-width:100%;">

              <tr>
                <td style="background:#ffffff; border-radius:16px; overflow:hidden; box-shadow:0 6px 28px rgba(14,35,54,0.10);">

                  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                    <tr>
                      <td align="center" style="background:#0e2336; padding:34px 24px 30px;">
                        <div style="font-family:'Playfair Display',Georgia,serif; font-size:30px; letter-spacing:.02em; color:#faf6ee; line-height:1;">Ascension</div>
                        <div style="width:34px; height:2px; background:#99404d; margin:14px auto 0;"></div>
                        <div style="font-family:'Inter',Helvetica,Arial,sans-serif; font-size:11px; letter-spacing:.32em; text-transform:uppercase; color:#b9c2cd; margin-top:14px;">par WeiD</div>
                      </td>
                    </tr>
                  </table>

                  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                    <tr>
                      <td style="padding:40px 44px 8px;">
                        <h1 style="font-family:'Playfair Display',Georgia,serif; font-weight:600; font-size:23px; color:#0e2336; margin:0 0 22px;">${greeting}</h1>

                        ${content}

                        <div style="height:1px; background:#ece4d6; margin:6px 0 22px;"></div>

                        <p style="font-family:'Inter',Helvetica,Arial,sans-serif; font-size:15px; line-height:1.6; color:#3a3a3a; margin:0 0 2px;">À très bientôt,</p>
                        <p style="font-family:'Playfair Display',Georgia,serif; font-size:17px; color:#0e2336; margin:6px 0 0;">Bénédicte Ourbak</p>
                        <p style="font-family:'Inter',Helvetica,Arial,sans-serif; font-size:13px; color:#7a6f5f; margin:2px 0 36px;">Responsable du programme Ascension &middot; WeiD</p>
                      </td>
                    </tr>
                  </table>

                </td>
              </tr>

              <tr>
                <td align="center" style="padding:26px 24px 0;">
                  <p style="font-family:'Inter',Helvetica,Arial,sans-serif; font-size:13px; color:#8a7f6d; line-height:1.7; margin:0;">
                    Une question&nbsp;? Écrivez-nous à <a href="mailto:contact@weid.one" style="color:#7a2e3a; text-decoration:none;">contact@weid.one</a> &middot; +33&nbsp;7&nbsp;56&nbsp;84&nbsp;67&nbsp;57
                  </p>
                  <p style="font-family:'Inter',Helvetica,Arial,sans-serif; font-size:12px; color:#a99f8d; line-height:1.7; margin:14px 0 0;">
                    Ascension est un programme de WeiD &middot; 67 avenue Raymond Poincaré, 75016 Paris
                  </p>
                </td>
              </tr>

            </table>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;
};

// School Talents email wrapper — matches the WeiD School Talents branded layout:
// dark banner with image background + tagline, white content area, dark footer.
// `variant` switches the banner image (sportif vs artiste).
export const getSchoolTalentsEmailWrapper = (
  content: string,
  variant: 'sportif' | 'artiste' = 'artiste',
): string => {
  const bannerImg = variant === 'sportif'
    ? 'https://wvzpjqdhsriwyhzizind.supabase.co/storage/v1/object/public/blog-images/email-volley-banner.jpg'
    : 'https://wvzpjqdhsriwyhzizind.supabase.co/storage/v1/object/public/blog-images/email-piano-banner.jpg';

  return `
    <!DOCTYPE html>
    <html lang="fr">
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
    </head>
    <body style="margin:0;padding:0;background:#f4f1ea;font-family:Georgia,serif;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#f4f1ea;">
        <tr>
          <td align="center" style="padding:24px 12px;">
            <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px;max-width:100%;background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,0.08);">
              <!-- BANNER -->
              <tr>
                <td style="padding:0;line-height:0;font-size:0;background:#0E2235;">
                  <img src="${bannerImg}" alt="WeiD School Talents" width="600" style="display:block;width:100%;max-width:600px;height:auto;border:0;outline:none;text-decoration:none;" />
                </td>
              </tr>


              <!-- CONTENT -->
              <tr>
                <td style="padding:32px 36px 28px;font-family:Georgia,serif;color:#2a2a2a;font-size:15px;line-height:1.6;">
                  ${content}
                </td>
              </tr>

              <!-- FOOTER -->
              <tr>
                <td style="background:#0E2235;padding:24px 32px;text-align:center;font-family:Georgia,serif;">
                  <div style="font-family:Georgia,serif;color:#ed7e33;font-size:14px;font-weight:bold;margin-bottom:8px;">WeiD School Talents</div>
                  <div style="font-family:Georgia,serif;color:#b8b8c4;font-size:12px;line-height:1.6;">
                    Des questions ? <a href="mailto:contact@weid.one" style="color:#ed7e33;text-decoration:none;">contact@weid.one</a><br/>
                    67 avenue Raymond Poincaré, 75016 Paris<br/>
                    © ${new Date().getFullYear()} WeiD School Talents
                  </div>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;
};

// Prépa ECG email wrapper — banner with classroom image + tagline,
// white content area, dark navy footer.
export const getPrepaEcgEmailWrapper = (content: string): string => {
  const bannerImg = 'https://weid.education/__l5e/assets-v1/b9bd5ae6-4627-4504-96ef-3b26c6874fe3/email-prepa-banner-v2.png';
  return `
    <!DOCTYPE html>
    <html lang="fr">
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
    </head>
    <body style="margin:0;padding:0;background:#f4f1ea;font-family:Georgia,serif;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#f4f1ea;">
        <tr>
          <td align="center" style="padding:24px 12px;">
            <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px;max-width:100%;background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,0.08);">
              <!-- BANNER -->
              <tr>
                <td style="padding:0;line-height:0;font-size:0;background:#0E2235;">
                  <img src="${bannerImg}" alt="WeiD — Classes préparatoires ECG MPSI PCSI" width="600" style="display:block;width:100%;max-width:600px;height:auto;border:0;outline:none;text-decoration:none;" />
                </td>
              </tr>
              <!-- CONTENT -->
              <tr>
                <td style="padding:32px 36px 28px;font-family:Georgia,serif;color:#2a2a2a;font-size:15px;line-height:1.6;">
                  ${content}
                </td>
              </tr>
              <!-- FOOTER -->
              <tr>
                <td style="background:#0E2235;padding:24px 32px;text-align:center;font-family:Georgia,serif;">
                  <div style="font-family:Georgia,serif;color:#ffffff;font-size:14px;font-weight:bold;margin-bottom:8px;letter-spacing:0.15em;">W e i D</div>
                  <div style="font-family:Georgia,serif;color:#b8b8c4;font-size:12px;line-height:1.6;">
                    Des questions ? <a href="mailto:contact@weid.one" style="color:#ed7e33;text-decoration:none;">contact@weid.one</a><br/>
                    67 avenue Raymond Poincaré, 75116 Paris<br/>
                    © ${new Date().getFullYear()} WeiD
                  </div>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;
};

// =====================================================================
// Habillages "variant" éditables depuis l'admin (Nouveau template) :
//   - 'prepa'   → bannière Classes prépas ECG/MPSI/PCSI
//   - 'talents' → bannière WeiD School Talents (kayak)
// Greeting fixe "Madame, Monsieur," et footer WeiD standard (W e i D).
// =====================================================================
export type WrapperVariant = 'prepa' | 'talents' | 'talents_artiste';

const VARIANT_BANNERS: Record<WrapperVariant, { url: string; alt: string }> = {
  prepa: {
    url: 'https://weid.education/__l5e/assets-v1/eeef0983-d36a-4cc2-a6f5-bfdbf89aab17/email-prepa-banner-2026.png',
    alt: "WeiD — Le monde change, l'éducation aussi. Classes préparatoires ECG, MPSI, PCSI",
  },
  talents: {
    url: 'https://weid.education/__l5e/assets-v1/0219b613-67b7-4582-91b2-f1f50e1cb918/email-talents-banner-2026.png',
    alt: "WeiD Talents — Faire d'un talent le capital d'une vie",
  },
  talents_artiste: {
    url: 'https://weid.education/__l5e/assets-v1/86bc6276-09c1-4e7e-afac-9f4da1de58fa/email-talents-artiste-banner-2026-v2.png',
    alt: "WeiD Talents — Faire d'un talent le capital d'une vie — Bachelor Artistes",
  },
};

export const getVariantEmailWrapper = (
  content: string,
  variant: WrapperVariant,
): string => {
  const banner = VARIANT_BANNERS[variant] ?? VARIANT_BANNERS.prepa;
  return `
    <!DOCTYPE html>
    <html lang="fr">
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
    </head>
    <body style="margin:0;padding:0;background:#f4f1ea;font-family:Georgia,serif;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#f4f1ea;">
        <tr>
          <td align="center" style="padding:24px 12px;">
            <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px;max-width:100%;background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,0.08);">
              <!-- BANNER -->
              <tr>
                <td style="padding:0;line-height:0;font-size:0;background:#0E2235;">
                  <img src="${banner.url}" alt="${banner.alt}" width="600" style="display:block;width:100%;max-width:600px;height:auto;border:0;outline:none;text-decoration:none;" />
                </td>
              </tr>
              <!-- CONTENT -->
              <tr>
                <td style="padding:32px 36px 28px;font-family:Georgia,serif;color:#2a2a2a;font-size:15px;line-height:1.6;">
                  <p style="color:#2a2a2a;font-size:15px;font-weight:normal;margin:0 0 16px 0;font-family:Georgia,serif;line-height:1.6;">Madame, Monsieur,</p>
                  <div>${content}</div>
                </td>
              </tr>
              <!-- FOOTER -->
              <tr>
                <td style="background:#0E2235;padding:24px 32px;text-align:center;font-family:Georgia,serif;">
                  <div style="font-family:Georgia,serif;color:#ffffff;font-size:14px;font-weight:bold;margin-bottom:8px;letter-spacing:0.15em;">W e i D</div>
                  <div style="font-family:Georgia,serif;color:#b8b8c4;font-size:12px;line-height:1.6;">
                    Des questions ? <a href="mailto:contact@weid.one" style="color:#ed7e33;text-decoration:none;">contact@weid.one</a><br/>
                    67 avenue Raymond Poincaré, 75016 Paris<br/>
                    © ${new Date().getFullYear()} WeiD
                  </div>
                  <div style="font-family:Georgia,serif;color:#b8b8c4;font-size:11px;line-height:1.6;margin-top:12px;border-top:1px solid #1f3550;padding-top:12px;">
                    <a href="{{UNSUBSCRIBE_URL}}" style="color:#b8b8c4;text-decoration:underline;">Se désinscrire</a>
                  </div>
                </td>
              </tr>
            </table>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `;
};

// Fetch template from database
export const getEmailTemplate = async (
  supabase: any,
  templateName: string
): Promise<{ subject: string; html_content: string } | null> => {
  try {
    const { data, error } = await supabase
      .from('email_templates')
      .select('subject, html_content')
      .eq('name', templateName)
      .eq('category', 'system')
      .eq('status', 'active')
      .single();

    if (error || !data) {
      console.log(`Template "${templateName}" not found in database, using fallback`);
      return null;
    }

    return data;
  } catch (err) {
    console.error('Error fetching email template:', err);
    return null;
  }
};

// Replace template variables
export const replaceVariables = (
  template: string,
  variables: Record<string, string>
): string => {
  let result = template;
  for (const [key, value] of Object.entries(variables)) {
    result = result.replace(new RegExp(`\\{\\{${key}\\}\\}`, 'g'), value || '');
  }
  return result;
};

// =====================================================================
// Encadrés réutilisables — versions inline-style utilisables dans
// n'importe quel wrapper (WeiD classique, Prépa ECG, School Talents).
// Exemples d'usage dans une edge function :
//   import { infoBox, stepsBox, quoteBox, highlightBox } from '../_shared/email-templates.ts';
//   const content = `
//     <p>Bonjour,</p>
//     ${infoBox('<p><strong>Votre dossier est bien reçu.</strong> Réponse sous 48h.</p>')}
//     ${stepsBox('Prochaines étapes', '<ol><li>Test de maths</li><li>Entretien</li><li>Réponse</li></ol>')}
//   `;
// =====================================================================

export const infoBox = (innerHtml: string): string => `
  <div style="background:#fbf6ed;border-left:4px solid #ed7e33;border-radius:6px;padding:18px 22px;margin:22px 0;font-family:Georgia,serif;color:#2a2a2a;font-size:15px;line-height:1.6;">
    ${innerHtml}
  </div>
`;

export const stepsBox = (title: string, innerHtml: string): string => `
  <div style="background:#ffffff;border:1px solid #e5e0d6;border-radius:8px;padding:22px 24px;margin:24px 0;font-family:Georgia,serif;">
    <div style="color:#1a1a2e;font-size:17px;font-weight:bold;margin:0 0 14px 0;padding-bottom:10px;border-bottom:1px solid #ece4d6;font-family:Georgia,serif;">${title}</div>
    <div style="color:#333;font-size:15px;line-height:1.6;font-family:Georgia,serif;">${innerHtml}</div>
  </div>
`;

export const quoteBox = (innerHtml: string, author?: string): string => `
  <div style="border-left:3px solid #99404d;padding:6px 18px;margin:22px 0;font-style:italic;color:#555;font-size:15px;line-height:1.65;font-family:Georgia,serif;">
    ${innerHtml}
    ${author ? `<div style="margin-top:8px;font-style:normal;font-size:13px;color:#1a1a2e;font-weight:bold;">— ${author}</div>` : ''}
  </div>
`;

export const highlightBox = (innerHtml: string): string => `
  <div style="background:#1a1a2e;border-radius:8px;padding:22px 24px;margin:24px 0;text-align:center;font-family:Georgia,serif;color:#ffffff;font-size:15px;line-height:1.6;">
    ${innerHtml}
  </div>
`;

// Encart RDV François Libert (identique à celui de send-brochure School Talents).
// Réutilisable depuis n'importe quel template via l'option "Inclure l'encart RDV".
export const francoisLibertRdvCard = (): string => `
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:24px 0 8px;background:#0E2235;border-radius:12px;">
    <tr>
      <td style="padding:20px 24px;" valign="middle">
        <table width="100%" cellpadding="0" cellspacing="0" border="0">
          <tr>
            <td width="64" valign="middle" style="padding-right:14px;">
              <img src="https://wvzpjqdhsriwyhzizind.supabase.co/storage/v1/object/public/blog-images/email-francois-libert.jpg" alt="François Libert" width="56" height="56" style="display:block;width:56px;height:56px;border-radius:50%;object-fit:cover;border:2px solid #ed7e33;" />
            </td>
            <td valign="middle" style="font-family:Georgia,serif;color:#ffffff;">
              <div style="font-family:Georgia,serif;font-size:15px;font-weight:bold;color:#ffffff;">François Libert</div>
              <div style="font-family:Georgia,serif;font-size:12px;color:#b8b8c4;margin-top:3px;">Directeur de WeiD School Talents</div>
              <div style="font-family:Georgia,serif;font-size:12px;color:#b8b8c4;margin-top:2px;">francois.libert@weid.one</div>
            </td>
            <td align="right" valign="middle">
              <a href="https://calendly.com/francois-libert/echange-avec-f-libert-directeur-du-programme" style="display:inline-block;background:#ed7e33;color:#ffffff !important;padding:10px 18px;text-decoration:none;border-radius:6px;font-weight:normal;font-size:13px;font-family:Georgia,serif;white-space:nowrap;">
                Prendre RDV &rarr;
              </a>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
`;


