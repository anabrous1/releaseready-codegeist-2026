import { test } from 'node:test';
import assert from 'node:assert/strict';
import { evaluateRelease, formatVerdict } from '../src/core/gates.js';
import { buildReleaseNotes } from '../src/core/releaseNotes.js';
import { writeGate, checklistPlan, draftPlan } from '../src/core/writeContract.js';

const done = (key, extra = {}) => ({
  key, summary: `Issue ${key}`, type: 'Story', statusCategory: 'done',
  priority: 'Medium', assignee: 'ana', dueDate: null, labels: [],
  dev: { prsOpen: 0, prsMerged: 1, buildsFailed: 0 }, ...extra,
});

test('clean release ships with score 100', () => {
  const r = evaluateRelease({
    release: 'v2.4', today: '2026-12-20',
    issues: [done('PHX-1'), done('PHX-2')],
    incidents: [], docs: [{ title: 'v2.4 runbook', updatedDaysAgo: 2 }],
  });
  assert.equal(r.verdict, 'SHIP');
  assert.equal(r.score, 100);
  assert.equal(r.checklist.length, 0);
});

test('open blocker + unmerged PR + stale doc = DO NOT SHIP with evidence', () => {
  const r = evaluateRelease({
    release: 'v2.4', today: '2026-12-20',
    issues: [
      done('PHX-1'),
      done('PHX-132', {
        statusCategory: 'indeterminate', priority: 'Highest', assignee: null,
        dev: { prsOpen: 1, prsMerged: 0, buildsFailed: 0 },
      }),
    ],
    incidents: [],
    docs: [{ title: 'v2.4 runbook', updatedDaysAgo: 31 }],
  });
  assert.equal(r.verdict, 'DO NOT SHIP');
  assert.ok(r.score < 70);
  const text = formatVerdict(r);
  assert.match(text, /PHX-132/);
  assert.match(text, /Stale doc/);
  assert.ok(r.checklist.some((c) => c.gate === 'blockers'));
});

test('warnings only = SHIP WITH RISKS; missing dev data degrades, not crashes', () => {
  const r = evaluateRelease({
    release: 'v1.0', today: '2026-12-20',
    issues: [done('PHX-1', { dev: null })],
    incidents: [], docs: [],
  });
  assert.equal(r.verdict, 'SHIP WITH RISKS');
  assert.match(formatVerdict(r), /No linked dev data/);
});

test('empty scope fails closed', () => {
  const r = evaluateRelease({ release: 'v9.9', issues: [], incidents: [], docs: [] });
  assert.equal(r.verdict, 'DO NOT SHIP');
  assert.equal(r.gates[0].status, 'FAIL');
});

test('open incident blocks shipping', () => {
  const r = evaluateRelease({
    release: 'v2.4', today: '2026-12-20',
    issues: [done('PHX-1')],
    incidents: [{ key: 'INC-7', summary: 'API down', statusCategory: 'indeterminate' }],
    docs: [{ title: 'runbook', updatedDaysAgo: 1 }],
  });
  assert.equal(r.verdict, 'DO NOT SHIP');
});

