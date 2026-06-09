// ============================================================================
// tally-webhook-crm
// ----------------------------------------------------------------------------
// POURQUOI : d'anciens formulaires Tally (liens encore en circulation dans les
// bios, pubs, mails, QR codes...) déversaient leurs réponses UNIQUEMENT dans
// l'ancien CRM Notion. Résultat : des gens candidatent / nous contactent et
// n'arrivent JAMAIS dans le CRM Supabase du site → on les perd.
//
// CE QUE FAIT CE WEBHOOK : pour CHAQUE soumission Tally reçue, on garantit que
// la personne atterrit dans le CRM Supabase :
//   1. on crée (ou met à jour) un `contacts` — dédup par email ;
//   2. on journalise l'origine exacte dans `contact_activity_logs` ;
//   3. si le formulaire est un formulaire de CANDIDATURE, on crée en plus une
//      `candidatures` (dédup par `tally_submission_id`).
//
// ⚠️ Aucune fusion destructive : sur un contact existant on ne REMPLACE jamais
// une valeur déjà renseignée par du vide (merge "ne comble que les trous").
//
// CONFIG TALLY (à faire côté Tally par l'utilisatrice, une fois déployé) :
//   Chaque formulaire → Integrations → Webhooks → URL :
//     https://<project-ref>.supabase.co/functions/v1/tally-webhook-crm
//   Un seul webhook suffit pour TOUS les formulaires : on route via le formId
//   présent dans le payload Tally (`data.formId`, = le slug de tally.so/r/<id>).
//
// ⚠️ verify_jwt = false (Tally n'envoie pas de JWT) → déclaré dans config.toml.
// ============================================================================

import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { logWebhookReceived, markWebhookProcessed, markWebhookFailed } from "../_shared/webhook-log.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// ---------------------------------------------------------------------------
// Routage par formulaire. La clé = l'identifiant Tally (slug de tally.so/r/<id>,
// renvoyé dans payload.data.formId).
//   - type "contact"     → crée/maj un contact uniquement.
//   - type "candidature" → crée/maj un contact ET une candidature.
//
// ⚠️ defaultProgram : slug du programme pour les candidatures (ex. "prepa-ecg",
// "prepa-mpsi", "prepa-pcsi", "school-talents"). Laissé à null tant qu'il n'est
// pas confirmé : dans ce cas on retombe sur le champ "programme" du formulaire,
// sinon sur le marqueur "tally-a-qualifier" (visible en admin pour tri manuel).
//
// Tout formulaire NON listé ici retombe sur DEFAULT_CFG = "contact" : on ne perd
// jamais personne, et on ne fabrique jamais une fausse candidature.
// ---------------------------------------------------------------------------
type FormType = "contact" | "candidature";
interface FormCfg {
  type: FormType;
  label: string;
  defaultProgram?: string | null;
}

const FORM_CONFIG: Record<string, FormCfg> = {
  // CONFIRMÉ par l'utilisatrice comme formulaire de contact.
  nW2oye: { type: "contact", label: "Contact (ancien Tally)" },
  // Formulaires de candidature (renvoyaient vers /candidature du site).
  mZ8xvv: { type: "candidature", label: "Candidature (ancien Tally)", defaultProgram: null },
  wMXOW8: { type: "candidature", label: "Candidature (ancien Tally)", defaultProgram: null },
  // Deux formulaires repérés par l'utilisatrice avec des gens qui arrivent,
  // usage encore à confirmer → traités en "contact" (sûr) par défaut.
  // Si ce sont des candidatures, passer type:"candidature" + defaultProgram.
  mR8K9P: { type: "contact", label: "Tally mR8K9P (a qualifier)" },
  wo2xMV: { type: "contact", label: "Tally wo2xMV (a qualifier)" },
};

