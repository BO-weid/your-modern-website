import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { sendSlackNotification } from "../_shared/slack-notifications.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { contactName, email, positionType } = await req.json();

    await sendSlackNotification({
      leadType: 'candidature',
      contactName: contactName || 'Inconnu',
      email: email || '',
      details: {
        'Poste': positionType || 'Non précisé',
        'Type': 'Candidature RH (professeur)',
      },
    });

    return new Response(JSON.stringify({ success: true }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Error in notify-hr-application:', error);
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