test('release notes group done issues and list open ones as limitations', () => {
  const md = buildReleaseNotes({
    release: 'v2.4', verdict: 'SHIP WITH RISKS',
    issues: [
      done('PHX-1', { summary: 'Faster search' }),
      done('PHX-2', { type: 'Bug', summary: 'Fix login loop' }),
      done('PHX-3', { statusCategory: 'new', priority: 'High', summary: 'Dark mode' }),
    ],
  });
  assert.match(md, /## Bug/);
  assert.match(md, /PHX-1: Faster search/);
  assert.match(md, /Known limitations/);
  assert.match(md, /PHX-3: Dark mode \(High\)/);
});

test('blocked label makes a Medium issue a blocker', () => {
  const r = evaluateRelease({ release: 'v1', today: '2026-12-20',
    issues: [done('PHX-1'), done('PHX-2', { statusCategory: 'new', priority: 'Medium', labels: ['blocked'] })],
    incidents: [], docs: [{ title: 'r', updatedDaysAgo: 1 }] });
  assert.equal(r.verdict, 'DO NOT SHIP');
  assert.match(formatVerdict(r), /PHX-2/);
});

test('priority/status matching is case-insensitive', () => {
  const r = evaluateRelease({ release: 'v1', today: '2026-12-20',
    issues: [done('PHX-1', { statusCategory: 'DONE', priority: 'highest' })],
    incidents: [], docs: [{ title: 'r', updatedDaysAgo: 0 }] });
  assert.equal(r.verdict, 'SHIP');
});

test('failing build fails dev gate; overdue+unassigned warns hygiene', () => {
  const r = evaluateRelease({ release: 'v1', today: '2026-12-20',
    issues: [done('PHX-1', { dev: { prsOpen: 0, prsMerged: 1, buildsFailed: 2 } }),
             done('PHX-2', { statusCategory: 'new', priority: 'Low', assignee: null, dueDate: '2026-12-01' })],
    incidents: [], docs: [{ title: 'r', updatedDaysAgo: 1 }] });
  assert.equal(r.gates.find((g) => g.id === 'dev').status, 'FAIL');
  assert.equal(r.gates.find((g) => g.id === 'hygiene').status, 'WARN');
  assert.equal(r.verdict, 'DO NOT SHIP');
});

test('malformed facts never crash the engine', () => {
  for (const facts of [{}, { issues: null }, { issues: [{}], docs: [{}], incidents: [{}] }]) {
    const r = evaluateRelease(facts);
    assert.ok(['SHIP', 'SHIP WITH RISKS', 'DO NOT SHIP'].includes(r.verdict));
    assert.ok(r.score >= 0 && r.score <= 100);
  }
});

test('verdict table escapes pipes in evidence', () => {
  const r = evaluateRelease({ release: 'v|1', today: '2026-12-20',
    issues: [done('PHX-1')], incidents: [], docs: [{ title: 'a|b', updatedDaysAgo: 99 }] });
  assert.match(formatVerdict(r), /a\\\|b/);
});

test('demo fixture: before = DO NOT SHIP, after = SHIP 100', async () => {
  const { readFileSync } = await import('node:fs');
  const fixture = JSON.parse(readFileSync(new URL('../fixtures/phx-v24.json', import.meta.url), 'utf8'));
  assert.equal(evaluateRelease(fixture.before).verdict, 'DO NOT SHIP');
  const after = evaluateRelease(fixture.after);
  assert.equal(after.verdict, 'SHIP');
  assert.equal(after.score, 100);
});

test('release notes are deterministic regardless of input order', () => {
  const a = [done('PHX-2', { summary: 'B' }), done('PHX-1', { summary: 'A' })];
  const b = [...a].reverse();
  assert.equal(buildReleaseNotes({ release: 'v1', issues: a }),
               buildReleaseNotes({ release: 'v1', issues: b }));
});

test('fix plan ranks gates by score recovered with running projection', async () => {
  const { readFileSync } = await import('node:fs');
  const fixture = JSON.parse(readFileSync(new URL('../fixtures/phx-v24.json', import.meta.url), 'utf8'));
  const r = evaluateRelease(fixture.before);
  assert.equal(r.fixPlan[0].gate, 'blockers');
  assert.equal(r.fixPlan[0].pointsRecoverable, 30);
  assert.equal(r.fixPlan.at(-1).projectedScoreAfter, 100);
  assert.match(formatVerdict(r), /Fastest path to SHIP/);
  assert.equal(r.dataCoverage.percent, 75);
  assert.match(formatVerdict(r), /Data coverage: 75%/);
});

test('simulate: fixing every red/amber gate projects SHIP, unknown gates reported', async () => {
  const { simulateRelease } = await import('../src/core/gates.js');
  const { readFileSync } = await import('node:fs');
  const fixture = JSON.parse(readFileSync(new URL('../fixtures/phx-v24.json', import.meta.url), 'utf8'));
  const all = simulateRelease(fixture.before,
    ['blockers', 'completion', 'hygiene', 'dev', 'docs', 'bogus-gate']);
  assert.equal(all.from.verdict, 'DO NOT SHIP');
  assert.equal(all.verdict, 'SHIP');
  assert.equal(all.score, 100);
  assert.deepEqual(all.unknownGates, ['bogus-gate']);
  const partial = simulateRelease(fixture.before, ['blockers']);
  assert.equal(partial.verdict, 'SHIP WITH RISKS');
  assert.ok(partial.remainingFixPlan.length > 0);
  assert.ok(!partial.remainingFixPlan.some((f) => f.gate === 'blockers'));
});

test('simulate with no gates assumed fixed equals the base verdict', async () => {
  const { simulateRelease } = await import('../src/core/gates.js');
  const facts = { release: 'v1', today: '2026-12-20', issues: [done('PHX-1')],
    incidents: [], docs: [{ title: 'r', updatedDaysAgo: 1 }] };
  const sim = simulateRelease(facts, []);
  assert.equal(sim.verdict, evaluateRelease(facts).verdict);
  assert.equal(sim.score, 100);
});

test('data coverage names missing signals instead of faking green', () => {
  const r = evaluateRelease({ release: 'v1', today: '2026-12-20',
    issues: [done('PHX-1', { dev: null })], incidents: [], docs: [] });
  assert.equal(r.dataCoverage.percent, 50);
  assert.ok(r.dataCoverage.missing.some((m) => /dev status/.test(m)));
  assert.ok(r.dataCoverage.missing.some((m) => /Confluence/.test(m)));
});

test('missing dev/docs evidence is UNKNOWN, never a pass, and blocks SHIP', () => {
  const r = evaluateRelease({ release: 'v1', today: '2026-12-20',
    issues: [done('PHX-1', { dev: null })], incidents: [], docs: [] });
  assert.equal(r.gates.find((g) => g.id === 'dev').status, 'UNKNOWN');
  assert.equal(r.gates.find((g) => g.id === 'docs').status, 'UNKNOWN');
  assert.equal(r.verdict, 'SHIP WITH RISKS');
  assert.match(formatVerdict(r), /UNKNOWN/);
});

test('unchecked incidents/docs are UNKNOWN with coverage naming them', () => {
  const r = evaluateRelease({ release: 'v1', today: '2026-12-20',
    issues: [done('PHX-1')], incidents: [], incidentsChecked: false,
    docs: [], docsChecked: false });
  assert.equal(r.gates.find((g) => g.id === 'incidents').status, 'UNKNOWN');
  assert.equal(r.gates.find((g) => g.id === 'docs').status, 'UNKNOWN');
  assert.ok(r.dataCoverage.missing.some((m) => /incident/.test(m)));
  assert.equal(r.verdict, 'SHIP WITH RISKS');
});

test('minimum path names exactly the veto gates; receipt is deterministic', async () => {
  const { readFileSync } = await import('node:fs');
  const fixture = JSON.parse(readFileSync(new URL('../fixtures/phx-v24.json', import.meta.url), 'utf8'));
  const a = evaluateRelease(fixture.before);
  const b = evaluateRelease(fixture.before);
  assert.deepEqual(a.minimumPath.toLeaveDoNotShip, ['blockers']);
  assert.equal(a.minimumPath.projectedAfterVetoes, 60);
  assert.equal(a.minimumPath.projectedAfterAll, 100);
  assert.match(a.receiptId, /^RR-[0-9a-f]{8}$/);
  assert.equal(a.receiptId, b.receiptId);
  assert.notEqual(a.receiptId, evaluateRelease(fixture.after).receiptId);
  assert.match(formatVerdict(a), /Minimum path out of DO NOT SHIP: fix blockers/);
});

test('per-team thresholds change gate outcomes via config', () => {
  const facts = { release: 'v1', today: '2026-12-20',
    issues: [done('PHX-1'), done('PHX-2'), done('PHX-3'),
             done('PHX-4', { statusCategory: 'new', priority: 'Low' })],
    incidents: [], docs: [{ title: 'v1 runbook', updatedDaysAgo: 20 }] };
  const strict = evaluateRelease(facts);
  assert.equal(strict.gates.find((g) => g.id === 'completion').status, 'FAIL');
  assert.equal(strict.gates.find((g) => g.id === 'docs').status, 'WARN');
  const lenient = evaluateRelease(facts, { staleDocDays: 30, maxUnfinishedRatio: 0.5 });
  assert.equal(lenient.gates.find((g) => g.id === 'completion').status, 'WARN');
  assert.equal(lenient.gates.find((g) => g.id === 'docs').status, 'PASS');
  assert.match(formatVerdict(lenient), /Found: runbook/);
});

test('decision card shows score bar and points lost per gate', async () => {
  const { readFileSync } = await import('node:fs');
  const fixture = JSON.parse(readFileSync(new URL('../fixtures/phx-v24.json', import.meta.url), 'utf8'));
  const text = formatVerdict(evaluateRelease(fixture.before));
  assert.match(text, /Score ███░░░░░░░ 30\/100/);
  assert.match(text, /\| Points lost \|/);
  assert.match(text, /Open blockers \(blockers\) \| ⛔ FAIL \| -30 \|/);
  assert.match(text, /evidence receipt RR-/);
});

// --- v0.5.0: decision brief, scenarios, sources, audit, truncation,
// --- raw REST-shape pipeline, threshold boundaries, veto precedence ---

test('decision brief + scenario ladder price the veto and the full fix', async () => {
  const { readFileSync } = await import('node:fs');
  const fixture = JSON.parse(readFileSync(new URL('../fixtures/phx-v24.json', import.meta.url), 'utf8'));
  const r = evaluateRelease(fixture.before);
  assert.match(r.decision.headline, /Do not ship — veto gate\(s\): open blockers/);
  assert.match(r.decision.nextAction, /PHX-132/);
  assert.equal(r.decision.confidence, 'Medium'); // docs UNKNOWN caps it
  assert.deepEqual(r.scenarios.map((s) => [s.verdict, s.score]),
    [['DO NOT SHIP', 30], ['SHIP WITH RISKS', 60], ['SHIP', 100]]);
  const text = formatVerdict(r);
  assert.match(text, /\*\*Decision:\*\*/);
  assert.match(text, /Scenario ladder:.*Fix veto gate\(s\): blockers → SHIP WITH RISKS 60\/100/);
  assert.ok(!/Suggested fix checklist/.test(text)); // card tightened, no duplicate list
  assert.ok(r.checklist[0].action && r.checklist[0].pointsRecoverable === 30);
});

test('clean release decision is High confidence; UNKNOWN caps confidence', () => {
  const clean = evaluateRelease({ release: 'v1', today: '2026-12-20',
    issues: [done('PHX-1')], incidents: [], docs: [{ title: 'r', updatedDaysAgo: 1 }] });
  assert.equal(clean.decision.confidence, 'High');
  const blind = evaluateRelease({ release: 'v1', today: '2026-12-20',
    issues: [done('PHX-1', { dev: null })], incidents: [], incidentsChecked: false,
    docs: [], docsChecked: false });
  assert.equal(blind.decision.confidence, 'Low');
  assert.equal(blind.verdict, 'SHIP WITH RISKS'); // UNKNOWN never ships clean
});

test('evidence sources link exact issues/pages, https only, deduplicated', () => {
  const r = evaluateRelease({ release: 'v2.4', today: '2026-12-20',
    issues: [done('PHX-132', { statusCategory: 'indeterminate', priority: 'Highest',
      assignee: null, url: 'https://phx.atlassian.net/browse/PHX-132' }),
             done('PHX-9', { statusCategory: 'new', priority: 'Low', assignee: null,
      url: 'http://evil.example/browse/PHX-9' })],
    incidents: [], docs: [{ title: 'v2.4 runbook', updatedDaysAgo: 1,
      url: 'https://phx.atlassian.net/wiki/spaces/PHX/pages/1' }] });
  assert.deepEqual(r.sources.map((s) => s.url),
    ['https://phx.atlassian.net/browse/PHX-132',
     'https://phx.atlassian.net/wiki/spaces/PHX/pages/1']);
  assert.match(formatVerdict(r), /Direct actions — evidence sources:/);
  assert.match(formatVerdict(r), /\[PHX-132[^\]]*\]\(https:\/\/phx\.atlassian\.net\/browse\/PHX-132\)/);
});

