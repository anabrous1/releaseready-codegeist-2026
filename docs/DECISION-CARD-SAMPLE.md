# Decision card — actual engine output (offline fixture, synthetic data)

Rendered by `node tools/sample-card.mjs` from `fixtures/phx-v24.json`
through the same pure gate engine the Forge actions call. This is real
product output on synthetic demo data — **not** a live-site screenshot,
and never claimed as one. On the dev site the same card returns with
real issue links and real audit statuses.

## 1. Messy board — the decision

## 🔴 ReleaseReady verdict — v2.4: **DO NOT SHIP** (gate score 30/100, not a probability)

First screen: 1 veto gate(s) · 1 UNKNOWN (missing evidence) · confidence Medium · next: Resolve or explicitly de-scope PHX-132 before shipping.

**Decision:** Do not ship — veto gate(s): open blockers.
**Why:** Open blockers (FAIL, -30 pts): Open blockers: PHX-132 (Highest).
**Next action:** Resolve or explicitly de-scope PHX-132 before shipping.

Score ███░░░░░░░ 30/100 · ⛔ 1 FAIL · ⚠️ 3 WARN · ❔ 1 UNKNOWN · ✅ 2 PASS · confidence Medium · evidence receipt RR-783d9ca3 (same evidence, same receipt)

| Gate | Status | Points lost | Evidence |
|---|---|---|---|
| Release scope (scope) | ✅ PASS | 0 | 5 issue(s) in scope, 4 done. |
| Open blockers (blockers) | ⛔ FAIL | -30 | Open blockers: PHX-132 (Highest). |
| Completion (completion) | ⚠️ WARN | -10 | 1/5 issues still open (20%). |
| Ownership & dates (hygiene) | ⚠️ WARN | -8 | unassigned: PHX-132; overdue: PHX-132. |
| Dev status (dev) | ⚠️ WARN | -12 | unmerged PRs on PHX-132. |
| Incidents (incidents) | ✅ PASS | 0 | No open incidents in this project (same-project check only, not org-wide clearance). |
| Release docs (docs) | ❔ UNKNOWN | -10 | No release notes / runbook pages found in Confluence — missing evidence, not a pass. |

**Scenario ladder:** Now → DO NOT SHIP 30/100 · Fix veto gate(s): blockers → SHIP WITH RISKS 60/100 · Fix all 5 non-green gate(s) → SHIP 100/100.

Minimum path out of DO NOT SHIP: fix blockers (the veto gate(s)) → projected 60/100; SHIP needs all 5 non-green gate(s) → 100/100.

