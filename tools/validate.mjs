// Local manifest/code consistency check — run before every forge deploy.
// Catches the cheap failures (action without function, handler without
// export, MCP exposing a CREATE action) without an Atlassian account.
import { readFileSync } from 'node:fs';

const root = new URL('..', import.meta.url);
const manifest = readFileSync(new URL('manifest.yml', root), 'utf8');
const index = readFileSync(new URL('src/index.js', root), 'utf8');
const problems = [], warnings = [];

const actionKeys = [...manifest.matchAll(/^\s+- key: ([\w-]+)$/gm)].map((m) => m[1]);
const handlers = [...manifest.matchAll(/handler: index\.(\w+)/g)].map((m) => m[1]);
const exports_ = [...index.matchAll(/export async function (\w+)/g)].map((m) => m[1]);

for (const h of handlers) if (!exports_.includes(h)) problems.push(`manifest handler index.${h} has no export in src/index.js`);
for (const e of exports_) if (!handlers.includes(e)) warnings.push(`export ${e} is not wired in manifest.yml`);

// Every action key referenced by agent/mcp must be defined once as an action.
const defined = new Set(actionKeys);
for (const ref of manifest.matchAll(/^\s+- (get|evaluate|simulate|search|draft|create)-[\w-]+$/gm)) {
  const key = ref[0].trim().slice(2);
  if (!defined.has(key)) problems.push(`referenced action ${key} is not defined`);
}
// MCP must only expose GET actions (writes stay human-confirmed in chat).
const mcpBlock = manifest.split('rovo:mcp:')[1]?.split('action:')[0] ?? '';
for (const verb of ['draft-release-notes', 'create-gate-checklist']) {
  if (mcpBlock.includes(verb)) problems.push(`rovo:mcp exposes CREATE action ${verb} — keep MCP read-only`);
}
if (!manifest.includes('rovo:agent:')) problems.push('rovo:agent module missing (Best Agents bonus + core UX)');
if (manifest.includes('REPLACE-WITH-REAL-APP-ID')) {
  warnings.push('app.id is still the placeholder — forge create/register must mint the real ID before deploy');
}
for (const scope of ['read:jira-work', 'write:jira-work']) {
  if (!manifest.includes(scope)) problems.push(`missing scope ${scope}`);
}

console.log(`actions/functions: ${actionKeys.length} keys, ${handlers.length} handlers, ${exports_.length} exports`);
for (const w of warnings) console.log(`WARN  ${w}`);
for (const p of problems) console.log(`FAIL  ${p}`);
console.log(problems.length ? `\n${problems.length} problem(s)` : '\nmanifest/code consistent');
process.exit(problems.length ? 1 : 0);