const DEFAULT_CFG: FormCfg = { type: "contact", label: "Tally (formulaire inconnu)" };

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  );

  let logId: string | null = null;
  try {
    const payload: any = await req.json();
    const logged = await logWebhookReceived(supabase, "tally", payload?.eventType ?? null, req, payload);
    logId = logged.id;
    console.log("tally-webhook-crm received:", JSON.stringify(payload).slice(0, 2000));

    if (payload?.eventType !== "FORM_RESPONSE") {
      await markWebhookProcessed(supabase, logId, null);
      return new Response(JSON.stringify({ ok: true, skipped: "not_form_response" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const data = payload.data || {};
    const fields: any[] = data.fields || [];
    const formId: string = data.formId || payload.formId || "";
    const formName: string = data.formName || "";
    const submissionId: string | null = data.submissionId || data.responseId || data.id || null;
    const cfg = FORM_CONFIG[formId] ?? DEFAULT_CFG;

    // ---- Helpers d'extraction de champs (mêmes règles que tally-webhook-talents) ----
    const parseFieldValue = (field: any): string | null => {
      if (!field || field.value === null || field.value === undefined) return null;
      if (field.options && Array.isArray(field.options)) {
        if (Array.isArray(field.value)) {
          const out = field.value
            .map((v: any) => {
              if (typeof v === "string") {
                const opt = field.options.find((o: any) => o.id === v);
                return opt?.text || v;
              }
              return v?.label || v?.text || String(v);
            })
            .join(", ");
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
      for (const f of fields) {
        if (!f.label?.toLowerCase().includes(label.toLowerCase())) continue;
        const v = parseFieldValue(f);
        if (v !== null) return v;
      }
      return null;
    };

    const getFieldExact = (label: string): string | null => {
      for (const f of fields) {
        if (f.label?.trim().toLowerCase() !== label.trim().toLowerCase()) continue;
        const v = parseFieldValue(f);
        if (v !== null) return v;
      }
      return null;
    };

    // ---- Identité de la personne ----
    const prenom =
      getFieldExact("Prénom") || getFieldExact("Prenom") || getFieldExact("First name") ||
      getField("prénom") || getField("prenom") || getField("first name");
    const nom =
      getFieldExact("Nom") || getFieldExact("Nom de famille") || getFieldExact("Last name") ||
      getField("nom de famille") || getField("last name") || getField("nom");
    const emailRaw =
      getFieldExact("Adresse mail") || getFieldExact("Email") || getFieldExact("E-mail") ||
      getField("email") || getField("e-mail") || getField("mail");
    const telephone =
      getFieldExact("Téléphone") || getFieldExact("Telephone") || getFieldExact("Tel") ||
      getField("téléphone") || getField("telephone") || getField("phone") || getField("portable");
    const civilite = getFieldExact("Civilité") || getField("civilité") || getField("civilite");
    const ville = getFieldExact("Ville") || getField("ville");
    const codePostal =
      getFieldExact("Code postal") || getField("code postal") || getField("cp") || getField("zip");
    const classe =
      getFieldExact("Classe") || getField("en quelle classe") || getField("classe") || getField("niveau scolaire");
    const lycee = getFieldExact("Lycée") || getField("lycée") || getField("lycee") || getField("établissement");
    const dateNaissance = getField("date de naissance") || getField("naissance") || getField("birth");
    const message =
      getField("message") || getField("commentaire") || getField("précisions") || getField("question") ||
      getField("motivation");
    const programField = getField("programme") || getField("formation") || getField("cursus") || getField("prépa");

    // UTM si transmis (relais pub / Zapier)
    const utm = {
      utm_source: getField("utm_source"),
      utm_medium: getField("utm_medium"),
      utm_campaign: getField("utm_campaign"),
      utm_content: getField("utm_content"),
    };

    const email = (emailRaw || "").toLowerCase().trim();
    const nowIso = new Date().toISOString();

    // Sans email on ne peut ni dédupliquer ni satisfaire la contrainte NOT NULL
    // de contacts.email → on journalise et on s'arrête proprement (rien perdu :
    // la soumission brute reste dans webhook_events_received pour reprise manuelle).
    if (!email) {
      console.warn("tally-webhook-crm: submission without email, skipping contact upsert", { formId, submissionId });
      await markWebhookProcessed(supabase, logId, null);
      return new Response(JSON.stringify({ ok: true, skipped: "no_email" }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // ---- Petits utilitaires de merge non destructif ----
    const isEmpty = (v: any) => v === null || v === undefined || (typeof v === "string" && v.trim() === "");
    const fill = (incoming: any, existing: any) => (isEmpty(existing) && !isEmpty(incoming) ? incoming : undefined);

    // ===================== 1) UPSERT CONTACT (dédup par email) =====================
    // On récupère le plus ANCIEN contact pour cet email (et on évite .maybeSingle()
    // qui planterait s'il existe des doublons — problème connu sur cette base).
    const { data: existingRows } = await supabase
      .from("contacts")
      .select(
        "id, first_name, last_name, phone, civilite, classe, code_postal, ville, lycee_origine, date_naissance, source, profil, first_interaction_at, programs_interested",
      )
      .eq("email", email)
      .order("created_at", { ascending: true })
      .limit(1);
    const existingContact = existingRows?.[0] ?? null;

    const sourceLabel = `tally:${formId || "inconnu"}`;
    const profilForForm = cfg.type === "candidature" ? "candidat" : null;

    let contactId: string;
    if (existingContact) {
      contactId = existingContact.id;
      // Merge non destructif : on ne comble que les champs vides.
      const patch: Record<string, any> = {
        first_name: fill(prenom, existingContact.first_name),
        last_name: fill(nom, existingContact.last_name),
        phone: fill(telephone, existingContact.phone),
        civilite: fill(civilite, existingContact.civilite),
        classe: fill(classe, existingContact.classe),
        code_postal: fill(codePostal, existingContact.code_postal),
        ville: fill(ville, existingContact.ville),
        lycee_origine: fill(lycee, existingContact.lycee_origine),
        date_naissance: fill(dateNaissance, existingContact.date_naissance),
        profil: fill(profilForForm, existingContact.profil),
        first_interaction_at: fill(existingContact.first_interaction_at ? null : nowIso, existingContact.first_interaction_at),
        updated_at: nowIso,
      };
      Object.keys(patch).forEach((k) => patch[k] === undefined && delete patch[k]);
      if (Object.keys(patch).length > 1) {
        const { error: updErr } = await supabase.from("contacts").update(patch).eq("id", contactId);
        if (updErr) console.error("contact update error:", updErr);
      }
    } else {
      const { data: created, error: insErr } = await supabase
        .from("contacts")
        .insert({
          civilite: civilite || null,
          first_name: prenom || "Inconnu",
          last_name: nom || "Inconnu",
          email,
          phone: telephone || null,
          classe: classe || null,
          code_postal: codePostal || null,
          ville: ville || null,
          lycee_origine: lycee || null,
          date_naissance: dateNaissance || null,
          source: sourceLabel,
          status: "new",
          profil: profilForForm,
          first_interaction_at: nowIso,
          utm_source: utm.utm_source || null,
          utm_medium: utm.utm_medium || null,
          utm_campaign: utm.utm_campaign || null,
          utm_content: utm.utm_content || null,
        })
        .select("id")
        .single();
      if (insErr || !created) {
        await markWebhookFailed(supabase, logId, "tally", `contact insert: ${insErr?.message}`);
        return new Response(JSON.stringify({ error: insErr?.message ?? "contact insert failed" }), {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      contactId = created.id;
      console.log("tally-webhook-crm: created contact", contactId);
    }

    // ---- Journal d'activité : trace l'origine exacte (visible sur la fiche) ----
    await supabase.from("contact_activity_logs").insert({
      contact_id: contactId,
      action_type: "tally_form_submission",
      new_value: `Reçu via ancien formulaire Tally « ${cfg.label} »${formName ? ` (${formName})` : ""}`,
      notes: message || null,
      metadata: {
        provider: "tally",
        form_id: formId,
        form_name: formName,
        form_type: cfg.type,
        submission_id: submissionId,
        ...utm,
      },
    });

    // ===================== 2) CANDIDATURE (si formulaire de candidature) =====================
    let candidatureId: string | null = null;
    if (cfg.type === "candidature") {
      // Résolution du programme : config > champ du formulaire > marqueur à qualifier.
      const program = cfg.defaultProgram || programField || "tally-a-qualifier";

      // Dédup : d'abord par tally_submission_id (clé stable d'une soumission),
      // sinon par (contact, programme) pour ne pas créer deux fois la même.
      let existingCand: { id: string } | null = null;
      if (submissionId) {
        const { data } = await supabase
          .from("candidatures")
          .select("id")
          .eq("tally_submission_id", submissionId)
          .limit(1);
        existingCand = data?.[0] ?? null;
      }
      if (!existingCand) {
        const { data } = await supabase
          .from("candidatures")
          .select("id")
          .eq("contact_id", contactId)
          .eq("program", program)
          .limit(1);
        existingCand = data?.[0] ?? null;
      }

      const candPayload: Record<string, any> = {
        contact_id: contactId,
        program,
        status: "complete",
        submitted_at: nowIso,
        source_type: "tally",
        tally_submission_id: submissionId,
        motivation: message || null,
        niveau: getField("niveau") || null,
      };

      if (existingCand) {
        candidatureId = existingCand.id;
        const { error: updErr } = await supabase
          .from("candidatures")
          .update({ ...candPayload, updated_at: nowIso })
          .eq("id", candidatureId);
        if (updErr) console.error("candidature update error:", updErr);
      } else {
        const { data: createdCand, error: candErr } = await supabase
          .from("candidatures")
          .insert(candPayload)
          .select("id")
          .single();
        if (candErr) {
          // On ne fait pas échouer tout le webhook : le contact est déjà sauvé.
          console.error("candidature insert error:", candErr);
        } else {
          candidatureId = createdCand?.id ?? null;
          console.log("tally-webhook-crm: created candidature", candidatureId);
        }
      }

      // Ajoute le programme à programs_interested du contact (sans doublon).
      if (program && program !== "tally-a-qualifier") {
        const current: string[] = existingContact?.programs_interested ?? [];
        if (!current.includes(program)) {
          await supabase
            .from("contacts")
            .update({ programs_interested: [...current, program] })
            .eq("id", contactId);
        }
      }
    }

    await markWebhookProcessed(supabase, logId, contactId);
    return new Response(
      JSON.stringify({ ok: true, contactId, candidatureId, formId, type: cfg.type }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (err: any) {
    console.error("tally-webhook-crm error:", err);
    await markWebhookFailed(supabase, logId, "tally", err);
    return new Response(JSON.stringify({ error: err?.message ?? String(err) }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
