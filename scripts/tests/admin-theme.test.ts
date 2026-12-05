import { describe, expect, test } from "bun:test";
import { resolveAdminTheme } from "../../src/lib/admin-theme";

describe("fixed admin appearance", () => {
  test("all previous selections and missing preferences resolve to deep black", () => {
    for (const value of [null, "darkpan", "legacy", "dark", "light", "black", "unknown"]) {
      expect(resolveAdminTheme(value)).toBe("black");
    }
  });
});