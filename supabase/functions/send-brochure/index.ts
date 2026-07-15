import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "https://esm.sh/resend@2.0.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";
import { getEmailTemplate, replaceVariables, getEmailWrapper, getAscensionEmailWrapper, getSchoolTalentsEmailWrapper, getPrepaEcgEmailWrapper } from "../_shared/email-templates.ts";
import { sendSlackNotification } from "../_shared/slack-notifications.ts";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const SITE_BASE_URL = "https://weid.education";

const normalizeEmailLinks = (html: string): string => {
  return html
    .replace(/https?:\/\/www\.weid\.education/gi, SITE_BASE_URL)
    .replace(/https?:\/\/weid\.one/gi, SITE_BASE_URL);
};

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Mapping programme -> fichier brochure
// sendAsLink: true for large files (>25MB) that can't be emailed as attachments
const BROCHURE_MAP: Record<string, { filename: string; displayName: string; emailType?: string; sendAsLink?: boolean }> = {
  "prepa-ecg": { filename: "brochure-prepa-ecg.pdf", displayName: "Prépa ECG" },
  "school-talents": { filename: "Brochure_WeiD_School_Talents.pdf", displayName: "WeiD School Talents" },
  "prepa-scientifique": { filename: "brochure-prepa-scientifique.pdf", displayName: "Prépa Scientifique" },
  "programme-officiel-mpsi": { filename: "programme-officiel-mpsi.pdf", displayName: "Programme Officiel MPSI", emailType: "programme-officiel" },
  "programme-officiel-ecg": { filename: "programme-officiel-ecg.pdf", displayName: "Programme Officiel ECG", emailType: "programme-officiel" },
  "programme-officiel-pcsi": { filename: "programme-officiel-pcsi.pdf", displayName: "Programme Officiel PCSI", emailType: "programme-officiel" },
  "comparatif-sportifs": { filename: "comparatif-formations-sportifs.pdf", displayName: "Comparatif formations sportifs de haut niveau" },
  "summer-camp-tennis": { filename: "brochure-summer-camp-tennis.pdf", displayName: "Summer Camp — Formule A Tennis", sendAsLink: true },
  "summer-camp-aventure": { filename: "brochure-summer-camp-aventure.pdf", displayName: "Summer Camp — Formule B Aventure", sendAsLink: true },
  "ascension-prepa-2a": { filename: "brochure-ascension.pdf", displayName: "Ascension", emailType: "ascension" },
};

// Fallback templates for Prépa programs
const FALLBACK_PREPA_BROCHURE_CONTENT = `
  <div class="content">
    <p>Merci de l'intérêt que vous portez à <strong>WeiD</strong> et à notre programme <strong>{{programDisplayName}}</strong>.</p>
    <p>Vous trouverez en pièce jointe notre brochure qui vous permettra de découvrir :</p>
    <ul>
      <li>Notre pédagogie unique et personnalisée</li>
      <li>Nos résultats exceptionnels aux concours</li>
      <li>L'environnement d'études privilégié de notre campus</li>
      <li>Les témoignages de nos anciens élèves</li>
    </ul>
  </div>
  <div class="cta">
    <a href="https://weid.education/contact" class="button">Nous contacter</a>
    <a href="https://calendly.com/simon-chaussende/rdv" class="button" style="margin-left: 12px; background: #1a1a2e; color: #ffffff !important;">Prendre RDV avec la direction</a>
  </div>
  <p>N'hésitez pas à nous contacter pour toute question ou pour planifier une visite de notre campus.</p>
`;

// Fallback templates for School Talents
const FALLBACK_SCHOOL_TALENTS_BROCHURE_CONTENT = `
  <div class="content">
    <p style="font-family: Georgia, serif;">Merci de l'intérêt que vous portez à <strong>WeiD School Talents</strong>.</p>
    <p style="font-family: Georgia, serif;">Vous trouverez en pièce jointe notre brochure qui vous permettra de découvrir :</p>
    <ul style="font-family: Georgia, serif;">
      <li style="font-family: Georgia, serif;">Notre méthode pédagogique pour permettre de concilier sport/art et études ambitieuses</li>
      <li style="font-family: Georgia, serif;">Le détail du cursus sur 4 ans</li>
      <li style="font-family: Georgia, serif;">Les débouchés à la sortie du Bachelor</li>
      <li style="font-family: Georgia, serif;">Les témoignages de nos étudiants</li>
    </ul>
  </div>

  <!-- Photo témoignage Margaux -->
  <div style="margin: 32px 0; text-align: center;">
    <img src="https://wvzpjqdhsriwyhzizind.supabase.co/storage/v1/object/public/blog-images/margaux-cheval.jpg" alt="Margaux Bourguignon, cavalière de CSO et étudiante WeiD School Talents" style="width: 100%; max-width: 520px; border-radius: 10px; display: block; margin: 0 auto;" />
    <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top: 16px;">
      <tr>
        <td style="font-family: Georgia, serif; font-style: italic; color: #555; font-size: 15px; line-height: 1.5; text-align: center; padding: 0 20px;">
          &laquo;&nbsp;WeiD m'a permis de poursuivre mes études tout en continuant la compétition au plus haut niveau.&nbsp;&raquo;
        </td>
      </tr>
      <tr>
        <td style="font-family: Georgia, serif; color: #ed7e33; font-size: 14px; text-align: center; padding-top: 8px; font-weight: 600;">
          — Margaux Bourguignon, cavalière de CSO niveau national
        </td>
      </tr>
    </table>
  </div>

  <!-- Section : Pour en savoir plus -->
  <div class="content" style="margin-top: 32px;">
    <p style="font-family: Georgia, serif; font-size: 18px; color: #1a1a2e; font-weight: bold; margin-bottom: 20px; text-align: center;">Pour en savoir plus, trois options s'offrent à vous&nbsp;:</p>

    <table width="100%" cellpadding="0" cellspacing="0" border="0" style="border-collapse: separate;">
      <tr>
        <!-- Encart 1 : RDV directeur -->
        <td width="33%" valign="top" style="padding: 0 4px;">
          <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #f8f7f4; border-radius: 10px; border: 1px solid #e8e4dc;">
            <tr>
              <td style="text-align: center; padding: 20px 12px 8px 12px;">
                <span style="font-size: 32px; display: block; margin-bottom: 8px;">📞</span>
                <span style="font-family: Georgia, serif; font-size: 14px; font-weight: bold; color: #1a1a2e; display: block; line-height: 1.3;">Échangez avec le directeur</span>
              </td>
            </tr>
            <tr>
              <td style="font-family: Georgia, serif; font-size: 12px; color: #666; text-align: center; padding: 4px 10px 12px 10px; line-height: 1.4;">
                Prenez RDV avec François&nbsp;Libert, directeur du programme
              </td>
            </tr>
            <tr>
              <td style="text-align: center; padding: 0 12px 20px 12px;">
                <a href="https://calendly.com/francois-libert/echange-avec-f-libert-directeur-du-programme" style="background: #ed7e33; color: #1a365d !important; padding: 10px 16px; text-decoration: none; border-radius: 6px; font-weight: 600; font-size: 12px; display: inline-block; font-family: Georgia, serif;">Prendre RDV</a>
              </td>
            </tr>
          </table>
        </td>

        <!-- Encart 2 : JPO -->
        <td width="33%" valign="top" style="padding: 0 4px;">
          <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #f8f7f4; border-radius: 10px; border: 1px solid #e8e4dc;">
            <tr>
              <td style="text-align: center; padding: 20px 12px 8px 12px;">
                <span style="font-size: 32px; display: block; margin-bottom: 8px;">🏫</span>
                <span style="font-family: Georgia, serif; font-size: 14px; font-weight: bold; color: #1a1a2e; display: block; line-height: 1.3;">Journée Portes Ouvertes</span>
              </td>
            </tr>
            <tr>
              <td style="font-family: Georgia, serif; font-size: 12px; color: #666; text-align: center; padding: 4px 10px 12px 10px; line-height: 1.4;">
                {{jpoText}}
              </td>
            </tr>
            <tr>
              <td style="text-align: center; padding: 0 12px 20px 12px;">
                <a href="https://weid.education/portes-ouvertes?program=school-talents#formulaire-inscription" style="background: #ed7e33; color: #1a365d !important; padding: 10px 16px; text-decoration: none; border-radius: 6px; font-weight: 600; font-size: 12px; display: inline-block; font-family: Georgia, serif;">{{jpoCta}}</a>
              </td>
            </tr>
          </table>
        </td>

        <!-- Encart 3 : Webinaire -->
        <td width="33%" valign="top" style="padding: 0 4px;">
          <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #f8f7f4; border-radius: 10px; border: 1px solid #e8e4dc;">
            <tr>
              <td style="text-align: center; padding: 20px 12px 8px 12px;">
                <span style="font-size: 32px; display: block; margin-bottom: 8px;">💻</span>
                <span style="font-family: Georgia, serif; font-size: 14px; font-weight: bold; color: #1a1a2e; display: block; line-height: 1.3;">Réunion d'info en&nbsp;ligne</span>
              </td>
            </tr>
            <tr>
              <td style="font-family: Georgia, serif; font-size: 12px; color: #666; text-align: center; padding: 4px 10px 12px 10px; line-height: 1.4;">
                Prochaine date&nbsp;: 22&nbsp;avril 2026 en visioconférence avec Q&amp;A
              </td>
            </tr>
            <tr>
              <td style="text-align: center; padding: 0 12px 20px 12px;">
                <a href="https://weid.education/portes-ouvertes?program=school-talents&date=2026-04-22#formulaire-inscription" style="background: #ed7e33; color: #1a365d !important; padding: 10px 16px; text-decoration: none; border-radius: 6px; font-weight: 600; font-size: 12px; display: inline-block; font-family: Georgia, serif;">S'inscrire</a>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </div>

  <p style="font-family: Georgia, serif; margin-top: 28px;">Bien cordialement,<br/>L'équipe de WeiD School Talents</p>
`;