test('data-integrity audit passes through sanitised and renders', () => {
  const r = evaluateRelease({ release: 'v1', today: '2026-12-20',
    issues: [done('PHX-1')], incidents: [], docs: [{ title: 'r', updatedDaysAgo: 1 }],
    audit: [{ source: 'Jira fixVersion scope search', status: 'HTTP 200', detail: '1 issue(s)' },
            { source: 'Confluence docs search', status: 'FAILED — treated as UNKNOWN' },
            { bogus: true }] });
  assert.equal(r.audit.length, 2);
  assert.match(formatVerdict(r), /Data-integrity audit/);
  assert.match(formatVerdict(r), /Jira fixVersion scope search: HTTP 200/);
});

test('truncated reads are provisional/UNKNOWN, never silent clearance', () => {
  const base = { release: 'v1', today: '2026-12-20', issues: [done('PHX-1')],
    incidents: [], docs: [{ title: 'r', updatedDaysAgo: 1 }] };
  const scope = evaluateRelease({ ...base, scopeTruncated: true });
  assert.equal(scope.gates.find((g) => g.id === 'scope').status, 'WARN');
  assert.equal(scope.verdict, 'SHIP WITH RISKS');
  assert.ok(scope.dataCoverage.missing.some((m) => /scope.*truncated/.test(m)));
  const inc = evaluateRelease({ ...base, incidentsTruncated: true });
  assert.equal(inc.gates.find((g) => g.id === 'incidents').status, 'UNKNOWN');
  const docs = evaluateRelease({ ...base, docsTruncated: true });
  assert.equal(docs.gates.find((g) => g.id === 'docs').status, 'WARN');
});

