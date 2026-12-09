// Customer order: saved in a queue. The POS pulls it from /api/orders.
export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });
  const url = process.env.UPSTASH_REDIS_REST_URL, token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return res.status(500).json({ error: "Order system set nahi hai" });
  const b = req.body || {};
  const lines = Array.isArray(b.lines) ? b.lines.slice(0, 30).map(l => ({
    name: String(l.name || "").slice(0, 80),
    qty: Math.max(1, Math.min(50, Number(l.qty) || 1)),
    price: Math.max(0, Number(l.price) || 0),
    station: String(l.station || "Other").slice(0, 20)
  })) : [];
  if (!lines.length) return res.status(400).json({ error: "Order khaali hai" });
  const order = {
    id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    table: String(b.table || "").slice(0, 20),
    party: Math.max(1, Math.min(30, Number(b.party) || 1)),
    lines, total: lines.reduce((s, l) => s + l.price * l.qty, 0),
    shop: String(b.shop || "").slice(0, 60), at: Date.now()
  };
  const r = await fetch(url, { method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(["LPUSH", "orders", JSON.stringify(order)]) });
  if (!r.ok) return res.status(500).json({ error: "Save nahi hua" });
  return res.status(200).json({ ok: true, id: order.id });
}
