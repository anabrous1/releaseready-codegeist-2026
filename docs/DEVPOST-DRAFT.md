# Devpost submission draft — ReleaseReady (paste-ready, fill bracketed bits live)

**Project name:** ReleaseReady
**Tagline:** "Can we ship?" becomes an evidence-linked decision — not an LLM guess — with explicit unknowns and the smallest sufficient path to readiness.
**Category:** Apps for Software Teams
**Bonus prizes:** Best Agents — Rovo/Assignable agents · Best app with Atlassian MCP
**Installation link:** [PASTE FORGE INSTALLATION LINK]
**Demo video:** [PASTE PUBLIC YOUTUBE LINK, <5:00]

## Description

Every release, an engineering lead burns hours answering one question — "is
this version safe to ship?" — by hand-checking Jira (open blockers? unfinished
scope?), dev status (PRs merged? builds green?), incidents, and docs (release
notes? runbook current?). The answer lives in four systems; nobody assembles
it, and shipping on gut feel is how bad releases happen.

ReleaseReady is a Rovo agent built on Forge. Ask "Is project REL, version v2.4.0 ready to ship?" and
it runs a deterministic gate check — scope, open blockers, completion ratio,
ownership/overdue hygiene, dev status, open incidents, docs freshness — and
returns SHIP / SHIP WITH RISKS / DO NOT SHIP with a 0–100 score and an
evidence receipt naming the exact issues, PRs, and stale pages behind every
gate — decision first (decision / why / next action), points lost per
 gate, a scenario ladder (now → fix the veto → fix everything), direct
links to the exact blocking issues and docs pages, a data-integrity
audit naming each source read and its HTTP status, a minimum path out
of DO NOT SHIP, confidence capped by missing evidence, and UNKNOWN
(never a fake pass) when evidence is missing or a read was truncated.
Per-team thresholds
(stale-doc days, max unfinished %) are optional action inputs. On your explicit ask it drafts the release notes in Confluence
(completed work grouped by type, open work listed honestly as known
limitations) and files one Jira checklist task per failed gate. Analysis is
free; writing asks first — enforced in code: without an explicit human
confirmation (`confirmed=true`) the CREATE actions return a preview and
write nothing, and confirmed writes are idempotent.

## How it meets the technology requirement

