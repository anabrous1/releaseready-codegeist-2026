# Pitch ReleaseReady — naskah bicara (English, siap rekam/diucapkan)

## 30 detik (pembuka video / elevator)
"Every release, one question takes hours to answer: is this version actually
safe to ship? The answer is scattered across Jira, pull requests, incidents,
and docs. ReleaseReady is a Rovo agent built on Forge that assembles it in
seconds — and returns a computed verdict, SHIP, SHIP WITH RISKS, or DO NOT
SHIP, with the evidence behind every gate. Analysis is free. Writing asks
first. Build with context — ship with confidence."

## 2 menit (presentasi penuh)
1. Problem (0:00–0:25): "Release day. The board looks done. But is it? An
   open Highest-priority bug, its pull request still unmerged, no release
   notes anywhere. Nobody assembled that picture, so teams ship on gut feel —
   and gut feel is how duplicate charges reach production."
2. Product (0:25–1:00): "Ask ReleaseReady: 'Is v2.4 ready to ship?' First line back is the decision — do not ship, veto gate: open blockers — then why, then the next action, with a direct link to the blocking issue. It runs
   seven deterministic gates over Jira scope, blockers, completion,
   ownership, dev status, incidents, and Confluence docs freshness. The
   verdict is computed by unit-tested rules in code (37 offline tests,
   including raw Jira/Confluence response shapes piped to a verdict) —
   the LLM narrates the evidence, it never decides. Every card carries a
   scenario ladder (now → fix the veto → fix everything), a confidence
   level capped by missing evidence, and a data-integrity audit naming
   each source read and its HTTP status. Same inputs, same verdict."
3. Simulator (0:55–1:15): "Ask 'what would it take to ship?' and
   ReleaseReady re-scores the same live facts with the gates you name
   assumed fixed — labelled SIMULATION, current verdict restated, so a
   projection can never be mistaken for reality. Fix the veto gate to
   leave DO NOT SHIP; fix every non-green gate to ship. Read-only."
4. Write-back (1:15–1:40): "On your explicit yes, it drafts the release
   notes from completed work — open work listed honestly as known
   limitations — and files one Jira checklist task per failed gate. Both
   writes are idempotent: ask twice, no duplicates."
5. Platform (1:40–1:55): "It's Forge-native: a rovo:agent for the team, six
   actions with mixed GET and CREATE verbs, and the read actions exposed
   through rovo:mcp so any other agent can ask ReleaseReady's questions as
   tools. Missing dev data degrades to an honest warning instead of a crash
   or a fake green."
6. Close (1:55–2:00): "ReleaseReady turns four systems into one answer —
   before the expensive mistake, not after. Build with context. Ship with
   confidence."

## Jawaban Q&A juri (singkat, jujur)
- "Why not just ask an LLM?" — "Because ship/no-ship must be reproducible.
  Our gates are pure functions with offline tests; Rovo presents evidence.
  An LLM verdict you can't re-run is an opinion, not a gate."
- "What if dev tools aren't connected?" — "The dev gate reads UNKNOWN and
  deducts; missing evidence is never a pass, and confidence drops with
  coverage. SHIP WITH RISKS is the honest answer; every verdict carries
  an evidence receipt id and an audit of the reads behind it."
- "How do I know it really read Jira?" — "The card ends with a
  data-integrity audit: each source read, its HTTP status, and counts —
  plus direct links to the exact blocking issues and docs pages."
- "Does it write without permission?" — "Never, and that is enforced in
  code, not just the prompt: without confirmed=true after your explicit
  yes, a CREATE action returns a preview and writes nothing. Confirmed
  writes are idempotent — ask twice, no duplicates."
- "What's next?" — "Teamwork Graph context for cross-product signals,
  a release calendar view — after the core verdict is proven in the
  wild." (Stretch. Per-team thresholds sudah jadi: staleDocDays +
  maxUnfinishedPercent input opsional evaluate/simulate.)
