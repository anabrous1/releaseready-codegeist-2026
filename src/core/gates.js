// ReleaseReady — deterministic release-gate engine.
// Pure functions, no Atlassian imports: unit-testable offline.
// The LLM (Rovo) narrates evidence; it never decides the verdict.
//
// Fact shape (assembled by src/index.js from Jira/Confluence REST):
// {
//   release: "v2.4",
//   issues: [{ key, summary, type, statusCategory: "done"|"indeterminate"|"new",
//              priority: "Highest"|"High"|"Medium"|"Low"|"Lowest",
//              assignee: string|null, dueDate: "YYYY-MM-DD"|null,
//              labels: string[],
//              dev: { prsOpen, prsMerged, buildsFailed } | null }],
//   incidents: [{ key, summary, statusCategory }],
//   docs: [{ title, updatedDaysAgo: number }],
//   today: "YYYY-MM-DD"
// }

const norm = (v) => String(v ?? '').trim().toLowerCase();
const OPEN = (i) => norm(i.statusCategory) !== 'done';
const BLOCKING_PRIORITIES = new Set(['highest', 'high']);
const BLOCKING_LABELS = new Set(['blocked', 'blocker', 'release-blocker']);

function isBlocker(issue) {
  if (!OPEN(issue)) return false;
  if (BLOCKING_PRIORITIES.has(norm(issue.priority))) return true;
  return (issue.labels ?? []).some((l) => BLOCKING_LABELS.has(norm(l)));
}

function gate(id, title, status, evidence, deduction) {
  return { id, title, status, evidence, deduction };
}

