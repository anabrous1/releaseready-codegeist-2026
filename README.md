# ReleaseReady — Atlassian Codegeist 2026 entry

**ReleaseReady turns "Can we ship?" into an evidence-linked decision —
not an LLM guess — with explicit unknowns and the smallest sufficient
path to readiness.**

**One question, one verdict:** ask the ReleaseReady Rovo agent *"Is project REL, version v2.4.0 ready to ship?"* and it runs a deterministic gate check across Jira (scope,
blockers, completion, ownership), dev status (unmerged PRs, failing builds),
open incidents, and Confluence docs freshness — then returns
**SHIP / SHIP WITH RISKS / DO NOT SHIP** with an evidence table, a
data-coverage line naming missing signals, and a **fastest-path-to-SHIP
fix plan** ranked by score recovered. Ask *"what would it take to ship?"*
and the counterfactual simulator re-scores the same live facts with named
gates assumed fixed — read-only. On the
human's explicit ask it drafts the release notes and files a fix checklist.
Analysis is free; writing asks first.

Theme fit: Codegeist 2026 is *"Build with context. Ship with confidence."* —
ReleaseReady is literally the ship-with-confidence teammate, in the
**Apps for Software Teams** category ("deployment awareness"), while also
standing eligible for two bonus pools with the same build:
**Best Agents — Rovo** (`rovo:agent`) and **Best app with Atlassian MCP**
(`rovo:mcp` exposing the GET actions as tools). Teamwork Graph is a stretch
goal only if the core is live and stable first — not claimed until proven.

## Why this shape (judging criteria, each 20%)

- **Technological Implementation** — the verdict is *computed* by a pure,
  unit-tested gate engine (`src/core/gates.js`), not vibed by an LLM and not
  a hardcoded demo path. Six real actions over Jira + Confluence REST;
  works on any project/version the judges point it at; missing dev data
  degrades to an honest "no data" gate instead of crashing.
- **Design** — one question in chat → one decision card: decision / why /
  next action first, scenario ladder, points-lost evidence table, direct
  links to the blocking issues/pages, confidence + data-integrity audit;
  conversation starters teach the workflow. Rendered sample (real engine
  output, synthetic fixture): `docs/DECISION-CARD-SAMPLE.md`.
- **Potential Impact** — every release burns hours assembling this answer by
  hand across four systems; shipping with an open blocker is the expensive
  failure this prevents.
- **Innovation** — cross-product context fused into a single computed
  ship/no-ship verdict, with write-back artifacts on human approval.
- **Presentation** — messy board → one question → red gate found → artifacts
  created. Script: `docs/DEMO-VIDEO-SCRIPT.md` (target 4:15, limit <5:00).

## Layout

```
manifest.yml            Forge manifest (production v3.0.0) (rovo:agent + rovo:mcp + 6 actions)
src/index.js            Forge action handlers (thin Jira/Confluence adapters)
src/core/gates.js       Deterministic gate engine (pure, offline-tested)
src/core/releaseNotes.js Release-notes draft builder (pure)
src/core/adapters.js    Raw Jira/Confluence REST shapes -> facts (pure, tested)
test/gates.test.js      Offline tests — `npm test` (node --test, no deps)
docs/DEMO-VIDEO-SCRIPT.md  <5 min demo script, no live appearance needed
docs/DEVPOST-DRAFT.md   Devpost submission text draft + judge setup steps
docs/STATE.md           Lane state, deadline, blockers, next steps
```

## Architecture

```mermaid
flowchart LR
  U[Release lead] -->|Is project REL, version v2.4.0 ready to ship?| A[rovo:agent ReleaseReady]
  O[Other agents] -->|MCP tools, read-only| M[rovo:mcp]
  A --> H[Forge action handlers src/index.js]
  M --> H
  H -->|Jira + Confluence REST, asUser| J[(Jira fixVersion, incidents, dev status)]
  H -->|CQL search| C[(Confluence docs)]
  H --> AD[Pure adapters src/core/adapters.js]
  AD --> G[Deterministic gate engine src/core/gates.js]
  G --> V[Decision card: verdict, vetoes, UNKNOWNs, receipt]
  A -.->|only after explicit human yes, confirmed=true| W[Write contract src/core/writeContract.js]
  W -->|idempotent| WN[Confluence release-notes draft + Jira checklist]
```