test('threshold boundaries: at-limit is WARN/PASS, one past is FAIL/WARN', () => {
  const mk = (open, docAge) => ({ release: 'v1', today: '2026-12-20',
    issues: [done('A'), done('B'), done('C'), done('D'),
             ...Array.from({ length: open }, (_, i) =>
               done(`O${i}`, { statusCategory: 'new', priority: 'Low' }))],
    incidents: [], docs: [{ title: 'r', updatedDaysAgo: docAge }] });
  // 1/5 open = exactly 20% limit -> WARN, not FAIL; doc exactly 14d -> PASS
  const at = evaluateRelease(mk(1, 14));
  assert.equal(at.gates.find((g) => g.id === 'completion').status, 'WARN');
  assert.equal(at.gates.find((g) => g.id === 'docs').status, 'PASS');
  const past = evaluateRelease(mk(2, 15)); // 2/6=33% > 20%; 15d > 14d
  assert.equal(past.gates.find((g) => g.id === 'completion').status, 'FAIL');
  assert.equal(past.gates.find((g) => g.id === 'docs').status, 'WARN');
});

test('veto precedence: FAIL + UNKNOWN stays DO NOT SHIP; simulator matches minimum path', async () => {
  const { simulateRelease } = await import('../src/core/gates.js');
  const { readFileSync } = await import('node:fs');
  const fixture = JSON.parse(readFileSync(new URL('../fixtures/phx-v24.json', import.meta.url), 'utf8'));
  const r = evaluateRelease(fixture.before); // blockers FAIL + docs UNKNOWN
  assert.equal(r.verdict, 'DO NOT SHIP');
  const sim = simulateRelease(fixture.before, r.minimumPath.toLeaveDoNotShip);
  assert.equal(sim.score, r.minimumPath.projectedAfterVetoes);
  assert.equal(sim.verdict, r.scenarios[1].verdict);
  const text = formatVerdict(sim, { simulated: true, assumedFixed: sim.assumedFixed,
    unknownGates: sim.unknownGates, from: sim.from });
  assert.match(text, /SIMULATION — not the current state/);
  assert.match(text, /current verdict stays \*\*DO NOT SHIP\*\* \(30\/100\)/);
});

