import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    console.log('Deleting all nous_rencontrer interactions...');

    // Delete all nous_rencontrer interactions
    const { error, count } = await supabase
      .from('interactions')
      .delete({ count: 'exact' })
      .eq('interaction_type', 'nous_rencontrer');

    if (error) {
      console.error('Error deleting interactions:', error);
      throw error;
    }

    console.log(`Successfully deleted ${count} nous_rencontrer interactions`);

    return new Response(
      JSON.stringify({ 
        success: true, 
        deletedCount: count,
        message: `${count} inscriptions JPO supprimées` 
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error: unknown) {
    console.error('Error:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return new Response(
      JSON.stringify({ success: false, error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
