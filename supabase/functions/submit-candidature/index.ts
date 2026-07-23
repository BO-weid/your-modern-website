import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
};

interface ParentInfo {
  civilite?: string;
  prenom?: string;
  nom?: string;
  email?: string;
  telephone?: string;
}

interface CandidatureRequest {
  // Personal info
  civilite?: string;
  prenom: string;
  nom: string;
  email: string;
  telephone?: string;
  dateNaissance?: string;
  niveau?: string;
  
  // Education
  lycee?: string;
  ville?: string;
  codePostal?: string;
  classe?: string;
  specialitesChoisies?: string[];
  lv1?: string;
  lv2?: string;
  majeuresChoisies?: string[];
  motivation?: string;
  
  // Program
  program: string;
  
  // School Talents specific
  profilType?: string;
  discipline?: string;
  niveauPratique?: string;
  niveauPratiqueAutre?: string;
  heuresPratiqueSemaine?: string;
  objectifsDiscipline?: string;
  
  // School Talents motivation questions
  motivationWeid?: string;
  equilibreEtudesPratique?: string;
  enseignementDebutant?: string;
  objectifsAcademiques?: string;
  qualiteAtout?: string;
  complementInfo?: string;
  
  // Parent info
  parent1?: ParentInfo;
  
  // Files (already uploaded paths)
  files?: {
    bulletinsUrls?: string[];
    copiesUrls?: string[];
    releveConcoursUrl?: string;
    lettreRecommandationUrl?: string;
    documentComplementaireUrl?: string;
  };
  
  // UTM params
  utm_params?: {
    utm_source?: string;
    utm_medium?: string;
    utm_campaign?: string;
    utm_content?: string;
  };
  
  // Control flags
  isPartial: boolean;
  currentStep: number;
  
