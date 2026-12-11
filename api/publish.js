// Saves the menu to the repository. Vercel then redeploys the site automatically.
export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "POST only" });
  if (!process.env.ADMIN_PASS || req.headers["x-admin-pass"] !== process.env.ADMIN_PASS)
    return res.status(401).json({ error: "Admin password galat hai" });
  const { GITHUB_TOKEN, GITHUB_REPO, GITHUB_BRANCH } = process.env;
  if (!GITHUB_TOKEN || !GITHUB_REPO) return res.status(500).json({ error: "Server setup adhoora hai" });
  const branch = GITHUB_BRANCH || "main";
  const url = `https://api.github.com/repos/${GITHUB_REPO}/contents/data/menu.json`;
  const headers = { Authorization: `Bearer ${GITHUB_TOKEN}`, Accept: "application/vnd.github+json", "User-Agent": "tritable" };
  const cur = await fetch(`${url}?ref=${branch}`, { headers });
  const sha = cur.ok ? (await cur.json()).sha : undefined;
  const content = Buffer.from(JSON.stringify(req.body.menu, null, 1)).toString("base64");
  const put = await fetch(url, { method: "PUT", headers, body: JSON.stringify({ message: "Menu update", content, sha, branch }) });
  if (!put.ok) return res.status(500).json({ error: "GitHub par save nahi hua: " + put.status });
  return res.status(200).json({ ok: true });
}
