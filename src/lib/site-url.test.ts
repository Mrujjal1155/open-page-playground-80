import { describe, expect, it } from "vitest";
import { canonicalOrigin, PRODUCTION_SITE_URL } from "./site-url";

describe("new-store webhook origin", () => {
  it("uses this project's stable host rather than the imported domain", () => {
    expect(PRODUCTION_SITE_URL).toBe("https://project--f99b9d48-3a83-4712-9353-276260589aff-dev.lovable.app");
    expect(canonicalOrigin(PRODUCTION_SITE_URL)).toBe(PRODUCTION_SITE_URL);
  });
  it("does not register an authentication-gated preview host", () => {
    expect(canonicalOrigin("https://id-preview--f99b9d48-3a83-4712-9353-276260589aff.lovable.app")).toBe(PRODUCTION_SITE_URL);
  });
});