export function evaluateRelease(facts = {}, config = {}) {
  const staleDocDays = config.staleDocDays ?? 14;
  const maxUnfinishedRatio = config.maxUnfinishedRatio ?? 0.2;
  const issues = Array.isArray(facts.issues) ? facts.issues : [];
  const incidents = Array.isArray(facts.incidents) ? facts.incidents : [];
  const docs = Array.isArray(facts.docs) ? facts.docs : [];
  const today = facts.today ?? new Date().toISOString().slice(0, 10);
  const gates = [];

  // Gate 1 — scope exists (fail closed: an empty scope is never "ready").
  // A truncated scope read is provisional, never a clean PASS: issues past
  // the read cap could hide a blocker the verdict never saw.
  gates.push(issues.length === 0
    ? gate('scope', 'Release scope', 'FAIL',
        'No issues found for this release — check the project key and fixVersion name.', 100)
    : facts.scopeTruncated
      ? gate('scope', 'Release scope', 'WARN',
          `${issues.length} issue(s) read, but the scope is larger than the read cap — verdict is provisional.`, 5)
      : gate('scope', 'Release scope', 'PASS',
          `${issues.length} issue(s) in scope, ${issues.filter((i) => !OPEN(i)).length} done.`, 0));

  // Gate 2 — open blockers (Highest/High priority, or labelled blocked)
  const blockers = issues.filter(isBlocker);
  gates.push(blockers.length === 0
    ? gate('blockers', 'Open blockers', 'PASS', 'No open Highest/High priority or blocked-labelled issues.', 0)
    : gate('blockers', 'Open blockers', 'FAIL',
        `Open blockers: ${blockers.map((i) => `${i.key} (${i.priority ?? 'no priority'})`).join(', ')}.`,
        Math.min(60, 30 * blockers.length)));

  // Gate 3 — unfinished ratio
  const unfinished = issues.filter(OPEN);
  const ratio = issues.length ? unfinished.length / issues.length : 0;
  gates.push(issues.length === 0 || ratio === 0
    ? gate('completion', 'Completion', issues.length ? 'PASS' : 'WARN',
        issues.length ? 'All scoped issues are done.' : 'Nothing to measure.', issues.length ? 0 : 5)
    : ratio <= maxUnfinishedRatio
      ? gate('completion', 'Completion', 'WARN',
          `${unfinished.length}/${issues.length} issues still open (${Math.round(ratio * 100)}%).`, 10)
      : gate('completion', 'Completion', 'FAIL',
          `${unfinished.length}/${issues.length} issues still open (${Math.round(ratio * 100)}%, limit ${Math.round(maxUnfinishedRatio * 100)}%).`, 35));

  // Gate 4 — ownership & overdue hygiene
  const unassigned = unfinished.filter((i) => !i.assignee);
  const overdue = unfinished.filter((i) => i.dueDate && i.dueDate < today);
  const hygiene = [];
  if (unassigned.length) hygiene.push(`unassigned: ${unassigned.map((i) => i.key).join(', ')}`);
  if (overdue.length) hygiene.push(`overdue: ${overdue.map((i) => i.key).join(', ')}`);
  gates.push(hygiene.length === 0
    ? gate('hygiene', 'Ownership & dates', 'PASS', 'Every open issue has an owner and is not overdue.', 0)
    : gate('hygiene', 'Ownership & dates', 'WARN', hygiene.join('; ') + '.', 8));

  // Gate 5 — dev status (graceful when no dev tools are linked)
  const withDev = issues.filter((i) => i.dev);
  if (withDev.length === 0) {
    gates.push(gate('dev', 'Dev status', 'UNKNOWN',
      'No linked dev data (PRs/builds) found — connect Bitbucket/GitHub to enable this gate.', 5));
  } else {
    const openPrs = withDev.filter((i) => (i.dev.prsOpen ?? 0) > 0);
    const failedBuilds = withDev.filter((i) => (i.dev.buildsFailed ?? 0) > 0);
    const problems = [];
    if (openPrs.length) problems.push(`unmerged PRs on ${openPrs.map((i) => i.key).join(', ')}`);
    if (failedBuilds.length) problems.push(`failing builds on ${failedBuilds.map((i) => i.key).join(', ')}`);
    gates.push(problems.length === 0
      ? gate('dev', 'Dev status', 'PASS', 'All linked PRs merged, no failing builds.', 0)
      : gate('dev', 'Dev status', failedBuilds.length ? 'FAIL' : 'WARN',
          problems.join('; ') + '.', failedBuilds.length ? 30 : 12));
  }

  // Gate 6 — open incidents in the project
  const openIncidents = incidents.filter(OPEN);
  gates.push(facts.incidentsChecked === false
    ? gate('incidents', 'Incidents', 'UNKNOWN',
        'Incident check could not run — this is unknown, not clearance.', 10)
    : openIncidents.length === 0 && facts.incidentsTruncated
      ? gate('incidents', 'Incidents', 'UNKNOWN',
          'Incident list was truncated before clearance could be proven — unknown, not clear.', 10)
    : openIncidents.length === 0
    ? gate('incidents', 'Incidents', 'PASS',
        'No open incidents in this project (same-project check only, not org-wide clearance).', 0)
    : gate('incidents', 'Incidents', 'FAIL',
        `Open incidents: ${openIncidents.map((i) => i.key).join(', ')}.`,
        Math.min(50, 25 * openIncidents.length)));

  // Gate 7 — release docs exist and are fresh
  if (facts.docsChecked === false) {
    gates.push(gate('docs', 'Release docs', 'UNKNOWN',
      'Confluence docs check could not run — this is unknown, not fresh docs.', 10));
  } else if (docs.length === 0) {
    gates.push(gate('docs', 'Release docs', 'UNKNOWN',
      'No release notes / runbook pages found in Confluence — missing evidence, not a pass.', 10));
  } else {
    const stale = docs.filter((d) => (d.updatedDaysAgo ?? 999) > staleDocDays);
    gates.push(stale.length === 0 && facts.docsTruncated
      ? gate('docs', 'Release docs', 'WARN',
          `${docs.length} fresh doc(s) found, but the docs search was truncated — older pages may be stale.`, 5)
      : stale.length === 0
      ? gate('docs', 'Release docs', 'PASS',
          `${docs.length} doc(s) updated within ${staleDocDays} days.`, 0)
      : gate('docs', 'Release docs', 'WARN',
          `Stale doc(s) (> ${staleDocDays} days): ${stale.map((d) => `${d.title} (${d.updatedDaysAgo}d)`).join(', ')}.`, 10));
    const kinds = [/release notes/i.test(docs.map((d) => d.title).join(' ')) ? 'release notes' : null,
      /runbook/i.test(docs.map((d) => d.title).join(' ')) ? 'runbook' : null].filter(Boolean);
    if (kinds.length) gates[gates.length - 1].evidence += ` Found: ${kinds.join(' + ')}.`;
  }

  // Direct next action per non-green gate: the card must tell a human what
  // to do next, not only what is wrong. Deterministic, names the issues.
  const keys = (list) => list.map((i) => i.key).filter(Boolean).join(', ');
  const ACTIONS = {
    scope: issues.length === 0
      ? 'Check the project key and fixVersion name, then re-run.'
      : 'Narrow the fixVersion or raise the read cap, then re-run for a non-provisional verdict.',
    blockers: `Resolve or explicitly de-scope ${keys(blockers)} before shipping.`,
    completion: `Finish or de-scope the ${unfinished.length} open issue(s), starting with the highest priority.`,
    hygiene: 'Assign an owner and a realistic due date to every open issue named above.',
    dev: withDev.length === 0
      ? 'Connect Bitbucket/GitHub dev info, or accept SHIP WITH RISKS with this gate UNKNOWN.'
      : 'Merge the open PRs and get builds green, then re-run.',
    incidents: facts.incidentsChecked === false || facts.incidentsTruncated
      ? 'Re-run when the incident check can complete; do not treat this as clearance.'
      : `Resolve or formally accept the open incident(s) ${keys(openIncidents)}.`,
    docs: docs.length === 0 || facts.docsChecked === false
      ? 'Draft the release notes (ask ReleaseReady) or link the runbook, then re-run.'
      : 'Refresh the stale page(s) named above, then re-run.',
  };
  for (const g of gates) g.action = g.status === 'PASS' ? null : (ACTIONS[g.id] ?? null);

  // Evidence sources: direct links to the exact issues/pages behind the
  // non-green gates (https only, deduplicated, capped). A judge or lead
  // clicks through instead of taking the card on faith.
  const httpsOnly = (u) => (typeof u === 'string' && u.startsWith('https://') ? u : null);
  const sourceSeen = new Set();
  const sources = [];
  const addSource = (label, url, gateId) => {
    const u = httpsOnly(url);
    if (!u || sourceSeen.has(u) || sources.length >= 12) return;
    sourceSeen.add(u);
    sources.push({ label: String(label ?? u), url: u, gate: gateId });
  };
  for (const i of blockers) addSource(`${i.key} — ${i.summary ?? 'blocker'}`, i.url, 'blockers');
  for (const i of unfinished.filter((x) => !x.assignee || (x.dueDate && x.dueDate < today)))
    addSource(`${i.key} — ${i.summary ?? 'open issue'}`, i.url, 'hygiene');
  for (const i of withDev.filter((x) => (x.dev.prsOpen ?? 0) > 0 || (x.dev.buildsFailed ?? 0) > 0))
    addSource(`${i.key} — ${i.summary ?? 'dev status'}`, i.url, 'dev');
  for (const i of openIncidents) addSource(`${i.key} — ${i.summary ?? 'incident'}`, i.url, 'incidents');
  for (const d of docs) addSource(d.title, d.url, 'docs');

  const score = Math.max(0, 100 - gates.reduce((s, g) => s + g.deduction, 0));
  const hasFail = gates.some((g) => g.status === 'FAIL');
  const hasWarn = gates.some((g) => g.status === 'WARN' || g.status === 'UNKNOWN');
  const verdict = hasFail ? 'DO NOT SHIP' : hasWarn ? 'SHIP WITH RISKS' : 'SHIP';

  // Fastest path to SHIP: every non-green gate ranked by the score fixing
  // it alone recovers, with the running projected score. Deterministic
  // tie-break by gate order, so the plan is reproducible byte-for-byte.
  let projected = score;
  const fixPlan = gates
    .map((g, idx) => ({ g, idx }))
    .filter(({ g }) => g.status !== 'PASS')
    .sort((a, b) => b.g.deduction - a.g.deduction || a.idx - b.idx)
    .map(({ g }) => {
      projected = Math.min(100, projected + g.deduction);
      return { gate: g.id, title: g.title, status: g.status,
               pointsRecoverable: g.deduction, projectedScoreAfter: projected,
               detail: g.evidence, action: g.action ?? null };
    });

  // Data coverage: how much of the picture the verdict actually saw.
  // Missing signals are named, never silently treated as green.
  const missing = [];
  if (issues.length === 0) missing.push('release scope (no issues found)');
  if (withDev.length === 0 && issues.length) missing.push('dev status (no linked PRs/builds)');
  else if (facts.devChecked != null && facts.devChecked < issues.length)
    missing.push(`dev status sampled on ${facts.devChecked}/${issues.length} issues`);
  if (docs.length === 0 || facts.docsChecked === false) missing.push('Confluence release docs');
  if (facts.incidentsChecked === false) missing.push('incident check (could not run)');
  if (facts.scopeTruncated) missing.push('full release scope (read truncated)');
  if (facts.incidentsTruncated) missing.push('full incident list (read truncated)');
  if (facts.docsTruncated) missing.push('full docs search (read truncated)');
  const signals = 4; // scope, dev, incidents, docs
  const absent = [issues.length === 0, issues.length > 0 && withDev.length === 0,
    facts.incidentsChecked === false, docs.length === 0 || facts.docsChecked === false]
    .filter(Boolean).length;
  const present = signals - absent;
  const dataCoverage = { percent: Math.round((present / signals) * 100), missing };

  // Minimum sufficient path: FAIL gates are vetoes — fixing exactly those
  // (no fewer) leaves DO NOT SHIP; SHIP requires every non-green gate.
  const failGates = gates.filter((g) => g.status === 'FAIL');
  const nonGreen = gates.filter((g) => g.status !== 'PASS');
  const projAfter = (list) => Math.min(100, score + list.reduce((a, g) => a + g.deduction, 0));
  const minimumPath = {
    toLeaveDoNotShip: failGates.map((g) => g.id),
    projectedAfterVetoes: projAfter(failGates),
    toShip: nonGreen.map((g) => g.id),
    projectedAfterAll: projAfter(nonGreen),
  };
  // Audit receipt: deterministic fingerprint of release+verdict+gates, so
  // the same evidence always carries the same receipt id (reproducibility).
  const canonical = [facts.release ?? '', verdict, score,
    ...gates.map((g) => `${g.id}:${g.status}:${g.deduction}`)].join('|');
  let hash = 0x811c9dc5;
  for (let i = 0; i < canonical.length; i++) {
    hash ^= canonical.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  const receiptId = `RR-${hash.toString(16).padStart(8, '0')}`;

  // Scenario ladder: now -> fix only the vetoes -> fix everything, each
  // with its projected verdict (not just score), so the decision and its
  // price are readable in one line. Same arithmetic as the simulator.
  const verdictAfter = (fixedIds) => {
    const rest = gates.filter((g) => !fixedIds.includes(g.id));
    return rest.some((g) => g.status === 'FAIL') ? 'DO NOT SHIP'
      : rest.some((g) => g.status !== 'PASS') ? 'SHIP WITH RISKS' : 'SHIP';
  };
  const scenarios = [
    { label: 'Now', verdict, score },
    ...(failGates.length ? [{ label: `Fix veto gate(s): ${minimumPath.toLeaveDoNotShip.join(' + ')}`,
        verdict: verdictAfter(minimumPath.toLeaveDoNotShip), score: minimumPath.projectedAfterVetoes }] : []),
    ...(nonGreen.length ? [{ label: `Fix all ${nonGreen.length} non-green gate(s)`,
        verdict: verdictAfter(minimumPath.toShip), score: minimumPath.projectedAfterAll }] : []),
  ];

  // Decision brief: the one consequential call, why, and the next action.
  // Confidence is coverage-derived and capped by any UNKNOWN/truncation —
  // a verdict built on missing evidence never claims high confidence.
  const unknownCount = gates.filter((g) => g.status === 'UNKNOWN').length;
  const confidence = dataCoverage.percent === 100 && unknownCount === 0 && !facts.scopeTruncated
    ? 'High' : dataCoverage.percent >= 75 && unknownCount <= 1 ? 'Medium' : 'Low';
  const decisive = fixPlan[0] ?? null;
  const decision = {
    headline: verdict === 'SHIP' ? 'Ship it — every gate is green on present evidence.'
      : verdict === 'DO NOT SHIP'
        ? `Do not ship — veto gate(s): ${failGates.map((g) => g.title.toLowerCase()).join(' + ')}.`
        : 'Ship only with eyes open — no veto, but named risks remain.',
    why: decisive ? `${decisive.title} (${decisive.status}, -${decisive.pointsRecoverable} pts): ${decisive.detail}`
      : 'All seven gates pass on the evidence present.',
    nextAction: decisive ? (gates.find((g) => g.id === decisive.gate)?.action ?? null)
      : 'Draft the release notes and ship.',
    confidence,
  };

  // Data-integrity audit: which source reads actually ran, passed through
  // from the handlers (sanitised here). Proves evidence was fetched, and
  // names any read that failed instead of letting it pass silently.
  const audit = (Array.isArray(facts.audit) ? facts.audit : [])
    .filter((a) => a && a.source)
    .slice(0, 10)
    .map((a) => ({ source: String(a.source), status: String(a.status ?? 'unknown'),
                   detail: a.detail ? String(a.detail) : null }));

  return {
    release: facts.release ?? '(unnamed release)',
    receiptId,
    minimumPath,
    scenarios,
    decision,
    sources,
    audit,
    verdict,
    score,
    gates,
    fixPlan,
    dataCoverage,
    checklist: gates
      .filter((g) => g.status !== 'PASS')
      .map((g) => ({ gate: g.id, title: `Fix gate: ${g.title}`, detail: g.evidence,
                     action: g.action, pointsRecoverable: g.deduction })),
  };
}

const cell = (s) => String(s ?? '').replace(/\|/g, '\\|').replace(/\s*\n\s*/g, ' ');

export function formatVerdict(result, opts = {}) {
  const icon = { PASS: '✅', WARN: '⚠️', FAIL: '⛔', UNKNOWN: '❔' };
  const filled = Math.round(result.score / 10);
  const bar = '█'.repeat(filled) + '░'.repeat(10 - filled);
  const counts = ['FAIL', 'WARN', 'UNKNOWN', 'PASS']
    .map((st) => [st, result.gates.filter((g) => g.status === st).length])
    .filter(([, n]) => n > 0)
    .map(([st, n]) => `${icon[st]} ${n} ${st}`).join(' · ');
  const lines = [];
  // Counterfactuals are labelled unmistakably: a simulation must never be
  // mistaken for the current state of the release.
  if (opts.simulated) {
    lines.push(`## 🧪 SIMULATION — not the current state of ${cell(result.release)}`,
      '', `Assumed fixed: ${(opts.assumedFixed ?? []).join(', ') || '(none)'}` +
        (opts.from ? ` · current verdict stays **${opts.from.verdict}** (${opts.from.score}/100)` : '') +
        (opts.unknownGates?.length ? ` · unknown gate id(s) ignored: ${opts.unknownGates.join(', ')}` : '') + '.',
      '', `Projected verdict if those gates were fixed: **${result.verdict}** (score ${result.score}/100)`, '');
  } else {
    const badge = result.verdict === 'SHIP' ? '🟢' : result.verdict === 'DO NOT SHIP' ? '🔴' : '🟡';
    const vetoes = result.gates.filter((g) => g.status === 'FAIL').length;
    const unknowns = result.gates.filter((g) => g.status === 'UNKNOWN').length;
    lines.push(`## ${badge} ReleaseReady verdict — ${cell(result.release)}: **${result.verdict}** (gate score ${result.score}/100, not a probability)`, '',
      `First screen: ${vetoes} veto gate(s) · ${unknowns} UNKNOWN (missing evidence) · ` +
      `confidence ${result.decision?.confidence ?? 'n/a'} · next: ${cell(result.decision?.nextAction ?? '—')}`, '');
    if (result.decision) {
      lines.push(`**Decision:** ${cell(result.decision.headline)}`,
        `**Why:** ${cell(result.decision.why)}`,
        ...(result.decision.nextAction ? [`**Next action:** ${cell(result.decision.nextAction)}`] : []), '');
    }
  }
  lines.push(
    `Score ${bar} ${result.score}/100 · ${counts}` +
      (result.decision && !opts.simulated ? ` · confidence ${result.decision.confidence}` : '') +
      (result.receiptId ? ` · evidence receipt ${result.receiptId} (same evidence, same receipt)` : ''),
    '',
    '| Gate | Status | Points lost | Evidence |',
    '|---|---|---|---|',
    ...result.gates.map((g) =>
      `| ${cell(g.title)} (${g.id}) | ${icon[g.status]} ${g.status} | ${g.deduction ? `-${g.deduction}` : '0'} | ${cell(g.evidence)} |`),
  );
  if (!opts.simulated && result.scenarios?.length > 1) {
    lines.push('', '**Scenario ladder:** ' + result.scenarios
      .map((s) => `${cell(s.label)} → ${s.verdict} ${s.score}/100`).join(' · ') + '.');
  }
  if (result.minimumPath?.toLeaveDoNotShip?.length && !opts.simulated) {
    lines.push('', `Minimum path out of DO NOT SHIP: fix ${result.minimumPath.toLeaveDoNotShip.join(' + ')} ` +
      `(the veto gate(s)) → projected ${result.minimumPath.projectedAfterVetoes}/100; ` +
      `SHIP needs all ${result.minimumPath.toShip.length} non-green gate(s) → ${result.minimumPath.projectedAfterAll}/100.`);
  }
  if (result.sources?.length) {
    lines.push('', 'Direct actions — evidence sources:',
      ...result.sources.map((s) => `- [${cell(s.label).replace(/[\[\]]/g, '')}](${s.url}) (${s.gate})`));
  }
  if (result.fixPlan?.length) {
    lines.push('', 'Fastest path to SHIP (ranked by score recovered):',
      ...result.fixPlan.map((f, i) =>
        `${i + 1}. ${f.title} (${f.status}) — recover ${f.pointsRecoverable} pts → projected ${f.projectedScoreAfter}/100.` +
        (f.action ? ` ${f.action}` : '')));
  }
  if (result.dataCoverage) {
    lines.push('', `Data coverage: ${result.dataCoverage.percent}% of signals present` +
      (result.dataCoverage.missing.length
        ? ` — missing: ${result.dataCoverage.missing.join('; ')}.` : '.'));
  }
  if (result.audit?.length) {
    lines.push('', 'Data-integrity audit (source reads behind this verdict):',
      ...result.audit.map((a) => `- ${cell(a.source)}: ${cell(a.status)}${a.detail ? ` — ${cell(a.detail)}` : ''}`));
  }
  return lines.join('\n');
}

// Counterfactual simulator — "what would it take to ship?"
// Re-scores the same facts with the named gates assumed fixed. Pure and
// deterministic: no writes, no guessing, unknown gate ids are reported
// back instead of silently ignored.
export function simulateRelease(facts = {}, fixedGateIds = [], config = {}) {
  const base = evaluateRelease(facts, config);
  const wanted = [...new Set((fixedGateIds ?? []).map((g) => norm(g)).filter(Boolean))];
  const known = new Set(base.gates.map((g) => g.id));
  const applied = wanted.filter((g) => known.has(g));
  const unknown = wanted.filter((g) => !known.has(g));
  const gates = base.gates.map((g) => applied.includes(g.id)
    ? { ...g, status: 'PASS', deduction: 0,
        evidence: `${g.evidence} [simulated as fixed]` }
    : g);
  const score = Math.max(0, 100 - gates.reduce((s, g) => s + g.deduction, 0));
  const verdict = gates.some((g) => g.status === 'FAIL') ? 'DO NOT SHIP'
    : gates.some((g) => g.status === 'WARN' || g.status === 'UNKNOWN') ? 'SHIP WITH RISKS' : 'SHIP';
  return {
    release: base.release, simulated: true,
    assumedFixed: applied, unknownGates: unknown,
    from: { verdict: base.verdict, score: base.score },
    verdict, score, gates,
    remainingFixPlan: base.fixPlan.filter((f) => !applied.includes(f.gate)),
    fixPlan: base.fixPlan.filter((f) => !applied.includes(f.gate)),
    minimumPath: base.minimumPath, receiptId: base.receiptId,
    sources: base.sources, audit: base.audit, scenarios: base.scenarios,
    dataCoverage: base.dataCoverage,
  };
}
