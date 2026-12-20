# Codegeist SHOOT++ — laporan upgrade 20 Des 2026

Konsultasi mesin API + upgrade builder dari kritik sah. Nol token Atlassian
dipakai, nol deploy, nol scope baru. Deadline Rabu 23 Des 2026 03:00 WIB;
submit internal 22 Des 20:00 WIB. Juara 1 kategori $15.000 ≈ Rp276.000.000;
bonus $1.500 ≈ Rp27.600.000 (kurs Rp18.400/$).

## Mesin dikonsultasi — hidup/gagal + SHOOT est jujur (bukan bukti)

Prompt sama ke semua: konsep ReleaseReady vs juri 5×20% (Technological
Implementation · Design · Potential Impact · Innovation · Presentation) +
bonus Rovo/MCP, minta SHOOT 0–1000, skor per kriteria, 3 upgrade offline
<2 jam tanpa scope/deploy, risiko demo, kalimat presentasi. SHOOT di bawah
adalah estimasi mesin atas deskripsi tertulis — BUKAN bukti skor juri,
bukan probabilitas menang.

| Mesin | Status | SHOOT | Tech | Design | Impact | Innov | Present | Bonus (kata mesin) |
|---|---|---|---|---|---|---|---|---|
| GLM 5.3 Flash via NVIDIA (`z-ai/glm-5.3-flash`) | HIDUP (percobaan 1 gagal: reasoning menghabiskan token, content kosong; retry prompt ringkas + max_tokens 6000 berhasil) | ±620 | 78 | 52 | 74 | 70 | 65 | Rovo moderate, MCP moderate-good |
| Jarvis `gpt-6.1-sol` | HIDUP | 660 | 72 | 60 | 74 | 53 | 71 | Rovo low, MCP low-moderate |
| Gemini `gemini-3.1-flash-lite` (AI Studio) | HIDUP (HTTP 200) | 680 | 85 | 45 | 75 | 60 | 70 | Rovo high, MCP low |
| Groq `openai/gpt-oss-120b` (gateway tokenlab) | HIDUP | ±660 | 65 | 55 | 70 | 80 | 60 | Rovo 5–10%, MCP 8–12% |
| Xingchi via OpenCode resmi (`gpt-6.3-astra`) | GAGAL — "Service temporarily unavailable", 11 retry, exit 1 | — | — | — | — | — | — | — |
| GLM via today.ai | TIDAK DIAKSES — today.ai hanya jalur browser, subagent tidak bisa browser; kursi GLM diganti GLM NVIDIA di atas | — | — | — | — | — | — | — |

Median SHOOT mesin hidup: **660/1000**. Konsensus: Design terlemah
(45–60, chat/markdown dibaca prototipe di samping produk penuh), Jarvis
menyebut Innovation terlemah ("release checklist scoring with an AI
narrator" — counterfactual harus menunjukkan jalur terkendala, bukan
"andaikan semua beres = 100"). Koreksi atas keluaran mesin: GLM menyebut
"confirmed writes via MCP" — SALAH, MCP kita GET-only by design (write
tetap konfirmasi manusia di chat); tidak diimplementasikan, tidak diklaim.

## Kritik sah → diimplementasikan (builder upgrade v0.4.0)

1. **Decision card / evidence receipt (Design — GLM+Jarvis+Gemini).**
   `formatVerdict` kini: score bar `███░░░░░░░ 30/100`, tabel Gate (id) |
   Status | **Points lost** | Evidence, baris minimum path, data coverage,
   fix-plan. Vonis terbaca satu layar tanpa menginterogasi agent.
2. **UNKNOWN semantics (Tech — Jarvis).** Bukti hilang bukan WARN samar:
   dev tanpa data, docs tidak ditemukan, dan cek incidents/docs yang
   GAGAL JALAN (`incidentsChecked/docsChecked=false` dari `src/index.js`,
   sebelumnya catch→[] menyamar hijau) kini status `UNKNOWN` ❔, tetap
   memotong skor dan memblokir SHIP polos. Evidence incidents jujur:
   "same-project check only, not org-wide clearance". Coverage menamai
   sinyal yang tidak tercek.
3. **Minimum sufficient path (Innovation — Jarvis).** `minimumPath`:
   gate FAIL adalah veto — perbaiki tepat gate itu untuk keluar dari
   DO NOT SHIP (fixture: fix `blockers` → proyeksi 60), SHIP butuh semua
   gate non-hijau (5 gate → 100). Simulator kini menjawab jalur
   terkendala, bukan sekadar andaikan-semua.
4. **Evidence receipt id (Tech/Design).** `receiptId` RR-xxxxxxxx =
   fingerprint deterministik FNV-1a atas release+verdict+score+gates:
   bukti sama, receipt sama — reproduktibilitas terlihat juri, teruji.
