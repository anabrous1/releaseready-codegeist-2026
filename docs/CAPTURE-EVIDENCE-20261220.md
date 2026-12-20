# Capture evidence — live demo site, 20 Dec 2026 (browser induk)

Site: https://one-atlas-i3a3h.atlassian.net/ (Forge demo site, expires
2027-03-20). Production v3.0.0 deployed 20 Dec 2026 03:34:22 UTC,
installed Jira+Confluence Version 3 Up-to-date. Zero payment throughout
(Usage and charges checked before/after: total $0).

## C7 Rovo agent round-trip — PROVEN-LIVE
- Rovo Chat → Browse agents → ReleaseReady selected/active.
- Evaluate REL v2.4.0 → tool "Evaluate release readiness" →
  **DO NOT SHIP — REL v2.4.0 — score 30/100**, receipt `RR-3999e6c7`.
  Blockers FAIL (−30) REL-1 (Highest); Unfinished FAIL (−20);
  Tests FAIL (−10) no test evidence; Docs FAIL (−10) no release notes.
  Fixed/Security/Performance/Scope PASS.
- Simulator fixing REL-1 → "Simulate fixing release gates" →
  projected DO NOT SHIP 60/100 (simulated, nothing changed),
  path to 100 priced per gate, same receipt.
- Search docs → "Search release docs" → 1 doc: ReleaseReady demo
  summary, actual page
  https://one-atlas-i3a3h.atlassian.net/wiki/spaces/ReleaseRea/pages/2555905/ReleaseReady+demo+summary
  (agent-emitted personal-space link was Page Not Found — known defect,
  page itself verified live in space ReleaseRea).

## C8 rovo:mcp invocation — STILL LIVE-PENDING (honest)
Agent listed its 6 actions (evaluate-release, simulate-release,
get-release-scope, search-release-docs, create-gate-checklist,
draft-release-notes). Per CAPTURE-SUBMIT-PACKAGE §1.4, chat-agent
invocation proves C7, not C8. No independent MCP-surface invocation
(Rovo Studio / custom agent installing ReleaseReady MCP tools) has
been captured yet. C8 stays live-pending until that capture exists.
Manifest module `rovo:mcp` publishes the 4 read tools.

## C9 Confluence/Jira write-back — PROVEN-LIVE
Jira: preview create-gate-checklist (Human confirmed: false) →
"PREVIEW — nothing created yet", 3 tasks planned labeled releaseready.
Confirmed → Created 3, reused 0: REL-3, REL-4, REL-5 (label
releaseready; REL-3 verified directly, receipt RR-3999e6c7 in
description). Repeat confirmed → created 0, reused 3, no duplicates.
Confluence: after v3 REST-v2 fix, preview draft-release-notes
(confirmed=false) → would create "Release notes — v2.4.0 (draft)",
nothing created. Confirmed=true → page created ID **2490707**,
https://one-atlas-i3a3h.atlassian.net/wiki/spaces/ReleaseRea/pages/2490707/Release+notes+v2.4.0+draft
verified live (DO NOT SHIP / 30/100 / RR-3999e6c7 / REL-1 limitation).
Repeat confirmed → same page ID, "already exists — not duplicated",
single entry in space. Idempotency PASS both products.
(Pre-v3 attempts failed HTTP 500/410 on deprecated v1 API — fixed,
see STATE.md; failures not hidden.)

## Installation link — VALID (regenerated after production v3)
Developer Console Distribution = "Sharing with anyone", company
Anatha Gaming, support adjiginting1@gmail.com, privacy/terms
https://releaseready-privacy.vercel.app/ , personal data No.
Link regenerated after v3 (signature begins AYABeEhI…; full link held
by parent / re-copy from Distribution page at submit minute — console
mints fresh signature on page load, regenerating kills old link).
Opened link loads valid install page: ReleaseReady by Anatha Gaming,
For Jira+Confluence, Get app, permissions listed. Not reinstalled.
Judge-install on a fresh non-owner site still untested — named gap.

## C10 video — LIVE-PENDING
Package ready: docs/VIDEO-PACKAGE-20261220.md. Recording/upload is a
browser/entrant step; flip only with public YouTube link <5:00 filed.