test('raw Jira/Confluence REST shapes pipeline to a verdict offline', async () => {
  const { mapJiraIssue, mapConfluencePage, mapDevStatus, browseUrl } =
    await import('../src/core/adapters.js');
  const rawIssue = { key: 'PHX-132', id: '10032',
    self: 'https://phx.atlassian.net/rest/api/3/issue/10032',
    fields: { summary: 'Payment webhook retries duplicate charges',
      issuetype: { name: 'Bug' }, status: { statusCategory: { key: 'indeterminate' } },
      priority: { name: 'Highest' }, assignee: null, duedate: '2026-12-19',
      labels: ['blocked'] } };
  const issue = mapJiraIssue(rawIssue);
  assert.equal(issue.url, 'https://phx.atlassian.net/browse/PHX-132');
  assert.equal(browseUrl('http://phx.atlassian.net/rest/api/3/issue/1', 'PHX-1'), null);
  issue.dev = mapDevStatus(
    { pullRequests: [{ status: 'OPEN' }, { status: 'MERGED' }] },
    { builds: [{ status: 'FAILED' }, { state: 'SUCCESSFUL' }] });
  assert.deepEqual(issue.dev, { prsOpen: 1, prsMerged: 1, buildsFailed: 1 });
  assert.equal(mapDevStatus(null, null), null);
  const now = Date.parse('2026-12-20T00:00:00Z');
  const doc = mapConfluencePage({ title: 'v2.4 runbook',
    version: { when: '2026-12-18T00:00:00Z' },
    _links: { webui: '/spaces/PHX/pages/1' } }, now, 'https://phx.atlassian.net/wiki');
  assert.equal(doc.updatedDaysAgo, 2);
  assert.equal(doc.url, 'https://phx.atlassian.net/wiki/spaces/PHX/pages/1');
  // CQL-search wrapper shape + v2 page shape (v1 /content is 410 Gone).
  const wrapped = mapConfluencePage({ content: { title: 'v2.4 notes',
    version: { when: '2026-12-19T00:00:00Z' },
    _links: { webui: '/spaces/PHX/pages/2' } } }, now, 'https://phx.atlassian.net/wiki');
  assert.equal(wrapped.title, 'v2.4 notes');
  assert.equal(wrapped.updatedDaysAgo, 1);
  const v2 = mapConfluencePage({ title: 'v2.4 notes',
    version: { createdAt: '2026-12-17T00:00:00Z' },
    _links: { webui: '/spaces/PHX/pages/3', base: 'https://phx.atlassian.net/wiki' } }, now);
  assert.equal(v2.updatedDaysAgo, 3);
  assert.equal(v2.url, 'https://phx.atlassian.net/wiki/spaces/PHX/pages/3');
  const r = evaluateRelease({ release: 'v2.4', today: '2026-12-20',
    issues: [issue], incidents: [], docs: [doc] });
  assert.equal(r.verdict, 'DO NOT SHIP');
  assert.equal(r.sources[0].url, 'https://phx.atlassian.net/browse/PHX-132');
});

