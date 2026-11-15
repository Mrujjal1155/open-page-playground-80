import { afterEach, describe, expect, it, vi } from "vitest";
import { supplierBalance, supplierOrder, supplierProducts, supplierSupportsWebhooks } from "./api.server";
import { qorixOrderRef } from "./qorix";

const supplier = { id: "supplier-id", key: "qorixlab", name: "Qorix", base_url: "https://qorixlab.com/api/public/reseller/v1", api_key: "test-only-key" };
const respond = (data: unknown, status = 200) => {
  const mock = vi.fn().mockImplementation(async () => new Response(JSON.stringify(data), { status }));
  vi.stubGlobal("fetch", mock);
  return mock;
};
afterEach(() => vi.unstubAllGlobals());
describe("Qorix supplier contract", () => {
  it.each([301, 302, 303, 307, 308])("rejects HTTP %s redirects without forwarding credentials or parsing the body", async (status) => {
    const fetch = vi.fn().mockResolvedValue(new Response("not JSON", {
      status,
      headers: { Location: "https://other.example/me" },
    }));
    vi.stubGlobal("fetch", fetch);
    await expect(supplierBalance(supplier)).rejects.toThrow(`Qorix redirect refused (HTTP ${status})`);
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(fetch.mock.calls[0]?.[1].redirect).toBe("manual");
  });
  it("accepts the configured www Qorix endpoint without following redirects", async () => {
    const fetch = respond({ ok: true, reseller: { balance: 128.40, currency: "USD" } });
    expect(await supplierBalance({ ...supplier, base_url: "https://www.qorixlab.com/api/public/reseller/v1" })).toEqual({ balance: 128.40, currency: "USD" });
    expect(fetch.mock.calls[0]?.[0]).toBe("https://www.qorixlab.com/api/public/reseller/v1/me");
    expect(fetch.mock.calls[0]?.[1].redirect).toBe("manual");
  });
  it("rejects lookalike hosts before sending the API key", async () => {
    const fetch = respond({ ok: true });
    await expect(supplierBalance({ ...supplier, base_url: "https://www.qorixlab.com.example.org" })).rejects.toThrow("Qorix requires");
    expect(fetch).not.toHaveBeenCalled();
  });
  it("reads the nested USD wallet through bearer-authenticated /me", async () => {
    const fetch = respond({ ok: true, reseller: { balance: 128.40, currency: "USD" } });
    expect(await supplierBalance(supplier)).toEqual({ balance: 128.40, currency: "USD" });
    expect(fetch.mock.calls[0]?.[0]).toBe(`${supplier.base_url}/me`);
    expect(fetch.mock.calls[0]?.[1].headers.Authorization).toBe("Bearer test-only-key");
    expect(fetch.mock.calls[0]?.[1].redirect).toBe("manual");
  });
  it("uses discounted 4.24 cost rather than 4.99 retail and keeps UUID IDs", async () => {
    const id = "b2c10000-0000-4000-8000-000000000001";
    respond({ ok: true, products: [{ id, name: "Netflix", price: 4.24, retail_price: 4.99, stock: 37, in_stock: true }] });
    expect((await supplierProducts(supplier))[0]).toMatchObject({ external_id: id, cost_price: 4.24, stock: 37, min_qty: 1 });
  });
  it("omits explicitly unavailable catalogue entries", async () => {
    respond({ ok: true, products: [{ id: "sold", in_stock: false, stock: 0 }] });
    expect(await supplierProducts(supplier)).toEqual([]);
  });
  it("retains the same external reference and UUID when replaying an order", async () => {
    const fetch = respond({ ok: true, duplicate: true, order: { id: "upstream", status: "completed", items: ["email:pass"] } }, 201);
    const ref = qorixOrderRef("local-order");
    expect(await supplierOrder(supplier, "uuid-product", 1, ref)).toEqual({ code: "upstream", items: ["email:pass"] });
    await supplierOrder(supplier, "uuid-product", 1, ref);
    const first = JSON.parse(fetch.mock.calls[0]?.[1].body);
    expect(first).toEqual({ product_id: "uuid-product", quantity: 1, channel: "website", external_ref: ref });
    expect(fetch.mock.calls[1]?.[1].body).toBe(fetch.mock.calls[0]?.[1].body);
  });
  it("does not deliver pending credentials even when items are present", async () => {
    respond({ ok: true, order: { id: "upstream", status: "pending", items: ["not-ready"] } });
    expect(await supplierOrder(supplier, "product", 1, "stable-ref")).toEqual({ code: "upstream", items: [] });
  });
  it("does not treat completed with empty items as delivered", async () => {
    respond({ ok: true, order: { id: "upstream", status: "completed", items: [] } });
    expect((await supplierOrder(supplier, "product", 1, "stable-ref")).items).toEqual([]);
  });
  it("rejects insufficient wallet balance without automatic paid retries", async () => {
    const fetch = respond({ ok: false, error: "Insufficient balance" }, 402);
    await expect(supplierOrder(supplier, "product", 1, "stable-ref")).rejects.toThrow("HTTP 402");
    expect(fetch).toHaveBeenCalledTimes(1);
  });
  it("does not register an undocumented action-based webhook", () => {
    expect(supplierSupportsWebhooks(supplier)).toBe(false);
  });
});