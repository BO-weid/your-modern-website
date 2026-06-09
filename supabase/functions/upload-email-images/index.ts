import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const PREVIEW = "https://id-preview--77167c3a-cdce-45f9-99ec-e6cc9b947e31.lovable.app";
// name = storage path in bucket; url = public source to fetch
const FILES = [
  { name: "email-piano-banner.jpg", url: `${PREVIEW}/email-talents-banner-v2.png`, contentType: "image/png" },
];

Deno.serve(async () => {
  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const results: any[] = [];
  for (const f of FILES) {
    const res = await fetch(f.url);
    const buf = new Uint8Array(await res.arrayBuffer());
    const { error } = await sb.storage.from("blog-images").upload(f.name, buf, { contentType: f.contentType, upsert: true });
    results.push({ name: f.name, size: buf.length, error: error?.message });
  }
  return new Response(JSON.stringify(results, null, 2), { headers: { "content-type": "application/json" } });
});
// v7
