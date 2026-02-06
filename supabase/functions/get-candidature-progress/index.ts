import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};

interface GetCandidatureRequest {
  email?: string;
  candidatureId?: string;
  contactId?: string;
}

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const data: GetCandidatureRequest = await req.json();
    console.log("Get candidature progress request:", data);

    // Validate that we have at least one identifier
    if (!data.email && !data.candidatureId && !data.contactId) {
      return new Response(
        JSON.stringify({ error: "Email, candidatureId ou contactId requis" }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Initialize Supabase client with service role key
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    let candidature = null;
    let contact = null;
    let parent = null;

    // If we have a candidatureId, fetch directly
    if (data.candidatureId) {
      const { data: candidatureData, error: candError } = await supabase
        .from('candidatures')
        .select(`
          id,
          program,
          current_step,
          status,
          niveau,
          motivation,
          majeures,
          specialites,
          profil_type,
          discipline_artistique,
          niveau_pratique,
          niveau_pratique_autre,
          heures_pratique_semaine,
          motivation_weid,
          equilibre_etudes_pratique,
          enseignement_debutant,
          objectifs_discipline,
          objectifs_academiques,
          qualite_atout,
          complement_info,
          bulletins_urls,
          copies_bac_urls,
          cv_url,
          created_at,
          updated_at,
          contacts (
            id,
            civilite,
            first_name,
            last_name,
            email,
            phone,
            date_naissance,
            lycee_origine,
            ville,
            code_postal,
            classe,
            specialites,
            lv1,
            lv2
          )
        `)
        .eq('id', data.candidatureId)
        .eq('status', 'en_cours')
        .maybeSingle();

      if (candError) {
        console.error('Error fetching candidature by ID:', candError);
        return new Response(
          JSON.stringify({ error: "Erreur lors de la récupération de la candidature" }),
          { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
        );
      }

      if (candidatureData) {
        candidature = candidatureData;
        contact = candidatureData.contacts;
      }
    }
    // Otherwise, find by email
    else if (data.email) {
      // First find the contact
      const { data: contactData, error: contactError } = await supabase
        .from('contacts')
        .select('id')
        .eq('email', data.email.toLowerCase().trim())
        .maybeSingle();

      if (contactError) {
        console.error('Error finding contact by email:', contactError);
        return new Response(
          JSON.stringify({ error: "Erreur lors de la recherche du contact" }),
          { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
        );
      }

      if (contactData) {
        // Find the most recent partial candidature for this contact
        const { data: candidatureData, error: candError } = await supabase
          .from('candidatures')
          .select(`
            id,
            program,
            current_step,
            status,
            niveau,
            motivation,
            majeures,
            specialites,
            profil_type,
            discipline_artistique,
            niveau_pratique,
            niveau_pratique_autre,
            heures_pratique_semaine,
            motivation_weid,
            equilibre_etudes_pratique,
            enseignement_debutant,
            objectifs_discipline,
            objectifs_academiques,
          qualite_atout,
          complement_info,
          bulletins_urls,
            copies_bac_urls,
            cv_url,
            created_at,
            updated_at,
            contacts (
              id,
              civilite,
              first_name,
              last_name,
              email,
              phone,
              date_naissance,
              lycee_origine,
              ville,
              code_postal,
              classe,
              specialites,
              lv1,
              lv2
            )
          `)
          .eq('contact_id', contactData.id)
          .eq('status', 'en_cours')
          .order('updated_at', { ascending: false })
          .limit(1)
          .maybeSingle();

        if (candError) {
          console.error('Error fetching candidature:', candError);
          return new Response(
            JSON.stringify({ error: "Erreur lors de la récupération de la candidature" }),
            { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
          );
        }

        if (candidatureData) {
          candidature = candidatureData;
          contact = candidatureData.contacts;
        }
      }
    }
    // Or by contactId
    else if (data.contactId) {
      const { data: candidatureData, error: candError } = await supabase
        .from('candidatures')
        .select(`
          id,
          program,
          current_step,
          status,
          niveau,
          motivation,
          majeures,
          specialites,
          profil_type,
          discipline_artistique,
          niveau_pratique,
          niveau_pratique_autre,
          heures_pratique_semaine,
          motivation_weid,
          equilibre_etudes_pratique,
          enseignement_debutant,
          objectifs_discipline,
          objectifs_academiques,
          qualite_atout,
          complement_info,
          bulletins_urls,
          copies_bac_urls,
          cv_url,
          created_at,
          updated_at,
          contacts (
            id,
            civilite,
            first_name,
            last_name,
            email,
            phone,
            date_naissance,
            lycee_origine,
            ville,
            code_postal,
            classe,
            specialites,
            lv1,
            lv2
          )
        `)
        .eq('contact_id', data.contactId)
        .eq('status', 'en_cours')
        .order('updated_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (candError) {
        console.error('Error fetching candidature by contactId:', candError);
        return new Response(
          JSON.stringify({ error: "Erreur lors de la récupération de la candidature" }),
          { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
        );
      }

      if (candidatureData) {
        candidature = candidatureData;
        contact = candidatureData.contacts;
      }
    }

    // If no candidature found, return empty result
    if (!candidature || !contact) {
      return new Response(
        JSON.stringify({ 
          found: false,
          candidature: null,
          contact: null,
          parent: null,
        }),
        { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Fetch parent info if exists
    const { data: parentData } = await supabase
      .from('parents')
      .select('civilite, prenom, nom, email, telephone')
      .eq('contact_id', contact.id)
      .limit(1)
      .maybeSingle();

    if (parentData) {
      parent = parentData;
    }

    console.log("Found candidature:", candidature.id, "at step:", candidature.current_step);

    return new Response(
      JSON.stringify({
        found: true,
        candidature: {
          id: candidature.id,
          program: candidature.program,
          currentStep: candidature.current_step || 1,
          status: candidature.status,
          niveau: candidature.niveau,
          motivation: candidature.motivation,
          majeures: candidature.majeures,
          specialites: candidature.specialites,
          profilType: candidature.profil_type,
          discipline: candidature.discipline_artistique,
          niveauPratique: candidature.niveau_pratique,
          niveauPratiqueAutre: candidature.niveau_pratique_autre,
          heuresPratiqueSemaine: candidature.heures_pratique_semaine,
          motivationWeid: candidature.motivation_weid,
          equilibreEtudesPratique: candidature.equilibre_etudes_pratique,
          enseignementDebutant: candidature.enseignement_debutant,
          objectifsDiscipline: candidature.objectifs_discipline,
          objectifsAcademiques: candidature.objectifs_academiques,
          qualiteAtout: candidature.qualite_atout,
          complementInfo: candidature.complement_info,
          bulletinsUrls: candidature.bulletins_urls || [],
          copiesUrls: candidature.copies_bac_urls || [],
          documentComplementaireUrl: candidature.cv_url,
          createdAt: candidature.created_at,
          updatedAt: candidature.updated_at,
        },
        contact: {
          id: contact.id,
          civilite: contact.civilite,
          prenom: contact.first_name,
          nom: contact.last_name,
          email: contact.email,
          telephone: contact.phone,
          dateNaissance: contact.date_naissance,
          lycee: contact.lycee_origine,
          ville: contact.ville,
          codePostal: contact.code_postal,
          classe: contact.classe,
          specialites: contact.specialites,
          lv1: contact.lv1,
          lv2: contact.lv2,
        },
        parent: parent ? {
          civilite: parent.civilite,
          prenom: parent.prenom,
          nom: parent.nom,
          email: parent.email,
          telephone: parent.telephone,
        } : null,
      }),
      { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  } catch (error: any) {
    console.error("Error in get-candidature-progress:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
    );
  }
};

serve(handler);
