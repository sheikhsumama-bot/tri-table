// AI helper. Keys stay on the server. Menu scan uses the key the owner saved in POS (sent per request).
// Customer AI waiter uses GROQ_API_KEY from Vercel settings only.
const MODEL = () => process.env.GROQ_MODEL || "meta-llama/llama-4-scout-17b-16e-instruct";
const TEXT_MODEL = () => process.env.GROQ_TEXT_MODEL || "llama-3.3-70b-versatile";

async function groq(key, body) {
  const r = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });
  if (!r.ok) throw new Error("AI service ne jawab nahi diya");
  return (await r.json()).choices[0].message.content;
}

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });
  const { task } = req.body || {};

  if (task === "chat") {
    // Customer waiter: answers only from the menu. Short questions only.
    const key = process.env.GROQ_API_KEY;
    if (!key) return res.status(200).json({ answer: "AI abhi band hai. Waiter ko bulayein." });
    const q = String(req.body.question || "").slice(0, 300);
    const menu = JSON.stringify((req.body.menu || []).slice(0, 80));
    const system = `You are the friendly waiter of ${String(req.body.shop || "this restaurant").slice(0, 60)}.
Answer ONLY using this menu JSON: ${menu}
Rules: never invent dishes or prices. If unknown, say so and suggest calling the waiter. For allergies, only say what the menu states and advise confirming with staff. Reply in short Urdu-English mix, max 3 sentences.`;
    try {
      const answer = await groq(key, { model: TEXT_MODEL(), max_tokens: 200,
        messages: [{ role: "system", content: system }, { role: "user", content: q }] });
      return res.status(200).json({ answer });
    } catch (e) { return res.status(200).json({ answer: "Abhi jawab nahi aa raha. Waiter ko bulayein." }); }
  }

  if (task === "menu_from_image") {
    if (!process.env.ADMIN_PASS || req.headers["x-admin-pass"] !== process.env.ADMIN_PASS)
      return res.status(401).json({ error: "Admin password galat hai" });
    const key = req.headers["x-groq-key"] || process.env.GROQ_API_KEY;
    if (!key) return res.status(400).json({ error: "POS mein Groq key save karein" });
    const image = req.body.image;
    if (!image) return res.status(400).json({ error: "Photo nahi mili" });
    const prompt = `Read this restaurant menu photo. Return ONLY JSON: {"items":[{"name":"","price":0,"cat":"Starters|Main|Karahi|BBQ|Drinks|Desserts|Other"}]}. PKR numbers only. Skip unreadable lines.`;
    try {
      const content = await groq(key, { model: MODEL(), response_format: { type: "json_object" },
        messages: [{ role: "user", content: [{ type: "text", text: prompt }, { type: "image_url", image_url: { url: image } }] }] });
      let parsed = {};
      try { parsed = JSON.parse(content); } catch (e) {}
      return res.status(200).json({ items: parsed.items || [] });
    } catch (e) { return res.status(500).json({ error: "AI menu nahi padh saka" }); }
  }

  return res.status(400).json({ error: "Galat request" });
}
