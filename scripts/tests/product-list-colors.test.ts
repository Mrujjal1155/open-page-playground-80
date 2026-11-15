import { describe, expect, it } from "bun:test";
import { PRODUCT_LIST_COLORS, productListStyle } from "../../src/lib/bot/shop-layout";
import { stockRowStyle } from "../../src/lib/bot/catalogue";

describe("product list button colours", () => {
  it("product rows use Telegram's plain colour", () => {
    expect(productListStyle("product")).toBe("default");
    expect(PRODUCT_LIST_COLORS.product).toBe("default");
  });

  it("the three control buttons under the product list are blue", () => {
    expect(productListStyle("nav")).toBe("primary");
    expect(PRODUCT_LIST_COLORS.nav).toBe("primary");
  });

  it("an admin choice still wins over the default", () => {
    expect(productListStyle("product", " PRIMARY ")).toBe("primary");
    expect(productListStyle("nav", "danger")).toBe("danger");
  });

  it("a junk saved value falls back instead of breaking the keyboard", () => {
    expect(productListStyle("nav", "purple")).toBe("primary");
    expect(productListStyle("product", "")).toBe("default");
  });

  it("a sold-out product still stands out in red", () => {
    expect(stockRowStyle({ stock: 0 }, productListStyle("product"))).toBe("danger");
    expect(stockRowStyle({ stock: 12 }, productListStyle("product"))).toBe("default");
  });
});
