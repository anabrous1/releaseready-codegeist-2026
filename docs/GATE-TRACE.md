# Gate trace — source fields, failure handling, test evidence

One page from each gate to where its evidence comes from, what happens
when that read fails, and which offline test proves the behaviour.
Architecture: Jira/Confluence/dev-status REST → pure adapters
(`src/core/adapters.js`) → pure gate engine (`src/core/gates.js`) →
verdict + evidence receipt → Rovo agent narration / `rovo:mcp` tools.
The LLM never computes the verdict.

| Gate | Source fields | Failure handling | Offline proof |
|---|---|---|---|
| scope | Jira search `project + fixVersion`, paginated 5×100 | empty = FAIL (fail closed); truncated read = WARN provisional | empty-scope + truncated tests |
| blockers | open issues, priority Highest/High or blocked labels | none open = PASS; each blocker named + linked | blocker + label + pipeline tests |
| completion | open/total vs `maxUnfinishedPercent` (default 20) | at limit = WARN, past = FAIL | threshold-boundary test |
| hygiene | assignee + duedate of open issues | unassigned/overdue named + linked, WARN | hygiene test |
| dev | dev-status PR/build detail per issue (sampled 25) | no linked data = UNKNOWN −5; failing build = FAIL | UNKNOWN + failing-build tests |
| incidents | Jira `issuetype = Incident`, same project | check failed/truncated = UNKNOWN, never clearance | unchecked + truncated tests |
| docs | Confluence CQL search, `version.when`, page links | none found/check failed = UNKNOWN; stale > `staleDocDays` = WARN; truncated = WARN | UNKNOWN + boundary tests |

Write contract (`src/core/writeContract.js`): CREATE actions without
`confirmed=true` (the human's explicit yes) return a preview and write
nothing; confirmed writes plan idempotently against existing
titles/summaries per version. Honest limit: check-then-create, so no
concurrency guarantee is claimed. Contract tests prove zero-write,
no-duplicate, and cross-version separation offline.

Cross-cutting invariants, all tested: FAIL vetoes to DO NOT SHIP;
any non-PASS blocks clean SHIP (300-case deterministic fuzz); same
evidence → same receipt id; simulator projection = minimum-path
arithmetic; evidence links https-only and derived from API self links,
never a hardcoded site base; audit lines name every source read with
its HTTP status, failed reads included.
