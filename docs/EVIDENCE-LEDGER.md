# Evidence Ledger — hash-anchored, judge-runnable

One command: `npm run verify` (tests → validate → rehearse → evidence → this ledger). Clean rerun on same tree must reproduce identical frozen + head hashes.

- Tests: pass 39, fail 0
- Frozen content hash: `894846be1f9785399b272af43896c3ae707927a2bbf180a96b6a40852d2d4b5c`
- Ledger head hash: `49b2807d655b6819d0ad471c6d6813ab0db3e278b37292735641b1868aff0e68`
- Live site: https://releaseready.atlassian.net/ (provisioned free, no card; Forge deploy+install proven GHA run 50569869616)

| # | Claim | Status | Evidence | Hash |
|---|---|---|---|---|
| C1 | 7-gate deterministic verdict + receipt | proven-offline | src/core/gates.js, test/gates.test.js | `fe3d3f01710bfd56…` |
| C2 | UNKNOWN/truncated-read fail-closed, never silent SHIP | proven-offline | src/core/gates.js, src/core/adapters.js | `8fea5d1966ef658e…` |
| C3 | Simulator minimum-path + fastest-path ladder | proven-offline | src/core/gates.js | `ad6b441d51d8c805…` |
| C4 | Write contract: no confirmation = zero writes, idempotent | proven-offline | src/core/writeContract.js | `2562e8756119780a…` |
| C5 | Raw Jira/Confluence shape adapters | proven-offline | src/core/adapters.js | `48798abb02f532de…` |
| C6 | Forge deploy+install on releaseready.atlassian.net (GHA run 50569869616, v2.1.0, Jira+Confluence) | proven-live | manifest.yml, docs/CAPTURE-SUBMIT-PACKAGE-20261220.md | `8b7c685eb5b548ac…` |
| C7 | Rovo agent round-trip on live site | live-pending | manifest.yml | `2455b49f84514530…` |
| C8 | rovo:mcp tool invocation live | live-pending | manifest.yml | `9a6c2ccba4d2b0b4…` |
| C9 | Confluence/Jira write-back execution live | live-pending | src/index.js | `12122d3e918860f9…` |
| C10 | Demo video <5:00 real app, one continuous run | live-pending | docs/DEMO-VIDEO-SCRIPT.md | `49b2807d655b6819…` |

Live-pending claims are NOT proven until deploy/video evidence replaces them; status flips only with a new hash-chained entry, never by editing history.

## Deploy + video path (ready to fire)
1. DONE 20 Des: register → lint → deploy → install releaseready.atlassian.net (run 50569869616)
2. Seed REL-1/REL-2 done → Rovo round-trip → MCP invoke → confirmed write-back, capture each per docs/CAPTURE-SUBMIT-PACKAGE-20261220.md
3. Video <5:00 one continuous run per docs/DEMO-VIDEO-SCRIPT.md, no cuts hiding failures
4. Clean rerun `npm run verify`, flip C7–C10 with live evidence (C6 proven-live), submit ≤22 Des 20:00 WIB
