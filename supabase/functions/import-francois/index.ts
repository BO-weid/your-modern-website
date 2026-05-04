import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import data from './data.json' with { type: 'json' }

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response(null, { headers: corsHeaders })

  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
  )

  // Fetch all talents
  const all: any[] = []
  let from = 0
  const size = 1000
  while (true) {
    const { data: rows, error } = await supabase
      .from('crm_talents')
      .select('id,email,nom,prenom')
      .range(from, from + size - 1)
    if (error) return new Response(JSON.stringify({ error: error.message }), { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } })
    if (!rows || rows.length === 0) break
    all.push(...rows)
    if (rows.length < size) break
    from += size
  }

  // Index by email and by nom+prenom
  const byEmail = new Map<string, string>()
  const byName = new Map<string, string>()
  for (const t of all) {
    if (t.email) byEmail.set(t.email.trim().toLowerCase(), t.id)
    const n = (t.nom ?? '').trim().toLowerCase()
    const p = (t.prenom ?? '').trim().toLowerCase()
    if (n || p) byName.set(`${n}|${p}`, t.id)
  }

  let matched = 0, unmatched = 0, errors = 0
  const items = data as Array<{ email: string; nom: string; prenom: string; commentaire: string }>
  for (const it of items) {
    let id = it.email ? byEmail.get(it.email) : undefined
    if (!id) id = byName.get(`${it.nom}|${it.prenom}`)
    if (!id) { unmatched++; continue }
    const { error } = await supabase
      .from('crm_talents')
      .update({ commentaire_francois: it.commentaire })
      .eq('id', id)
    if (error) errors++
    else matched++
  }

  return new Response(
    JSON.stringify({ total: items.length, matched, unmatched, errors }),
    { headers: { ...corsHeaders, 'Content-Type': 'application/json' } },
  )
})