Built entirely on Atlassian Forge. Modules: `rovo:agent` (the ReleaseReady
agent with conversation starters), six `action` modules (4 GET, 2 CREATE)
backed by Forge functions calling Jira and Confluence REST via `@forge/api`,
and `rovo:mcp` exposing the four read actions as MCP tools other agents can
invoke — including a counterfactual simulator ("what would it take to
ship?") that re-scores live facts with named gates assumed fixed. The verdict is computed by a pure, unit-tested gate engine in code —
the LLM narrates evidence, it never decides — so the same inputs always
produce the same verdict, on any project and version. Missing dev-tool data
degrades to an honest "no data" gate instead of failing.

## Bonus write-ups

- **Best Agents — Rovo:** a `rovo:agent` with six actions, mixed verbs,
  human-confirmed writes, and conversation starters that teach the workflow.
- **Best app with Atlassian MCP:** the four GET actions are exposed via
  `rovo:mcp` as tools (get-release-scope, evaluate-release,
  simulate-release, search-release-docs) for customer-built agents in
  Rovo Studio — another agent can ask not only "can we ship?" but "what
  would it take?" and get a projected verdict.

## Verification status (honest ledger)

Implemented + offline-tested (39 tests, `npm run verify` reproduces the
hash-anchored evidence ledger): gate engine, UNKNOWN/truncation honesty,
simulator, raw-shape adapters, write contract. Live-verified on a real
Atlassian site: Forge deploy + install production v3.0.0 on
one-atlas-i3a3h.atlassian.net (Jira + Confluence). Rovo round-trip,
MCP invocation proven live over OAuth on 21 Dec 2026
(docs/C8-MCP-OAUTH-EVIDENCE.json), confirmed write-back, and the demo
video are captured separately; claims C1-C10 proven (10/10),
live-pending 0.

## Judge setup instructions

1. Install via the installation link above on a Jira + Confluence Cloud site
   with Rovo enabled (org admin may be required for installation).
2. Create or pick a Jira project; set a fixVersion (e.g. `v2.4.0`) on a few
   issues — ideally one open Highest-priority issue and the rest Done — and
   a Confluence page mentioning `v2.4.0`.
3. Open Rovo chat, choose **ReleaseReady**, ask: "Is project REL, version v2.4.0 ready to ship?"
   (give your project key and version when asked).
4. Ask: "What would it take to ship project REL, version v2.4.0 if the blockers and docs gates
   were fixed?" — projected verdict, nothing changed.
5. Then ask: "Draft the release notes" and "Create the fix checklist";
   ReleaseReady first shows a preview and writes nothing until you
   explicitly confirm; check the Confluence draft and the new
   Jira tasks labelled `releaseready`.

## Inspiration
"Build with context. Ship with confidence." The hardest release question —
*is this version safe to ship?* — is answered today by hand, across Jira,
pull requests, incidents, and docs, under time pressure. ReleaseReady is the
teammate who assembles that context into one computed answer.

## What it does
Seven deterministic gates (scope, blockers, completion, ownership/dates, dev
status, incidents, docs freshness) produce SHIP / SHIP WITH RISKS / DO NOT
SHIP with a 0-100 score, an evidence table, a data-coverage line naming
missing signals, and a fastest-path-to-SHIP fix plan ranked by score
recovered. A counterfactual simulator projects the verdict if named gates
were fixed — without touching Jira or Confluence. On explicit human approval it
drafts Confluence release notes (open work = known limitations) and files
idempotent Jira checklist tasks per failed gate.

## How we built it
Forge + Rovo: `rovo:agent`, six `action` modules (4 GET, 2 CREATE) over
Jira/Confluence REST via `@forge/api`, `rovo:mcp` exposing the GET actions.
The verdict engine is pure, dependency-free, and unit-tested offline
(39 tests), including raw Jira/Confluence REST response shapes piped
through the adapters to a verdict, threshold boundaries, veto
precedence, truncated-read handling, and the exact demo fixture:
messy board = DO NOT SHIP 30, gates fixed = SHIP 100 (synthetic offline fixture, labelled as such; the live demo runs on the real site). The rendered
decision card (real engine output on the synthetic fixture, labelled
as such) is in docs/DECISION-CARD-SAMPLE.md.

## Challenges we ran into
Forge lint is unforgiving in useful ways: function keys must stay short
(<=23 chars) and Confluence search needs its own `search:confluence`
scope, which only surfaced at lint time. Non-interactive deploy/install
needed explicit environment flags. On the data side, a release whose
issues carry no fixVersion is an empty scope — ReleaseReady fails that
closed (scope gate FAIL, never a silent SHIP), which forced our own demo
seed to be honest. Dev-status data varies by connected dev tool, so that
gate degrades to an explicit "no data" UNKNOWN instead of crashing or
faking green.

## Accomplishments we're proud of
A verdict an LLM cannot hallucinate: deterministic, reproducible, evidence-
first — every verdict carries a receipt id (same evidence, same receipt),
direct links to the blocking evidence, an audit of the source reads
behind it, missing/truncated evidence reads UNKNOWN instead of green,
and writes ask first and never duplicate. ReleaseReady doesn't let AI decide whether you ship: the
rules decide, the evidence explains why, and humans approve the follow-up.

## What we learned
An LLM teammate is trustworthy exactly where it cannot improvise: put
the verdict in deterministic, unit-tested code, let the agent narrate
evidence, make missing evidence read UNKNOWN, and enforce
human-confirmed writes in the handler — not in the prompt.

## What's next for ReleaseReady
Teamwork Graph context, per-team gate thresholds, release calendar view.
