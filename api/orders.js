// POS pulls waiting orders (owner password required). Each order is handed over once.
export default async function handler(req, res) {
  if (req.method !== "GET") return res.status(405).json({ error: "GET only" });
  if (!process.env.ADMIN_PASS || req.headers["x-admin-pass"] !== process.env.ADMIN_PASS)
    return res.status(401).json({ error: "Admin password galat hai" });
  const url = process.env.UPSTASH_REDIS_REST_URL, token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return res.status(500).json({ error: "Order system set nahi hai" });
  const orders = [];
  for (let i = 0; i < 50; i++) {
    const r = await fetch(url, { method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify(["RPOP", "orders"]) });
    const j = await r.json();
    if (!j.result) break;
    try { orders.push(JSON.parse(j.result)); } catch (e) {}
  }
  return res.status(200).json({ orders });
}