  // Existing IDs (for updates)
  existingContactId?: string;
  existingCandidatureId?: string;
}

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const data: CandidatureRequest = await req.json();
    console.log("Received candidature submission:", { 
      email: data.email, 
      program: data.program, 
      isPartial: data.isPartial,
      currentStep: data.currentStep,
      existingContactId: data.existingContactId,
      existingCandidatureId: data.existingCandidatureId
    });

    // Validate required fields
    if (!data.email) {
      return new Response(
        JSON.stringify({ error: "L'email est requis" }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    if (!data.program) {
      return new Response(
        JSON.stringify({ error: "Le programme est requis" }),
        { status: 400, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    // Initialize Supabase client with service role key
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseServiceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    let contactId = data.existingContactId;
    let candidatureId = data.existingCandidatureId;

    // Create or update contact
    if (!contactId) {
      // Check if contact already exists with this email
      const { data: existingContact } = await supabase
        .from('contacts')
        .select('id')
        .eq('email', data.email.toLowerCase().trim())
        .maybeSingle();

      if (existingContact) {
        contactId = existingContact.id;
        // Update existing contact
        const { error: updateError } = await supabase
          .from('contacts')
          .update({
            civilite: data.civilite || null,
            first_name: data.prenom || 'Inconnu',
            last_name: data.nom || 'Inconnu',
            phone: data.telephone || null,
            date_naissance: data.dateNaissance || null,
            lycee_origine: data.lycee || null,
            ville: data.ville || null,
            code_postal: data.codePostal || null,
            classe: data.classe || null,
            specialites: data.specialitesChoisies?.length ? data.specialitesChoisies : null,
            lv1: data.lv1 || null,
            lv2: data.lv2 || null,
            discipline_artistique: data.discipline || null,
            updated_at: new Date().toISOString(),
          })
          .eq('id', contactId);

        if (updateError) {
          console.error('Error updating contact:', updateError);
        }
      } else {
        // Create new contact
        const { data: newContact, error: contactError } = await supabase
          .from('contacts')
          .insert({
            civilite: data.civilite || null,
            first_name: data.prenom || 'Inconnu',
            last_name: data.nom || 'Inconnu',
            email: data.email.toLowerCase().trim(),
            phone: data.telephone || null,
            date_naissance: data.dateNaissance || null,
            lycee_origine: data.lycee || null,
            ville: data.ville || null,
            code_postal: data.codePostal || null,
            classe: data.classe || null,
            specialites: data.specialitesChoisies?.length ? data.specialitesChoisies : null,
            lv1: data.lv1 || null,
            lv2: data.lv2 || null,
            programs_interested: [data.program],
            profil: 'candidat',
            source: 'candidature',
            discipline_artistique: data.discipline || null,
            utm_source: data.utm_params?.utm_source || null,
            utm_medium: data.utm_params?.utm_medium || null,
            utm_campaign: data.utm_params?.utm_campaign || null,
            utm_content: data.utm_params?.utm_content || null,
          })
          .select()
          .single();

        if (contactError) {
          console.error('Error creating contact:', contactError);
          return new Response(
            JSON.stringify({ error: "Erreur lors de la création du contact", details: contactError.message }),
            { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
          );
        }

        contactId = newContact.id;
        console.log("Created new contact:", contactId);
      }
    } else {
      // Update existing contact with new data
      const { error: updateError } = await supabase
        .from('contacts')
        .update({
          civilite: data.civilite || null,
          first_name: data.prenom || 'Inconnu',
          last_name: data.nom || 'Inconnu',
          phone: data.telephone || null,
          date_naissance: data.dateNaissance || null,
          lycee_origine: data.lycee || null,
          ville: data.ville || null,
          code_postal: data.codePostal || null,
          classe: data.classe || null,
          specialites: data.specialitesChoisies?.length ? data.specialitesChoisies : null,
          lv1: data.lv1 || null,
          lv2: data.lv2 || null,
          discipline_artistique: data.discipline || null,
          updated_at: new Date().toISOString(),
        })
        .eq('id', contactId);

      if (updateError) {
        console.error('Error updating contact:', updateError);
      }
    }

    // Create or update candidature
    const candidatureData = {
      contact_id: contactId,
      program: data.program,
      niveau: data.niveau || null,
      majeures: data.majeuresChoisies?.length ? data.majeuresChoisies : null,
      specialites: data.specialitesChoisies?.length ? data.specialitesChoisies : null,
      motivation: data.motivation || null,
      current_step: data.currentStep,
      profil_type: data.profilType || null,
      discipline_artistique: data.discipline || null,
      niveau_pratique: data.niveauPratique || null,
      niveau_pratique_autre: data.niveauPratiqueAutre || null,
      heures_pratique_semaine: data.heuresPratiqueSemaine ? parseInt(data.heuresPratiqueSemaine) : null,
      objectifs_professionnels: data.objectifsDiscipline || null,
      status: data.isPartial ? 'en_cours' : 'complete',
      submitted_at: data.isPartial ? null : new Date().toISOString(),
      bulletins_urls: data.files?.bulletinsUrls?.length ? data.files.bulletinsUrls : null,
      cv_url: data.files?.documentComplementaireUrl || null,
      lettre_motivation_url: null,
      copies_bac_urls: data.files?.copiesUrls?.length ? data.files.copiesUrls : null,
      // Relevé de notes de concours (khûbes ECG : BCE, 5/2 scientifiques : CCINP/Mines-Ponts/Centrale-Supélec/X-ENS…)
      releve_concours_url: data.files?.releveConcoursUrl || null,
      lettre_recommandation_url: data.files?.lettreRecommandationUrl || null,
      // School Talents motivation fields
      motivation_weid: data.motivationWeid || null,
      equilibre_etudes_pratique: data.equilibreEtudesPratique || null,
      enseignement_debutant: data.enseignementDebutant || null,
      objectifs_discipline: data.objectifsDiscipline || null,
      objectifs_academiques: data.objectifsAcademiques || null,
      qualite_atout: data.qualiteAtout || null,
      complement_info: data.complementInfo || null,
    };

    if (!candidatureId) {
      // Check if candidature already exists for this contact and program
      const { data: existingCandidature } = await supabase
        .from('candidatures')
        .select('id')
        .eq('contact_id', contactId)
        .eq('program', data.program)
        .maybeSingle();

      if (existingCandidature) {
        candidatureId = existingCandidature.id;
        // Update existing candidature
        const { error: updateError } = await supabase
          .from('candidatures')
          .update({
            ...candidatureData,
            updated_at: new Date().toISOString(),
          })
          .eq('id', candidatureId);

        if (updateError) {
          console.error('Error updating candidature:', updateError);
          return new Response(
            JSON.stringify({ error: "Erreur lors de la mise à jour de la candidature", details: updateError.message }),
            { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
          );
        }
        console.log("Updated existing candidature:", candidatureId);
      } else {
        // Create new candidature
        const { data: newCandidature, error: candidatureError } = await supabase
          .from('candidatures')
          .insert(candidatureData)
          .select()
          .single();

        if (candidatureError) {
          console.error('Error creating candidature:', candidatureError);
          return new Response(
            JSON.stringify({ error: "Erreur lors de la création de la candidature", details: candidatureError.message }),
            { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
          );
        }

        candidatureId = newCandidature.id;
        console.log("Created new candidature:", candidatureId);
      }
    } else {
      // Update existing candidature
      const { error: updateError } = await supabase
        .from('candidatures')
        .update({
          ...candidatureData,
          updated_at: new Date().toISOString(),
        })
        .eq('id', candidatureId);

      if (updateError) {
        console.error('Error updating candidature:', updateError);
        return new Response(
          JSON.stringify({ error: "Erreur lors de la mise à jour de la candidature", details: updateError.message }),
          { status: 500, headers: { "Content-Type": "application/json", ...corsHeaders } }
        );
      }
      console.log("Updated candidature:", candidatureId);
    }

    // Create parent record (only on final submission)
    if (!data.isPartial && data.parent1?.email && contactId) {
      // Check if parent already exists
      const { data: existingParent } = await supabase
        .from('parents')
        .select('id')
        .eq('contact_id', contactId)
        .eq('email', data.parent1.email)
        .maybeSingle();

      if (!existingParent) {
        const { error: parentError } = await supabase.from('parents').insert({
          contact_id: contactId,
          civilite: data.parent1.civilite || null,
          prenom: data.parent1.prenom || null,
          nom: data.parent1.nom || null,
          email: data.parent1.email,
          telephone: data.parent1.telephone || null,
          relation: 'parent1',
        });

        if (parentError) {
          console.error('Error creating parent:', parentError);
          // Don't fail the whole submission for parent error
        } else {
          console.log("Created parent record for contact:", contactId);
        }
      }
    }

    // Send confirmation email (only on final submission)
    if (!data.isPartial && contactId && candidatureId) {
      try {
        const functionUrl = `${supabaseUrl}/functions/v1/send-candidature-confirmation`;
        const response = await fetch(functionUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${supabaseServiceKey}`,
          },
          body: JSON.stringify({
            contactId,
            candidatureId,
            email: data.email,
            firstName: data.prenom,
            lastName: data.nom,
            program: data.program,
            niveau: data.niveau,
          }),
        });

        if (!response.ok) {
          console.error('Error sending confirmation email:', await response.text());
        } else {
          console.log("Confirmation email sent successfully");
        }
      } catch (emailError) {
        console.error('Error calling send-candidature-confirmation:', emailError);
        // Don't fail the whole submission for email error
      }
    }

    return new Response(
      JSON.stringify({
        success: true,
        contactId,
        candidatureId,
        isPartial: data.isPartial,
      }),
      {
        status: 200,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  } catch (error: any) {
    console.error("Error in submit-candidature:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
};

serve(handler);
