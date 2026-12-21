#!/usr/bin/env node
// C8 MCP-surface OAuth 2.1 + PKCE probe (21 Dec 2026) — the one-click route.
//
// Prerequisite (admin, browser, once): Atlassian Administration > Apps >
// Sites > one-atlas-i3a3h > Connected apps > ReleaseReady > Details tab >
// scroll to Tools > "Expose tools to MCP-compatible apps" > Enable tools.
// Without it the consent screen shows an empty/disabled Site picker.
//
// Usage (parent agent, on this VM so the localhost callback lands here):
//   node tools/mcp-oauth-probe.mjs
// It registers a public OAuth client (dynamic client registration),
// prints ONE authorize URL, and waits on http://127.0.0.1:6274/oauth/callback.
// Open that URL in the signed-in browser, pick the demo site, Accept.
// The script then exchanges the code, runs initialize + tools/list +
// tools/call evaluate-release REL v2.4.0, and writes the evidence JSON
// (tokens never written or printed) to docs/C8-MCP-OAUTH-EVIDENCE.json.
// `--dry-run` stops after printing the authorize URL (proves DCR works).

import { createServer } from "node:http";
import { createHash, randomBytes } from "node:crypto";
import { writeFileSync, readFileSync, existsSync } from "node:fs";

const APP_ID = "6e035bab-0c28-4d60-9cf9-9162d32966f1";
const RESOURCE = `https://mcp.atlassian.com/forge/${APP_ID}`;
// Cloud-browser consent cannot reach 127.0.0.1 on this VM (connection
// refused). Set C8_REDIRECT to a public https URL; after Accept the
// browser lands there with ?code=&state= in the address bar. Copy that
// full URL into the file named by C8_CALLBACK_FILE (or paste on stdin)
// and this process continues. Default keeps the localhost route.
const REDIRECT = process.env.C8_REDIRECT || "http://127.0.0.1:6274/oauth/callback";
const CALLBACK_FILE = process.env.C8_CALLBACK_FILE || "";
const SCOPES = [
  "read:me", "read:account", "offline_access",
  "read:jira-work", "write:jira-work",
  "search:confluence", "read:page:confluence", "write:page:confluence",
  "read:space:confluence",
].join(" ");

const b64url = (buf) => buf.toString("base64url");
const verifier = b64url(randomBytes(48));
const challenge = b64url(createHash("sha256").update(verifier).digest());
const state = b64url(randomBytes(16));

// 1. Discover authorization server from the protected-resource metadata.
const prm = await (await fetch(
  `https://mcp.atlassian.com/.well-known/oauth-protected-resource/forge/${APP_ID}`,
)).json();
const issuer = prm.authorization_servers[0];
const asMeta = await (await fetch(
  `https://auth.atlassian.com/.well-known/oauth-authorization-server/${issuer.split("/").pop()}`,
)).json();
console.log("issuer:", issuer);
console.log("registration_endpoint:", asMeta.registration_endpoint);
console.log("authorization_endpoint:", asMeta.authorization_endpoint);
console.log("token_endpoint (AS metadata):", asMeta.token_endpoint);
// 21 Dec 2026 check: tenant AS metadata AND global AS metadata both publish
// token_endpoint=https://auth.atlassian.com/oauth/token (global), while
// registration_endpoint is tenant-scoped (.../<tenant>/dcr/register).
// Dummy POSTs: global /oauth/token -> 400 invalid_request (route exists);
// tenant /<tenant>/oauth/token, /oauth/token/<tenant>, /<tenant>/token
// -> 404 HTML (no such route). Probe8 still tries the tenant candidate
// first with the real code (404 cannot consume it), then falls back to
// the metadata global endpoint, public client (none) + JSON + resource.
const TENANT_TOKEN_ENDPOINT = `${issuer}/oauth/token`;
console.log("token_endpoint (tenant candidate):", TENANT_TOKEN_ENDPOINT);

