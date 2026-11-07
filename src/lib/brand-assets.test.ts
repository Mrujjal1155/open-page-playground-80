import { describe, expect, it } from "vitest";
import { brandAssets } from "./brand-assets";

describe("current uploaded brand assets", () => {
  it("uses current uploaded logo and favicon without an old image fallback", () => {
    expect(brandAssets({ site_brand_logo: "https://store.test/current-logo.webp", site_favicon: "https://store.test/current-icon.webp" }))
      .toEqual({ logo: "https://store.test/current-logo.webp", favicon: "https://store.test/current-icon.webp", appleIcon: "https://store.test/current-icon.webp" });
  });
  it("does not retain deleted branding", () => {
    expect(brandAssets({ site_brand_logo: "", site_favicon: "", site_apple_icon: "" }))
      .toEqual({ logo: "", favicon: "", appleIcon: "" });
  });
  it("uses the uploaded logo when a separate favicon is absent", () => {
    expect(brandAssets({ site_brand_logo: "https://store.test/current-logo.webp" }).favicon)
      .toBe("https://store.test/current-logo.webp");
  });
});