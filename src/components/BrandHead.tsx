import { useEffect } from "react";
import { useSiteContent } from "@/lib/use-site-content";
import { brandAssets } from "@/lib/brand-assets";

/**
 * Keeps browser icons aligned with current admin uploads after live edits.
 */
function setLink(rel: string, href: string, type?: string) {
  if (typeof document === "undefined") return;
  const selector = `link[rel="${rel}"]`;
  document.querySelectorAll(selector).forEach((el) => el.parentNode?.removeChild(el));
  const link = document.createElement("link");
  link.rel = rel;
  link.href = href;
  if (type) link.type = type;
  document.head.appendChild(link);
}

function setMeta(attr: "property" | "name", key: string, content: string) {
  if (typeof document === "undefined") return;
  let el = document.head.querySelector(`meta[${attr}="${key}"]`) as HTMLMetaElement | null;
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.content = content;
}

export function BrandHead() {
  const { site } = useSiteContent();
  const { favicon, appleIcon } = brandAssets(site);

  useEffect(() => {
    if (!site) return;
    if (!favicon) {
      document.querySelectorAll('link[rel="icon"], link[rel="shortcut icon"]').forEach(el => el.remove());
    }
    const type = favicon.endsWith(".ico") ? "image/x-icon" : favicon.endsWith(".svg") ? "image/svg+xml" : "image/png";
    if (favicon) {
      setLink("icon", favicon, type);
      setLink("shortcut icon", favicon, type);
    }
    if (appleIcon) setLink("apple-touch-icon", appleIcon);
    else document.querySelectorAll('link[rel="apple-touch-icon"]').forEach(el => el.remove());
  }, [favicon, appleIcon, site]);

  return null;
}
