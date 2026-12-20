// Offline demo rehearsal: proves the exact story the video tells,
// without an Atlassian site. Exit 1 if either verdict drifts.
import { readFileSync } from 'node:fs';
import { evaluateRelease, formatVerdict } from '../src/core/gates.js';
import { buildReleaseNotes } from '../src/core/releaseNotes.js';

const fixture = JSON.parse(readFileSync(new URL('../fixtures/phx-v24.json', import.meta.url), 'utf8'));
let failed = false;
for (const [name, facts, want] of [
  ['BEFORE (messy board)', fixture.before, 'DO NOT SHIP'],
  ['AFTER (gates fixed)', fixture.after, 'SHIP'],
]) {
  const result = evaluateRelease(facts);
  console.log(`\n=== ${name} ===\n${formatVerdict(result)}`);
  if (result.verdict !== want) { console.error(`FAIL: expected ${want}`); failed = true; }
  if (name.startsWith('AFTER') && result.score !== 100) { console.error('FAIL: expected score 100'); failed = true; }
}
console.log('\n=== Release notes draft (before) ===\n' +
  buildReleaseNotes({ release: 'v2.4', issues: fixture.before.issues, verdict: 'DO NOT SHIP' }));
process.exit(failed ? 1 : 0);