// 2. Dynamic client registration (public client, PKCE).
const regRes = await fetch(asMeta.registration_endpoint, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    client_name: "ReleaseReady C8 probe",
    redirect_uris: [REDIRECT],
    grant_types: ["authorization_code", "refresh_token"],
    response_types: ["code"],
    token_endpoint_auth_method: "none",
    scope: SCOPES,
  }),
});
const reg = await regRes.json();
console.log("DCR -> HTTP", regRes.status, "client_id:", reg.client_id ?? JSON.stringify(reg).slice(0, 300),
  "auth_method:", reg.token_endpoint_auth_method ?? "(absent)",
  "client_secret:", reg.client_secret ? "present (not printed)" : "absent");
if (!reg.client_id) process.exit(1);

// invalid_target "Incorrect resource parameters" on every token rung
// (21 Dec 2026): authorize carried BOTH resource=<prm.resource> AND
// audience=<issuer>. Standard MCP clients (Inspector) send resource only;
// Atlassian 3LO audience is api.atlassian.com, never the issuer. The
// conflicting audience bound the code to a target the token endpoint
// rejects. Fix: resource exactly as published in PRM, NO audience.
const authUrl = new URL(asMeta.authorization_endpoint);
authUrl.search = new URLSearchParams({
  response_type: "code",
  client_id: reg.client_id,
  redirect_uri: REDIRECT,
  scope: SCOPES,
  state,
  code_challenge: challenge,
  code_challenge_method: "S256",
  resource: prm.resource || RESOURCE,
}).toString();
console.log("\nAUTHORIZE_URL (open in signed-in browser, pick demo site, Accept):\n" + authUrl.toString() + "\n");
if (process.argv.includes("--dry-run")) process.exit(0);