Direct actions — evidence sources:
- [PHX-132 — Payment webhook retries duplicate charges](https://example.atlassian.net/browse/PHX-132) (blockers)

Fastest path to SHIP (ranked by score recovered):
1. Open blockers (FAIL) — recover 30 pts → projected 60/100. Resolve or explicitly de-scope PHX-132 before shipping.
2. Dev status (WARN) — recover 12 pts → projected 72/100. Merge the open PRs and get builds green, then re-run.
3. Completion (WARN) — recover 10 pts → projected 82/100. Finish or de-scope the 1 open issue(s), starting with the highest priority.
4. Release docs (UNKNOWN) — recover 10 pts → projected 92/100. Draft the release notes (ask ReleaseReady) or link the runbook, then re-run.
5. Ownership & dates (WARN) — recover 8 pts → projected 100/100. Assign an owner and a realistic due date to every open issue named above.

Data coverage: 75% of signals present — missing: Confluence release docs.

Data-integrity audit (source reads behind this verdict):
- Jira fixVersion scope search: HTTP 200 — 5 issue(s)
- Dev status (PRs/builds): linked — sampled 5/5 issue(s)
- Jira incident search: HTTP 200 — 0 open incident(s)
- Confluence docs search: HTTP 200 — 0 page(s)

## 2. Counterfactual — what would it take?

## 🧪 SIMULATION — not the current state of v2.4

Assumed fixed: blockers, docs · current verdict stays **DO NOT SHIP** (30/100).

Projected verdict if those gates were fixed: **SHIP WITH RISKS** (score 70/100)

Score ███████░░░ 70/100 · ⚠️ 3 WARN · ✅ 4 PASS · evidence receipt RR-783d9ca3 (same evidence, same receipt)

| Gate | Status | Points lost | Evidence |
|---|---|---|---|
| Release scope (scope) | ✅ PASS | 0 | 5 issue(s) in scope, 4 done. |
| Open blockers (blockers) | ✅ PASS | 0 | Open blockers: PHX-132 (Highest). [simulated as fixed] |
| Completion (completion) | ⚠️ WARN | -10 | 1/5 issues still open (20%). |
| Ownership & dates (hygiene) | ⚠️ WARN | -8 | unassigned: PHX-132; overdue: PHX-132. |
| Dev status (dev) | ⚠️ WARN | -12 | unmerged PRs on PHX-132. |
| Incidents (incidents) | ✅ PASS | 0 | No open incidents in this project (same-project check only, not org-wide clearance). |
| Release docs (docs) | ✅ PASS | 0 | No release notes / runbook pages found in Confluence — missing evidence, not a pass. [simulated as fixed] |

Direct actions — evidence sources:
- [PHX-132 — Payment webhook retries duplicate charges](https://example.atlassian.net/browse/PHX-132) (blockers)

Fastest path to SHIP (ranked by score recovered):
1. Dev status (WARN) — recover 12 pts → projected 72/100. Merge the open PRs and get builds green, then re-run.
2. Completion (WARN) — recover 10 pts → projected 82/100. Finish or de-scope the 1 open issue(s), starting with the highest priority.
3. Ownership & dates (WARN) — recover 8 pts → projected 100/100. Assign an owner and a realistic due date to every open issue named above.

Data coverage: 75% of signals present — missing: Confluence release docs.

Data-integrity audit (source reads behind this verdict):
- Jira fixVersion scope search: HTTP 200 — 5 issue(s)
- Dev status (PRs/builds): linked — sampled 5/5 issue(s)
- Jira incident search: HTTP 200 — 0 open incident(s)
- Confluence docs search: HTTP 200 — 0 page(s)

## 3. Gates fixed — ship

## 🟢 ReleaseReady verdict — v2.4: **SHIP** (gate score 100/100, not a probability)

First screen: 0 veto gate(s) · 0 UNKNOWN (missing evidence) · confidence High · next: Draft the release notes and ship.

**Decision:** Ship it — every gate is green on present evidence.
**Why:** All seven gates pass on the evidence present.
**Next action:** Draft the release notes and ship.

Score ██████████ 100/100 · ✅ 7 PASS · confidence High · evidence receipt RR-00d3d2e6 (same evidence, same receipt)

| Gate | Status | Points lost | Evidence |
|---|---|---|---|
| Release scope (scope) | ✅ PASS | 0 | 5 issue(s) in scope, 5 done. |
| Open blockers (blockers) | ✅ PASS | 0 | No open Highest/High priority or blocked-labelled issues. |
| Completion (completion) | ✅ PASS | 0 | All scoped issues are done. |
| Ownership & dates (hygiene) | ✅ PASS | 0 | Every open issue has an owner and is not overdue. |
| Dev status (dev) | ✅ PASS | 0 | All linked PRs merged, no failing builds. |
| Incidents (incidents) | ✅ PASS | 0 | No open incidents in this project (same-project check only, not org-wide clearance). |
| Release docs (docs) | ✅ PASS | 0 | 1 doc(s) updated within 14 days. Found: runbook. |

Direct actions — evidence sources:
- [v2.4 runbook](https://example.atlassian.net/wiki/spaces/PHX/pages/1) (docs)

Data coverage: 100% of signals present.

Data-integrity audit (source reads behind this verdict):
- Jira fixVersion scope search: HTTP 200 — 5 issue(s)
- Dev status (PRs/builds): linked — sampled 5/5 issue(s)
- Jira incident search: HTTP 200 — 0 open incident(s)
- Confluence docs search: HTTP 200 — 1 page(s)
