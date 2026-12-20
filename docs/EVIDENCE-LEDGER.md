# Evidence Ledger — hash-anchored, judge-runnable

One command: `npm run verify` (tests → validate → rehearse → evidence → this ledger). Clean rerun on same tree must reproduce identical frozen + head hashes.

- Tests: pass 39, fail 0
- Frozen content hash: `d09040afb00e9dbf969e553b0ebc515fd634383b83ab29254717d1b914b6c168`
- Ledger head hash: `03867731b17ce300ca3c051537e6580f00ce3a3593667f330f12ec6c571db2a8`
- Live site: https://releaseready.atlassian.net/ (provisioned free, no card; Forge deploy pending Basic token)

| # | Claim | Status | Evidence | Hash |
|---|---|---|---|---|
| C1 | 7-gate deterministic verdict + receipt | proven-offline | src/core/gates.js, test/gates.test.js | `76bcf16cf01c7e7f…` |
| C2 | UNKNOWN/truncated-read fail-closed, never silent SHIP | proven-offline | src/core/gates.js, src/core/adapters.js | `efd6be9b7f70a612…` |
| C3 | Simulator minimum-path + fastest-path ladder | proven-offline | src/core/gates.js | `02a04a1f30a99917…` |
| C4 | Write contract: no confirmation = zero writes, idempotent | proven-offline | src/core/writeContract.js | `27b2bf700c163580…` |
| C5 | Raw Jira/Confluence shape adapters | proven-offline | src/core/adapters.js | `b4dcbe8dd0910e95…` |
| C6 | Forge deploy+install on releaseready.atlassian.net | live-pending | manifest.yml | `83c478dcaa504189…` |
| C7 | Rovo agent round-trip on live site | live-pending | manifest.yml | `f0ccd5f8649f0282…` |
| C8 | rovo:mcp tool invocation live | live-pending | manifest.yml | `26efeb6df531f55d…` |
| C9 | Confluence/Jira write-back execution live | live-pending | src/index.js | `f474551708b3d6b6…` |
| C10 | Demo video <5:00 real app, one continuous run | live-pending | docs/DEMO-VIDEO-SCRIPT.md | `03867731b17ce300…` |

Live-pending claims are NOT proven until deploy/video evidence replaces them; status flips only with a new hash-chained entry, never by editing history.

## Deploy + video path (ready to fire)
1. Forge login Basic email:token (vault-safe stdin) → register → lint → deploy → install releaseready.atlassian.net
2. Seed PHX data → Rovo round-trip → MCP invoke → confirmed write-back, capture each
3. Video <5:00 one continuous run per docs/DEMO-VIDEO-SCRIPT.md, no cuts hiding failures
4. Clean rerun `npm run verify`, flip C6–C10 with live evidence, submit ≤22 Des 20:00 WIB
