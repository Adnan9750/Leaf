export function normalizeOrderRef(value) {
  const alnum = String(value ?? "")
    .trim()
    .toUpperCase()
    .replace(/^#/, "")
    .replace(/[^A-Z0-9]/g, "");
  if (alnum.startsWith("LF") && alnum.length === 18) {
    return `${alnum.slice(0, 2)}-${alnum.slice(2, 10)}-${alnum.slice(10)}`;
  }
  if (alnum.startsWith("LF") && alnum.length === 10) {
    return `${alnum.slice(0, 2)}-${alnum.slice(2)}`;
  }
  return alnum;
}

export function isValidOrderNumber(value) {
  return /^LF-\d{8}-[A-Z0-9]{8}$/.test(normalizeOrderRef(value));
}

export function getOrderRef(order) {
  return order?.order_number || (order?.id != null ? String(order.id) : "");
}

export function formatOrderNumber(order) {
  if (!order) return "—";
  return order.order_number || (order.id != null ? `#${order.id}` : "—");
}
