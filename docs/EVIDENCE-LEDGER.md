# Evidence Ledger — hash-anchored, judge-runnable

One command: `npm run verify` (tests → validate → rehearse → evidence → this ledger). Clean rerun on same tree must reproduce identical frozen + head hashes.

- Tests: pass 39, fail 0
- Frozen content hash: `428a88e2131d80e31f63491059807229d474a9970be9427434f97af92998a333`
- Ledger head hash: `304a9c1aba05d36f460beb0bf75ad9b9d17d139c7ecf6a6f52088481e606e438`
- Live demo site: https://one-atlas-i3a3h.atlassian.net/ (production v3, expires 2027-03-20; capture docs/CAPTURE-EVIDENCE-20261220.md)

| # | Claim | Status | Evidence | Hash |
|---|---|---|---|---|
| C1 | 7-gate deterministic verdict + receipt | proven-offline | src/core/gates.js, test/gates.test.js | `fe3d3f01710bfd56…` |
| C2 | UNKNOWN/truncated-read fail-closed, never silent SHIP | proven-offline | src/core/gates.js, src/core/adapters.js | `8fea5d1966ef658e…` |
| C3 | Simulator minimum-path + fastest-path ladder | proven-offline | src/core/gates.js | `ad6b441d51d8c805…` |
| C4 | Write contract: no confirmation = zero writes, idempotent | proven-offline | src/core/writeContract.js | `2562e8756119780a…` |
| C5 | Raw Jira/Confluence shape adapters | proven-offline | src/core/adapters.js | `48798abb02f532de…` |
| C6 | Forge deploy+install production v3.0.0 on one-atlas-i3a3h.atlassian.net (upgrade run 50576397410, Jira+Confluence) | proven-live | manifest.yml, docs/CAPTURE-SUBMIT-PACKAGE-20261220.md | `7803aad204f1e171…` |
| C7 | Rovo agent round-trip live demo site: DO NOT SHIP 30/100 receipt RR-3999e6c7, simulator 60/100, docs search | proven-live | manifest.yml, docs/CAPTURE-EVIDENCE-20261220.md | `dd7d3c69ac99f047…` |
| C8 | MCP tool invocation live over OAuth: initialize+tools/list (4 tools)+tools/call evaluate-release REL v2.4.0 DO NOT SHIP 30 receipt RR-3999e6c7 | proven-live | manifest.yml, docs/C8-MCP-OAUTH-EVIDENCE.json | `1e6ae724dc53bd07…` |
| C9 | Write-back live: Jira REL-3/4/5 + Confluence page 2490707, preview=zero-write, repeat=no duplicates | proven-live | src/index.js, docs/CAPTURE-EVIDENCE-20261220.md | `516c8df474f6580c…` |
| C10 | Demo video public 2:00 https://youtu.be/9veQDARE9qY (evidence deck from live capture, not screen recording) | proven-live | docs/VIDEO-EVIDENCE-20261220.md, docs/CAPTURE-EVIDENCE-20261220.md | `304a9c1aba05d36f…` |

Live-pending claims are NOT proven until deploy/video evidence replaces them; status flips only with a new hash-chained entry, never by editing history.

## Deploy + video path (completed)
1. DONE 20 Des: register → lint → deploy production v3.0.0 → install one-atlas-i3a3h.atlassian.net (upgrade run 50576397410)
2. DONE 20 Des: Rovo round-trip (C7) + confirmed write-back Jira/Confluence idempotent (C9) + installation link valid; C8 MCP invocation proven-live 21 Des (OAuth tools/call, docs/C8-MCP-OAUTH-EVIDENCE.json)
3. DONE 20 Des: video public 2:00 https://youtu.be/9veQDARE9qY flips C10 (evidence deck from live capture, honestly labelled, not a screen recording)
4. DONE: submitted Devpost 1356407, claims C1-C10 proven 10/10 live-pending 0; edit window closes 23 Des 03:00 WIB