const FALLBACK_PROGRAMME_CONTENT = `
  <div class="content">
    <p>Merci de l'intérêt que vous portez à la <strong>prépa {{filiere}} de WeiD</strong>.</p>
    <p>Vous trouverez en pièce jointe le <strong>programme officiel {{filiere}}</strong> tel que défini par le Ministère de l'Enseignement Supérieur.</p>
    <p>Ce document vous permettra de découvrir :</p>
    <ul>
      <li>Le programme complet des disciplines enseignées</li>
      <li>Les objectifs pédagogiques de chaque matière</li>
      <li>L'organisation des enseignements sur les 2 années</li>
      <li>Les compétences visées pour les concours</li>
    </ul>
  </div>
  <div class="cta">
    <a href="https://www.weid.education" class="button">Découvrir nos prépas</a>
  </div>
  <p>Chez WeiD, nous allons au-delà du programme officiel grâce à des <strong>classes à effectif réduit</strong>, <strong>les meilleurs professeurs</strong> et un <strong>accompagnement personnalisé</strong> pour chaque étudiant.</p>
`;

const FALLBACK_COMPARATIF_SPORTIFS_CONTENT = `
  <div class="content">
    <p>Merci de l'intérêt que vous portez aux <strong>formations post-bac pour sportifs de haut niveau</strong>.</p>
    <p>Vous trouverez en pièce jointe notre <strong>guide comparatif complet</strong> qui vous permettra de découvrir :</p>
    <ul>
      <li>Les différentes options de formations post-bac adaptées aux sportifs</li>
      <li>Les critères de compatibilité avec le sport de haut niveau</li>
      <li>Les coûts et durées des différentes formations</li>
      <li>Les débouchés professionnels de chaque filière</li>
    </ul>
  </div>
  <div class="cta">
    <a href="https://www.weid.education/formations/school-talents" class="button">Découvrir WeiD School Talents</a>
  </div>
  <p>Chez WeiD School Talents, nous accompagnons les sportifs et artistes de haut niveau dans leur parcours académique avec un programme 100% compatible avec leur pratique.</p>
`;