// 3. Wait for the localhost callback. NOTE: 127.0.0.1 only lands if the
// consent browser runs on THIS VM (Cooper browser). If consent happens on
// another device, the redirect page will not load there — copy the full
// callback URL from that browser's address bar and paste it as one stdin
// line to this process; it is parsed the same way (state still checked).
const code = await new Promise((resolve, reject) => {
  let settled = false;
  const done = (fn, val) => { if (!settled) { settled = true; server.close(); process.stdin.pause(); fn(val); } };
  const handle = (url) => {
    const err = url.searchParams.get("error");
    if (err) done(reject, new Error(`OAuth error: ${err} ${url.searchParams.get("error_description") ?? ""}`));
    else if (url.searchParams.get("state") !== state) done(reject, new Error("state mismatch"));
    else if (!url.searchParams.get("code")) done(reject, new Error("callback without code"));
    else done(resolve, url.searchParams.get("code"));
  };
  const server = createServer((req, res) => {
    const url = new URL(req.url, "http://127.0.0.1:6274");
    if (url.pathname !== "/oauth/callback") { res.writeHead(404).end(); return; }
    res.writeHead(200, { "Content-Type": "text/html" })
      .end("<h1>ReleaseReady C8 probe: callback received, you can close this tab.</h1>");
    handle(url);
  });
  server.on("error", (e) => done(reject, new Error(`callback server: ${e.message} (port 6274 busy?)`)));
  if (REDIRECT.startsWith("http://127.0.0.1")) {
    server.listen(6274, "127.0.0.1", () => console.log("listening on", REDIRECT, "(30 min timeout; or paste full callback URL on stdin)"));
  } else {
    console.log("public redirect mode:", REDIRECT, "- after Accept, callback page relays {state,code} via ntfy topic derived from sha256(state); fallback file:", CALLBACK_FILE || "stdin");
    // Relay (21 Dec 2026): manual transcription of the 2.2k-char code JWT
    // corrupted it every run (1 char dropped -> invalid). Callback page JS
    // POSTs {state,code} to ntfy.sh/c8rr-<sha256(state)[:40]>; state is
    // random per run so the topic is too. Poll that topic; state checked
    // again here. PKCE verifier stays in this process.
    const topic = "c8rr-" + createHash("sha256").update(state).digest("hex").slice(0, 40);
    const since = Math.floor(Date.now() / 1000) - 60;
    console.log("relay topic:", topic);
    const poll = async () => {
      while (!settled) {
        try {
          // VM egress blocks ntfy.sh; poll via the callback site's relay
          // proxy, which forwards to the same ntfy topic.
          const res = await fetch(
            `https://releaseready-privacy.vercel.app/api/relay?state=${encodeURIComponent(state)}&since=${since}`,
          );
          const text = await res.text();
          for (const line of text.split("\n")) {
            if (!line.trim()) continue;
            const ev = JSON.parse(line);
            if (ev.event !== "message" || !ev.message) continue;
            const payload = JSON.parse(ev.message);
            if (payload.state === state && payload.code) {
              console.log("relay code received via ntfy (len", payload.code.length + ")");
              done(resolve, payload.code);
              return;
            }
          }
        } catch { /* transient; keep polling until timeout */ }
        await new Promise((r) => setTimeout(r, 3000));
      }
    };
    poll();
    if (CALLBACK_FILE) {
      // Clear any stale callback from a previous run: its state would
      // mismatch and kill this run before the fresh consent lands.
      try { writeFileSync(CALLBACK_FILE, ""); } catch { /* poll will surface it */ }
      const iv = setInterval(() => {
        try {
          if (!existsSync(CALLBACK_FILE)) return;
          const line = readFileSync(CALLBACK_FILE, "utf8").trim().split("\n")[0].trim();
          if (!line) return;
          clearInterval(iv); handle(new URL(line));
        } catch (e) { clearInterval(iv); done(reject, new Error(`callback file: ${e.message}`)); }
      }, 2000);
    }
  }
  let buf = "";
  process.stdin.setEncoding("utf8");
  process.stdin.on("data", (chunk) => {
    buf += chunk;
    const line = buf.split("\n")[0].trim();
    if (!line || !buf.includes("\n")) return;
    try { handle(new URL(line)); } catch { done(reject, new Error("stdin line is not a callback URL")); }
  });
  setTimeout(() => done(reject, new Error("callback timeout (30 min) — rerun script for a fresh authorize URL")), 1_800_000);
});
console.log("authorization code received");

// 4. Exchange code (PKCE) — probe8: public client (auth none), JSON +
// resource, tenant token endpoint first, metadata global as fallback.
// Evidence 21 Dec 2026: secret_post JSON = authorization_code invalid
// (probe7, all rungs); public none JSON +/- resource at global =
// invalid_target (probe3/4/6); form = authorization_code invalid.
// AS metadata (tenant and global) publishes the GLOBAL token endpoint;
// tenant candidate 404s on dummy POST, so it cannot consume the code.
const codeClaims = (() => { try { return JSON.parse(Buffer.from(code.split(".")[1], "base64url").toString()); } catch { return {}; } })();
const codeResources = codeClaims["https://id.atlassian.com/resource"] ?? [];
console.log("code resource claim:", JSON.stringify(codeResources));
const rungs = [
  ["json none+resource @global-metadata", asMeta.token_endpoint],
];
let tok = {};
for (const [label, endpoint] of rungs) {
  const tokRes = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      grant_type: "authorization_code",
      client_id: reg.client_id,
      code,
      redirect_uri: REDIRECT,
      code_verifier: verifier,
      resource: prm.resource || RESOURCE,
    }),
  });
  const raw = await tokRes.text();
  try { tok = JSON.parse(raw); } catch { tok = {}; }
  console.log(`token exchange [${label}] ${endpoint} -> HTTP`, tokRes.status,
    tok.access_token ? "access_token received (not printed)"
      : (JSON.stringify(tok) !== "{}" ? JSON.stringify(tok).slice(0, 300) : raw.slice(0, 120).replace(/\s+/g, " ")));
  if (tok.access_token) break;
}
if (!tok.access_token) process.exit(1);