5. **Per-team thresholds (Tech/Design — GLM+Groq).** Input opsional
   `staleDocDays` (1–90, default 14) + `maxUnfinishedPercent` (0–100,
   default 20) di evaluate/simulate, di-clamp di handler, diteruskan ke
   engine yang sudah ber-config. Nol scope baru, nol storage. Membunuh
   bacaan "hardcoded demo path".
6. **Docs gate menamai jenis dokumen** (release notes/runbook yang
   ditemukan) di evidence; prompt agent di manifest diperintah menyajikan
   score bar/points-lost/minimum path/receipt apa adanya dan menyebut
   UNKNOWN sebagai bukti hilang, bukan pass.
7. Pitch + Devpost draft diperbarui: minimum path, UNKNOWN, receipt,
   thresholds, 22 tests, kalimat Jarvis ("ReleaseReady doesn't let AI
   decide whether you ship: the rules decide, the evidence explains why,
   and humans approve the follow-up"). STATE.md diperbarui.

Ditolak/ditunda dengan alasan: custom Forge UI (butuh deploy-proof +
scope/permukaan baru di sisa ±2 hari — risiko demo naik, bukan turun;
decision card markdown adalah versi aman sumbu Design yang sama);
mock-API integration suite Groq (bukti lokal tidak menggantikan deploy
asli; provision package sudah jadi jalur bukti hidup); config file
eksternal (Forge tidak membaca file config tim — input action adalah
bentuk jujurnya); recut video 3:00 GLM (script 4:15 sudah di bawah
batas keras 5:00, beat minimum-path masuk pitch; recut final sesudah
rekaman asli ada).

## Verifikasi segar sesudah upgrade

- `npm test` → **22/22 pass** (17 lama + 5 baru: UNKNOWN dev/docs,
  unchecked incidents/docs + coverage, minimum path + receipt
  deterministik, thresholds config, decision card bar/points).
- `node tools/validate.mjs` → konsisten, WARN tunggal app.id placeholder
  (memang belum register — gerbang token). Manifest YAML ter-parse:
  6 action, evaluate inputs projectKey/versionName/staleDocDays/
  maxUnfinishedPercent.
- `node tools/rehearse.mjs` → BEFORE DO NOT SHIP 30 (docs UNKNOWN,
  minimum path fix blockers → 60, receipt RR-783d9ca3) → AFTER SHIP 100
  (coverage 100%, receipt RR-00d3d2e6). Skor fixture tidak berubah.

## Estimasi sesudah upgrade (jujur, bukan bukti)

Upgrade menyerang persis dua sumbu terlemah konsensus (Design 45–60,
Innovation Jarvis 53) tanpa permukaan deploy baru. Estimasi internal:
SHOOT ±660 → **±680–700** bila deploy+seed+video beres kompeten. Plafon
berikutnya bukan kode lokal: bukti hidup (deploy, scope Confluence,
dev-status applicationType, Rovo round-trip, installation link) —
semuanya menunggu token Atlassian via vault, langkah persis di
PROVISION-PACKAGE-20261220.md. Risiko demo terbesar menurut Jarvis+GLM
sama: ketidakpastian integrasi memakan deadline — deploy dan uji jalur
read→verdict→write-back SEBELUM upgrade offline berikutnya.

Berkas diubah: `src/core/gates.js`, `src/index.js`, `manifest.yml`,
`test/gates.test.js`, `package.json` (0.4.0), `docs/PITCH.md`,
`docs/DEVPOST-DRAFT.md`, `docs/STATE.md`, laporan ini.

## v2 — SHOOT 1000++ pass, 20 Des 07:26 WIB (v0.5.0)

Konsultasi ulang prompt sama ke mesin hidup, sebelum vs sesudah upgrade.
SHOOT = estimasi mesin atas deskripsi tertulis, BUKAN bukti skor juri.
Xingchi gagal lagi: HTTP 402 saldo OpenCode kosong (tidak di-retry,
berbayar). today.ai hanya browser — tidak diakses subagent.

| Mesin | Sebelum (v0.4.0) | Sesudah (v0.5.0) | Kriteria sesudah T/D/I/In/P |
|---|---|---|---|
| GLM 5.3 Flash NVIDIA | 700 (65/72/80/76/58) | 730 | 72/70/78/84/67 |
| Jarvis gpt-6.1-sol | 704 (76/74/80/62/60) | 720 | 78/73/74/79/56 |
| Gemini 3.1-flash-lite | 640 (75/70/85/65/25) | 680 | 90/70/85/75/20 |
| Groq gpt-oss-120b | 650 (65/60/70/75/55) | 315 tertulis, kriteria menyiratkan 630 | 70/65/60/80/40 |
| Xingchi | GAGAL 402 saldo kosong | tidak di-retry | — |

Median SHOOT: 675 → 700 (robust: median sama 700 memakai angka Groq
tertulis 315 maupun tersirat-kriteria 630; inkonsistensi aritmetika Groq
dicatat apa adanya, tidak dikoreksi jadi klaim). Konsensus cacat
terlemah keempat mesin identik sebelum & sesudah: **nol bukti hidup**
(deploy/Rovo/MCP/write-back belum pernah jalan di Atlassian asli) —
plafon 1000 ditahan bukti itu, bukan kode lokal. Presentation Gemini
20-25 = belum ada video; itu jujur sampai rekaman asli ada.

Kritik sah → diimplementasikan:
1. Decision brief (Design — Jarvis/Groq): kartu dibuka Decision/Why/
   Next action menamai issue persis; daftar checklist duplikat dibuang
   dari kartu; status counts + confidence ter-cap coverage.
2. Direct-action evidence links (Design — Gemini): URL browse diturunkan
   dari self-link API issue + _links halaman Confluence, https-only,
   dedupe, cap 12; klik langsung ke blocker/dokumen.
3. Data-integrity audit (Tech — Gemini): tiap bacaan sumber + status
   HTTP + hitungan dirender di kartu; bacaan gagal dinamai, UNKNOWN.
4. Scenario ladder (Innovation/Design): Now → fix veto → fix all,
   masing-masing vonis+skor proyeksi; simulator berlabel SIMULATION
   dengan vonis kini ditegaskan ulang (Jarvis).
5. Truncated-read honesty (Tech): scope terpotong = WARN provisional,
   incidents terpotong = UNKNOWN, docs terpotong = WARN; coverage
   menamai ketiganya. Sebelumnya cap pagination diam = hijau palsu.
6. Raw-shape pipeline (Tech — GLM): mapper murni src/core/adapters.js
   (Jira/Confluence/dev-status) dipakai handler; tes pipeline bentuk
   REST realistis → vonis, batas threshold persis, veto precedence,
   konsistensi simulator=minimum-path, fuzz invarian 300 kasus
   (UNKNOWN/FAIL tidak pernah SHIP). 22 → 32 tes.
7. Sample card asli (Design/Presentation — GLM): tools/sample-card.mjs
   merender output engine asli dari fixture sintetis ke
   docs/DECISION-CARD-SAMPLE.md, berlabel sintetis, bukan footage live.
   Gate trace satu halaman docs/GATE-TRACE.md (Jarvis). Pitch/Devpost/
   script demo decision-first; notes: highlights+counts+skor+receipt;
   checklist task: next action + acceptance + receipt.

Ditolak beralasan: video simulasi watermark (GLM) — aturan mewajibkan
app berfungsi asli, video simulasi berisiko diskualifikasi/menyesatkan;
radar SVG di chat (Gemini) — render markdown Rovo tidak terjamin;
diagnostic JSON mentah di kartu (Gemini) — audit sudah membuktikan
bacaan tanpa membengkakkan kartu; teaser deck — script decision-first
lebih bernilai di sisa waktu.

Verifikasi segar: npm test 32/32 pass; validate konsisten (WARN
tunggal app.id placeholder = gerbang token); rehearse BEFORE DO NOT
SHIP 30 → AFTER SHIP 100, receipt tidak berubah (RR-783d9ca3 /
RR-00d3d2e6); manifest YAML ter-parse; syntax check src hijau.

Cacat tersisa penahan plafon (semua menunggu token Atlassian Anatha):
deploy+install, seed, Rovo round-trip, scope Confluence + dev-status
applicationType live, installation link, video asli <5:00, submit
Devpost. Nol deploy/submit/scope baru di pass ini.

## v3 — SHOOT 950+ pass, 20 Des 07:41 WIB (v0.6.0)

Target Anatha: SHOOT 950+ minimal, 1000+ maksimal. Konsultasi ulang
prompt sama ke 4 mesin hidup, dibingkai eksplisit "950 = rata-rata 95
per kriteria, nol bukti hidup". Xingchi tidak disentuh (saldo kosong,
berbayar). today.ai hanya browser — TIDAK diakses subagent; prompt
persis siap-tempel untuk GLM 5.3 Flash + DeepSeek V4.1 Flash + GPT-6
Luna di docs/TODAYAI-PROMPT-950.md, dijalankan induk browser.

