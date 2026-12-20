// Seed the ReleaseReady demo data on an Atlassian site via REST.
// Mirrors the releaseready.atlassian.net seed exactly:
//   REL-1  fixVersion v2.4.0  Highest priority, open  -> DO NOT SHIP veto
//   REL-2  fixVersion v2.3.1  Done                    -> SHIP scope
//   Confluence space ReleaseRea + fresh demo-summary page naming both
//   versions (docs gate reads version text freshness).
// Idempotent: existing project/versions/issues/page are detected and
// left alone. Auth: FORGE_EMAIL + FORGE_API_TOKEN (GitHub Actions
// secrets); values are never printed. Target host: SEED_SITE env.
const site = process.env.SEED_SITE;
const email = process.env.FORGE_EMAIL;
const token = process.env.FORGE_API_TOKEN;
if (!site || !email || !token) {
  console.error('SEED-FAIL missing SEED_SITE / FORGE_EMAIL / FORGE_API_TOKEN env');
  process.exit(1);
}
const auth = 'Basic ' + Buffer.from(`${email}:${token}`).toString('base64');
const base = `https://${site}`;

async function call(method, path, body) {
  const res = await fetch(base + path, {
    method,
    headers: { Authorization: auth, Accept: 'application/json', 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let json = null;
  try { json = JSON.parse(text); } catch { /* keep null */ }
  return { status: res.status, ok: res.ok, json, text: text.slice(0, 300) };
}
const log = (step, r, extra = '') =>
  console.log(`SEED ${step}: HTTP ${r.status}${extra ? ' ' + extra : ''}${r.ok ? '' : ' :: ' + r.text}`);

let hardFail = false;

// Who am I (assignee + project lead).
const me = await call('GET', '/rest/api/3/myself');
log('myself', me, me.json?.accountId ? 'accountId present' : 'NO accountId');
if (!me.ok) hardFail = true;
const accountId = me.json?.accountId;

// Project REL.
let proj = await call('GET', '/rest/api/3/project/REL');
if (proj.ok) log('project REL exists', proj);
else {
  proj = await call('POST', '/rest/api/3/project', {
    key: 'REL', name: 'ReleaseReady Demo', projectTypeKey: 'software',
    projectTemplateKey: 'com.pyxis.greenhopper.jira:gh-simplified-agility-kanban',
    leadAccountId: accountId, assigneeType: 'PROJECT_LEAD',
  });
  log('project REL create', proj);
  if (!proj.ok) hardFail = true;
}

// Versions.
for (const name of ['v2.4.0', 'v2.3.1']) {
  const r = await call('POST', '/rest/api/3/version', { name, project: 'REL', released: false });
  log(`version ${name}`, r, r.ok ? 'created' : '(may already exist)');
}

// Existing issues in project (idempotency + key truth).
const search = await call('POST', '/rest/api/3/search/jql', {
  jql: 'project = REL ORDER BY created ASC', maxResults: 50,
  fields: ['summary', 'status', 'priority', 'fixVersions'],
});
log('existing REL issues', search);
const existing = search.json?.issues ?? [];
for (const i of existing) {
  console.log(`SEED existing ${i.key}: "${i.fields.summary}" status=${i.fields.status?.name} ` +
    `priority=${i.fields.priority?.name} fixVersions=${(i.fields.fixVersions ?? []).map(v => v.name).join(',')}`);
}
const hasSummary = (s) => existing.find(i => i.fields.summary === s);

const due = new Date(Date.now() + 7 * 864e5).toISOString().slice(0, 10);
async function ensureIssue(summary, fields) {
  const found = hasSummary(summary);
  if (found) { console.log(`SEED issue exists ${found.key}: "${summary}"`); return found.key; }
  const r = await call('POST', '/rest/api/3/issue', { fields: { project: { key: 'REL' }, summary, ...fields } });
  log(`issue create "${summary}"`, r, r.json?.key ?? '');
  if (!r.ok) { hardFail = true; return null; }
  return r.json.key;
}

// Mirror-seed already present (e.g. releaseready site itself is the demo
// site)? Then do not create duplicates under different summaries.
const fv = (i) => (i.fields.fixVersions ?? []).map(v => v.name);
const existingBlocker = existing.find(i => fv(i).includes('v2.4.0') &&
  i.fields.priority?.name === 'Highest' && i.fields.status?.statusCategory?.key !== 'done');
const existingShip = existing.find(i => fv(i).includes('v2.3.1') &&
  i.fields.status?.statusCategory?.key === 'done');
if (existingBlocker) console.log(`SEED mirror blocker already present: ${existingBlocker.key}`);
if (existingShip) console.log(`SEED mirror SHIP issue already present: ${existingShip.key}`);

const rel1 = existingBlocker ? existingBlocker.key : await ensureIssue('Payment gateway timeout blocks v2.4.0 checkout', {
  issuetype: { name: 'Bug' }, priority: { name: 'Highest' },
  fixVersions: [{ name: 'v2.4.0' }], duedate: due,
  ...(accountId ? { assignee: { accountId } } : {}),
  description: { type: 'doc', version: 1, content: [{ type: 'paragraph', content: [
    { type: 'text', text: 'Open Highest-priority blocker for v2.4.0. ReleaseReady must veto this release (DO NOT SHIP) while this issue is open.' }] }] },
});

const rel2 = existingShip ? existingShip.key : await ensureIssue('Release notes and upgrade guide for v2.3.1', {
  issuetype: { name: 'Task' }, priority: { name: 'Medium' },
  fixVersions: [{ name: 'v2.3.1' }],
  ...(accountId ? { assignee: { accountId } } : {}),
});

// REL-2 -> Done (SHIP scope).
if (rel2 && !existingShip) {
  const tr = await call('GET', `/rest/api/3/issue/${rel2}/transitions`);
  const done = (tr.json?.transitions ?? []).find(t => t.to?.statusCategory?.key === 'done');
  if (done) {
    const r = await call('POST', `/rest/api/3/issue/${rel2}/transitions`, { transition: { id: done.id } });
    log(`transition ${rel2} -> ${done.to.name}`, r);
  } else console.log(`SEED ${rel2} already Done or no Done transition available`);
}

// Confluence space + demo summary page (REST v2; v1 /content is 410 Gone).
let space = await call('GET', '/wiki/api/v2/spaces?keys=ReleaseRea');
let spaceId = space.json?.results?.[0]?.id;
if (spaceId) log('space ReleaseRea exists', space, `spaceId=${spaceId}`);
else {
  space = await call('POST', '/wiki/api/v2/spaces', { key: 'ReleaseRea', name: 'ReleaseReady' });
  spaceId = space.json?.id;
  log('space ReleaseRea create', space, spaceId ? `spaceId=${spaceId}` : '');
  if (!space.ok || !spaceId) hardFail = true;
}
const pageTitle = 'ReleaseReady demo summary';
const foundPage = spaceId
  ? await call('GET', `/wiki/api/v2/pages?space-id=${spaceId}&title=${encodeURIComponent(pageTitle)}&limit=5`)
  : { status: 0, ok: false, json: null, text: 'no spaceId' };
log('demo summary search', foundPage, `results=${foundPage.json?.results?.length ?? 0}`);
if (spaceId && !(foundPage.json?.results?.length)) {
  const r = await call('POST', '/wiki/api/v2/pages', {
    spaceId, status: 'current', title: pageTitle,
    body: { representation: 'storage', value:
      '<h1>ReleaseReady demo summary</h1>' +
      '<p>Release v2.4.0 is blocked by an open Highest-priority issue in project REL; ' +
      'the gate verdict must be DO NOT SHIP until it is fixed.</p>' +
      '<p>Release v2.3.1 scope is complete; the gate verdict for v2.3.1 must be SHIP.</p>' +
      '<p>Runbook: ask ReleaseReady in Rovo chat for project REL and the version name.</p>' },
  });
  log('demo summary create', r, r.json?.id ? `pageId=${r.json.id}` : '');
  if (!r.ok) hardFail = true;
}

// Final truth read-back.
const verify = await call('POST', '/rest/api/3/search/jql', {
  jql: 'project = REL ORDER BY created ASC', maxResults: 50,
  fields: ['summary', 'status', 'priority', 'fixVersions'],
});
for (const i of verify.json?.issues ?? []) {
  console.log(`SEED-FINAL ${i.key}: status=${i.fields.status?.name} (${i.fields.status?.statusCategory?.key}) ` +
    `priority=${i.fields.priority?.name} fixVersions=${(i.fields.fixVersions ?? []).map(v => v.name).join(',')} "${i.fields.summary}"`);
}
console.log(`SEED-SUMMARY site=${site} rel1=${rel1} rel2=${rel2} hardFail=${hardFail}`);
process.exit(hardFail ? 1 : 0);