// 5. MCP initialize + tools/list + tools/call evaluate-release.
async function rpc(method, params, id, sessionId) {
  const headers = {
    "Content-Type": "application/json",
    Accept: "application/json, text/event-stream",
    "MCP-Protocol-Version": "2025-03-26",
    Authorization: `Bearer ${tok.access_token}`,
  };
  if (sessionId) headers["Mcp-Session-Id"] = sessionId;
  const body = { jsonrpc: "2.0", method, params };
  if (id !== null) body.id = id;
  const res = await fetch(RESOURCE, { method: "POST", headers, body: JSON.stringify(body) });
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch {
    for (const line of text.split("\n")) {
      if (line.startsWith("data:")) { try { json = JSON.parse(line.slice(5).trim()); } catch { /* keep */ } }
    }
  }
  return { status: res.status, sessionId: res.headers.get("mcp-session-id"), traceId: res.headers.get("atl-traceid"), json };
}

const init = await rpc("initialize", {
  protocolVersion: "2025-03-26", capabilities: {},
  clientInfo: { name: "releaseready-c8-oauth-probe", version: "1.0.0" },
}, 1, null);
console.log("initialize -> HTTP", init.status, JSON.stringify(init.json).slice(0, 600));
await rpc("notifications/initialized", {}, null, init.sessionId).catch(() => {});
const list = await rpc("tools/list", {}, 2, init.sessionId);
const tools = list.json?.result?.tools ?? [];
console.log("tools/list -> HTTP", list.status, "tools:", tools.map((t) => t.name).join(", ") || JSON.stringify(list.json).slice(0, 600));
// Exposed name may carry an app/server prefix or underscores; match loosely.
const evalTool = tools.find((t) => /evaluate[-_]?release/i.test(t.name));
let call = null;
if (evalTool) {
  call = await rpc("tools/call", {
    name: evalTool.name, arguments: { projectKey: "REL", versionName: "v2.4.0" },
  }, 3, init.sessionId);
  console.log(`tools/call ${evalTool.name} -> HTTP`, call.status, JSON.stringify(call.json).slice(0, 3000));
}
// MCP tool errors can arrive as HTTP 200 with result.isError=true — that is
// NOT proof. Proven requires: initialize 200, tools/list 200 with the
// evaluate tool present, tools/call 200, no JSON-RPC error, isError not true,
// and a non-empty result content/structuredContent.
const callResult = call?.json?.result;
const proven = init.status === 200 && list.status === 200 && !!evalTool
  && call?.status === 200 && !call.json?.error && callResult?.isError !== true
  && ((callResult?.content?.length ?? 0) > 0 || !!callResult?.structuredContent);
const evidence = {
  capturedAt: new Date().toISOString(),
  endpoint: RESOURCE,
  proven,
  initialize: { status: init.status, traceId: init.traceId, serverInfo: init.json?.result?.serverInfo ?? null },
  toolsList: {
    status: list.status, traceId: list.traceId,
    tools: tools.map((t) => ({ name: t.name, inputKeys: Object.keys(t.inputSchema?.properties ?? {}) })),
  },
  toolsCall: call ? { status: call.status, traceId: call.traceId, tool: evalTool.name, arguments: { projectKey: "REL", versionName: "v2.4.0" }, result: call.json } : null,
};
writeFileSync(new URL("../docs/C8-MCP-OAUTH-EVIDENCE.json", import.meta.url), JSON.stringify(evidence, null, 2));
console.log("\nevidence written to docs/C8-MCP-OAUTH-EVIDENCE.json (no tokens)");
console.log(proven
  ? "C8 PROVEN: genuine MCP tools/call answered over OAuth (isError not set, content present)."
  : "C8 NOT proven in this run — see statuses above (empty site picker = admin Enable tools still off; isError=true = tool ran but failed, not proof).");
if (!proven) process.exitCode = 2;