// Builder for the WeiD School Talents brochure email (per-profile: sportif/artiste).
// Matches the new branded layout — banner header is handled by getSchoolTalentsEmailWrapper.
const buildSchoolTalentsProfileContent = (variant: 'sportif' | 'artiste'): string => {
  const heroImg = variant === 'sportif'
    ? 'https://wvzpjqdhsriwyhzizind.supabase.co/storage/v1/object/public/blog-images/email-volley-portrait.jpg'
    : 'https://weid.education/__l5e/assets-v1/34c0a1c3-e058-49e6-9b77-c22b1cf541c6/email-piano-portrait.jpg';
  const heroAlt = variant === 'sportif'
    ? 'Melvin, volleyeur professionnel et étudiant WeiD School Talents'
    : 'Lisa, pianiste au CRR de Paris et étudiante WeiD School Talents';
  const quote = variant === 'sportif'
    ? `&laquo;&nbsp;Ce que WeiD m'apporte dépasse mes attentes. Les profs cherchent avant tout à nous faire progresser, à construire un projet qui va bien au-delà d'un diplôme.&nbsp;&raquo;`
    : `&laquo;&nbsp;Intégrer WeiD School Talents a été une révélation pour la réalisation de mon double projet. Je me prépare sereinement aux concours d'entrée du CNSMD, tout en poursuivant des études académiques exigeantes afin d'intégrer une grande école de commerce en master.&nbsp;&raquo;`;
  const author = variant === 'sportif'
    ? `— Melvin, volleyeur semi-professionnel au club de Fréjus Var Volley, et étudiant en 3ème année`
    : `— Lisa, pianiste au CRR de Paris, et étudiante en 3ème année`;
  const bullets = variant === 'sportif'
    ? `<li>Notre méthode pédagogique pour permettre de concilier projet sportif et études ambitieuses</li>
       <li>Le détail du cursus sur 4 ans</li>
       <li>Les débouchés à la sortie du Bachelor</li>
       <li>Les témoignages de nos étudiants</li>`
    : `<li>Notre méthode pédagogique pour permettre de concilier projet artistique et études ambitieuses</li>
       <li>Le détail du cursus sur 4 ans</li>
       <li>Les débouchés à la sortie du Bachelor</li>
       <li>Les témoignages de nos étudiants</li>`;

  return `
    <p style="margin:0 0 14px;font-family:Georgia,serif;font-size:15px;color:#2a2a2a;">Madame, Monsieur,</p>
    <p style="margin:0 0 12px;font-family:Georgia,serif;font-size:15px;color:#2a2a2a;line-height:1.6;">
      Merci pour votre intérêt pour WeiD School Talents. Vous trouverez dans cette brochure&nbsp;:
    </p>
    <ul style="margin:0 0 22px 0;padding-left:22px;font-family:Georgia,serif;font-size:15px;color:#2a2a2a;line-height:1.7;">
      ${bullets}
    </ul>

    <!-- Download brochure CTA -->
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 26px;">
      <tr>
        <td align="center">
          <a href="{{downloadUrl}}" style="display:inline-block;background:#ed7e33;color:#ffffff !important;padding:14px 28px;text-decoration:none;border-radius:8px;font-weight:normal;font-size:14px;font-family:Georgia,serif;">
            Télécharger la brochure &rarr;
          </a>
        </td>
      </tr>
    </table>

    <!-- Hero photo + quote -->
    <div style="margin:8px 0 22px;text-align:center;">
      <img src="${heroImg}" alt="${heroAlt}" style="width:100%;max-width:520px;border-radius:10px;display:block;margin:0 auto;" />
    </div>
    <table width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 28px;">
      <tr>
        <td style="font-family:Georgia,serif;font-style:italic;color:#555;font-size:14px;line-height:1.6;text-align:center;padding:0 20px;">
          ${quote}
        </td>
      </tr>
      <tr>
        <td style="font-family:Georgia,serif;color:#ed7e33;font-size:13px;text-align:center;padding-top:8px;font-weight:600;">
          ${author}
        </td>
      </tr>
    </table>

    <!-- François Libert card -->
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 32px;background:#0E2235;border-radius:12px;">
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


    <!-- Venez nous rencontrer -->
    <div style="font-family:Georgia,serif;font-size:13px;font-weight:bold;letter-spacing:0.08em;color:#0E2235;margin:0 0 16px;">VENEZ NOUS RENCONTRER</div>

    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-top:1px solid #e8e4dc;margin:0 0 14px;">
      <tr>
        <td style="padding:14px 0;font-family:Georgia,serif;">
          <div style="font-family:Georgia,serif;font-size:11px;font-weight:bold;letter-spacing:0.1em;color:#ed7e33;margin-bottom:4px;">EN LIGNE</div>
          <div style="font-family:Georgia,serif;font-size:14px;font-weight:600;color:#0E2235;">Réunion d'information en ligne</div>
          <div style="font-family:Georgia,serif;font-size:12px;color:#666;margin-top:3px;">{{webinarText}}</div>
        </td>
        <td align="right" valign="middle" style="font-family:Georgia,serif;">
          <a href="https://weid.education/portes-ouvertes?program=school-talents#formulaire-inscription" style="font-family:Georgia,serif;color:#ed7e33;text-decoration:none;font-weight:600;font-size:13px;">S'inscrire &rarr;</a>
        </td>
      </tr>
    </table>

    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-top:1px solid #e8e4dc;border-bottom:1px solid #e8e4dc;">
      <tr>
        <td style="padding:14px 0;font-family:Georgia,serif;">
          <div style="font-family:Georgia,serif;font-size:11px;font-weight:bold;letter-spacing:0.1em;color:#ed7e33;margin-bottom:4px;">EN PRÉSENTIEL</div>
          <div style="font-family:Georgia,serif;font-size:14px;font-weight:600;color:#0E2235;">Journée Portes Ouvertes</div>
          <div style="font-family:Georgia,serif;font-size:12px;color:#666;margin-top:3px;">{{jpoText}}</div>
        </td>
        <td align="right" valign="middle" style="font-family:Georgia,serif;">
          <a href="https://weid.education/portes-ouvertes?program=school-talents#formulaire-inscription" style="font-family:Georgia,serif;color:#ed7e33;text-decoration:none;font-weight:600;font-size:13px;">S'inscrire &rarr;</a>
        </td>
      </tr>
    </table>
  `;
};

