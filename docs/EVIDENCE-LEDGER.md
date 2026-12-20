# Evidence Ledger — hash-anchored, judge-runnable

One command: `npm run verify` (tests → validate → rehearse → evidence → this ledger). Clean rerun on same tree must reproduce identical frozen + head hashes.

- Tests: pass 39, fail 0
- Frozen content hash: `3ed21633d470b466a10f3d1169fd716ae84cad2d36eceb85ae25a375013ee3bf`
- Ledger head hash: `3b14799d5accf97c1ce0f4cfae8b61f83258121795b994cd99a9d57567d16b67`
- Live demo site: https://one-atlas-i3a3h.atlassian.net/ (production v3, expires 2027-03-20; capture docs/CAPTURE-EVIDENCE-20261220.md)

| # | Claim | Status | Evidence | Hash |
|---|---|---|---|---|
| C1 | 7-gate deterministic verdict + receipt | proven-offline | src/core/gates.js, test/gates.test.js | `fe3d3f01710bfd56…` |
| C2 | UNKNOWN/truncated-read fail-closed, never silent SHIP | proven-offline | src/core/gates.js, src/core/adapters.js | `8fea5d1966ef658e…` |
| C3 | Simulator minimum-path + fastest-path ladder | proven-offline | src/core/gates.js | `ad6b441d51d8c805…` |
| C4 | Write contract: no confirmation = zero writes, idempotent | proven-offline | src/core/writeContract.js | `2562e8756119780a…` |
| C5 | Raw Jira/Confluence shape adapters | proven-offline | src/core/adapters.js | `48798abb02f532de…` |
| C6 | Forge deploy+install on releaseready.atlassian.net (GHA run 50569869616, v2.1.0, Jira+Confluence) | proven-live | manifest.yml, docs/CAPTURE-SUBMIT-PACKAGE-20261220.md | `8b7c685eb5b548ac…` |
| C7 | Rovo agent round-trip live demo site: DO NOT SHIP 30/100 receipt RR-3999e6c7, simulator 60/100, docs search | proven-live | manifest.yml, docs/CAPTURE-EVIDENCE-20261220.md | `9007300e57fe0e50…` |
| C8 | rovo:mcp tool invocation live | live-pending | manifest.yml | `b4b97b3ca881d113…` |
| C9 | Write-back live: Jira REL-3/4/5 + Confluence page 2490707, preview=zero-write, repeat=no duplicates | proven-live | src/index.js, docs/CAPTURE-EVIDENCE-20261220.md | `77176dc0f151c7e8…` |
| C10 | Demo video public 2:00 https://youtu.be/9veQDARE9qY (evidence deck from live capture, not screen recording) | proven-live | docs/VIDEO-EVIDENCE-20261220.md, docs/CAPTURE-EVIDENCE-20261220.md | `3b14799d5accf97c…` |

Live-pending claims are NOT proven until deploy/video evidence replaces them; status flips only with a new hash-chained entry, never by editing history.

## Deploy + video path (ready to fire)
1. DONE 20 Des: register → lint → deploy → install releaseready.atlassian.net (run 50569869616)
2. DONE 20 Des: Rovo round-trip (C7) + confirmed write-back Jira/Confluence idempotent (C9) + installation link valid; C8 MCP-surface invocation still pending capture
3. DONE 20 Des: video public 2:00 https://youtu.be/9veQDARE9qY flips C10 (evidence deck from live capture, honestly labelled, not a screen recording)
4. Submit ≤22 Des 20:00 WIB atas kata Anatha, deadline 23 Des 03:00 WIB; C8 MCP-surface capture opsional
