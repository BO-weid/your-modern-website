// Shared template renderer used by execute-workflow-step (and future template-based sends).
// Loads an email_templates row, applies the auto WeiD wrapper when enabled,
// and returns ready-to-send {subject, html, attachments[]}.

import { getEmailWrapper, getVariantEmailWrapper, francoisLibertRdvCard, type WrapperVariant } from "./email-templates.ts";
import { markdownToEmailHtml } from "./markdownToEmailHtml.ts";

const VARIABLE_PATTERN = /\{\{\s*([a-zA-Z_][a-zA-Z0-9_]*)\s*\}\}/g;

export interface RenderedTemplate {
  subject: string;
  html: string;
  attachments: Array<{ filename: string; content: string }>; // base64
  attachmentBytes: number;
}

function renderVars(input: string, vars: Record<string, string>): string {
  if (!input) return "";
  return input
    .split("\n")
    .map((line) => {
      let emptyVar = false;
      const out = line.replace(VARIABLE_PATTERN, (m, name) => {
        if (name === "RDV_CARD" || name === "UNSUBSCRIBE_URL") return m;
        const v = vars[name];
        if (v === undefined || v === null || String(v).trim() === "") {
          emptyVar = true;
          return "";
        }
        return String(v);
      });
      if (emptyVar && out.trim() === "") return null;
      return out;
    })
    .filter((l) => l !== null)
    .join("\n");
}

function injectRdvCard(html: string, cardHtml: string, include: boolean): string {
  const TOKEN = /\{\{\s*RDV_CARD\s*\}\}/g;
  if (!include) return html.replace(TOKEN, "");
  if (TOKEN.test(html)) {
    return html
      .replace(/<p[^>]*>\s*\{\{\s*RDV_CARD\s*\}\}\s*<\/p>/g, cardHtml)
      .replace(TOKEN, cardHtml);
  }
  return html + cardHtml;
}

export async function renderTemplate(
  supabase: any,
  templateId: string,
  vars: Record<string, string>,
): Promise<RenderedTemplate> {
  const { data: template, error } = await supabase
    .from("email_templates")
    .select("id, subject, html_content, body_md, body_html, use_auto_wrapper, wrapper_variant, include_rdv_card")
    .eq("id", templateId)
    .single();
  if (error || !template) throw new Error(`Template not found: ${templateId}`);

  const { data: settings } = await supabase
    .from("email_template_settings")
    .select("greeting_template, signature_html, footer_address")
    .limit(1)
    .maybeSingle();

  const subject = renderVars(template.subject ?? "", vars).trim();

  const variant = (template.wrapper_variant ?? null) as WrapperVariant | null;
  const includeRdv = !!template.include_rdv_card;
  const rdvHtml = francoisLibertRdvCard();
  const renderBody = (): string => {
    let body: string;
    if (template.body_html && template.body_html.trim()) {
      body = renderVars(template.body_html, vars);
    } else if (template.body_md && template.body_md.trim()) {
      body = markdownToEmailHtml(renderVars(template.body_md, vars));
    } else {
      body = renderVars(template.html_content ?? "", vars);
    }
    return injectRdvCard(body, rdvHtml, includeRdv);
  };

  let html: string;
  if (variant === 'prepa' || variant === 'talents' || variant === 'talents_artiste') {
    html = getVariantEmailWrapper(renderBody(), variant);
  } else if (template.use_auto_wrapper) {
    const body = renderBody();
    const prenom = (vars.prenom ?? vars.firstName ?? "").trim();
    const civilite = (vars.civilite ?? "").trim() || undefined;
    const nom = (vars.nom ?? vars.lastName ?? "").trim();
    html = getEmailWrapper(body, prenom, civilite, nom, {
      greetingTemplate: settings?.greeting_template,
      signatureHtml: settings?.signature_html,
      footerAddress: settings?.footer_address,
    });
  } else {
    // Legacy path: render body_md if present else html_content as-is
    if (template.body_md && template.body_md.trim()) {
      html = injectRdvCard(markdownToEmailHtml(renderVars(template.body_md, vars)), rdvHtml, includeRdv);
    } else {
      html = injectRdvCard(renderVars(template.html_content ?? "", vars), rdvHtml, includeRdv);
    }
  }


  // Fetch attachments
  const { data: links } = await supabase
    .from("email_template_attachments")
    .select("attachment_id, email_attachments(name, storage_path, size_bytes)")
    .eq("template_id", templateId);

  const attachments: Array<{ filename: string; content: string }> = [];
  let attachmentBytes = 0;

  for (const link of links ?? []) {
    const att = link.email_attachments;
    if (!att) continue;
    const { data: file, error: dErr } = await supabase.storage
      .from("email-attachments")
      .download(att.storage_path);
    if (dErr || !file) {
      console.error("Failed to download attachment", att.storage_path, dErr);
      continue;
    }
    const buf = new Uint8Array(await file.arrayBuffer());
    attachmentBytes += buf.byteLength;
    // base64 encode
    let bin = "";
    for (let i = 0; i < buf.length; i++) bin += String.fromCharCode(buf[i]);
    attachments.push({ filename: att.name, content: btoa(bin) });
  }

  // Server-side hard guard (Resend total payload limit ~40MB)
  if (attachmentBytes > 40 * 1024 * 1024) {
    throw new Error(`Attachments too large: ${attachmentBytes} bytes (max 40MB)`);
  }

  return { subject, html, attachments, attachmentBytes };
}
