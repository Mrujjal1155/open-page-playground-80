/** Qorix reseller API contract; kept separate from action-based suppliers. */
export function isQorixSupplier(s: { key: string; base_url: string }) {
  return /^(qorix|qorixlab)$/i.test(s.key);
}

export function qorixOrderRef(id: string) {
  return `resellio-qorix-${id}`;
}

export function qorixDeliveredOrder(order: any): { code: string | null; items: string[] } {
  return {
    code: order?.id != null ? String(order.id) : null,
    items: order?.status === "completed" && Array.isArray(order.items)
      ? order.items.filter((item: unknown): item is string => typeof item === "string" && Boolean(item.trim()))
      : [],
  };
}