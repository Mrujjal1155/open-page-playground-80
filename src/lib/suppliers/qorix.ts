/** Qorix's reseller v1 API is not the generic Qamify /v1 dialect. */
export function isQorix(s: { key: string; base_url: string }) {
  if (/^qorix(?:lab)?$/i.test(s.key)) return true;
  try {
    return ["qorixlab.com", "www.qorixlab.com"].includes(new URL(s.base_url).hostname);
  } catch { return false; }
}

export function qorixBase(s: { base_url: string }) {
  try {
    const url = new URL(s.base_url || "https://qorixlab.com/api/public/reseller/v1");
    if (url.protocol !== "https:" || !["qorixlab.com", "www.qorixlab.com"].includes(url.hostname) ||
      url.username || url.password || url.port || url.search || url.hash ||
      !["", "/reseller/docs", "/api/public/reseller", "/api/public/reseller/v1"].includes(url.pathname.replace(/\/+$/, ""))) throw new Error("invalid");
    return "https://qorixlab.com/api/public/reseller/v1";
  } catch { throw new Error("Unsupported Qorix API address. Use https://qorixlab.com/api/public/reseller/v1"); }
}