The LLM narrates evidence; it never computes the verdict. Missing,
failed, or truncated evidence reads UNKNOWN — never a fake pass. The
gate score is a deduction score, not a probability.

## Verification ledger (honest status)

| Capability | Implemented | Offline-tested | Live-verified |
|---|---|---|---|
| 7-gate verdict, UNKNOWN semantics, simulator, receipt | yes | yes (39 tests) | **yes — DO NOT SHIP 30/100, receipt RR-3999e6c7 (C7 proven-live)** |
| Raw REST-shape adapters | yes | yes | yes (C7 capture) |
| Write contract: no confirmation = zero writes, idempotent | yes | yes | **yes — REL-3/4/5 + Confluence page 2490707, repeat=no duplicates (C9 proven-live)** |
| Forge deploy + install (production v3.0.0, Jira + Confluence, one-atlas-i3a3h.atlassian.net) | yes | n/a | **yes — production v3.0.0 upgrade run 50576397410, Version 3 Up-to-date (C6 proven-live)** |
| Rovo round-trip + write-back | yes | n/a | **yes (C7+C9 proven-live, docs/CAPTURE-EVIDENCE-20261220.md)** |
| Demo video public 2:00 | yes | n/a | **yes — https://youtu.be/9veQDARE9qY (C10 proven-live, evidence deck from live capture)** |
| MCP-surface invocation | yes | n/a | **yes — OAuth initialize 200 + tools/list 200 (4 tools) + tools/call `evaluate-release` REL v2.4.0 → DO NOT SHIP 30/100, receipt RR-3999e6c7, `proven: true` (C8 proven-live, `docs/C8-MCP-OAUTH-EVIDENCE.json`)** |

One command reproduces the offline proof (tests + three labelled
synthetic cases: veto / evidence missing / clear):
`npm run evidence` → `docs/EVIDENCE-BUNDLE.md`. It does not verify
Atlassian auth or live execution, and says so.

## Run the offline tests

```bash
npm test          # Node >= 22, zero dependencies to install
npm run evidence  # tests + evidence bundle with verification ledger
```

## Status (as of 22 Dec 2026)

Production v3.0.0 live on demo site one-atlas-i3a3h.atlassian.net
(Jira + Confluence, expires 2027-03-20); installation link generated
after v3 and tested valid. Claims C1–C10 proven (10/10), including C8
MCP-surface invocation proven live over OAuth on 21 Dec 2026
(`docs/C8-MCP-OAUTH-EVIDENCE.json`, `proven: true`) — see
`docs/EVIDENCE-LEDGER.md` + `docs/CAPTURE-EVIDENCE-20261220.md` +
`docs/VIDEO-EVIDENCE-20261220.md`.
Demo video: https://youtu.be/9veQDARE9qY (2:00, public).
Submitted on Devpost: https://devpost.com/software/releaseready-osn849
(submission 1356407); the edit window closes 23 Dec 2026, 03:00 WIB.

## Hard facts (verified against official rules, 2026-12-15)

- Deadline: **Tue 22 Dec 2026, 12:00 pm Pacific = Wed 23 Dec 2026, 03:00 WIB**.
- Prizes: $120,000 cash total — per category 1st $15,000 / 2nd $8,000 /
  3rd $5,000 (×3 categories) + 4 bonus themes × 6 × $1,500. One submission
  can win one Grand + one Bonus. Free to enter.
- Submission = installable Forge app (installation link + judge setup
  instructions) + public YouTube demo **<5 minutes** showing the project
  functioning + text description + technology explanation + category/bonus
  selection. No public repo required. English materials.
- Judging: Stage 1 pass/fail (theme + required tech), Stage 2 five equally
  weighted criteria (above). Judging 5 Jan–3 Feb 2027, winners ~15 Feb 2027.
- Eligibility: age of majority; Indonesia/Japan residence not excluded.
  Human entrant-of-record required; winner identity/role verified +
  affidavit (+ W-8BEN for non-US) before payout.
- Source: https://codegeist2026.devpost.com/rules (read fresh 2026-12-15)
  and prior local verification `~/workspace/bounties/codegeist-verification-2026-11-16.md`.
