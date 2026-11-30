import { afterEach, expect, mock, test } from "bun:test";
import { supplierBalance, supplierOrder, supplierPing, supplierProducts } from "../../src/lib/suppliers/api.server";
import { isQorix, qorixBase } from "../../src/lib/suppliers/qorix";

const originalFetch = globalThis.fetch;
const supplier = { id: "fixture-qorix", key: "qorixlab", name: "Qorix", base_url: "https://resellio.store/api/public/reseller/v1", api_key: "fixture-not-a-real-key" };
const productId = "8f2c1e4a-0000-4000-8000-000000000001";
afterEach(() => { globalThis.fetch = originalFetch; });

test("Qorix accepts documented base and canonicalizes www, root and docs without duplicate v1", () => {
  for (const base_url of [supplier.base_url, supplier.base_url + "/", "https://www.resellio.store/api/public/reseller/v1", "https://resellio.store", "https://resellio.store/reseller/docs"]) {
    expect(qorixBase({ base_url })).toBe(supplier.base_url);
  }
  expect(isQorix({ key: "custom", base_url: supplier.base_url })).toBe(true);
  for (const base_url of ["https://resellio.store.evil.example", "http://resellio.store", "https://user:pass@resellio.store", "https://resellio.store/v1", "https://resellio.store?key=bad"]) {
    expect(() => qorixBase({ base_url })).toThrow();
  }
});

test("connection and balance use authenticated /me and reseller USD balance", async () => {
  const calls: Array<{ url: string; init?: RequestInit }> = [];
  globalThis.fetch = (async (url, init) => {
    calls.push({ url: String(url), ...(init ? { init } : {}) });
    return Response.json({ ok: true, reseller: { balance: 4.25, currency: "USD" } });
  }) as typeof fetch;
  expect(await supplierPing(supplier)).toEqual({ ok: true, status: "active" });
  expect(await supplierBalance(supplier)).toEqual({ balance: 4.25, currency: "USD" });
  expect(calls).toHaveLength(2);
  for (const call of calls) {
    expect(call.url).toBe(supplier.base_url + "/me");
    expect(new Headers(call.init?.headers).get("Authorization")).toBe("Bearer " + supplier.api_key);
    expect(new Headers(call.init?.headers).get("X-API-Key")).toBe(supplier.api_key);
    expect(call.init?.redirect).toBe("manual");
  }
});

test("catalogue uses /products preserving UUID, discounted price, stock and details", async () => {
  let requestUrl = "";
  globalThis.fetch = (async (url) => {
    requestUrl = String(url);
    return Response.json({ ok: true, products: [{ id: productId, name: "Plan", price: 4.25, retail_price: 6.5, stock: 37, in_stock: true, min_qty: 2, quick_guide: "Guide" }, { id: "unlimited", price: 1, stock: null, stock_unlimited: true, in_stock: true }, { id: "sold", price: 1, stock: 5, in_stock: false }] });
  }) as typeof fetch;
  const rows = await supplierProducts(supplier);
  expect(requestUrl).toBe(supplier.base_url + "/products");
  expect(rows[0]).toMatchObject({ external_id: productId, cost_price: 4.25, stock: 37, min_qty: 2, raw: { quick_guide: "Guide" } });
  expect(rows[1]?.stock).toBe(9999);
  expect(rows[2]?.stock).toBe(0);
});

test("malformed catalogue fails rather than emptying stock", async () => {
  globalThis.fetch = mock(async () => Response.json({ ok: true })) as unknown as typeof fetch;
  await expect(supplierProducts(supplier)).rejects.toThrow("catalogue");
});

test("401 remains a key error and never probes unrelated endpoints", async () => {
  const calls = mock(async () => Response.json({ ok: false, error: "Invalid API key" }, { status: 401 }));
  globalThis.fetch = calls as unknown as typeof fetch;
  await expect(supplierPing(supplier)).rejects.toThrow("Invalid API key");
  expect(calls).toHaveBeenCalledTimes(1);
});

test("redirect is rejected without forwarding credentials", async () => {
  const calls = mock(async () => new Response(null, { status: 302, headers: { Location: "https://other.example" } }));
  globalThis.fetch = calls as unknown as typeof fetch;
  await expect(supplierPing(supplier)).rejects.toThrow("redirected");
  expect(calls).toHaveBeenCalledTimes(1);
});

test("order keeps UUID and identical header/body reference and forwards buyer inputs", async () => {
  let requestUrl = "";
  let requestBody: Record<string, unknown> = {};
  let requestHeaders = new Headers();
  globalThis.fetch = (async (url, init) => {
    requestUrl = String(url);
    requestBody = JSON.parse(String(init?.body));
    requestHeaders = new Headers(init?.headers);
    return Response.json({ ok: true, order: { id: "order-1", status: "completed", items: ["email1:pass1", "email2:pass2"] } }, { status: 201 });
  }) as typeof fetch;
  expect(await supplierOrder(supplier, productId, 2, "local-order-1", { customerEmail: "buyer@example.com", customerInputs: { canva_email: "buyer@example.com" } })).toEqual({ code: "order-1", items: ["email1:pass1", "email2:pass2"] });
  expect(requestUrl).toBe(supplier.base_url + "/orders");
  expect(requestHeaders.get("Idempotency-Key")).toBe("local-order-1");
  expect(requestBody).toEqual({ product_id: productId, quantity: 2, external_ref: "local-order-1", customer_email: "buyer@example.com", customer_inputs: { canva_email: "buyer@example.com" } });
});

test("one-shot pending keeps accepted ID without resubmitting or delivering premature items", async () => {
  const calls = mock(async () => Response.json({ ok: true, order: { id: "pending-1", status: "pending", items: ["not-delivered"] } }));
  globalThis.fetch = calls as unknown as typeof fetch;
  expect(await supplierOrder(supplier, productId, 1, "pending-ref", { oneShot: true })).toEqual({ code: "pending-1", items: [] });
  expect(calls).toHaveBeenCalledTimes(1);
});

test("409 stock rejection does not automatically retry a charged endpoint", async () => {
  const calls = mock(async () => Response.json({ ok: false, error: "Product temporarily unavailable" }, { status: 409 }));
  globalThis.fetch = calls as unknown as typeof fetch;
  await expect(supplierOrder(supplier, productId, 1, "stock-ref")).rejects.toThrow("Product temporarily unavailable");
  expect(calls).toHaveBeenCalledTimes(1);
});

test("quantity outside 1–50 and empty references fail before purchase", async () => {
  const calls = mock(async () => Response.json({ ok: true }));
  globalThis.fetch = calls as unknown as typeof fetch;
  for (const qty of [0, 51, 2.5]) await expect(supplierOrder(supplier, productId, qty, "ref")).rejects.toThrow("1–50");
  await expect(supplierOrder(supplier, productId, 1, "")).rejects.toThrow("reference");
  expect(calls).not.toHaveBeenCalled();
});