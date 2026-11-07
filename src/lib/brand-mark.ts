let current = "";

/**
 * The single brand image used everywhere (header, placeholders, fallbacks) is
 * the logo the admin uploads in Website content. Nothing is bundled in the
 * code, so changing it in admin changes it across the whole site.
 */
export function setBrandMark(url?: string | null) {
  const next = (url || "").trim();
  current = next;
  try {
    localStorage.removeItem("qorix_brand_logo_url");
  } catch {
    /* ignore */
  }
}

export function getBrandMark(): string {
  return current;
}