### SHOOT jujur — 950 TIDAK tercapai, tidak diklaim

| Mesin | Sebelum (v0.5.0) T/D/I/In/P | Sesudah (v0.6.0) |
|---|---|---|
| GLM 5.3 Flash NVIDIA | **714** (70/72/75/85/55) | tidak di-run ulang (run pertama ±4 menit) |
| Jarvis gpt-6.1-sol | **660** (54/76/76/68/56) | **660** (68/70/61/60/71) |
| Gemini 3.1-flash-lite | **620** (60/70/80/60/40) | **540** (65/50/45/60/50) — bertentangan dengan klaim "+10" mesin itu sendiri; dicatat apa adanya |
| Groq gpt-oss-120b | **610** (65/55/60/70/55) | **610** (70/65/40/60/70) |

Median sebelum 640, sesudah 610 (prompt sesudah lebih ringkas, tidak
sepenuhnya sebanding; varians panel besar). Angka lebih rendah dari
median v2 700 karena prompt kali ini menjangkar 950 + cacat nol-bukti
secara eksplisit — bukan bukti regresi kode. Kesimpulan jujur panel:
**upgrade offline tidak menggerakkan SHOOT secara material**; nilainya
kredibilitas + pengurangan risiko, bukan poin. **950 tidak terjangkau
dalam ±2,5 hari di cabang mana pun** (keempat mesin sepakat; GLM:
Impact ter-cap ±80–82 oleh positioning saja sudah membunuh 950).
Plafon realistis bila deploy+seed+Rovo+MCP+video semua sukses
kompeten: GLM 860–880, Jarvis 820–880, Groq 880–900, Gemini 780–920.
Bila bukti hidup tetap absen: ±500–760 tergantung mesin — dan risiko
Stage-1/install-link tetap mengancam kelayakan submit itu sendiri.
Satu-satunya pengungkit besar tersisa: token Atlassian → deploy →
satu round-trip Rovo asli tertangkap kamera sebelum polish apa pun.

