import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.48.1";
import { Resend } from "https://esm.sh/resend@2.0.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

const supabaseUrl = Deno.env.get("SUPABASE_URL") as string;
const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") as string;
const resendApiKey = Deno.env.get("RESEND_API_KEY") as string;

const supabase = createClient(supabaseUrl, serviceRoleKey);
const resend = new Resend(resendApiKey);

interface JpoRegistrationRequest {
  civilite: string;
  prenom: string;
  nom: string;
  email: string;
  telephone: string;
  programme: string;
  date_jpo: string;
  nombre_personnes: string;
  source?: string;
  utm_source?: string | null;
  utm_medium?: string | null;
  utm_campaign?: string | null;
  utm_content?: string | null;
  fbclid?: string | null;
}

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const safeString = (v: unknown) => (typeof v === "string" ? v.trim() : "");

const validate = (payload: any): { ok: true; data: JpoRegistrationRequest } | { ok: false; error: string } => {
  const civilite = safeString(payload?.civilite);
  const prenom = safeString(payload?.prenom);
  const nom = safeString(payload?.nom);
  const email = safeString(payload?.email).toLowerCase();
  const telephone = safeString(payload?.telephone);
  const programme = safeString(payload?.programme);
  const date_jpo = safeString(payload?.date_jpo);
  const nombre_personnes = safeString(payload?.nombre_personnes) || "1";
  const source = payload?.source ? safeString(payload.source) : undefined;

  if (!civilite) return { ok: false, error: "Civilité requise" };
  if (prenom.length < 2 || prenom.length > 50) return { ok: false, error: "Prénom invalide" };
  if (nom.length < 2 || nom.length > 50) return { ok: false, error: "Nom invalide" };
  if (!emailRegex.test(email) || email.length > 255) return { ok: false, error: "Email invalide" };
  if (telephone.length < 10 || telephone.length > 20) return { ok: false, error: "Téléphone invalide" };
  if (!programme) return { ok: false, error: "Programme requis" };
  if (!date_jpo) return { ok: false, error: "Date requise" };

  return {
    ok: true,
    data: {
      civilite,
      prenom,
      nom,
      email,
      telephone,
      programme,
      date_jpo,
      nombre_personnes,
      source,
      utm_source: payload?.utm_source ?? null,
      utm_medium: payload?.utm_medium ?? null,
      utm_campaign: payload?.utm_campaign ?? null,
      utm_content: payload?.utm_content ?? null,
      fbclid: payload?.fbclid ?? null,
    },
  };
};

const formatDate = (dateStr: string): string => {
  const date = new Date(dateStr);
  const options: Intl.DateTimeFormatOptions = {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  };
  return date.toLocaleDateString("fr-FR", options);
};

const getProgramLabel = (programme: string): string => {
  const labels: Record<string, string> = {
    "prepa-ecg": "Prépa ECG",
    "prepa-mpsi": "Prépa MPSI",
    "school-talents": "School Talents",
    "tous": "Tous les programmes",
  };
  return labels[programme] || programme;
};

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const raw = await req.json();
    const parsed = validate(raw);
    if (!parsed.ok) {
      return new Response(JSON.stringify({ error: parsed.error }), {
        status: 400,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    const data = parsed.data;

    // 1) Find or create contact
    const { data: existingContact, error: existingErr } = await supabase
      .from("contacts")
      .select("id")
      .eq("email", data.email)
      .maybeSingle();

    if (existingErr) throw existingErr;

    let contactId: string;

    if (existingContact?.id) {
      contactId = existingContact.id;
      const { error: updateErr } = await supabase
        .from("contacts")
        .update({
          first_name: data.prenom,
          last_name: data.nom,
          phone: data.telephone,
          civilite: data.civilite,
          programs_interested: [data.programme],
        })
        .eq("id", contactId);
      if (updateErr) throw updateErr;
    } else {
      const { data: newContact, error: insertErr } = await supabase
        .from("contacts")
        .insert({
          first_name: data.prenom,
          last_name: data.nom,
          email: data.email,
          phone: data.telephone,
          civilite: data.civilite,
          programs_interested: [data.programme],
          source: "jpo",
          utm_source: data.utm_source,
          utm_medium: data.utm_medium,
          utm_campaign: data.utm_campaign,
          utm_content: data.utm_content,
          fbclid: data.fbclid,
        })
        .select("id")
        .single();

      if (insertErr) throw insertErr;
      contactId = newContact.id;
    }

    // 2) Create interaction
    const { error: interactionErr } = await supabase
      .from("interactions")
      .insert({
        contact_id: contactId,
        interaction_type: "jpo",
        event_type: "portes-ouvertes",
        event_date: data.date_jpo,
        program: data.programme,
        form_source: "portes-ouvertes",
        comments: `Nombre de personnes: ${data.nombre_personnes}`,
        needs_expressed: data.source ? `Source: ${data.source}` : null,
        utm_source: data.utm_source,
        utm_medium: data.utm_medium,
        utm_campaign: data.utm_campaign,
        utm_content: data.utm_content,
        fbclid: data.fbclid,
      });

    if (interactionErr) throw interactionErr;

    // 3) Send confirmation email (best effort)
    try {
      const formattedDate = formatDate(data.date_jpo);
      const programLabel = getProgramLabel(data.programme);

      await resend.emails.send({
        from: "WeiD - Institut des Vocations <onboarding@resend.dev>",
        to: [data.email],
        subject: `Confirmation d'inscription - Journée Portes Ouvertes du ${formattedDate}`,
        html: `
          <h2>Inscription confirmée</h2>
          <p>Bonjour ${data.civilite} ${data.prenom} ${data.nom},</p>
          <p>Nous avons bien reçu votre inscription à notre Journée Portes Ouvertes.</p>
          <ul>
            <li><strong>Date :</strong> ${formattedDate}</li>
            <li><strong>Horaire :</strong> 14h30 - 17h00</li>
            <li><strong>Programme :</strong> ${programLabel}</li>
            <li><strong>Nombre de personnes :</strong> ${data.nombre_personnes}</li>
          </ul>
          <p><strong>Lieu :</strong> Château de Wideville, 78830 Davron</p>
          <p>À très bientôt,<br/>L'équipe WeiD</p>
        `,
      });
    } catch (emailErr) {
      console.error("JPO email send failed:", emailErr);
    }

    return new Response(
      JSON.stringify({ ok: true, contact_id: contactId }),
      { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } },
    );
  } catch (error: any) {
    console.error("submit-jpo-registration error:", error);
    return new Response(JSON.stringify({ error: error?.message ?? "Unknown error" }), {
      status: 500,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  }
};

serve(handler);
