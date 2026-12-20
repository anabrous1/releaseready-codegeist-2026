# Evidence Ledger — hash-anchored, judge-runnable

One command: `npm run verify` (tests → validate → rehearse → evidence → this ledger). Clean rerun on same tree must reproduce identical frozen + head hashes.

- Tests: pass 39, fail 0
- Frozen content hash: `15d47b4f5328e794fca44d1c9d87436be1441c44aee3bd2778ff1790ba536368`
- Ledger head hash: `c65e536990260d5f700b9e65601c81ffc279116ee58bc1d9c109895697d43e9f`
- Live site: https://releaseready.atlassian.net/ (provisioned free, no card; Forge deploy+install proven GHA run 50569869616)

| # | Claim | Status | Evidence | Hash |
|---|---|---|---|---|
| C1 | 7-gate deterministic verdict + receipt | proven-offline | src/core/gates.js, test/gates.test.js | `76bcf16cf01c7e7f…` |
| C2 | UNKNOWN/truncated-read fail-closed, never silent SHIP | proven-offline | src/core/gates.js, src/core/adapters.js | `efd6be9b7f70a612…` |
| C3 | Simulator minimum-path + fastest-path ladder | proven-offline | src/core/gates.js | `02a04a1f30a99917…` |
| C4 | Write contract: no confirmation = zero writes, idempotent | proven-offline | src/core/writeContract.js | `27b2bf700c163580…` |
| C5 | Raw Jira/Confluence shape adapters | proven-offline | src/core/adapters.js | `b4dcbe8dd0910e95…` |
| C6 | Forge deploy+install on releaseready.atlassian.net (GHA run 50569869616, v2.1.0, Jira+Confluence) | proven-live | manifest.yml, docs/CAPTURE-SUBMIT-PACKAGE-20261220.md | `db8f61450538a755…` |
| C7 | Rovo agent round-trip on live site | live-pending | manifest.yml | `2eab62c622f5cd9a…` |
| C8 | rovo:mcp tool invocation live | live-pending | manifest.yml | `dc0137e092779bcc…` |
| C9 | Confluence/Jira write-back execution live | live-pending | src/index.js | `9280ef3ce2644b61…` |
| C10 | Demo video <5:00 real app, one continuous run | live-pending | docs/DEMO-VIDEO-SCRIPT.md | `c65e536990260d5f…` |

Live-pending claims are NOT proven until deploy/video evidence replaces them; status flips only with a new hash-chained entry, never by editing history.

## Deploy + video path (ready to fire)
1. DONE 20 Des: register → lint → deploy → install releaseready.atlassian.net (run 50569869616)
2. Seed REL-1/REL-2 done → Rovo round-trip → MCP invoke → confirmed write-back, capture each per docs/CAPTURE-SUBMIT-PACKAGE-20261220.md
3. Video <5:00 one continuous run per docs/DEMO-VIDEO-SCRIPT.md, no cuts hiding failures
4. Clean rerun `npm run verify`, flip C7–C10 with live evidence (C6 proven-live), submit ≤22 Des 20:00 WIB
