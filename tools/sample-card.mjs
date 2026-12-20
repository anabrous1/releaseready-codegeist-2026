// Renders the actual decision card from the offline demo fixture into
// docs/DECISION-CARD-SAMPLE.md — real engine output, synthetic fixture
// data, labelled as such. Never presented as live-site footage.
import { readFileSync, writeFileSync } from 'node:fs';
import { evaluateRelease, formatVerdict, simulateRelease } from '../src/core/gates.js';

const fixture = JSON.parse(readFileSync(new URL('../fixtures/phx-v24.json', import.meta.url), 'utf8'));
const withLinks = (facts) => ({
  ...facts,
  issues: facts.issues.map((i) => ({ ...i, url: `https://example.atlassian.net/browse/${i.key}` })),
  docs: facts.docs.map((d) => ({ ...d, url: 'https://example.atlassian.net/wiki/spaces/PHX/pages/1' })),
  audit: [
    { source: 'Jira fixVersion scope search', status: 'HTTP 200', detail: `${facts.issues.length} issue(s)` },
    { source: 'Dev status (PRs/builds)', status: 'linked', detail: `sampled ${facts.issues.length}/${facts.issues.length} issue(s)` },
    { source: 'Jira incident search', status: 'HTTP 200', detail: '0 open incident(s)' },
    { source: 'Confluence docs search', status: 'HTTP 200', detail: `${facts.docs.length} page(s)` },
  ],
});
const before = evaluateRelease(withLinks(fixture.before));
const sim = simulateRelease(withLinks(fixture.before), ['blockers', 'docs']);
const after = evaluateRelease(withLinks(fixture.after));

const md = `# Decision card — actual engine output (offline fixture, synthetic data)

Rendered by \`node tools/sample-card.mjs\` from \`fixtures/phx-v24.json\`
through the same pure gate engine the Forge actions call. This is real
product output on synthetic demo data — **not** a live-site screenshot,
and never claimed as one. On the dev site the same card returns with
real issue links and real audit statuses.

## 1. Messy board — the decision

${formatVerdict(before)}

## 2. Counterfactual — what would it take?

${formatVerdict(sim, { simulated: true, assumedFixed: sim.assumedFixed, unknownGates: sim.unknownGates, from: sim.from })}

## 3. Gates fixed — ship

${formatVerdict(after)}
`;
writeFileSync(new URL('../docs/DECISION-CARD-SAMPLE.md', import.meta.url), md);
console.log('wrote docs/DECISION-CARD-SAMPLE.md', md.length, 'chars');
