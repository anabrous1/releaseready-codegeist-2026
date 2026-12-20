// ReleaseReady — Forge action handlers.
// Thin adapters: fetch facts from Jira/Confluence REST, delegate every
// decision to the pure gate engine in src/core/ (offline-tested).
//
// Deployed v2.1.0 on releaseready.atlassian.net (GHA run 50569869616).
// Still to prove live (capture C7-C9): exact Rovo action payload shape
// (payload vs payload.inputs — both handled), dev-status applicationType
// per connected dev tool (best-effort below, degrades to UNKNOWN).
import api, { route } from '@forge/api';
import { evaluateRelease, formatVerdict, simulateRelease } from './core/gates.js';
import { buildReleaseNotes } from './core/releaseNotes.js';
import { mapJiraIssue, mapConfluencePage, mapDevStatus } from './core/adapters.js';
import { writeGate, checklistPlan, draftPlan } from './core/writeContract.js';

const PROJECT_KEY = /^[A-Z][A-Z0-9_]{1,9}$/;
const SPACE_KEY = /^[A-Za-z][A-Za-z0-9_]{0,19}$/;
// No quotes/backslashes: version names go into JQL/CQL string literals.
const SAFE_TEXT = /^[\w .\-+]{1,60}$/;

// Rovo action payloads may arrive flat or nested under `inputs`.
const inputs = (payload = {}) => payload.inputs ?? payload;

function checkInputs({ projectKey, versionName }) {
  if (!PROJECT_KEY.test(projectKey ?? '')) throw new Error('projectKey must look like PHX');
  if (!SAFE_TEXT.test(versionName ?? '')) throw new Error('versionName contains unsupported characters');
}

const errText = async (res) => (await res.text()).slice(0, 300);

// Jira Cloud enhanced search (/search/jql) paginates with nextPageToken.
// Returns truncation + last HTTP status too: a capped read must reach the
// verdict as provisional/UNKNOWN, never as silent clearance, and the
// data-integrity audit names every source read behind the verdict.
async function jiraSearch(jql, maxPages = 5) {
  const issues = [];
  let nextPageToken;
  let truncated = false;
  let status = null;
  for (let page = 0; page < maxPages; page++) {
    const res = await api.asUser().requestJira(route`/rest/api/3/search/jql`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        jql, maxResults: 100, ...(nextPageToken ? { nextPageToken } : {}),
        fields: ['summary', 'status', 'priority', 'assignee', 'duedate', 'labels', 'issuetype'],
      }),
    });
    status = res.status;
    if (!res.ok) throw new Error(`Jira search failed (${res.status}): ${await errText(res)}`);
    const data = await res.json();
    for (const issue of data.issues ?? []) issues.push(mapJiraIssue(issue));
    nextPageToken = data.nextPageToken;
    if (!nextPageToken || data.isLast) break;
    if (page === maxPages - 1) truncated = true; // more pages exist unread
  }
  return { issues, truncated, status };
}

// Best-effort dev status: applicationType depends on the site's connected
// dev tool, so every failure degrades to dev:null (gate reports "no data"
// instead of crashing the verdict). Shapes parsed defensively.
const DEV_APP_TYPES = ['bitbucket', 'github'];

async function devDetail(issueId, applicationType, dataType) {
  const res = await api.asUser().requestJira(
    route`/rest/dev-status/latest/issue/detail?issueId=${issueId}&applicationType=${applicationType}&dataType=${dataType}`,
    { headers: { Accept: 'application/json' } },
  );
  if (!res.ok) return null;
  const data = await res.json();
  return data.detail?.[0] ?? null;
}

async function attachDevStatus(issues) {
  const targets = issues.slice(0, 25);
  for (let i = 0; i < targets.length; i += 5) { // small batches, no burst
    await Promise.all(targets.slice(i, i + 5).map(async (issue) => {
      try {
        for (const appType of DEV_APP_TYPES) {
          const prDetail = await devDetail(issue.id, appType, 'pullrequest');
          if (!prDetail) continue;
          let buildDetail = null;
          try { buildDetail = await devDetail(issue.id, appType, 'build'); }
          catch { /* builds are a bonus signal */ }
          issue.dev = mapDevStatus(prDetail, buildDetail);
          break;
        }
      } catch { /* degrade gracefully */ }
    }));
  }
  return issues;
}

// Per-team thresholds (optional action inputs, clamped): kills the
// "hardcoded demo" read without new scopes or stored config.
function gateConfig(p = {}) {
  const cfg = {};
  const stale = Number(p.staleDocDays);
  if (Number.isFinite(stale) && stale > 0) cfg.staleDocDays = Math.min(90, Math.max(1, Math.round(stale)));
  const pct = Number(p.maxUnfinishedPercent);
  if (Number.isFinite(pct) && pct >= 0) cfg.maxUnfinishedRatio = Math.min(100, pct) / 100;
  return cfg;
}

