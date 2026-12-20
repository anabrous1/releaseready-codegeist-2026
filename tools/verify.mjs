// Judge-runnable one-command verify: `npm run verify`
// Runs tests + validate + rehearse + evidence, then writes a hash-anchored
// Evidence Ledger (docs/EVIDENCE-LEDGER.md + docs/evidence-ledger.json).
// Each claim <=10, status proven-offline | live-pending (never inflated).
// Hash chain: sha256(prevHash + claimId + status + evidenceFilesHash).
// Frozen content hash anchors the exact tree judged; clean rerun must match.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

export const sha256 = (s) => createHash('sha256').update(s).digest('hex');
export function hashFiles(root, files) {
  return sha256(files.map(f => f + '\0' + readFileSync(join(root, f))).join('\0'));
}
export function chainClaims(claims) {
  let prev = 'GENESIS';
  return claims.map(c => {
    const hash = sha256([prev, c.id, c.status, c.evidenceHash].join('|'));
    const out = { ...c, prevHash: prev, hash };
    prev = hash;
    return out;
  });
}
export const CLAIMS = [
  ['C1','7-gate deterministic verdict + receipt','proven-offline',['src/core/gates.js','test/gates.test.js']],
  ['C2','UNKNOWN/truncated-read fail-closed, never silent SHIP','proven-offline',['src/core/gates.js','src/core/adapters.js']],
  ['C3','Simulator minimum-path + fastest-path ladder','proven-offline',['src/core/gates.js']],
  ['C4','Write contract: no confirmation = zero writes, idempotent','proven-offline',['src/core/writeContract.js']],
  ['C5','Raw Jira/Confluence shape adapters','proven-offline',['src/core/adapters.js']],
  ['C6','Forge deploy+install on releaseready.atlassian.net','live-pending',['manifest.yml']],
  ['C7','Rovo agent round-trip on live site','live-pending',['manifest.yml']],
  ['C8','rovo:mcp tool invocation live','live-pending',['manifest.yml']],
  ['C9','Confluence/Jira write-back execution live','live-pending',['src/index.js']],
  ['C10','Demo video <5:00 real app, one continuous run','live-pending',['docs/DEMO-VIDEO-SCRIPT.md']],
];

function walk(root, dir, acc=[]) {
  for (const e of readdirSync(join(root,dir))) {
    if (e==='node_modules') continue;
    const p = join(dir,e);
    statSync(join(root,p)).isDirectory() ? walk(root,p,acc) : acc.push(p);
  }
  return acc;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const root = fileURLToPath(new URL('..', import.meta.url));
  const run = (label, args) => {
    try { const o = execFileSync('node', args, {cwd:root, encoding:'utf8'});
      console.log(`PASS ${label}`); return o; }
    catch(e){ console.log(`FAIL ${label}\n${String(e.stdout??e.message).slice(-800)}`); process.exit(1); }
  };
  const testOut = run('tests', ['--test','test/gates.test.js','test/verify.test.js']);
  const pass = testOut.match(/pass (\d+)/)?.[1], fail = testOut.match(/fail (\d+)/)?.[1];
  run('validate', ['tools/validate.mjs']);
  run('rehearse', ['tools/rehearse.mjs']);
  run('evidence', ['tools/evidence-bundle.mjs']);
  const files = [...walk(root,'src'), ...walk(root,'tools'), ...walk(root,'test'),
    'manifest.yml','package.json'].sort();
  const frozenHash = hashFiles(root, files);
  const claims = chainClaims(CLAIMS.map(([id,text,status,ev]) =>
    ({id,text,status,evidence:ev,evidenceHash:hashFiles(root,ev)})));
  const ledger = { generatedBy:'npm run verify', site:'https://releaseready.atlassian.net/',
    tests:{pass:Number(pass),fail:Number(fail)}, frozenContentHash:frozenHash,
    headHash:claims.at(-1).hash, claims };
  writeFileSync(join(root,'docs/evidence-ledger.json'), JSON.stringify(ledger,null,2)+'\n');
  const md = `# Evidence Ledger — hash-anchored, judge-runnable\n\n`+
    `One command: \`npm run verify\` (tests → validate → rehearse → evidence → this ledger). `+
    `Clean rerun on same tree must reproduce identical frozen + head hashes.\n\n`+
    `- Tests: pass ${pass}, fail ${fail}\n- Frozen content hash: \`${frozenHash}\`\n`+
    `- Ledger head hash: \`${ledger.headHash}\`\n- Live site: https://releaseready.atlassian.net/ `+
    `(provisioned free, no card; Forge deploy pending Basic token)\n\n`+
    `| # | Claim | Status | Evidence | Hash |\n|---|---|---|---|---|\n`+
    claims.map(c=>`| ${c.id} | ${c.text} | ${c.status} | ${c.evidence.join(', ')} | \`${c.hash.slice(0,16)}…\` |`).join('\n')+
    `\n\nLive-pending claims are NOT proven until deploy/video evidence replaces them; `+
    `status flips only with a new hash-chained entry, never by editing history.\n\n`+
    `## Deploy + video path (ready to fire)\n1. Forge login Basic email:token (vault-safe stdin) → register → lint → deploy → install releaseready.atlassian.net\n`+
    `2. Seed PHX data → Rovo round-trip → MCP invoke → confirmed write-back, capture each\n`+
    `3. Video <5:00 one continuous run per docs/DEMO-VIDEO-SCRIPT.md, no cuts hiding failures\n`+
    `4. Clean rerun \`npm run verify\`, flip C6–C10 with live evidence, submit ≤22 Des 20:00 WIB\n`;
  writeFileSync(join(root,'docs/EVIDENCE-LEDGER.md'), md);
  console.log(`LEDGER head=${ledger.headHash} frozen=${frozenHash} claims=${claims.length} proven=${claims.filter(c=>c.status==='proven-offline').length} live-pending=${claims.filter(c=>c.status==='live-pending').length}`);
}