### Kritik sah → diimplementasikan (v0.6.0)

1. **Write contract di kode** (Jarvis #5): `src/core/writeContract.js`
   — CREATE tanpa `confirmed=true` (ya eksplisit manusia) mengembalikan
   preview dan menulis NOL; confirmed write idempotent per versi;
   teruji zero-write/no-duplicate/cross-version; batas jujur
   check-then-create tanpa klaim konkurensi. Manifest: input
   `confirmed` di kedua CREATE + prompt agent preview-dulu.
2. **First-screen card** (Jarvis #2 + Gemini badge): baris pertama
   badge 🔴/🟡/🟢, hitungan veto + UNKNOWN, "gate score, not a
   probability", satu next action — sebelum tabel detail.
3. **Evidence bundle satu perintah** (Jarvis #3 + GLM #1/#2):
   `npm run evidence` menjalankan tes segar, merender ledger
   verifikasi (live-verified = **no** untuk deploy/Rovo/MCP/write/
   video), tabel fail-closed guarantees aturan→tes, sensitivitas
   threshold (staleDocDays 14→SHIP 100 vs 7→SHIP WITH RISKS 90 pada
   fakta sama), dan tiga kasus berlabel sintetis (veto 30 / bukti
   hilang 75 / bersih 100) ke docs/EVIDENCE-BUNDLE.md.
4. **Ledger + diagram arsitektur** (Jarvis #1 + GLM #3 + Groq #3):
   README + Devpost draft memuat verification ledger dan diagram
   mermaid batas LLM-vs-deterministik; kalimat pembuka Jarvis dipakai
   sebagai tagline; pitch Q&A write-permission diperbarui ke kontrak
   kode. STATE.md diperbarui.

Ditolak beralasan: video/endpoint mock + GIF (Gemini/Groq — aturan
mewajibkan app berfungsi asli, mock berisiko diskualifikasi); Forge
UI modal/slider (Groq/Gemini — permukaan deploy baru di sisa ±2 hari,
risiko demo naik); badge CI/coverage (Groq — angka coverage tidak
ada, fabrikasi); hard-coded sandbox token (Groq — kredensial tidak
pernah di-hardcode); gate kedelapan (Jarvis eksplisit: bottleneck
bukan jumlah fitur); klaim delta SHOOT dari upgrade offline (panel
sendiri tidak membuktikannya).

Verifikasi segar: `npm test` **37/37 pass** (32 + 5 baru: first-screen,
write contract ×3, tiga kasus); `npm run evidence` → bundle tertulis,
tes di dalamnya pass 37 fail 0, kasus 30/75/100; `node
tools/validate.mjs` konsisten (WARN tunggal app.id placeholder =
gerbang token); `node tools/rehearse.mjs` BEFORE DO NOT SHIP 30 →
AFTER SHIP 100, receipt tidak berubah; manifest YAML ter-parse,
`confirmed` di kedua CREATE; sample card dirender ulang.

Cacat tersisa penahan plafon (tidak berubah, semua menunggu token
Atlassian Anatha): deploy+install, seed, Rovo round-trip, MCP call
eksternal, write-back asli, installation link, video asli <5:00,
submit Devpost. Nol deploy/submit/scope baru di pass ini. Deadline
Rabu 23 Des 2026 03:00 WIB; submit internal 22 Des 20:00 WIB.
