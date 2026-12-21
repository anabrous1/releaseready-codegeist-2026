import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CLAIMS, chainClaims, sha256 } from '../tools/verify.mjs';

test('claims manifest <=10, statuses honest', () => {
  assert.ok(CLAIMS.length <= 10);
  for (const [, , s] of CLAIMS) assert.ok(['proven-offline','proven-live','live-pending'].includes(s));
  assert.equal(CLAIMS.filter(c=>c[2]==='live-pending').length, 0) // C8 MCP proven-live 21 Des OAuth tools/call; 10/10 proven
});
test('hash chain deterministic and tamper-evident', () => {
  const mk = () => chainClaims(CLAIMS.map(([id,text,status]) =>
    ({id,text,status,evidenceHash:sha256(id)})));
  assert.equal(mk().at(-1).hash, mk().at(-1).hash);
  const tampered = chainClaims(CLAIMS.map(([id,text,status],i) =>
    ({id,text,status:i===5?'proven-offline':status,evidenceHash:sha256(id)})));
  assert.notEqual(tampered.at(-1).hash, mk().at(-1).hash);
});
