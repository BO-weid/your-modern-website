import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const PREVIEW = "https://id-preview--77167c3a-cdce-45f9-99ec-e6cc9b947e31.lovable.app";
const FILES = [
  { name: "email-piano-banner.jpg", id: "ccaa33a1-05a7-42d4-ada3-09190d8e86ab" },
  { name: "email-piano-portrait.jpg", id: "c0f3eef0-3691-4e23-8ad7-cfce607bc779" },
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
// v4
