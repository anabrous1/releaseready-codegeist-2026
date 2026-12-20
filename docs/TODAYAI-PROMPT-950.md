# today.ai — prompt persis konsultasi SHOOT 950+ (untuk induk browser)

Status: BELUM dijalankan. Subagent tidak bisa browser/today.ai — berkas ini
adalah prompt siap-tempel agar induk menjalankannya di today.ai untuk tiga
mesin: **GLM 5.3 Flash**, **DeepSeek V4.1 Flash**, **GPT-6 Luna**. Jalankan
prompt yang sama persis ke ketiganya, catat SHOOT + skor per kriteria +
kritik apa adanya (termasuk inkonsistensi aritmetika), jangan dibulatkan
jadi klaim. Perbarui blok "Keadaan builder" di bawah bila versi berubah
sebelum dijalankan.

## Prompt (tempel persis, satu mesin satu run)

```text
You are a harsh hackathon judge for Atlassian Codegeist 2026. Criteria,
each 20%: Technological Implementation, Design, Potential Impact,
Innovation, Presentation. Bonus themes: Best Rovo Agent, Best Atlassian
MCP app. Deadline ~2.5 days. Our team target is SHOOT 950+ (average 95
per criterion), maximum 1000+. Be brutally honest, no inflation, no
encouragement padding: if 950 is unreachable, say so and name the real
ceiling.

ENTRY "ReleaseReady" (Apps for Software Teams). Forge app: rovo:agent +
6 actions (4 GET incl. simulate-release, 2 CREATE human-confirmed) +
rovo:mcp exposing the 4 GET actions as MCP tools. Ask "Is v2.4 ready to
ship?" -> a deterministic pure-JS gate engine (the LLM narrates evidence,
it never decides) runs 7 gates over live Jira fixVersion scope, open
blockers (Highest/High or blocked label, veto), completion ratio,
ownership/overdue hygiene, dev status (open PRs/failing builds), open
incidents (same-project), Confluence docs freshness. Output decision
card: decision brief (Decision/Why/Next action naming the exact issue),
score bar 0-100, points-lost table, scenario ladder (Now -> fix vetoes
-> fix all, projected verdicts), minimum sufficient path, fix plan
ranked by points recovered, direct https evidence links to the exact
blocking issues/docs, data-coverage %, confidence capped by missing
evidence, data-integrity audit (each source read + HTTP status + counts),
deterministic evidence receipt id (same evidence = same receipt).
UNKNOWN semantics: missing/failed/truncated reads never pass. Per-team
thresholds as optional inputs (staleDocDays 1-90, maxUnfinishedPercent
0-100). Simulator re-scores the same facts with named gates assumed
fixed, labelled SIMULATION, current verdict restated. Write-back only on
explicit human yes: Confluence release-notes draft (done work grouped,
open work = known limitations) + one Jira checklist task per non-green
gate, both idempotent. Offline tests cover raw Jira/Confluence REST
shapes piped to a verdict, threshold boundaries, veto precedence, fuzz
invariants (UNKNOWN/FAIL never SHIP), and the exact demo fixture
(DO NOT SHIP 30 -> SHIP 100). Sample decision card rendered from the
real engine on a synthetic fixture, labelled synthetic. Pitch, Devpost
draft, and <5:00 demo script are decision-first.

CRITICAL DEFECT, stated honestly: ZERO live proof so far. Never deployed
to Atlassian, no Rovo round-trip, no live MCP call, no write-back ever
executed, no installation link, no demo video yet — all waiting on
Atlassian token/provisioning. A prior API panel put median SHOOT at 700.

Answer compactly, exactly these sections:
1. SHOOT: <0-1000 integer> and per-criterion scores /100: Tech, Design,
   Impact, Innovation, Presentation. Arithmetic must be consistent:
   SHOOT = 2 x (sum of the 5). Bonus Rovo/MCP chance, qualitatively.
2. GAP TO 950: per criterion, what specifically is missing to reach 95.
   Is 950 reachable in 2.5 days? Realistic ceiling (a) if live deploy +
   seed + Rovo + MCP + video all succeed competently, (b) if they fail
   or stay absent.
3. TOP 5 OFFLINE UPGRADES (<2h each, NO new scopes, NO deploy, no fake
   or simulated video, no fabricated claims): criterion attacked, exact
   implementation sketch, expected SHOOT delta, why a judge would
   notice. Ranked by delta/effort. Only upgrades a judge can perceive
   in code, card, Devpost text, or video script.
4. KILLER RISK: the one thing most likely to sink this entry with real
   judges, and the cheapest mitigation.
5. ONE SENTENCE the Devpost/video should lead with.
```

## Keadaan builder saat prompt disiapkan

- Versi: lihat seksi v3 di `docs/UPGRADE-20261220-SHOOT.md` (20 Des 2026,
  pass SHOOT 950+). Bila builder berubah sesudah itu, tambahkan satu baris
  fakta baru ke blok ENTRY sebelum menempel — jangan mengubah struktur
  pertanyaan, agar tiga mesin tetap sebanding.
- Hasil today.ai dicatat induk ke `docs/UPGRADE-20261220-SHOOT.md` seksi
  berikutnya: mesin, SHOOT, skor per kriteria, kritik sah yang
  diimplementasikan, yang ditolak + alasan. Nol klaim skor 950 tanpa
  angka mesin/juri yang membuktikannya.
