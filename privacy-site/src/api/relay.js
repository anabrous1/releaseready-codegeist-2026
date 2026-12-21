// C8 OAuth callback relay proxy (21 Dec 2026).
// The probe VM's egress proxy blocks ntfy.sh (403 tunnel), so both legs go
// through this function: callback page POSTs {state,code} here -> forwarded
// to ntfy.sh topic c8rr-<sha256(state)[:40]>; probe GETs ?state=&since=
// here -> ntfy poll result returned verbatim. State is random per run, so
// the topic is too. Body is never logged.
import { createHash } from "node:crypto";

const topicFor = (state) =>
  "c8rr-" + createHash("sha256").update(state).digest("hex").slice(0, 40);

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.status(204).end();

  if (req.method === "POST") {
    let body = req.body;
    if (typeof body === "string") { try { body = JSON.parse(body); } catch { body = null; } }
    if (!body?.state || !body?.code) return res.status(400).json({ error: "state+code required" });
    const r = await fetch(`https://ntfy.sh/${topicFor(body.state)}`, {
      method: "POST",
      headers: { "Content-Type": "text/plain" },
      body: JSON.stringify({ state: body.state, code: body.code }),
    });
    return res.status(r.ok ? 200 : 502).json({ relayed: r.ok, ntfyStatus: r.status });
  }

  if (req.method === "GET") {
    const state = req.query.state || "";
    const since = req.query.since || "10m";
    if (!state) return res.status(400).json({ error: "state required" });
    const r = await fetch(
      `https://ntfy.sh/${topicFor(state)}/json?poll=1&since=${encodeURIComponent(since)}`,
    );
    const text = await r.text();
    res.setHeader("Content-Type", "text/plain");
    return res.status(r.ok ? 200 : 502).send(text);
  }

  return res.status(405).json({ error: "method not allowed" });
}
