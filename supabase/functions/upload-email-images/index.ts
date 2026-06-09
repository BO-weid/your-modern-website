import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const PREVIEW = "https://id-preview--77167c3a-cdce-45f9-99ec-e6cc9b947e31.lovable.app";
const FILES = [
  { name: "email-melvin-volley.jpg", id: "560d094b-cb96-4d92-8594-cb5f7667e6b4" },
  { name: "email-lisa-piano.jpg", id: "b812470d-ddb3-42b5-b93b-6c17b41bb373" },
  { name: "email-piano-banner.jpg", id: "790edfa5-3351-4d8a-a259-5565394f03cd" },
  { name: "email-volley-banner.jpg", id: "f6fc7e72-a428-41db-973f-5fc42d1c0b80" },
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
// v2
