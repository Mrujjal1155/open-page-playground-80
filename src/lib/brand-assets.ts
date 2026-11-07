export function brandAssets(site?: Record<string, string>) {
  const logo = (site?.["site_brand_logo"] ?? "").trim();
  const favicon = (site?.["site_favicon"] ?? "").trim() || logo;
  const appleIcon = (site?.["site_apple_icon"] ?? "").trim() || favicon;
  return { logo, favicon, appleIcon };
}