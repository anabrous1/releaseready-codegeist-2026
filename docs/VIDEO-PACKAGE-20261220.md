# Video package — ready to record (C10), 20 Dec 2026

Rules: public YouTube, <5:00, real installed app functioning, English,
no face/live appearance required, no copyrighted music. Target 4:15,
hard cap 4:30. Title: `ReleaseReady — Codegeist 2026 Demo`, Public,
English captions. Site: one-atlas-i3a3h.atlassian.net, REL v2.4.0,
score 30/100, receipt RR-3999e6c7 (exact live numbers — use these).

Note state before recording: REL-3/4/5 checklist + Confluence draft
page 2490707 already exist (idempotent write-back proven). Recording
the write-back beat again shows "already exists / reused" — that IS
the idempotency proof; narrate it as such, do not fake first creation.
Docs gate may now pass on re-evaluate (draft exists) — read the live
score on screen and narrate the number shown, never 30 by rote if it
changed.

| Time | Shot | Narration (English) |
|---|---|---|
| 0:00–0:25 | Jira REL board: REL-1 Highest open, REL-2; zoom fixVersion v2.4.0 | "Every release, one question takes hours: is this version actually safe to ship? The answer is scattered across Jira and Confluence. So we built the teammate who assembles it." |
| 0:25–0:45 | Rovo Chat, pick ReleaseReady, type evaluate REL v2.4.0 | "ReleaseReady is a Rovo agent on Forge. One question — and it runs a real gate check, not a guess." |
| 0:45–2:10 | Verdict DO NOT SHIP, gates, REL-1 evidence, receipt; click REL-1, back | "First line is the decision, and why. Deterministic gate rules in code decide; the agent narrates evidence. REL-1, a Highest-priority blocker, vetoes the release. Same evidence, same receipt: RR-3999e6c7." |
| 2:10–2:35 | Simulator prompt fixing blockers → 60/100 simulated | "What would it take? Same live facts, gates assumed fixed — labelled simulation, current verdict restated, never a fake green. Fixing blockers alone reaches sixty; the card prices every remaining gate." |
| 2:35–3:20 | Draft notes preview (confirmed=false, nothing created) → confirm → page 2490707; checklist repeat → reused, no duplicates | "Analysis is free — writing asks first. The preview writes nothing. On my explicit yes it drafts release notes with REL-1 as a known limitation and files one task per failed gate. Confirm again: nothing duplicates." |
| 3:20–3:55 | Docs search finds demo summary; agent tool list; manifest rovo:mcp 4 read tools (label honestly: published via rovo:mcp) | "It searches Confluence evidence too, and the read actions are published through the rovo:mcp module, so other agents can ask ReleaseReady's questions as tools." |
| 3:55–4:15 | End card | "ReleaseReady: build with context — ship with confidence." |

Recording checklist (browser/entrant step, not done by subagent):
- [ ] Record per shot 1080p, assemble cuts, voiceover EN (async/TTS ok)
- [ ] Captions EN burned/uploaded; total ≤4:30 verified on timeline
- [ ] Upload YouTube Public, title above; file link + duration proof
- [ ] Flip C10 in tools/verify.mjs with video evidence file, rerun verify
- [ ] Paste link into Devpost; do not regenerate installation link after
