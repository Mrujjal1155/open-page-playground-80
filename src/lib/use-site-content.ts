import { useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useMatch } from "@tanstack/react-router";
import { getSiteContent } from "@/lib/shop.functions";
import { siteLinks, siteValue, type SiteContent, type SiteLink } from "@/lib/site-content";
import { subscribeSiteUpdate } from "@/lib/site-refresh";
import { setBrandMark } from "@/lib/brand-mark";

export function useSiteContent() {
  const qc = useQueryClient();
  const root = useMatch({ from: "__root__" });
  const { data } = useQuery<SiteContent>({
    queryKey: ["site-content"],
    queryFn: () => getSiteContent(),
    ...(root.loaderData ? { initialData: root.loaderData as SiteContent } : {}),
    // Live content: no stale window, refresh on focus/reconnect and poll softly
    staleTime: 0,
    refetchOnMount: true,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
    refetchInterval: 15_000,
  });

  useEffect(() => {
    return subscribeSiteUpdate(() => {
      qc.invalidateQueries({ queryKey: ["site-content"] });
    });
  }, [qc]);

  const v = (key: string) => siteValue(data, key);
  // Keep the shared brand mark (placeholders + logo fallback) in sync with the
  // logo uploaded in admin.
  useEffect(() => {
    if (data) setBrandMark(siteValue(data, "site_brand_logo"));
  }, [data]);
  const links = (key: string): SiteLink[] => siteLinks(data, key);
  return { site: data, v, links };
}
