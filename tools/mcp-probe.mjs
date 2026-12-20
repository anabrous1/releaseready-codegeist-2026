#!/usr/bin/env node
// C8 MCP-surface probe (21 Dec 2026).
//
// Tests every non-browser auth route against the ReleaseReady Forge MCP
// endpoint, read-only (initialize / tools/list / tools/call evaluate-release):
//   1. no auth            -> expect 401 invalid_token (endpoint alive)
//   2. Basic email:token  -> Atlassian API-token auth (documented for the
//      Rovo MCP server v1/v2; undocumented for /forge/<appId> — this probe
//      settles it empirically). Credentials come from env only
//      (FORGE_EMAIL / FORGE_API_TOKEN, i.e. GitHub Actions secrets) and are
//      never printed; output is redacted defensively.
//   3. same Basic auth against https://mcp.atlassian.com/v2/mcp to separate
//      "org API-token auth disabled / token scope" from "forge endpoint
//      rejects Basic".
// Exit code is always 0: this is a probe, the printed verdict is the result.

const APP_ID = "6e035bab-0c28-4d60-9cf9-9162d32966f1";
const FORGE_URL = `https://mcp.atlassian.com/forge/${APP_ID}`;
const V2_URL = "https://mcp.atlassian.com/v2/mcp";
const email = process.env.FORGE_EMAIL || "";
const token = process.env.FORGE_API_TOKEN || "";

function redact(s) {
  let out = String(s);
  if (token) out = out.split(token).join("[REDACTED]");
  if (email) out = out.split(email).join("[EMAIL]");
  return out;
}

function parseBody(text) {
  // Streamable HTTP may answer JSON or SSE (data: lines).
  const trimmed = text.trim();
  if (!trimmed) return null;
  try { return JSON.parse(trimmed); } catch { /* SSE below */ }
  let last = null;
  for (const line of trimmed.split("\n")) {
    if (line.startsWith("data:")) {
      try { last = JSON.parse(line.slice(5).trim()); } catch { /* keep */ }
    }
  }
  return last ?? { raw: trimmed.slice(0, 500) };
}

async function rpc(url, authHeader, method, params, id, sessionId) {
  const headers = {
    "Content-Type": "application/json",
    Accept: "application/json, text/event-stream",
    "MCP-Protocol-Version": "2025-03-26",
  };
  if (authHeader) headers.Authorization = authHeader;
  if (sessionId) headers["Mcp-Session-Id"] = sessionId;
  const body = { jsonrpc: "2.0", method, params };
  if (id !== null) body.id = id;
  const res = await fetch(url, { method: "POST", headers, body: JSON.stringify(body) });
  const text = await res.text();
  return {
    status: res.status,
    sessionId: res.headers.get("mcp-session-id"),
    wwwAuth: res.headers.get("www-authenticate"),
    traceId: res.headers.get("atl-traceid"),
    json: parseBody(text),
  };
}

const INIT = {
  protocolVersion: "2025-03-26",
  capabilities: {},
  clientInfo: { name: "releaseready-c8-probe", version: "1.0.0" },
};

async function probeEndpoint(label, url, authHeader) {
  console.log(`\n=== ${label} ${url} ===`);
  const init = await rpc(url, authHeader, "initialize", INIT, 1, null);
  console.log(`initialize -> HTTP ${init.status} trace=${init.traceId ?? "-"}`);
  if (init.wwwAuth) console.log(`  WWW-Authenticate: ${redact(init.wwwAuth)}`);
  console.log(`  body: ${redact(JSON.stringify(init.json)).slice(0, 1200)}`);
  if (init.status !== 200) return { ok: false, status: init.status };
  await rpc(url, authHeader, "notifications/initialized", {}, null, init.sessionId).catch(() => {});
  const list = await rpc(url, authHeader, "tools/list", {}, 2, init.sessionId);
  console.log(`tools/list -> HTTP ${list.status} trace=${list.traceId ?? "-"}`);
  const tools = list.json?.result?.tools ?? [];
  console.log(`  tools (${tools.length}): ${tools.map((t) => t.name).join(", ") || redact(JSON.stringify(list.json)).slice(0, 800)}`);
  const evalTool = tools.find((t) => t.name.startsWith("evaluate-release"));
  if (!evalTool) return { ok: tools.length > 0, status: list.status, tools: tools.map((t) => t.name) };
  const call = await rpc(url, authHeader, "tools/call", {
    name: evalTool.name,
    arguments: { projectKey: "REL", versionName: "v2.4.0" },
  }, 3, init.sessionId);
  console.log(`tools/call ${evalTool.name} REL v2.4.0 -> HTTP ${call.status} trace=${call.traceId ?? "-"}`);
  console.log(`  body: ${redact(JSON.stringify(call.json)).slice(0, 4000)}`);
  return { ok: call.status === 200 && !call.json?.error, status: call.status, tools: tools.map((t) => t.name) };
}

const results = {};
results.noAuth = await probeEndpoint("no-auth", FORGE_URL, null);
if (email && token) {
  const basic = "Basic " + Buffer.from(`${email}:${token}`).toString("base64");
  results.basicForge = await probeEndpoint("basic-auth forge", FORGE_URL, basic);
  results.basicV2 = await probeEndpoint("basic-auth v2 (Atlassian own tools, control)", V2_URL, basic);
} else {
  console.log("\nFORGE_EMAIL/FORGE_API_TOKEN not in env: Basic-auth routes skipped.");
}
console.log("\n=== VERDICT ===");
console.log(JSON.stringify(results, null, 2));
if (results.basicForge?.ok) {
  console.log("C8 PROVEN via API-token Basic auth: genuine tools/call answered.");
} else {
  console.log("C8 NOT proven by non-browser routes in this run. See statuses above.");
}
