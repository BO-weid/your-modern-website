import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "https://esm.sh/resend@2.0.0";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.3";
import { buildReminderEmail } from "../_shared/jpo-reminder-email.ts";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

    // --- Auth admin only (même contrôle que send-jpo-reminder) ---
    const authHeader = req.headers.get("Authorization");
    if (!authHeader?.startsWith("Bearer ")) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const userClient = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authHeader } },
    });
    const { data: userData, error: userError } = await userClient.auth.getUser(
      authHeader.replace("Bearer ", ""),
    );
    if (userError || !userData?.user) {
      return new Response(JSON.stringify({ error: "Unauthorized" }), {
        status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const admin = createClient(supabaseUrl, supabaseServiceKey);
    const { data: roleRow } = await admin
      .from("user_roles")
      .select("role")
      .eq("user_id", userData.user.id)
      .eq("role", "admin")
      .maybeSingle();
    if (!roleRow) {
      return new Response(JSON.stringify({ error: "Forbidden" }), {
        status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { eventDate, testEmail } = await req.json();
    if (!eventDate || typeof eventDate !== "string") {
      return new Response(JSON.stringify({ error: "eventDate (YYYY-MM-DD) requis" }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Horaire + format réels depuis jpo_dates
    const { data: jpoDate } = await admin
      .from("jpo_dates")
      .select("heure_debut, heure_fin, event_type")
      .eq("date_evenement", eventDate)
      .maybeSingle();

    // --- Mode TEST : un seul mail vers testEmail, sans toucher la base ---
    if (testEmail && typeof testEmail === "string") {
      const confirmUrl = `https://weid.education/jpo-confirmation?token=apercu-test&action=confirm`;
      const declineUrl = `https://weid.education/jpo-confirmation?token=apercu-test&action=decline`;
      const { subject, html } = buildReminderEmail({
        eventDate,
        heureDebut: jpoDate?.heure_debut,
        heureFin: jpoDate?.heure_fin,
        eventType: jpoDate?.event_type,
        confirmUrl,
        declineUrl,
      });
      await resend.emails.send({
        from: "WeiD <contact@weid.education>",
        to: [testEmail],
        reply_to: "contact@weid.one",
        subject: `[TEST] ${subject}`,
        html,
      });
      return new Response(JSON.stringify({ test: true, testEmail }), {
        status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // --- Mode GROUPÉ : les inscriptions de cette date qui n'ont PAS répondu ---
    const nextDay = new Date(eventDate);
    nextDay.setDate(nextDay.getDate() + 1);
    const nextDayStr = nextDay.toISOString().slice(0, 10);

    const { data: interactions, error: iErr } = await admin
      .from("interactions")
      .select(`
        id, contact_id, event_date, program, call_confirmed, attended,
        contact:contacts(id, first_name, last_name, email, civilite)
      `)
      .gte("event_date", eventDate)
      .lt("event_date", nextDayStr);
    if (iErr) throw iErr;

    // Non-répondants = ni confirmé (call_confirmed) ni décliné (attended), dédoublonnés par email
    const seen = new Set<string>();
    const targets = (interactions || []).filter((it: any) => {
      if (it.call_confirmed || it.attended) return false;
      const email = it.contact?.email?.toLowerCase();
      if (!email || seen.has(email)) return false;
      seen.add(email);
      return true;
    });

    const expiresAt = new Date(eventDate);
    expiresAt.setDate(expiresAt.getDate() + 2);

    let sent = 0;
    const failed: Array<{ email: string; error: string }> = [];

    for (const it of targets as any[]) {
      const contact = it.contact;
      try {
        const token = crypto.randomUUID();
        const { error: updErr } = await admin
          .from("interactions")
          .update({
            confirmation_token: token,
            confirmation_token_expires_at: expiresAt.toISOString(),
            reminder_sent_at: new Date().toISOString(),
          })
          .eq("id", it.id);
        if (updErr) throw updErr;

        const confirmUrl = `https://weid.education/jpo-confirmation?token=${token}&action=confirm`;
        const declineUrl = `https://weid.education/jpo-confirmation?token=${token}&action=decline`;
        const { subject, html } = buildReminderEmail({
          firstName: contact.first_name || "",
          civilite: contact.civilite || "",
          lastName: contact.last_name || "",
          eventDate,
          heureDebut: jpoDate?.heure_debut,
          heureFin: jpoDate?.heure_fin,
          eventType: jpoDate?.event_type,
          confirmUrl,
          declineUrl,
        });

        const emailResponse = await resend.emails.send({
          from: "WeiD <contact@weid.education>",
          to: [contact.email],
          reply_to: "contact@weid.one",
          subject,
          html,
        });

        await admin.from("email_events").insert({
          contact_id: contact.id,
          email_type: "jpo_reminder",
          program: it.program || null,
          subject,
          recipient_email: contact.email,
          resend_email_id: emailResponse.data?.id || null,
          status: "sent",
          sent_at: new Date().toISOString(),
        });
        sent++;
      } catch (e: any) {
        console.error("send-jpo-reminder-bulk: échec pour", contact?.email, e);
        failed.push({ email: contact?.email || "?", error: e.message || "erreur" });
      }
    }

    return new Response(
      JSON.stringify({ success: true, sent, failed, total: targets.length }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (e: any) {
    console.error("send-jpo-reminder-bulk error", e);
    return new Response(JSON.stringify({ error: e.message || "Erreur interne" }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