async function fetchDocsChecked(versionName) {
  // CQL search endpoint (not deprecated); v1 /content/search returns
  // HTTP 410 Gone on Cloud after the v1 content-API removal.
  const cql = `type = page AND text ~ "${versionName}" ORDER BY lastmodified DESC`;
  const res = await api.asUser().requestConfluence(
    route`/wiki/rest/api/search?cql=${cql}&limit=10&expand=content.version`,
    { headers: { Accept: 'application/json' } },
  );
  if (!res.ok) return { docs: [], checked: false, truncated: false, status: res.status };
  const data = await res.json();
  const results = data.results ?? [];
  const now = Date.now();
  return { checked: true, status: res.status,
    truncated: results.length >= 10 && (data.totalSize == null || data.totalSize > results.length),
    docs: results.map((page) => mapConfluencePage(page, now, data._links?.base)) };
}

const fetchDocs = async (versionName) => (await fetchDocsChecked(versionName)).docs;

async function collectFacts({ projectKey, versionName }) {
  checkInputs({ projectKey, versionName });
  const audit = [];
  const scope = await jiraSearch(`project = ${projectKey} AND fixVersion = "${versionName}" ORDER BY priority DESC`);
  audit.push({ source: 'Jira fixVersion scope search', status: `HTTP ${scope.status}`,
    detail: `${scope.issues.length} issue(s)${scope.truncated ? ', TRUNCATED at read cap' : ''}` });
  const issues = await attachDevStatus(scope.issues);
  const devSampled = Math.min(issues.length, 25);
  const devLinked = issues.filter((i) => i.dev).length;
  audit.push({ source: 'Dev status (PRs/builds)', status: devLinked ? 'linked' : 'no linked data',
    detail: `sampled ${devSampled}/${issues.length} issue(s), ${devLinked} with dev data` });
  let incidentsChecked = true;
  const incidentsResult = await jiraSearch(
    `project = ${projectKey} AND issuetype = Incident AND statusCategory != Done`, 1)
    .catch(() => { incidentsChecked = false; return { issues: [], truncated: false, status: 'failed' }; });
  audit.push({ source: 'Jira incident search',
    status: incidentsChecked ? `HTTP ${incidentsResult.status}` : 'FAILED — treated as UNKNOWN',
    detail: `${incidentsResult.issues.length} open incident(s)${incidentsResult.truncated ? ', TRUNCATED' : ''}` });
  // A failed check is UNKNOWN in the engine, never a silent green.
  const docsResult = await fetchDocsChecked(versionName)
    .catch(() => ({ docs: [], checked: false, truncated: false, status: 'failed' }));
  audit.push({ source: 'Confluence docs search',
    status: docsResult.checked ? `HTTP ${docsResult.status}` : 'FAILED — treated as UNKNOWN',
    detail: `${docsResult.docs.length} page(s)${docsResult.truncated ? ', TRUNCATED' : ''}` });
  return { release: versionName, issues, incidents: incidentsResult.issues, incidentsChecked,
           incidentsTruncated: incidentsResult.truncated,
           scopeTruncated: scope.truncated,
           docs: docsResult.docs, docsChecked: docsResult.checked,
           docsTruncated: docsResult.truncated,
           devChecked: devSampled, audit,
           today: new Date().toISOString().slice(0, 10) };
}

// --- GET actions (read-only; safe for chat, automation, MCP) ---

export async function getReleaseScope(payload) {
  const p = inputs(payload);
  checkInputs(p);
  const { issues, truncated } = await jiraSearch(
    `project = ${p.projectKey} AND fixVersion = "${p.versionName}" ORDER BY priority DESC`);
  const byStatus = {};
  for (const i of issues) byStatus[i.statusCategory] = (byStatus[i.statusCategory] ?? 0) + 1;
  return { release: p.versionName, total: issues.length, truncated, byStatus,
           issues: issues.map(({ key, summary, type, statusCategory, priority }) =>
             ({ key, summary, type, statusCategory, priority })) };
}

export async function evaluateReleaseAction(payload) {
  const p = inputs(payload);
  const facts = await collectFacts(p);
  const result = evaluateRelease(facts, gateConfig(p));
  return { ...result, markdown: formatVerdict(result) };
}

// Counterfactual: same live facts, named gates assumed fixed. Read-only,
// so it is safe for chat, automation, and MCP like the other GET actions.
export async function simulateReleaseAction(payload) {
  const p = inputs(payload);
  const facts = await collectFacts(p);
  const fixed = String(p.assumeFixed ?? '').split(',').map((g) => g.trim()).filter(Boolean);
  const result = simulateRelease(facts, fixed, gateConfig(p));
  return { ...result, markdown: formatVerdict(result,
    { simulated: true, assumedFixed: result.assumedFixed, unknownGates: result.unknownGates, from: result.from }) };
}

export async function searchReleaseDocs(payload) {
  const p = inputs(payload);
  if (!SAFE_TEXT.test(p.versionName ?? '')) throw new Error('versionName contains unsupported characters');
  return { release: p.versionName, docs: await fetchDocs(p.versionName) };
}

// --- CREATE actions (interactive chat only; Rovo asks the human first) ---

