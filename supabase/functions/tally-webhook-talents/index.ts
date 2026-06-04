import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { logWebhookReceived, markWebhookProcessed, markWebhookFailed } from "../_shared/webhook-log.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const SITE_URL = "https://weid.education";
const META_SOURCES = ["ig", "fb", "instagram_feed", "facebook_mobile_feed"];

function isMetaSource(source: string | null | undefined): boolean {
  if (!source) return false;
  const s = source.toLowerCase().trim();
  if (META_SOURCES.includes(s)) return true;
  return s.includes("meta") || s.includes("facebook") || s.includes("instagram");
}

async function hmacToken(contactId: string, secret: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw", new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" }, false, ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(contactId));
  return Array.from(new Uint8Array(sig)).map(b => b.toString(16).padStart(2, "0")).join("").slice(0, 32);
}

function buildWelcomeEmailHtml(firstName: string, brochureUrl: string): string {
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head>
<body style="margin:0;padding:0;background:#f8f7f4;font-family:Georgia,serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f8f7f4;padding:40px 20px;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;">
        <tr><td align="center" style="padding-bottom:32px;">
          <h1 style="color:#1a1a2e;font-size:28px;margin:0;font-family:Georgia,serif;">WeiD</h1>
        </td></tr>
        <tr><td style="background:#ffffff;border-radius:12px;padding:40px;box-shadow:0 4px 20px rgba(0,0,0,0.08);">
          <h2 style="color:#1a1a2e;font-size:22px;margin:0 0 20px 0;font-family:Georgia,serif;">Bonjour ${firstName},</h2>
          <p style="color:#333;font-size:16px;line-height:1.6;margin:0 0 16px 0;font-family:Georgia,serif;">
            Merci de l'intérêt que vous portez à <strong>WeiD School Talents</strong> suite à notre annonce sur Facebook / Instagram.
          </p>
          <p style="color:#333;font-size:16px;line-height:1.6;margin:0 0 16px 0;font-family:Georgia,serif;">
            WeiD School Talents est le premier Bachelor parisien dédié aux sportifs de haut niveau et aux artistes qui souhaitent poursuivre leurs études supérieures sans renoncer à leur passion. Nous proposons un cursus aménagé sur 4 ans, conçu autour d'un équilibre exigeant entre ambition académique et pratique intensive.
          </p>
          <p style="color:#333;font-size:16px;line-height:1.6;margin:0 0 24px 0;font-family:Georgia,serif;">
            Si vous souhaitez découvrir notre programme en détail, vous pouvez télécharger notre brochure complète&nbsp;:
          </p>
          <div style="text-align:center;margin:32px 0;">
            <a href="${brochureUrl}" style="background:linear-gradient(135deg,#c9a227 0%,#d4af37 100%);color:#1a365d!important;padding:14px 28px;text-decoration:none;border-radius:8px;font-weight:600;font-size:14px;display:inline-block;font-family:Georgia,serif;">Recevoir la brochure complète</a>
          </div>
          <p style="color:#333;font-size:16px;line-height:1.6;margin:24px 0 16px 0;font-family:Georgia,serif;">
            Vous pouvez également consulter directement notre site&nbsp;:
            <a href="${SITE_URL}/formations/weid-school-talents" style="color:#b8860b;">weid.education/formations/weid-school-talents</a>
          </p>
          <p style="color:#333;font-size:16px;line-height:1.6;margin:24px 0 0 0;font-family:Georgia,serif;">À très bientôt,</p>
          <p style="color:#333;font-size:16px;line-height:1.6;margin:0;font-family:Georgia,serif;"><strong>L'équipe WeiD</strong></p>
        </td></tr>
        <tr><td align="center" style="padding:20px;color:#666;font-size:13px;font-family:Georgia,serif;">
          Des questions ? <a href="mailto:contact@weid.one" style="color:#b8860b;">contact@weid.one</a><br>
          <span style="color:#999;font-size:12px;">© ${new Date().getFullYear()} WeiD — 67 avenue Raymond Poincaré, 75016 Paris</span>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );

  let rawBody: unknown = null;
  let logId: string | null = null;
  try {
    rawBody = await req.json();
    const payload: any = rawBody;
    const logged = await logWebhookReceived(
      supabase,
      "tally",
      payload?.eventType ?? null,
      req,
      payload,
    );
    logId = logged.id;
    console.log("Tally webhook received:", JSON.stringify(payload).slice(0, 2000));

    if (payload.eventType !== "FORM_RESPONSE") {
      return new Response(JSON.stringify({ ok: true, skipped: true }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const fields = payload.data?.fields || [];

    const getField = (label: string): string | null => {
    const parseFieldValue = (field: any): string | null => {
      if (!field || field.value === null || field.value === undefined) return null;
      if (field.options && Array.isArray(field.options)) {
        if (Array.isArray(field.value)) {
          const out = field.value.map((v: any) => {
            if (typeof v === "string") {
              const opt = field.options.find((o: any) => o.id === v);
              return opt?.text || v;
            }
            return v?.label || v?.text || String(v);
          }).join(", ");
          return out || null;
        }
        if (typeof field.value === "string") {
          const opt = field.options.find((o: any) => o.id === field.value);
          if (opt) return opt.text;
        }
      }
      if (typeof field.value === "object") {
        if (Array.isArray(field.value)) {
          const out = field.value.map((v: any) => v.label || v.text || v).join(", ");
          return out || null;
        }
        return field.value.label || field.value.text || JSON.stringify(field.value);
      }
      const s = String(field.value);
      return s.trim() === "" ? null : s;
    };

    const getField = (label: string): string | null => {
      // Return first field whose label contains the substring AND whose parsed value is non-null
      for (const f of fields) {
        if (!f.label?.toLowerCase().includes(label.toLowerCase())) continue;
        const v = parseFieldValue(f);
        if (v !== null) return v;
      }
      return null;
    };


    const getFieldExact = (label: string): string | null => {
      const field = fields.find((f: any) => f.label?.trim().toLowerCase() === label.trim().toLowerCase());
      if (!field || field.value === null || field.value === undefined) return null;
      if (field.options && Array.isArray(field.options)) {
        if (Array.isArray(field.value)) {
          return field.value.map((v: any) => {
            if (typeof v === "string") {
              const opt = field.options.find((o: any) => o.id === v);
              return opt?.text || v;
            }
            return v?.label || v?.text || String(v);
          }).join(", ");
        }
        if (typeof field.value === "string") {
          const opt = field.options.find((o: any) => o.id === field.value);
          if (opt) return opt.text;
        }
      }
      if (typeof field.value === "object") {
        if (Array.isArray(field.value)) return field.value.map((v: any) => v.label || v.text || v).join(", ");
        return field.value.label || field.value.text || JSON.stringify(field.value);
      }
      return String(field.value);
    };

    // Métadonnées Meta + UTM (si présentes dans le payload Tally / relais Zapier)
    const metaMeta = {
      meta_campaign_id: getField("campaign_id") || getField("campaignid") || payload.data?.campaign_id || null,
      meta_campaign_name: getField("campaign_name") || getField("campaignname") || payload.data?.campaign_name || null,
      meta_adset_id: getField("adset_id") || payload.data?.adset_id || null,
      meta_adset_name: getField("adset_name") || payload.data?.adset_name || null,
      meta_ad_id: getField("ad_id") || payload.data?.ad_id || null,
      meta_ad_name: getField("ad_name") || payload.data?.ad_name || null,
      meta_form_id: getField("form_id") || payload.data?.form_id || null,
      meta_lead_id: getField("lead_id") || payload.data?.lead_id || null,
      meta_submission_date: getField("created_time") || getField("submission_date") || null,
      meta_placement: getField("placement") || null,
      utm_source: getField("utm_source") || null,
      utm_medium: getField("utm_medium") || null,
      utm_campaign: getField("utm_campaign") || null,
      utm_content: getField("utm_content") || null,
    };

    const talent = {
      prenom: getFieldExact("Prénom") || getFieldExact("Prenom") || getFieldExact("Contact") || getFieldExact("First name") || getField("prénom") || getField("prenom") || getField("first name") || getField("firstName"),
      nom: getFieldExact("Nom") || getField("nom") || getField("last name"),
      email: getFieldExact("Adresse mail") || getField("email") || getField("mail"),
      telephone: getFieldExact("Téléphone") || getField("téléphone") || getField("phone"),
      discipline: getFieldExact("Discipline") || getFieldExact("Discipline pratiquée") || getFieldExact("Quelle est votre discipline ?"),
      artiste_ou_sportif: getFieldExact("Artiste/Sportif") || getFieldExact("Quel est votre profil ?") || getField("artiste"),
      source: getField("source") || "Tally",
      nature_lead: getFieldExact("Sélectionnez votre profil") || getField("nature"),
      niveau_etudes: getFieldExact("Niveau d'études") || getField("niveau"),
      quelle_classe: getFieldExact("En quelle classe êtes-vous ?") || getFieldExact("En quelle classe est votre enfant ?") || getField("classe"),
      commentaire: getField("avez-vous des commentaires") || getField("commentaire") || getField("message") || getField("précisions"),
      statut_contact: null,
      qualification: null,
      ...metaMeta,
    };

    console.log("Mapped talent:", JSON.stringify({ ...talent, ...metaMeta }));

    const nowIso = new Date().toISOString();
    const normalizedTalentEmail = (talent.email || "").toLowerCase().trim();

    // Dedup by email: if a talent already exists, update + log "Nouvelle demande" instead of inserting a duplicate row
    let insertedTalent: any = null;
    if (normalizedTalentEmail) {
      const { data: existing } = await supabase
        .from("crm_talents")
        .select("id, interactions_count")
        .eq("email", normalizedTalentEmail)
        .maybeSingle();
      if (existing) {
        // Snapshot of full existing row for history
        const { data: existingFull } = await supabase
          .from("crm_talents")
          .select("*")
          .eq("id", existing.id)
          .maybeSingle();

        // Merge: overwrite with new values when non-empty/non-null
        const mergeField = (n: any, o: any) => {
          if (n === null || n === undefined) return o;
          if (typeof n === "string" && n.trim() === "") return o;
          return n;
        };
        const updatePayload: Record<string, any> = {
          prenom: mergeField(talent.prenom, existingFull?.prenom),
          nom: mergeField(talent.nom, existingFull?.nom),
          telephone: mergeField(talent.telephone, existingFull?.telephone),
          discipline: mergeField(talent.discipline, existingFull?.discipline),
          artiste_ou_sportif: mergeField(talent.artiste_ou_sportif, existingFull?.artiste_ou_sportif),
          nature_lead: mergeField(talent.nature_lead, existingFull?.nature_lead),
          niveau_etudes: mergeField(talent.niveau_etudes, existingFull?.niveau_etudes),
          quelle_classe: mergeField(talent.quelle_classe, existingFull?.quelle_classe),
          commentaire: mergeField(talent.commentaire, existingFull?.commentaire),
          source: mergeField(talent.source, existingFull?.source),
          // Meta/UTM: only overwrite if new value provided
          meta_campaign_id: mergeField(metaMeta.meta_campaign_id, existingFull?.meta_campaign_id),
          meta_campaign_name: mergeField(metaMeta.meta_campaign_name, existingFull?.meta_campaign_name),
          meta_adset_id: mergeField(metaMeta.meta_adset_id, existingFull?.meta_adset_id),
          meta_adset_name: mergeField(metaMeta.meta_adset_name, existingFull?.meta_adset_name),
          meta_ad_id: mergeField(metaMeta.meta_ad_id, existingFull?.meta_ad_id),
          meta_ad_name: mergeField(metaMeta.meta_ad_name, existingFull?.meta_ad_name),
          meta_form_id: mergeField(metaMeta.meta_form_id, existingFull?.meta_form_id),
          meta_lead_id: mergeField(metaMeta.meta_lead_id, existingFull?.meta_lead_id),
          meta_placement: mergeField(metaMeta.meta_placement, existingFull?.meta_placement),
          meta_submission_date: mergeField(metaMeta.meta_submission_date, existingFull?.meta_submission_date),
          utm_source: mergeField(metaMeta.utm_source, existingFull?.utm_source),
          utm_medium: mergeField(metaMeta.utm_medium, existingFull?.utm_medium),
          utm_campaign: mergeField(metaMeta.utm_campaign, existingFull?.utm_campaign),
          utm_content: mergeField(metaMeta.utm_content, existingFull?.utm_content),
          last_activity_at: nowIso,
          reactivated_at: nowIso,
          interactions_count: (existing.interactions_count ?? 1) + 1,
          updated_at: nowIso,
        };

        const { error: updErr } = await supabase
          .from("crm_talents")
          .update(updatePayload)
          .eq("id", existing.id);
        if (updErr) console.error("Reactivate existing talent error:", updErr);

        // Build snapshots: previous values (before this submission) + new values (this submission)
        const previousSnapshot = existingFull ? {
          prenom: existingFull.prenom,
          nom: existingFull.nom,
          telephone: existingFull.telephone,
          discipline: existingFull.discipline,
          artiste_ou_sportif: existingFull.artiste_ou_sportif,
          nature_lead: existingFull.nature_lead,
          niveau_etudes: existingFull.niveau_etudes,
          quelle_classe: existingFull.quelle_classe,
          commentaire: existingFull.commentaire,
          source: existingFull.source,
        } : null;
        const newSnapshot = {
          prenom: talent.prenom,
          nom: talent.nom,
          telephone: talent.telephone,
          discipline: talent.discipline,
          artiste_ou_sportif: talent.artiste_ou_sportif,
          nature_lead: talent.nature_lead,
          niveau_etudes: talent.niveau_etudes,
          quelle_classe: talent.quelle_classe,
          commentaire: talent.commentaire,
          source: talent.source,
        };

        await supabase.from("talent_activity_logs").insert({
          talent_id: existing.id,
          action_type: "brochure_re_request",
          description: `Nouvelle demande via ${talent.source || "Tally"}`,
          occurred_at: nowIso,
          metadata: {
            source: talent.source,
            ...metaMeta,
            submission_snapshot: newSnapshot,
            previous_snapshot: previousSnapshot,
          },
        });
        insertedTalent = { id: existing.id };
      }
    }

    if (!insertedTalent) {
      const { data, error } = await supabase
        .from("crm_talents")
        .insert({ ...talent, email: normalizedTalentEmail || talent.email, last_activity_at: nowIso, interactions_count: 1 })
        .select()
        .single();
      if (error) {
        console.error("Insert crm_talents error:", error);
        await markWebhookFailed(supabase, logId, "tally", `crm_talents insert: ${error.message}`);
        return new Response(JSON.stringify({ error: error.message }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      insertedTalent = data;
      await supabase.from("talent_activity_logs").insert({
        talent_id: insertedTalent.id,
        action_type: "brochure_request",
        description: `Première demande via ${talent.source || "Tally"}`,
        occurred_at: nowIso,
        metadata: { source: talent.source, ...metaMeta },
      });
    }

    console.log("Talent processed:", insertedTalent.id);

    // ===== Traitement spécifique leads Meta =====
    const isMeta = isMetaSource(talent.source);
    if (isMeta && talent.email) {
      try {
        const email = talent.email.toLowerCase().trim();
        const firstName = (talent.prenom || "").trim() || "Bonjour";
        const lastName = (talent.nom || "").trim();

        // 1) Upsert contact
        const { data: existingContact } = await supabase
          .from("contacts")
          .select("id")
          .eq("email", email)
          .maybeSingle();

        let contactId: string;
        if (existingContact) {
          contactId = existingContact.id;
          await supabase.from("contacts").update({
            first_name: firstName || undefined,
            last_name: lastName || undefined,
            phone: talent.telephone || undefined,
            meta_campaign_id: metaMeta.meta_campaign_id || undefined,
            meta_campaign_name: metaMeta.meta_campaign_name || undefined,
            meta_adset_id: metaMeta.meta_adset_id || undefined,
            meta_adset_name: metaMeta.meta_adset_name || undefined,
            meta_ad_id: metaMeta.meta_ad_id || undefined,
            meta_ad_name: metaMeta.meta_ad_name || undefined,
            meta_form_id: metaMeta.meta_form_id || undefined,
            meta_lead_id: metaMeta.meta_lead_id || undefined,
            meta_placement: metaMeta.meta_placement || talent.source || undefined,
            utm_source: metaMeta.utm_source || talent.source || undefined,
            utm_medium: metaMeta.utm_medium || "paid_social",
            utm_campaign: metaMeta.utm_campaign || undefined,
            utm_content: metaMeta.utm_content || undefined,
          }).eq("id", contactId);
        } else {
          const { data: newContact, error: cErr } = await supabase
            .from("contacts")
            .insert({
              first_name: firstName,
              last_name: lastName,
              email,
              phone: talent.telephone || null,
              source: talent.source,
              status: "new",
              first_interaction_at: new Date().toISOString(),
              meta_campaign_id: metaMeta.meta_campaign_id,
              meta_campaign_name: metaMeta.meta_campaign_name,
              meta_adset_id: metaMeta.meta_adset_id,
              meta_adset_name: metaMeta.meta_adset_name,
              meta_ad_id: metaMeta.meta_ad_id,
              meta_ad_name: metaMeta.meta_ad_name,
              meta_form_id: metaMeta.meta_form_id,
              meta_lead_id: metaMeta.meta_lead_id,
              meta_placement: metaMeta.meta_placement || talent.source,
              utm_source: metaMeta.utm_source || talent.source,
              utm_medium: metaMeta.utm_medium || "paid_social",
              utm_campaign: metaMeta.utm_campaign,
              utm_content: metaMeta.utm_content,
            })
            .select("id")
            .single();
          if (cErr || !newContact) throw new Error(`contact insert: ${cErr?.message}`);
          contactId = newContact.id;
        }

        // Lien crm_talents -> contact
        await supabase.from("crm_talents").update({ contact_id: contactId }).eq("id", insertedTalent.id);

        // 2) Log "Lead Meta reçu" dans contact_activity_logs
        await supabase.from("contact_activity_logs").insert({
          contact_id: contactId,
          action_type: "lead_meta_recu",
          new_value: `Lead Meta reçu via ${talent.source}${metaMeta.meta_campaign_name ? ` — campagne « ${metaMeta.meta_campaign_name} »` : ""}`,
          notes: metaMeta.meta_placement || talent.source,
        });

        // 3) Envoi email de bienvenue via Resend
        const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY");
        const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
        if (RESEND_API_KEY) {
          const token = await hmacToken(contactId, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
          const brochureUrl = `${SUPABASE_URL}/functions/v1/request-meta-brochure?c=${contactId}&t=${token}`;
          const subject = "Merci de votre intérêt pour WeiD School Talents";
          const html = buildWelcomeEmailHtml(firstName, brochureUrl);

          const resendRes = await fetch("https://api.resend.com/emails", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "Authorization": `Bearer ${RESEND_API_KEY}`,
            },
            body: JSON.stringify({
              from: "WeiD School Talents <contact@weid.education>",
              to: [email],
              subject,
              html,
              reply_to: "contact@weid.one",
              tags: [{ name: "type", value: "meta_welcome" }],
            }),
          });

          const resendJson: any = await resendRes.json().catch(() => ({}));
          const resendId = resendJson?.id || null;
          console.log("Welcome email sent:", { resendId, status: resendRes.status });

          // Log email_events (envoyé)
          await supabase.from("email_events").insert({
            contact_id: contactId,
            email_type: "meta_welcome",
            program: "school-talents",
            subject,
            recipient_email: email,
            resend_email_id: resendId,
            status: resendRes.ok ? "sent" : "failed",
            sent_at: new Date().toISOString(),
            error_message: resendRes.ok ? null : JSON.stringify(resendJson).slice(0, 500),
          });

          // Log inbox_emails (visibilité explicite demandée par l'utilisateur)
          await supabase.from("inbox_emails").insert({
            from_email: "contact@weid.education",
            from_name: "WeiD School Talents",
            to_email: email,
            recipient_email: email,
            subject,
            body_html: html,
            received_at: new Date().toISOString(),
            resend_email_id: resendId,
            contact_id: contactId,
            status: resendRes.ok ? "sent" : "failed",
            is_archived: false,
          });
        } else {
          console.warn("RESEND_API_KEY missing — skipping welcome email");
        }
      } catch (metaErr: any) {
        console.error("Meta lead processing error:", metaErr?.message || metaErr);
      }
    }

    await markWebhookProcessed(supabase, logId, insertedTalent.id);
    return new Response(JSON.stringify({ ok: true, id: insertedTalent.id, isMeta }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err: any) {
    console.error("Webhook error:", err);
    await markWebhookFailed(supabase, logId, "tally", err);
    return new Response(JSON.stringify({ error: err?.message ?? String(err) }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
