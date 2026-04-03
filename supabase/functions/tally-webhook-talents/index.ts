import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const payload = await req.json();
    console.log("Tally webhook received:", JSON.stringify(payload));

    // Tally sends { eventType, data: { responseId, fields: [...] } }
    // Handle internal updates (backfill)
    if (payload.eventType === "INTERNAL_UPDATE" && payload.data?.id) {
      const supabase = createClient(
        Deno.env.get("SUPABASE_URL")!,
        Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
      );
      const { id, ...updates } = payload.data;
      const { error } = await supabase.from("crm_talents").update(updates).eq("id", id);
      if (error) {
        return new Response(JSON.stringify({ error: error.message }), { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } });
      }
      return new Response(JSON.stringify({ ok: true, updated: id }), { headers: { ...corsHeaders, "Content-Type": "application/json" } });
    }

    if (payload.eventType !== "FORM_RESPONSE") {
      return new Response(JSON.stringify({ ok: true, skipped: true }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const fields = payload.data?.fields || [];

    // Helper to get field value by label (case-insensitive partial match)
    const getField = (label: string): string | null => {
      const field = fields.find((f: any) =>
        f.label?.toLowerCase().includes(label.toLowerCase())
      );
      if (!field) return null;
      if (field.value === null || field.value === undefined) return null;

      // For choice/dropdown/radio fields, Tally sends the option ID as value
      // and the readable labels in field.options
      if (field.options && Array.isArray(field.options)) {
        if (Array.isArray(field.value)) {
          // Multiple choice: map each selected ID to its label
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

      // Object values (some field types return { label, value })
      if (typeof field.value === "object") {
        if (Array.isArray(field.value)) {
          return field.value.map((v: any) => v.label || v.text || v).join(", ");
        }
        return field.value.label || field.value.text || JSON.stringify(field.value);
      }

      return String(field.value);
    };

    // Helper: exact label match (case-insensitive)
    const getFieldExact = (label: string): string | null => {
      const field = fields.find((f: any) =>
        f.label?.trim().toLowerCase() === label.trim().toLowerCase()
      );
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
        if (Array.isArray(field.value)) {
          return field.value.map((v: any) => v.label || v.text || v).join(", ");
        }
        return field.value.label || field.value.text || JSON.stringify(field.value);
      }

      return String(field.value);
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
      statut_contact: "Nouveau",
      qualification: "Nouveau lead",
    };

    console.log("Mapped talent:", JSON.stringify(talent));

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    const { data, error } = await supabase.from("crm_talents").insert(talent).select().single();

    if (error) {
      console.error("Insert error:", error);
      return new Response(JSON.stringify({ error: error.message }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    console.log("Talent created:", data.id);
    return new Response(JSON.stringify({ ok: true, id: data.id }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("Webhook error:", err);
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