interface BrochureRequest {
  civilite?: string;
  first_name: string;
  last_name: string;
  email: string;
  phone?: string;
  comments?: string;
  program: string;
  interaction_id?: string;
  profil?: string;
  profil_type?: string;
  discipline?: string;
  classe?: string;
  utm_source?: string;
  utm_medium?: string;
  utm_campaign?: string;
  utm_content?: string;
  fbclid?: string;
  form_source?: string;
  landing_page_slug?: string;
  user_type?: string;
  student_level?: string;
}

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const raw: any = await req.json();
    const data: BrochureRequest & { firstName?: string; lastName?: string } = {
      ...raw,
      first_name: raw.first_name ?? raw.firstName,
      last_name: raw.last_name ?? raw.lastName,
    };

    console.log("Received brochure request:", { ...data, email: "***" });

    if (!data.email || !data.first_name || !data.program) {
      console.error("Missing required fields");
      return new Response(
        JSON.stringify({ error: "Champs obligatoires manquants: email, first_name/firstName, program" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(data.email)) {
      console.error("Invalid email format:", data.email);
      return new Response(
        JSON.stringify({ error: "Format d'email invalide" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const brochureInfo = BROCHURE_MAP[data.program];
    if (!brochureInfo) {
      console.error("Invalid program:", data.program);
      return new Response(
        JSON.stringify({ error: `Programme non reconnu: ${data.program}. Valeurs acceptées: ${Object.keys(BROCHURE_MAP).join(", ")}` }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // School Talents brochure → goes ONLY to crm_talents (not to the Prepa CRM contacts/interactions tables)
    const isSchoolTalentsLead = data.program === "school-talents";
    let contactId: string | null = null;

    if (!isSchoolTalentsLead) {
      // Deduplicate contact by email
      const { data: existingContact } = await supabase
        .from("contacts")
        .select("id")
        .eq("email", data.email.toLowerCase().trim())
        .single();

      if (existingContact) {
        console.log("Updating existing contact:", existingContact.id);
        const { error: updateError } = await supabase
          .from("contacts")
          .update({
            civilite: data.civilite || undefined,
            first_name: data.first_name.trim(),
            last_name: (data.last_name || '').trim() || undefined,
            phone: data.phone || undefined,
            profil: data.profil || undefined,
            classe: data.classe || undefined,
            discipline_artistique: data.discipline || undefined,
            utm_source: data.utm_source || undefined,
            utm_medium: data.utm_medium || undefined,
            utm_campaign: data.utm_campaign || undefined,
            utm_content: data.utm_content || undefined,
            fbclid: data.fbclid || undefined,
            updated_at: new Date().toISOString(),
          })
          .eq("id", existingContact.id);

        if (updateError) {
          console.error("Error updating contact:", updateError);
        }
        contactId = existingContact.id;
      } else {
        console.log("Creating new contact for:", data.email);
        const { data: newContact, error: insertError } = await supabase
          .from("contacts")
          .insert({
            civilite: data.civilite || null,
            first_name: data.first_name.trim(),
            last_name: (data.last_name || '').trim(),
            email: data.email.toLowerCase().trim(),
            phone: data.phone || null,
            profil: data.profil || null,
            classe: data.classe || null,
            discipline_artistique: data.discipline || null,
            source: "brochure",
            status: "new",
            utm_source: data.utm_source || null,
            utm_medium: data.utm_medium || null,
            utm_campaign: data.utm_campaign || null,
            utm_content: data.utm_content || null,
            fbclid: data.fbclid || null,
            first_interaction_at: new Date().toISOString(),
          })
          .select("id")
          .single();

        if (insertError || !newContact) {
          console.error("Error creating contact:", insertError);
          return new Response(
            JSON.stringify({ error: "Erreur lors de la création du contact" }),
            { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
          );
        }
        contactId = newContact.id;
      }

      // Create or update interaction (Prepa CRM only)
      if (data.interaction_id) {
        console.log("Updating existing interaction:", data.interaction_id);
        const { error: interactionError } = await supabase
          .from("interactions")
          .update({
            comments: data.comments || null,
            user_type: data.user_type || null,
            student_level: data.student_level || null,
            submitted_at: new Date().toISOString(),
          })
          .eq("id", data.interaction_id);

        if (interactionError) {
          console.error("Error updating interaction:", interactionError);
        }
      } else {
        console.log("Creating brochure interaction for contact:", contactId);
        const { error: interactionError } = await supabase
          .from("interactions")
          .insert({
            contact_id: contactId,
            interaction_type: "brochure",
            program: data.program,
            form_source: data.form_source || "website",
            comments: data.comments || null,
            user_type: data.user_type || null,
            student_level: data.student_level || null,
            utm_source: data.utm_source || null,
            utm_medium: data.utm_medium || null,
            utm_campaign: data.utm_campaign || null,
            utm_content: data.utm_content || null,
            fbclid: data.fbclid || null,
            submitted_at: new Date().toISOString(),
          });

        if (interactionError) {
          console.error("Error creating interaction:", interactionError);
        }
      }

      // Ascension : crée le dossier du pipe (colonne Brochure) dès la demande de
      // brochure ou de rappel — pour qu'il entre dans le tunnel et sorte des listes
      // prépa sans intervention manuelle. Isolé (try/catch) : ne doit jamais casser
      // l'envoi de la brochure. ignoreDuplicates : on ne réinitialise pas un lead
      // déjà plus loin dans le pipe (RDV, plan…).
      if (contactId && data.program === "ascension-prepa-2a") {
        try {
          const isRappel = (data.comments || "").toUpperCase().includes("DEMANDE DE RAPPEL");
          const { error: dossierError } = await supabase
            .from("ascension_dossiers")
            .upsert(
              {
                contact_id: contactId,
                stage: "brochure",
                source_entry: isRappel ? "rappel" : "brochure",
                profil: data.profil || null,
              },
              { onConflict: "contact_id", ignoreDuplicates: true },
            );
          if (dossierError) console.error("Error creating ascension dossier:", dossierError);
        } catch (e) {
          console.error("Ascension dossier upsert failed:", e);
        }
      }
    } else {
      console.log("School Talents lead — skipping Prepa CRM (contacts/interactions) insertion");
    }


    // Auto-sync School Talents brochure leads to crm_talents table
    if (data.program === "school-talents") {
      console.log("Syncing School Talents lead to crm_talents for:", data.email);

      const normalizedEmail = data.email.toLowerCase().trim();
      const nowIso = new Date().toISOString();

      const { data: existingTalent } = await supabase
        .from("crm_talents")
        .select("id, interactions_count, date_contact")
        .eq("email", normalizedEmail)
        .maybeSingle();

      let natureLead: string | null = null;
      if (data.profil === "parent") natureLead = "Je suis parent";
      else if (data.profil === "eleve") natureLead = "Je suis élève";
      else if (data.profil) natureLead = data.profil;

      if (!existingTalent) {
        const { data: insertedTalent, error: crmError } = await supabase
          .from("crm_talents")
          .insert({
            nom: (data.last_name || '').trim() || null,
            prenom: data.first_name.trim(),
            email: normalizedEmail,
            telephone: data.phone || null,
            source: "Brochure WeiD Talents Site Web",
            nature_lead: natureLead,
            discipline: data.discipline || null,
            quelle_classe: data.classe || null,
            artiste_ou_sportif: data.profil_type || null,
            statut_contact: null,
            qualification: null,
            date_contact: nowIso,
            last_activity_at: nowIso,
            interactions_count: 1,
            commentaires: data.comments || null,
          })
          .select("id")
          .single();

        if (crmError) {
          console.error("Error syncing to crm_talents:", crmError);
        } else if (insertedTalent) {
          console.log("Successfully synced new lead to crm_talents");
          await supabase.from("talent_activity_logs").insert({
            talent_id: insertedTalent.id,
            action_type: "brochure_request",
            description: "Première demande de brochure (School Talents)",
            occurred_at: nowIso,
            metadata: {
              program: data.program,
              form_source: data.form_source || null,
              utm_source: data.utm_source || null,
              comments: data.comments || null,
            },
          });
        }
      } else {
        console.log("Lead exists in crm_talents — marking as reactivated:", existingTalent.id);
        // Fetch full row for merge (last value wins for non-empty incoming fields)
        const { data: existingFull } = await supabase
          .from("crm_talents")
          .select("*")
          .eq("id", existingTalent.id)
          .maybeSingle();
        const merge = (n: any, o: any) => {
          if (n === null || n === undefined) return o;
          if (typeof n === "string" && n.trim() === "") return o;
          return n;
        };
        const { error: updateErr } = await supabase
          .from("crm_talents")
          .update({
            nom: merge((data.last_name || '').trim() || null, existingFull?.nom),
            prenom: merge(data.first_name?.trim() || null, existingFull?.prenom),
            telephone: merge(data.phone || null, existingFull?.telephone),
            nature_lead: merge(natureLead, existingFull?.nature_lead),
            discipline: merge(data.discipline || null, existingFull?.discipline),
            quelle_classe: merge(data.classe || null, existingFull?.quelle_classe),
            artiste_ou_sportif: merge(data.profil_type || null, existingFull?.artiste_ou_sportif),
            commentaires: merge(data.comments || null, existingFull?.commentaires),
            source: merge("Brochure WeiD Talents Site Web", existingFull?.source),
            last_activity_at: nowIso,
            reactivated_at: nowIso,
            interactions_count: (existingTalent.interactions_count ?? 1) + 1,
            updated_at: nowIso,
          })
          .eq("id", existingTalent.id);

        if (updateErr) console.error("Error updating reactivated talent:", updateErr);

        await supabase.from("talent_activity_logs").insert({
          talent_id: existingTalent.id,
          action_type: "brochure_re_request",
          description: "Nouvelle demande de brochure (School Talents)",
          occurred_at: nowIso,
          metadata: {
            program: data.program,
            form_source: data.form_source || null,
            utm_source: data.utm_source || null,
            comments: data.comments || null,
            submission_snapshot: {
              prenom: data.first_name?.trim() || null,
              nom: (data.last_name || '').trim() || null,
              telephone: data.phone || null,
              nature_lead: natureLead,
              discipline: data.discipline || null,
              quelle_classe: data.classe || null,
              artiste_ou_sportif: data.profil_type || null,
              commentaires: data.comments || null,
              commentaire: data.comments || null,
              source: "Brochure WeiD Talents Site Web",
            },
          },
        });
      }

    }

    // For large files (sendAsLink), generate a download URL instead of attaching
    let base64Content: string | null = null;
    let downloadUrl: string | null = null;

    if (brochureInfo.sendAsLink || data.program === "school-talents" || data.program === "prepa-ecg") {
      // Large file: send a download link instead of attachment
      console.log("Large brochure, generating download link for:", brochureInfo.filename);

      // Try to get a signed URL from Supabase Storage first
      const { data: signedUrlData, error: signedUrlError } = await supabase
        .storage
        .from("brochures")
        .createSignedUrl(brochureInfo.filename, 60 * 60 * 24 * 7); // 7 days

      if (signedUrlData?.signedUrl) {
        downloadUrl = signedUrlData.signedUrl;
        console.log("Generated signed URL for brochure download");
      } else {
        // Fallback to public URL on the website
        downloadUrl = `${SITE_BASE_URL}/brochures/${brochureInfo.filename}`;
        console.log("Using public URL fallback for brochure download:", downloadUrl);
      }
    } else {
      // Normal-sized file: download and attach to email
      console.log("Fetching brochure:", brochureInfo.filename);
      let fileData: Blob | null = null;

      const { data: storageData, error: fileError } = await supabase
        .storage
        .from("brochures")
        .download(brochureInfo.filename);

      if (fileError || !storageData) {
        console.warn("Storage download failed, trying public URL fallback:", fileError?.message);
        // Fallback: fetch from the published site's public/brochures/ folder
        const publicUrl = `https://interactive-sparkle-hub.lovable.app/brochures/${brochureInfo.filename}`;
        try {
          const resp = await fetch(publicUrl);
          if (resp.ok) {
            fileData = await resp.blob();
            console.log("Successfully fetched from public URL fallback");
          }
        } catch (fetchErr) {
          console.error("Public URL fallback also failed:", fetchErr);
        }
      } else {
        fileData = storageData;
      }

      if (!fileData) {
        console.error("Error fetching brochure PDF from all sources");
        return new Response(
          JSON.stringify({ error: `Brochure non trouvée: ${brochureInfo.filename}. Veuillez contacter l'administrateur.` }),
          { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      // Convert blob to base64
      const arrayBuffer = await fileData.arrayBuffer();
      const bytes = new Uint8Array(arrayBuffer);
      let binary = "";
      const chunkSize = 0x8000;
      for (let i = 0; i < bytes.length; i += chunkSize) {
        const chunk = bytes.subarray(i, i + chunkSize);
        binary += String.fromCharCode(...chunk);
      }
      base64Content = btoa(binary);
    }

    // Ensure we always have a download URL available for templates that
    // include a "Télécharger la brochure" link (e.g. School Talents).
    if (!downloadUrl) {
      try {
        const { data: signed } = await supabase
          .storage
          .from("brochures")
          .createSignedUrl(brochureInfo.filename, 60 * 60 * 24 * 7); // 7 days
        downloadUrl = signed?.signedUrl || `${SITE_BASE_URL}/brochures/${brochureInfo.filename}`;
      } catch {
        downloadUrl = `${SITE_BASE_URL}/brochures/${brochureInfo.filename}`;
      }
    }

    // Determine template and content
    const isProgrammeOfficiel = brochureInfo.emailType === "programme-officiel";
    const isComparatifSportifs = data.program === "comparatif-sportifs";
    const isSchoolTalents = data.program === "school-talents";
    const isSummerCamp = data.program.startsWith("summer-camp");
    const isAscension = data.program === "ascension-prepa-2a";
    const isPrepaEcg = data.program === "prepa-ecg";

    let templateName: string;
    if (isSummerCamp) {
      templateName = "Téléchargement brochure Summer Camp";
    } else if (isComparatifSportifs) {
      templateName = "Téléchargement comparatif sportifs";
    } else if (isProgrammeOfficiel) {
      templateName = "Téléchargement programme officiel";
    } else if (isSchoolTalents) {
      templateName = "Téléchargement brochure School Talents";
    } else {
      templateName = "Téléchargement brochure";
    }
    
    // Try to get template - check landing page override first
    // (Ascension always uses its own hardcoded content + wrapper, never a DB template)
    let dbTemplate = null;
    if (!isAscension && data.landing_page_slug) {
      console.log("Checking landing page for custom email template:", data.landing_page_slug);
      const { data: lpData } = await supabase
        .from("landing_pages")
        .select("email_template_id")
        .eq("slug", data.landing_page_slug)
        .single();
      
      if (lpData?.email_template_id) {
        const { data: lpTemplate } = await supabase
          .from("email_templates")
          .select("*")
          .eq("id", lpData.email_template_id)
          .single();
        if (lpTemplate) {
          console.log("Using landing page email template:", lpTemplate.name);
          dbTemplate = lpTemplate;
        }
      }
    }
    
    // Fallback to default template by name (skip for Prépa ECG which uses its own branded layout)
    if (!isAscension && !isPrepaEcg && !dbTemplate) {
      dbTemplate = await getEmailTemplate(supabase, templateName);
    }
    
    const filiere = isProgrammeOfficiel
      ? brochureInfo.displayName.replace(/^Programme Officiel\s+/i, '').trim()
      : '';

    const variables = {
      firstName: data.first_name,
      lastName: data.last_name || '',
      civilite: data.civilite || '',
      program: data.program,
      programDisplayName: brochureInfo.displayName,
      filiere,
      downloadUrl: downloadUrl || '',
    };

    let emailSubject: string;
    let emailContent: string;

    if (dbTemplate) {
      emailSubject = replaceVariables(dbTemplate.subject, variables);
      emailContent = replaceVariables(dbTemplate.html_content, variables);
      // For sendAsLink brochures, inject the download button into template content
      if (downloadUrl && !emailContent.includes('{{downloadUrl}}')) {
        emailContent = emailContent.replace(
          '</div>',
          `<div class="cta" style="text-align: center; margin: 30px 0;">
            <a href="${downloadUrl}" class="button" style="background: #ed7e33; color: #1a365d !important; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 14px; display: inline-block; font-family: Georgia, serif;">📥 Télécharger la brochure</a>
          </div></div>`
        );
      }
      emailContent = emailContent.replace(/\{\{downloadUrl\}\}/g, downloadUrl || '');
    } else {
      if (isAscension) {
        emailSubject = "Votre programme Ascension";
        emailContent = `
          <p style="font-family:'Inter',Helvetica,Arial,sans-serif; font-size:16px; line-height:1.65; color:#3a3a3a; margin:0 0 18px;">
            Merci de votre intérêt pour Ascension. Vous trouverez ci-joint le programme détaillé.
          </p>
          <p style="font-family:'Inter',Helvetica,Arial,sans-serif; font-size:16px; line-height:1.65; color:#3a3a3a; margin:0 0 18px;">
            Ascension est le nouveau programme de WeiD&nbsp;: un accompagnement complémentaire, en plus de votre classe préparatoire, pour consolider les éléments de méthode et vous entraîner très régulièrement sur les matières clés &mdash; afin de gagner les points qui vous séparent de l&rsquo;école que vous visez.
          </p>
          <p style="font-family:'Inter',Helvetica,Arial,sans-serif; font-size:16px; line-height:1.65; color:#3a3a3a; margin:0 0 18px;">
            Concrètement&nbsp;: des cours en direct le week-end sur des sujets de concours&nbsp;; des stages en présentiel pour travailler les sujets et un concours blanc&nbsp;; et, pour ne jamais vous laisser seul, des ressources en ligne, un plan de travail et un rendez-vous d&rsquo;étape chaque mois.
          </p>
          <p style="font-family:'Inter',Helvetica,Arial,sans-serif; font-size:16px; line-height:1.65; color:#3a3a3a; margin:0 0 18px;">
            Un premier pas, tout de suite&nbsp;: répondez simplement à cet email en joignant votre <strong style="color:#0e2336;">plan de travail d&rsquo;une semaine</strong> &mdash; les matières, les créneaux, le temps passé (une photo, même manuscrite, suffit). Nous le regardons et nous vous dirons, précisément, ce que nous améliorerions pour aller chercher les points qui vous manquent.
          </p>
          <p style="font-family:'Inter',Helvetica,Arial,sans-serif; font-size:16px; line-height:1.65; color:#3a3a3a; margin:0 0 24px;">
            Vous préférez en parler de vive voix&nbsp;? Nous vous offrons <strong style="color:#0e2336;">un rendez-vous gratuit de 45&nbsp;minutes</strong>&nbsp;: faire le point sur votre année de prépa qui s&rsquo;achève, et voir ensemble comment aborder au mieux les concours.
          </p>
          <!-- Entretien card : RDV avec Bénédicte (lemcal) -->
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:8px 0 30px; background:#0e2336; border-radius:14px;">
            <tr>
              <td style="padding:22px 24px;" valign="middle">
                <table width="100%" cellpadding="0" cellspacing="0" border="0">
                  <tr>
                    <td width="72" valign="middle" style="padding-right:16px;">
                      <img src="https://weid.education/__l5e/assets-v1/0268f290-ee52-4721-a909-5d177745e672/benedicte-ourbak.jpg" alt="Bénédicte Ourbak" width="60" height="60" style="display:block; width:60px; height:60px; border-radius:50%; object-fit:cover; border:2px solid #e77e23;" />
                    </td>
                    <td valign="middle" style="font-family:'Inter',Helvetica,Arial,sans-serif; color:#ffffff;">
                      <div style="font-family:'Playfair Display',Georgia,serif; font-size:16px; font-weight:600; color:#ffffff;">Bénédicte Ourbak</div>
                      <div style="font-family:'Inter',Helvetica,Arial,sans-serif; font-size:12px; color:#b9c2cd; margin-top:3px;">Responsable du programme Ascension</div>
                      <div style="font-family:'Inter',Helvetica,Arial,sans-serif; font-size:12px; color:#b9c2cd; margin-top:2px;">benedicte.ourbak@weid.one</div>
                    </td>
                    <td align="right" valign="middle">
                      <a href="https://app.lemcal.com/@benedicteourbak-weid/entretien-weid-ascen" style="display:inline-block; background:#e77e23; color:#0e2336 !important; padding:11px 20px; text-decoration:none; border-radius:999px; font-weight:600; font-size:13px; font-family:'Inter',Helvetica,Arial,sans-serif; white-space:nowrap;">Prendre rendez-vous &rarr;</a>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
          </table>
        `;
      } else if (isSummerCamp) {
        emailSubject = `Votre brochure WeiD - ${brochureInfo.displayName}`;
        emailContent = `
          <div class="content">
            <p>Merci de l'intérêt que vous portez au <strong>${brochureInfo.displayName}</strong> de WeiD !</p>
            <p>Cliquez sur le bouton ci-dessous pour télécharger votre brochure :</p>
          </div>
          <div class="cta" style="text-align: center; margin: 30px 0;">
            <a href="${downloadUrl}" class="button" style="background: #ed7e33; color: #1a365d !important; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 16px; display: inline-block; font-family: Georgia, serif;">📥 Télécharger la brochure</a>
          </div>
          <div class="content">
            <p>Vous y découvrirez tous les détails de notre programme estival :</p>
            <ul>
              <li>Le programme pédagogique et les activités</li>
              <li>L'encadrement et les intervenants</li>
              <li>Les informations pratiques et tarifs</li>
              <li>Le calendrier et les modalités d'inscription</li>
            </ul>
          </div>
          <div class="cta">
            <a href="https://weid.education/summer-camp" class="button">Découvrir le Summer Camp</a>
            <a href="https://calendly.com/simon-chaussende/rdv" class="button" style="margin-left: 12px; background: #1a1a2e; color: #ffffff !important;">Prendre RDV</a>
          </div>
          <p>N'hésitez pas à nous contacter pour toute question.</p>
        `;
      } else if (isComparatifSportifs) {
        emailSubject = "Votre guide : Formations post-bac pour sportifs de haut niveau";
        emailContent = FALLBACK_COMPARATIF_SPORTIFS_CONTENT;
      } else if (isProgrammeOfficiel) {
        emailSubject = `Votre Programme Officiel ${filiere} - WeiD`;
        emailContent = FALLBACK_PROGRAMME_CONTENT;
      } else if (isSchoolTalents) {
        emailSubject = `Votre brochure WeiD School Talents`;
        const profilType = (data.profil_type || '').toLowerCase();
        if (profilType === 'sportif' || profilType === 'artiste') {
          emailContent = buildSchoolTalentsProfileContent(profilType);
        } else {
          emailContent = FALLBACK_SCHOOL_TALENTS_BROCHURE_CONTENT;
        }
      } else if (isPrepaEcg) {
        emailSubject = "Votre brochure WeiD Prépa ECG";
        // Fetch next JPO date for Prépa
        let jpoDateText = "Prochaines dates à venir";
        try {
          const today = new Date();
          const todayIso = today.toISOString().slice(0, 10);
          const max = new Date(today.getTime() + 180 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
          const { data: nextJpo } = await supabase
            .from("jpo_dates")
            .select("date_evenement, heure_debut, heure_fin")
            .eq("event_type", "jpo")
            .eq("is_active", true)
            .in("program", ["prepa", "tous"])
            .gt("date_evenement", todayIso)
            .lte("date_evenement", max)
            .order("date_evenement", { ascending: true })
            .limit(1)
            .maybeSingle();
          if (nextJpo?.date_evenement) {
            const d = new Date(nextJpo.date_evenement + "T00:00:00");
            const dateLabel = d.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
            const trim = (h?: string | null) => (h ? h.replace(/:00$/, '').replace(':', 'h') : '');
            const t1 = trim(nextJpo.heure_debut);
            const t2 = trim(nextJpo.heure_fin);
            const timeLabel = t1 && t2 ? ` de ${t1} à ${t2}` : t1 ? ` à ${t1}` : '';
            jpoDateText = `Prochaine date : ${dateLabel}${timeLabel}`;
          }
        } catch (e) {
          console.error("Error fetching next Prépa JPO:", e);
        }
        emailContent = `
          <p style="font-family:Georgia,serif;color:#2a2a2a;font-size:15px;line-height:1.6;margin:0 0 14px;">Madame, Monsieur,</p>
          <p style="font-family:Georgia,serif;color:#2a2a2a;font-size:15px;line-height:1.6;margin:0 0 14px;">Nous vous remercions de l'intérêt que vous portez à WeiD et à notre programme <strong>Prépa ECG</strong>.</p>
          <p style="font-family:Georgia,serif;color:#2a2a2a;font-size:15px;line-height:1.6;margin:0 0 10px;">Notre brochure ci-jointe vous permettra de découvrir :</p>
          <ul style="font-family:Georgia,serif;color:#2a2a2a;font-size:15px;line-height:1.8;margin:0 0 20px;padding-left:22px;">
            <li>Nos engagements pédagogiques</li>
            <li>Les résultats de nos étudiants</li>
            <li>L'environnement d'études privilégié de notre campus</li>
            <li>Les témoignages de nos anciens élèves</li>
          </ul>
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:24px 0 28px;">
            <tr>
              <td align="center">
                <a href="${downloadUrl}" style="background:#ed7e33;color:#1a365d !important;padding:14px 36px;text-decoration:none;border-radius:8px;font-weight:normal;font-size:15px;display:inline-block;font-family:Georgia,serif;">Télécharger la brochure &rarr;</a>
              </td>
            </tr>
          </table>
          <div style="border-top:1px solid #e5e1d8;margin:28px 0 20px;"></div>
          <p style="font-family:Georgia,serif;color:#1a1a2e;font-size:13px;font-weight:bold;letter-spacing:0.18em;margin:0 0 18px;">REJOIGNEZ NOUS</p>
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 16px;">
            <tr>
              <td valign="top" style="font-family:Georgia,serif;">
                <div style="color:#ed7e33;font-size:14px;font-weight:bold;letter-spacing:0.08em;margin-bottom:4px;">JOURNÉE PORTES OUVERTES</div>
                <div style="color:#2a2a2a;font-size:14px;">${jpoDateText}</div>
              </td>
              <td valign="top" align="right" style="font-family:Georgia,serif;white-space:nowrap;padding-left:12px;">
                <a href="https://weid.education/portes-ouvertes?program=prepa-ecg#formulaire-inscription" style="color:#1a1a2e;font-size:14px;text-decoration:underline;">S'inscrire &rarr;</a>
              </td>
            </tr>
          </table>
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin:0 0 8px;">
            <tr>
              <td valign="top" style="font-family:Georgia,serif;">
                <div style="color:#ed7e33;font-size:14px;font-weight:bold;letter-spacing:0.08em;margin-bottom:4px;">CANDIDATER À WEID</div>
                <div style="color:#2a2a2a;font-size:14px;">Une candidature 100% gratuite</div>
              </td>
              <td valign="top" align="right" style="font-family:Georgia,serif;white-space:nowrap;padding-left:12px;">
                <a href="https://weid.education/candidature?program=prepa-ecg" style="color:#1a1a2e;font-size:14px;text-decoration:underline;">S'inscrire &rarr;</a>
              </td>
            </tr>
          </table>
        `;
      } else {
        emailSubject = `Votre brochure WeiD - ${brochureInfo.displayName}`;
        emailContent = FALLBACK_PREPA_BROCHURE_CONTENT;
      }
      // Inject dynamic next JPO + webinaire info for School Talents content
      if (isSchoolTalents) {
        let jpoText = "Nous organisons régulièrement des JPO sur notre campus à Paris";
        let jpoCta = "Voir les prochaines dates";
        let webinarText = "Prochaines dates à venir — inscrivez-vous pour être informé";
        try {
          const today = new Date();
          const todayIso = today.toISOString().slice(0, 10);
          const max = new Date(today.getTime() + 120 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
          const fmt = (iso: string, h1?: string | null, h2?: string | null) => {
            const d = new Date(iso + "T00:00:00");
            const dateLabel = d.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
            const trim = (h?: string | null) => (h ? h.replace(/:00$/, '').replace(':', 'h') : '');
            const t1 = trim(h1);
            const t2 = trim(h2);
            const timeLabel = t1 && t2 ? ` de ${t1} à ${t2}` : t1 ? ` à ${t1}` : '';
            return `Prochaine date&nbsp;: ${dateLabel}${timeLabel}`;
          };
          const { data: nextJpo } = await supabase
            .from("jpo_dates")
            .select("date_evenement, heure_debut, heure_fin")
            .eq("event_type", "jpo")
            .eq("is_active", true)
            .in("program", ["school-talents", "tous"])
            .gt("date_evenement", todayIso)
            .lte("date_evenement", max)
            .order("date_evenement", { ascending: true })
            .limit(1)
            .maybeSingle();
          if (nextJpo?.date_evenement) {
            jpoText = fmt(nextJpo.date_evenement, nextJpo.heure_debut, nextJpo.heure_fin);
            jpoCta = "Je m'inscris";
          }
          const { data: nextOnline } = await supabase
            .from("jpo_dates")
            .select("date_evenement, heure_debut, heure_fin, event_type")
            .in("event_type", ["webinaire", "reunion_info"])
            .eq("is_active", true)
            .eq("program", "school-talents")
            .gt("date_evenement", todayIso)
            .lte("date_evenement", max)
            .order("date_evenement", { ascending: true })
            .limit(1)
            .maybeSingle();
          if (nextOnline?.date_evenement) {
            webinarText = fmt(nextOnline.date_evenement, nextOnline.heure_debut, nextOnline.heure_fin);
          }
        } catch (e) {
          console.error("Error fetching next JPO/webinar date:", e);
        }
        emailContent = emailContent
          .replace(/\{\{jpoText\}\}/g, jpoText)
          .replace(/\{\{jpoCta\}\}/g, jpoCta)
          .replace(/\{\{webinarText\}\}/g, webinarText);
      }
      emailContent = replaceVariables(emailContent, variables);
    }

    emailContent = normalizeEmailLinks(emailContent);

    // Build full email HTML - Ascension uses its own branded wrapper;
    // School Talents (with profil_type) uses its own branded wrapper too.
    const stProfilType = (data.profil_type || '').toLowerCase();
    const useSchoolTalentsWrapper = isSchoolTalents && (stProfilType === 'sportif' || stProfilType === 'artiste');
    const usePrepaEcgWrapper = isPrepaEcg && !dbTemplate;
    const emailHtml = isAscension
      ? getAscensionEmailWrapper(emailContent, data.first_name, data.civilite, data.last_name || '')
      : useSchoolTalentsWrapper
        ? getSchoolTalentsEmailWrapper(emailContent, stProfilType as 'sportif' | 'artiste')
        : usePrepaEcgWrapper
          ? getPrepaEcgEmailWrapper(emailContent)
          : getEmailWrapper(emailContent, isSchoolTalents ? '' : data.first_name, isSchoolTalents ? '' : data.civilite, isSchoolTalents ? '' : (data.last_name || ''));

    // Send email (with attachment for small files, link-only for large files)
    console.log("Sending email to:", data.email, brochureInfo.sendAsLink ? "(link mode)" : "(attachment mode)");
    const emailPayload: any = {
      from: isAscension
        ? "Bénédicte Ourbak · Ascension <benedicte.ourbak@weid.education>"
        : "WeiD <contact@weid.education>",
      to: [data.email],
      subject: emailSubject,
      html: emailHtml,
    };

    // Ascension replies go to Bénédicte's weid.one inbox (no domain verification needed for reply-to)
    if (isAscension) {
      emailPayload.reply_to = "benedicte.ourbak@weid.one";
    }

    if (base64Content) {
      emailPayload.attachments = [
        {
          filename: brochureInfo.filename,
          content: base64Content,
        },
      ];
    }

    const emailResponse = await resend.emails.send(emailPayload);

    console.log("Email sent successfully:", emailResponse);

    // Send Slack notification (best effort - auto-routes to correct channel)
    // Build Slack details with WST-specific fields
    const slackDetails: Record<string, string> = {
      'Téléphone': data.phone || 'Non renseigné',
      'Source': data.utm_source || 'Direct',
      'Profil': data.profil || 'Non spécifié',
    };
    if (data.user_type) {
      const userTypeLabel = data.user_type === 'parent' ? '👨‍👩‍👧 Parent' : data.user_type === 'etudiant' ? '🎓 Étudiant' : '📋 Autre';
      slackDetails['Statut'] = userTypeLabel;
    }
    if (data.student_level) {
      const levelMap: Record<string, string> = { seconde: 'Seconde', premiere: 'Première', terminale: 'Terminale', superieur: 'Études supérieures', autre: 'Autre' };
      slackDetails["Niveau d'études"] = levelMap[data.student_level] || data.student_level;
    }
    if (data.profil_type) {
      slackDetails['Type'] = data.profil_type === 'sportif' ? '⚽ Sportif' : '🎨 Artiste';
    }
    if (data.discipline) {
      slackDetails['Discipline'] = data.discipline;
    }
    if (data.classe) {
      slackDetails['Classe'] = data.classe;
    }
    slackDetails['Commentaires'] = data.comments || 'Aucun';

    // Leads issus de la LP cube / 5-2 : on les flague comme candidats Khûbe/5-2
    // (distincts des candidats de terminale) et on les route vers le canal "leads général".
    const isCubeLead =
      data.form_source === 'landing_page_weid-cube' || data.landing_page_slug === 'weid-cube';
    if (isCubeLead) {
      slackDetails['Type de candidat'] =
        data.program === 'prepa-ecg'
          ? '🎯 Candidat Cube (prépa ECG)'
          : data.program === 'prepa-scientifique'
          ? '🎯 Candidat 5/2 (prépa scientifique)'
          : '🎯 Candidat Cube / 5-2';
      slackDetails['Origine'] = 'Landing page Cube / 5-2';
    }

    sendSlackNotification({
      leadType: 'brochure',
      contactName: `${data.first_name} ${data.last_name || ''}`.trim(),
      email: data.email,
      // program: undefined → route vers SLACK_WEBHOOK_GENERAL (canal "leads général")
      program: isCubeLead ? undefined : data.program,
      details: slackDetails,
    }).catch(err => console.error("Slack notification error:", err));

    // Record email event (skip when no Prepa CRM contact, e.g. School Talents)
    let emailEvent: { id: string } | null = null;
    if (contactId) {
      const { data: ee, error: emailEventError } = await supabase
        .from("email_events")
        .insert({
          contact_id: contactId,
          email_type: "brochure",
          program: data.program,
          subject: emailSubject,
          recipient_email: data.email,
          resend_email_id: emailResponse.data?.id || null,
          status: "sent",
          sent_at: new Date().toISOString(),
        })
        .select("id")
        .single();

      if (emailEventError) {
        console.error("Error recording email event:", emailEventError);
      }
      emailEvent = ee;
    }

    // Start active workflow for brochure trigger
    try {
      if (!contactId) throw new Error("__skip_workflow__");
      let activeWorkflow = null;
      
      const { data: specificWorkflow } = await supabase
        .from("email_workflows")
        .select("id")
        .eq("trigger_type", "brochure")
        .eq("trigger_program", data.program)
        .eq("is_active", true)
        .single();
      
      if (specificWorkflow) {
        activeWorkflow = specificWorkflow;
        console.log("Found specific workflow for program:", data.program);
      } else {
        const { data: genericWorkflow } = await supabase
          .from("email_workflows")
          .select("id")
          .eq("trigger_type", "brochure")
          .is("trigger_program", null)
          .eq("is_active", true)
          .single();
        
        if (genericWorkflow) {
          activeWorkflow = genericWorkflow;
          console.log("Found generic brochure workflow");
        }
      }

      if (activeWorkflow) {
        const { data: triggerNode } = await supabase
          .from("email_workflow_nodes")
          .select("id")
          .eq("workflow_id", activeWorkflow.id)
          .eq("node_type", "trigger")
          .single();

        if (triggerNode) {
          const { data: execution, error: execError } = await supabase
            .from("email_workflow_executions")
            .insert({
              workflow_id: activeWorkflow.id,
              contact_id: contactId,
              current_node_id: triggerNode.id,
              status: "running",
              context: {
                trigger_type: "brochure",
                program: data.program,
                email_event_id: emailEvent?.id || null,
                contact_email: data.email,
                contact_name: `${data.first_name} ${data.last_name || ''}`.trim(),
              },
            })
            .select("id")
            .single();

          if (execError) {
            console.error("Error creating workflow execution:", execError);
          } else if (execution) {
            console.log("Workflow execution created:", execution.id);
            
            const executeUrl = `${supabaseUrl}/functions/v1/execute-workflow-step`;
            fetch(executeUrl, {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${supabaseServiceKey}`,
              },
              body: JSON.stringify({ execution_id: execution.id }),
            }).catch(err => console.error("Error calling execute-workflow-step:", err));
          }
        }
      }
    } catch (workflowError: any) {
      if (workflowError?.message !== "__skip_workflow__") {
        console.error("Error starting workflow:", workflowError);
      }
    }

    // Generate a signed URL so the client can download the PDF immediately in-browser.
    // We pass { download: filename } so Supabase serves with Content-Disposition: attachment,
    // which lets the browser save the file directly instead of opening it in a viewer
    // (Chrome may otherwise block the navigation as an "automatic download").
    let pdfUrl: string | null = null;
    try {
      const { data: signed } = await supabase
        .storage
        .from("brochures")
        .createSignedUrl(brochureInfo.filename, 60 * 60 * 24, { download: brochureInfo.filename }); // 24h
      if (signed?.signedUrl) {
        pdfUrl = signed.signedUrl;
      } else {
        pdfUrl = `${SITE_BASE_URL}/brochures/${brochureInfo.filename}`;
      }
    } catch (e) {
      console.warn("Could not generate signed URL for inline PDF preview:", e);
      pdfUrl = `${SITE_BASE_URL}/brochures/${brochureInfo.filename}`;
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: "Brochure envoyée avec succès",
        contact_id: contactId,
        email_id: emailResponse.data?.id,
        pdf_url: pdfUrl,
      }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error: any) {
    console.error("Error in send-brochure function:", error);
    return new Response(
      JSON.stringify({ error: error.message || "Erreur interne du serveur" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
};

serve(handler);