import { createFileRoute } from "@tanstack/react-router";
import { brandAssets } from "@/lib/brand-assets";

export const Route = createFileRoute("/api/public/brand-manifest")({
  server: {
    handlers: {
      GET: async () => {
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { data, error } = await supabaseAdmin.from("bot_settings")
          .select("key,value")
          .in("key", ["site_brand_name", "site_tagline", "site_brand_logo", "site_favicon", "site_apple_icon"]);
        if (error) return new Response("Brand settings unavailable", { status: 503 });
        const site = Object.fromEntries((data ?? []).map(row => [row.key, row.value ?? ""]));
        const { appleIcon } = brandAssets(site);
        return new Response(JSON.stringify({
          name: site["site_brand_name"] || "RESELLIO",
          short_name: site["site_brand_name"] || "RESELLIO",
          description: site["site_tagline"] || "Your Digital Supply Partner",
          id: "/", start_url: "/", scope: "/", display: "standalone",
          icons: appleIcon ? [{ src: appleIcon, sizes: "any", purpose: "any" }] : [],
        }), { headers: { "Content-Type": "application/manifest+json", "Cache-Control": "no-store" } });
      },
    },
  },
});