const escapeHtml = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const mdToStorage = (md) => md.split('\n').map((line) => {
  if (line.startsWith('# ')) return `<h1>${escapeHtml(line.slice(2))}</h1>`;
  if (line.startsWith('## ')) return `<h2>${escapeHtml(line.slice(3))}</h2>`;
  if (line.startsWith('- ')) return `<p>• ${escapeHtml(line.slice(2))}</p>`;
  return line.trim() ? `<p>${escapeHtml(line)}</p>` : '';
}).join('');

export async function draftReleaseNotes(payload) {
  const p = inputs(payload);
  const facts = await collectFacts(p);
  const result = evaluateRelease(facts);
  const markdown = buildReleaseNotes({ release: p.versionName, issues: facts.issues, verdict: result.verdict, score: result.score, receiptId: result.receiptId });
  if (!p.spaceKey) return { markdown, note: 'No spaceKey given — returning draft text only, nothing written.' };
  const gate = writeGate(p);
  if (!gate.allowed) return { markdown, verdict: result.verdict, ...gate,
    preview: `Would create Confluence page "${draftPlan(p.versionName).title}" in space ${p.spaceKey}.` };
  if (!SPACE_KEY.test(p.spaceKey)) throw new Error('spaceKey contains unsupported characters');
  const { title } = draftPlan(p.versionName);
  // Confluence Cloud REST v2 only: v1 POST /wiki/rest/api/content is
  // deprecated/removed (HTTP 410, surfaced as 500 by the agent layer).
  // v2 identifies spaces by numeric id, so resolve the key first.
  const spaceRes = await api.asUser().requestConfluence(
    route`/wiki/api/v2/spaces?keys=${p.spaceKey}`,
    { headers: { Accept: 'application/json' } });
  if (!spaceRes.ok) throw new Error(`Confluence space lookup failed (${spaceRes.status}): ${await errText(spaceRes)}`);
  const spaceId = (await spaceRes.json()).results?.[0]?.id;
  if (!spaceId) throw new Error(`Confluence space "${p.spaceKey}" not found`);
  // Idempotent: a second ask returns the existing draft instead of a duplicate.
  const existingRes = await api.asUser().requestConfluence(
    route`/wiki/api/v2/pages?space-id=${spaceId}&title=${title}&limit=5`,
    { headers: { Accept: 'application/json' } });
  if (!existingRes.ok) throw new Error(`Confluence page lookup failed (${existingRes.status}): ${await errText(existingRes)}`);
  const existing = (await existingRes.json()).results ?? [];
  if (!draftPlan(p.versionName, existing.map((d) => d.title)).create) {
    return { markdown, verdict: result.verdict, pageId: existing[0]?.id,
      note: `Draft page "${title}" already exists — not duplicated.` };
  }
  const res = await api.asUser().requestConfluence(route`/wiki/api/v2/pages`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      spaceId, status: 'current', title,
      body: { representation: 'storage', value: mdToStorage(markdown) },
    }),
  });
  if (!res.ok) throw new Error(`Confluence create failed (${res.status}): ${await errText(res)}`);
  const page = await res.json();
  return { markdown, pageId: page.id, verdict: result.verdict,
    pageUrl: page._links?.webui && page._links?.base
      ? `${String(page._links.base).replace(/\/$/, '')}${page._links.webui}` : null };
}

const adf = (text) => ({
  type: 'doc', version: 1,
  content: [{ type: 'paragraph', content: [{ type: 'text', text }] }],
});

export async function createGateChecklist(payload) {
  const p = inputs(payload);
  const facts = await collectFacts(p);
  const result = evaluateRelease(facts);
  // Idempotent: skip checklist tasks already filed for this version.
  const existing = (await jiraSearch(
    `project = ${p.projectKey} AND labels = releaseready AND summary ~ "${p.versionName}"`, 1)
    .catch(() => ({ issues: [] }))).issues;
  const plan = checklistPlan(result, p.versionName, existing.map((i) => i.summary));
  const gate = writeGate(p);
  if (!gate.allowed) return { verdict: result.verdict, score: result.score, ...gate,
    preview: plan.toCreate.map((i) => i.summary), alreadyFiled: plan.skipped };
  const created = [], skipped = [...plan.skipped];
  for (const item of plan.toCreate) {
    const summary = item.summary;
    const res = await api.asUser().requestJira(route`/rest/api/3/issue`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        fields: {
          project: { key: p.projectKey }, summary,
          issuetype: { name: 'Task' },
          labels: ['releaseready', 'release-gate'],
          description: adf(`${item.detail}\n\nNext action: ${item.action ?? 'Fix this gate.'}` +
            `\nAcceptance: re-run ReleaseReady for ${p.versionName}; the ${item.gate} gate reads PASS` +
            ` (recovers ${item.pointsRecoverable} pts).` +
            `\n\nCreated by ReleaseReady after a ${result.verdict} verdict (score ${result.score}/100, receipt ${result.receiptId}).`),
        },
      }),
    });
    if (!res.ok) throw new Error(`Jira create failed (${res.status}): ${await errText(res)}`);
    created.push((await res.json()).key);
  }
  return { verdict: result.verdict, score: result.score, created, skipped };
}
