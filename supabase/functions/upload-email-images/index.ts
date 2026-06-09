import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const PREVIEW = "https://id-preview--77167c3a-cdce-45f9-99ec-e6cc9b947e31.lovable.app";
const FILES = [
  { name: "email-volley-banner.jpg", id: "cedbebd0-43d3-416e-b888-61c291b65c3c", filename: "email-volley-banner.png" },
  { name: "email-volley-portrait.jpg", id: "006be8af-1c75-499f-9a57-3aee20383e6c", filename: "email-volley-portrait.png" },
];

Deno.serve(async () => {
  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const results: any[] = [];
  for (const f of FILES) {
    const url = `${PREVIEW}/__l5e/assets-v1/${f.id}/${f.filename}`;
    const res = await fetch(url);
    const buf = new Uint8Array(await res.arrayBuffer());
    const { error } = await sb.storage.from("blog-images").upload(f.name, buf, { contentType: "image/png", upsert: true });
    results.push({ name: f.name, size: buf.length, error: error?.message });
  }
  return new Response(JSON.stringify(results, null, 2), { headers: { "content-type": "application/json" } });
});
// v5
