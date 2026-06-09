import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const FILES = [
  { name: "email-melvin-volley.jpg", url: "https://id-preview--77167c3a-cdce-45f9-99ec-e6cc9b947e31.lovable.app/__l5e/assets-v1/f50e9541-2f02-44eb-86ec-b03eea62f9b4/email-melvin-volley.jpg" },
  { name: "email-lisa-piano.jpg", url: "https://id-preview--77167c3a-cdce-45f9-99ec-e6cc9b947e31.lovable.app/__l5e/assets-v1/69310562-ac07-4ba7-83ca-fdede81bd894/email-lisa-piano.jpg" },
  { name: "email-volley-banner.jpg", url: "https://id-preview--77167c3a-cdce-45f9-99ec-e6cc9b947e31.lovable.app/__l5e/assets-v1/345bac5d-c5bb-432a-8f4d-0133ad80ebc2/email-volley-banner.jpg" },
  { name: "email-piano-banner.jpg", url: "https://id-preview--77167c3a-cdce-45f9-99ec-e6cc9b947e31.lovable.app/__l5e/assets-v1/4f244639-932b-4e3f-9b22-935fc956897d/email-piano-banner.jpg" },
];

Deno.serve(async () => {
  const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
  const results: any[] = [];
  for (const f of FILES) {
    const res = await fetch(f.url);
    const buf = new Uint8Array(await res.arrayBuffer());
    const { error } = await sb.storage.from("blog-images").upload(f.name, buf, { contentType: "image/jpeg", upsert: true });
    results.push({ name: f.name, size: buf.length, error: error?.message });
  }
  return new Response(JSON.stringify(results, null, 2), { headers: { "content-type": "application/json" } });
});
