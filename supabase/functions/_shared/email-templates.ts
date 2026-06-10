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
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <style>
        body { font-family: 'Georgia', Georgia, serif; background-color: #f8f7f4; margin: 0; padding: 0; }
        * { font-family: 'Georgia', Georgia, serif; }
        .container { max-width: 600px; margin: 0 auto; padding: 40px 20px; }
        .header { text-align: center; margin-bottom: 40px; }
        h1 { color: #1a1a2e; font-size: 28px; margin: 0; font-family: 'Georgia', Georgia, serif; }
        .subtitle { color: #ed7e33; font-size: 14px; margin: 5px 0 0 0; }
        .content-wrapper { background-color: #ffffff; border-radius: 12px; padding: 40px; box-shadow: 0 4px 20px rgba(0,0,0,0.08); }
        .greeting { color: #1a1a2e; font-size: 22px; margin: 0 0 20px 0; font-family: 'Georgia', Georgia, serif; }
        .content p { color: #333; font-size: 16px; line-height: 1.6; margin: 0 0 16px 0; font-family: 'Georgia', Georgia, serif; }
        .content ul { color: #333; font-size: 15px; line-height: 1.8; margin: 0; padding-left: 20px; font-family: 'Georgia', Georgia, serif; }
        .content ol { color: #333; font-size: 15px; line-height: 1.8; margin: 0; padding-left: 20px; font-family: 'Georgia', Georgia, serif; }
        .content li { font-family: 'Georgia', Georgia, serif; margin-bottom: 4px; }
        .cta { text-align: center; margin: 30px 0; }
        .button { background: #ed7e33; color: #1a365d !important; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 14px; display: inline-block; font-family: 'Georgia', Georgia, serif; }
        .footer { text-align: center; margin-top: 40px; padding: 20px; }
        .footer p { color: #666; font-size: 14px; margin: 0 0 10px 0; font-family: 'Georgia', Georgia, serif; }
        .footer a { color: #ed7e33; text-decoration: none; font-family: 'Georgia', Georgia, serif; }
        .footer-small { color: #999; font-size: 12px; margin: 20px 0 0 0; }
        td { font-family: 'Georgia', Georgia, serif; }
        a { font-family: 'Georgia', Georgia, serif; }
        span { font-family: 'Georgia', Georgia, serif; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>WeiD</h1>
        </div>
        <div class="content-wrapper">
          <h2 class="greeting">${buildGreeting(firstName, civilite, lastName, overrides?.greetingTemplate)}</h2>
          <div class="content">
            ${content}
          </div>
          ${signature}
        </div>
        <div class="footer">
          <p>
            Des questions ? Contactez-nous à<br>
            <a href="mailto:contact@weid.one">contact@weid.one</a>
          </p>
          <p class="footer-small">
            © ${new Date().getFullYear()} WeiD<br>
            ${footerAddress}
          </p>
        </div>
      </div>
    </body>
    </html>
  `;
};

// Ascension email wrapper — unified with the standard WeiD wrapper for visual
// consistency across all transactional emails. The Ascension-specific
// signature (Bénédicte Ourbak) is preserved via the signatureHtml override.
export const getAscensionEmailWrapper = (
  content: string,
  firstName?: string,
  civilite?: string,
  lastName?: string,
): string => {
  const signatureHtml = `
    <p>À très bientôt,</p>
    <p><strong>Bénédicte Ourbak</strong><br>
    <span style="color:#666;font-size:14px;">Responsable du programme Ascension · WeiD</span></p>
  `;
  return getEmailWrapper(content, firstName || '', civilite, lastName, { signatureHtml });
};

// School Talents email wrapper — unified with the standard WeiD wrapper.
// The `variant` argument is kept for backward compatibility but no longer
// affects the layout (banner removed in favor of the unified header).
export const getSchoolTalentsEmailWrapper = (
  content: string,
  _variant: 'sportif' | 'artiste' = 'artiste',
): string => {
  return getEmailWrapper(content, '', '', '');
};

// Prépa ECG / Prépa Scientifique email wrapper — unified with the standard
// WeiD wrapper. The dedicated banner image was removed for consistency.
export const getPrepaEcgEmailWrapper = (content: string): string => {
  return getEmailWrapper(content, '', '', '');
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