test('release notes carry highlights, counts, score and receipt', () => {
  const md = buildReleaseNotes({ release: 'v2.4', verdict: 'DO NOT SHIP',
    score: 30, receiptId: 'RR-783d9ca3',
    issues: [done('PHX-101', { summary: 'Faster search', priority: 'High' }),
             done('PHX-132', { summary: 'Dup charges', priority: 'Highest',
               statusCategory: 'indeterminate' })] });
  assert.match(md, /DO NOT SHIP\*\* \(score 30\/100\) · evidence receipt RR-783d9ca3/);
  assert.match(md, /1 change\(s\) shipping · 1 known limitation\(s\)/);
  assert.match(md, /## Highlights\n\n- PHX-101: Faster search/);
});

test('invariant fuzz: UNKNOWN/FAIL evidence can never yield SHIP', () => {
  let seed = 42; // deterministic LCG, reproducible failures
  const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
  for (let n = 0; n < 300; n++) {
    const issues = Array.from({ length: Math.floor(rnd() * 6) }, (_, i) => done(`F-${i}`, {
      statusCategory: rnd() < 0.5 ? 'done' : 'new',
      priority: ['Highest', 'High', 'Medium', 'Low'][Math.floor(rnd() * 4)],
      assignee: rnd() < 0.5 ? 'ana' : null,
      labels: rnd() < 0.2 ? ['blocked'] : [],
      dev: rnd() < 0.5 ? null : { prsOpen: Math.floor(rnd() * 2), prsMerged: 1,
        buildsFailed: Math.floor(rnd() * 2) },
    }));
    const facts = { release: 'vF', today: '2026-12-20', issues,
      incidents: rnd() < 0.3 ? [{ key: 'INC-1', statusCategory: 'new' }] : [],
      incidentsChecked: rnd() < 0.8, docsChecked: rnd() < 0.8,
      scopeTruncated: rnd() < 0.2,
      docs: rnd() < 0.5 ? [] : [{ title: 'r', updatedDaysAgo: Math.floor(rnd() * 40) }] };
    const r = evaluateRelease(facts);
    assert.ok(r.score >= 0 && r.score <= 100);
    if (r.gates.some((g) => g.status === 'FAIL')) assert.equal(r.verdict, 'DO NOT SHIP');
    else if (r.gates.some((g) => g.status !== 'PASS')) assert.equal(r.verdict, 'SHIP WITH RISKS');
    else assert.equal(r.verdict, 'SHIP');
    assert.equal(r.receiptId, evaluateRelease(facts).receiptId);
    assert.equal(r.scenarios.at(-1).score, r.minimumPath.projectedAfterAll);
  }
});

test('first screen: badge, veto/UNKNOWN counts, score is not a probability', () => {
  const r = evaluateRelease({ release: 'v2.4', today: '2026-12-20',
    issues: [done('PHX-1'), done('PHX-9', { statusCategory: 'new', priority: 'Highest', dev: null })],
    incidents: [], docs: [] });
  const text = formatVerdict(r);
  assert.match(text, /🔴 ReleaseReady verdict/);
  assert.match(text, /gate score \d+\/100, not a probability/);
  assert.match(text, /First screen: 2 veto gate\(s\) · 1 UNKNOWN/);
});

test('write contract: no affirmative confirmation means zero writes', () => {
  for (const p of [{}, { confirmed: false }, { confirmed: 'yes' }, { confirmed: 1 }]) {
    const g = writeGate(p);
    assert.equal(g.allowed, false);
    assert.equal(g.needsConfirmation, true);
  }
  assert.equal(writeGate({ confirmed: true }).allowed, true);
  assert.equal(writeGate({ confirmed: 'true' }).allowed, true);
});

test('write contract: repeat confirmed checklist files no duplicates', () => {
  const r = evaluateRelease({ release: 'v2.4', today: '2026-12-20',
    issues: [done('PHX-9', { statusCategory: 'new', priority: 'Highest' })],
    incidents: [], docs: [] });
  const first = checklistPlan(r, 'v2.4', []);
  assert.ok(first.toCreate.length > 0);
  const second = checklistPlan(r, 'v2.4', first.toCreate.map((i) => i.summary));
  assert.equal(second.toCreate.length, 0);
  assert.equal(second.skipped.length, first.toCreate.length);
});

test('write contract: another version never suppresses this version', () => {
  const r = evaluateRelease({ release: 'v2.5', today: '2026-12-20',
    issues: [done('PHX-9', { statusCategory: 'new', priority: 'Highest' })],
    incidents: [], docs: [] });
  const other = checklistPlan(r, 'v2.4', []).toCreate.map((i) => i.summary);
  assert.ok(checklistPlan(r, 'v2.5', other).toCreate.length > 0);
  assert.equal(draftPlan('v2.5', ['Release notes — v2.4 (draft)']).create, true);
  assert.equal(draftPlan('v2.5', ['Release notes — v2.5 (draft)']).create, false);
});

test('three cases: veto, missing evidence, and clear read differently', () => {
  const base = { release: 'v2.4', today: '2026-12-20', incidents: [],
    docs: [{ title: 'v2.4 runbook', updatedDaysAgo: 1 }] };
  const veto = evaluateRelease({ ...base,
    issues: [done('PHX-9', { statusCategory: 'new', priority: 'Highest' })] });
  const missing = evaluateRelease({ ...base, docs: [], docsChecked: false,
    incidentsChecked: false, issues: [done('PHX-1', { dev: null })] });
  const clear = evaluateRelease({ ...base, issues: [done('PHX-1')] });
  assert.equal(veto.verdict, 'DO NOT SHIP');
  assert.equal(missing.verdict, 'SHIP WITH RISKS'); // unknown is not safe
  assert.ok(missing.gates.filter((g) => g.status === 'UNKNOWN').length >= 3);
  assert.equal(clear.verdict, 'SHIP');
});
