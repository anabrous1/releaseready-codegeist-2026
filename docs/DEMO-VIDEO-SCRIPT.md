# Demo video script — ReleaseReady (target 4:15, hard limit <5:00)

> **SUPERSEDED 20 Des 2026:** shot list + narasi final yang berlaku adalah
> `docs/CAPTURE-SUBMIT-PACKAGE-20261220.md` §2 (seed REL nyata: REL-1 v2.4.0
> DO NOT SHIP, REL-2 v2.3.1, space ReleaseRea). Naskah PHX/v2.4 di bawah
> adalah draf pra-seed; jangan direkam apa adanya.


Rules constraints baked in: public YouTube video, **less than 5 minutes**
(judges need not watch beyond five), must show the project **functioning**
(real installed app on the dev site — no mockups, no fake UI), English,
no third-party trademarks/copyrighted music. **No live appearance and no
face on camera are required by the rules** — this script is screen capture
+ voiceover only. Voiceover can be recorded asynchronously (phone voice
recorder) or generated TTS, then laid over the capture; captions burned in
or uploaded as subtitles.

## Shot list + narration (English, word-for-word draft)

| Time | Shot (screen capture, 1080p) | Narration |
|---|---|---|
| 0:00–0:25 | Jira board, project Phoenix, release v2.4 — wall of issues; zoom the fixVersion | "Every release, one question takes hours to answer: is this version actually safe to ship? The answer is scattered across Jira, pull requests, incidents, and docs. So we built the teammate who assembles it." |
| 0:25–0:45 | Open Rovo chat, pick **ReleaseReady**, conversation starters visible; click "Is v2.4 ready to ship?" (type project PHX, version v2.4 if asked) | "ReleaseReady is a Rovo agent built on Forge. One question — and it runs a real gate check, not a guess." |
| 0:45–2:10 | Verdict returns: decision brief first — **DO NOT SHIP**, veto gate open blockers, next action naming PHX-132. Slow zoom: scenario ladder (30 → fix veto 60 → fix all 100), evidence table, direct-action link to PHX-132 (click it, land on the issue, come back), data-integrity audit lines. One consequential decision, not a tour of seven gates. | "First line back is the decision, and why. The verdict is computed by deterministic gate rules in code — the agent narrates evidence, it never decides. An open blocker vetoes the release; its pull request is unmerged; there are no release notes. The card prices every fix and links straight to the evidence. Three systems, one answer, in seconds." |
| 2:10–2:35 | In chat: "What would it take to ship v2.4 if the blockers and docs gates were fixed?" SIMULATION-labelled projection appears, current DO NOT SHIP restated; nothing in Jira changes. | "And it answers the follow-up every lead asks: what would it take? Same live facts, gates assumed fixed — labelled simulation, current verdict restated, never a fake green." |
| 2:35–3:20 | In chat: "Draft the release notes and create the fix checklist." Approve Rovo's write confirmations. Cut to created Confluence draft (grouped notes + known limitations) and the new Jira Tasks labelled `releaseready`. | "Analysis is free — writing asks first. On my yes, it drafts the release notes from completed work, lists what is not shipping as known limitations, and files one checklist task per failed gate." |
| 3:20–3:55 | Fix beat (pre-recorded cut): PHX-132 moved to Done, PR merged (Track A), release-notes draft from the previous beat now exists in Confluence. Ask again: "Is v2.4 ready to ship?" → **SHIP**, score 100, all gates green. | "Fix the gates, ask again, and the same check turns green. The read actions are also published through the rovo:mcp module, so any other agent can ask ReleaseReady's questions as tools." |
| 3:55–4:15 | End card: ReleaseReady — Built on Forge + Rovo. Category: Apps for Software Teams. Bonuses: Best Agents, Best Atlassian MCP. | "ReleaseReady: build with context — ship with confidence." |

## Production notes

- Seed per docs/SEED-DATA.md. Issue numbers on a fresh site will differ from
  PHX-132 — edit narration/captions to the real numbers. A 'stale 31 days'
  page cannot be seeded (lastmodified cannot be backdated); the docs beat is
  'no release notes yet' -> the draft action creates the fresh page.
  Track B (no Bitbucket): final verdict is SHIP WITH RISKS 95 — use the
  Track B closing line in SEED-DATA.md, never claim SHIP 100.
- Record each shot as a separate clip; assemble with cuts, no music
  (or only self-made/royalty-free with permission documented).
- Keep total runtime ≤4:30 to stay safely under five minutes.
- Title: `ReleaseReady — Codegeist 2026 Demo`; visibility **Public**;
  paste link into Devpost. Upload is by the entrant's own channel/account.
- If voiceover is TTS, keep it natural-speed English and add captions;
  Presentation is 20% — clarity beats production value.
