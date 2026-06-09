import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const PREVIEW = "https://id-preview--77167c3a-cdce-45f9-99ec-e6cc9b947e31.lovable.app";
const FILES = [
  { name: "email-francois-libert.jpg", id: "f5d2bf5d-7ee5-402b-adf8-e4b525890ca9" },
];

Deno.serve(async () => {
  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const results: any[] = [];
  for (const f of FILES) {
    const url = `${PREVIEW}/__l5e/assets-v1/${f.id}/${f.name}`;
    const res = await fetch(url);
    const buf = new Uint8Array(await res.arrayBuffer());
    const { error } = await sb.storage.from("blog-images").upload(f.name, buf, { contentType: "image/jpeg", upsert: true });
    results.push({ name: f.name, size: buf.length, error: error?.message });
  }
  return new Response(JSON.stringify(results, null, 2), { headers: { "content-type": "application/json" } });
});
// v3
