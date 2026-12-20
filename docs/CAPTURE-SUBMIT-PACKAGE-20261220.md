# ReleaseReady — Paket Capture + Submit (20 Des 2026)

Paket non-browser untuk menutup bukti live dan submit Codegeist 2026.
Dibuat dari bacaan langsung: `manifest.yml`, `docs/EVIDENCE-LEDGER.md`,
`docs/evidence-ledger.json`, `tools/verify.mjs`, `docs/DEVPOST-DRAFT.md`,
`docs/DEMO-VIDEO-SCRIPT.md` (+ `docs/SEED-DATA.md`, `docs/STATE.md`,
`docs/DEPLOY-CHECKLIST-20DEC.md`, `README.md` sebagai konteks).

## 0. Status jujur di menit paket ini ditulis

- **Dilaporkan induk (20 Des 2026): deploy + install BERES** — v2.1.0,
  app.id `6e035bab-0c28-4d60-9cf9-9162d32966f1` (cocok persis dengan
  `app.id: ari:cloud:ecosystem::app/6e035bab-0c28-4d60-9cf9-9162d32966f1`
  di `manifest.yml`), Jira + Confluence di `releaseready.atlassian.net`,
  run `50569869616` hijau. Seed live: **REL-1 = blocker DO NOT SHIP,
  REL-2 = SHIP, Confluence demo summary**.
- **C6–C10 tetap `live-pending` di paket ini.** Laporan induk bukan bukti
  yang terfile di repo. Tidak satu pun C6–C10 boleh diklaim proven
  sebelum artefak capture di §1 terfile dan kriteria flip-nya terpenuhi
  satu-satu. Ledger di disk (`docs/evidence-ledger.json`) juga masih
  menandai C6–C10 `live-pending` — konsisten dengan sikap ini.
- **Verify segar TIDAK dijalankan dalam pass ini.** Hasil exec pertama
  pass ini kena execution-risk check sistem yang melarang menjalankan
  isi repo sebelum ada persetujuan eksplisit sesudah peringatan itu.
  Angka verify terakhir yang terfile di disk (bukan bacaan segar):
  - Tests: **pass 39, fail 0**
  - Frozen content hash: `ce38bf2d788f5bb927cde7851c02936d8cc0c167b6414dd801668403063b3f90`
  - Ledger head hash: `77233465cce3d4ec588139bde0106ff41555246134b25de3e2584b24d0dd259a`
  - C1–C5 `proven-offline`, C6–C10 `live-pending`
  - Langkah berikutnya: minta persetujuan menjalankan `npm run verify`,
    lalu catat output persisnya (baris `PASS/FAIL` tiap tahap + baris
    `LEDGER head=… frozen=…`) ke laporan, bukan dari ingatan.
- **Peringatan rerun verify apa adanya:** `tools/verify.mjs` saat ini
  meng-hardcode status C6–C10 `live-pending` dan menulis ulang
  `docs/EVIDENCE-LEDGER.md` dengan teks basi *"Forge deploy pending
  Basic token"* dan *"Seed PHX data"*. Rerun sebelum teks/status itu
  diperbarui akan menghidupkan lagi narasi pra-deploy di ledger.
  Urutan benar: capture dulu (§1) → perbarui `CLAIMS`/teks di
  `tools/verify.mjs` sesuai bukti terfile → baru rerun verify →
  hash chain baru lahir dari kode, tidak pernah diedit tangan.
- **Diskrepansi versi/angka yang wajib diselaraskan sebelum submit:**
  - `package.json` version `0.7.0` ≠ versi deploy yang dilaporkan
    `v2.1.0` (versi Forge). Jangan dicampur di Devpost; sebut yang mana.
  - `docs/DEVPOST-DRAFT.md` dan `README.md` masih menulis **37 tests**;
    ledger di disk menulis **39 pass**. Pakai 39 hanya sesudah verify
    segar mengonfirmasi; sebelum itu tulis "39 (ledger terakhir,
    konfirmasi verify segar)".
  - Header `manifest.yml` masih berbunyi "EXAMPLE / scaffold … app.id
    below is replaced" padahal app.id sudah asli. Perbarui header
    sebelum repo/ledger ditunjukkan ke juri.
  - `README.md`, `docs/STATE.md`, `docs/EVIDENCE-LEDGER.md` masih
    narasi pra-deploy (menunggu token, PHX/v2.4). Jangan paste dari
    sana tanpa update; paket ini yang jadi acuan capture/submit.
  - Conversation starters di manifest masih contoh `v2.4`. Itu contoh
    generik, bukan seed live. Di demo live, ketik prompt REL eksplisit
    (§1.2), jangan klik starter v2.4 lalu mengklaim itu seed REL.

### Nilai live yang WAJIB dibaca dulu, tidak boleh dikarang

Paket ini sengaja memakai placeholder berikut karena nilainya tidak ada
di berkas repo mana pun (seed REL hanya ada di laporan induk). Isi dari
layar live sebelum capture dimulai, catat di log capture:

| Placeholder | Cara membaca persis |
|---|---|
| `<VERSION>` | Nilai fixVersion persis pada REL-1 dan REL-2 (field Fix versions di detail issue). Bila REL-1/REL-2 beda fixVersion, catat keduanya dan berhenti — prompt evaluasi harus menyebut versi yang benar per scope. |
| `<SPACEKEY>` | Space key halaman Confluence demo summary (dari URL halaman / space settings). |
| Judul + status + prioritas REL-1, REL-2 | Detail issue masing-masing; pastikan REL-1 benar open blocker dan apa arti "REL-2 SHIP" di layar (issue Done? scope kedua?). Narasi video mengikuti layar, bukan label seed. |
| Skor + verdict + receipt persis | Dari output agent live, bukan dari fixture offline (DO NOT SHIP 30 / SHIP 100 adalah fixture PHX, dilarang dipakai untuk REL). |

---

## 1. Langkah capture persis di site live

Urutan ini disengaja: baseline dulu, write-back belakangan, karena
write-back mengubah keadaan (halaman docs baru + task checklist bisa
mengubah gate docs/scope pada evaluasi berikutnya).

### 1.0 Preflight — bukti keadaan awal (sebelum prompt apa pun)

Simpan semua artefak di `capture/20261220/` dengan nama berurutan.
Setiap screenshot wajib memuat URL site `releaseready.atlassian.net`
di address bar dan, bila bisa, jam sistem. Jangan pernah memotret
token, halaman API token, atau secret apa pun.

1. `01-site-home.png` — home Jira `releaseready.atlassian.net`, akun
   yang login terlihat (email boleh diredaksi sesudah capture).
2. `02-rel-list.png` — daftar/board proyek REL yang memuat REL-1 dan
   REL-2 sekaligus (key, judul, status terbaca).
3. `03-rel1-detail.png` — detail REL-1: status open, prioritas,
   fixVersion `<VERSION>`, assignee/due bila ada.
4. `04-rel2-detail.png` — detail REL-2: status, fixVersion, dan apa
   yang membuatnya sisi "SHIP" dari seed.
5. `05-confluence-demo-summary.png` — halaman Confluence demo summary:
   judul, space `<SPACEKEY>`, dan apakah teksnya menyebut `<VERSION>`
   (ini menentukan gate docs; catat apa adanya).
6. `06-installed-apps.png` — halaman admin/installed apps yang
   menunjukkan ReleaseReady terinstall di Jira dan Confluence,
   versi v2.1.0 bila ditampilkan. Ini separuh bukti C6; separuhnya
   log run di §1.5.
7. `capture-log.txt` — mulai file log: tanggal/jam WIB tiap langkah,
   URL, prompt persis yang diketik, verdict/skor/receipt persis yang
   kembali. Log ini yang membuat screenshot bisa diaudit.

### 1.1 Rovo agent — round-trip evaluasi (bukti C7)

1. Buka Rovo chat di site live, pilih agent **ReleaseReady**.
   Screenshot `07-rovo-agent-selected.png`: nama agent + conversation
   starters terlihat. (Starter masih contoh v2.4 — tidak diklik.)
2. Ketik prompt persis ini (ganti `<VERSION>` dengan nilai terbaca):

   > Is project REL, version `<VERSION>` ready to ship? Use
   > evaluate-release and show the decision, why, next action,
   > evidence table, and receipt exactly as returned.

3. Tunggu jawaban selesai penuh. Screenshot berurutan sampai seluruh
   decision card terbaca: `08-rovo-verdict-1.png`,
   `09-rovo-verdict-2.png`, … (decision/why/next action, score bar,
   points-lost, scenario ladder, minimum path, evidence links,
   data coverage, data-integrity audit, receipt).
4. **Kriteria lolos langkah ini:** verdict yang kembali adalah
   **DO NOT SHIP** dan tabel bukti menamai **REL-1** sebagai blocker.
   Catat skor + receipt persis ke log. Bila verdict/skor berbeda dari
   harapan seed, **berhenti dan laporkan apa adanya** — jangan ubah
   seed diam-diam lalu capture ulang seolah itu run pertama; run yang
   gagal pun terfile sebagai bukti.
5. Klik link bukti REL-1 dari kartu (bila ada), screenshot mendarat di
   detail REL-1 (`10-evidence-link-rel1.png`), lalu kembali ke chat.
   Ini membuktikan evidence link hidup, bukan teks mati.

### 1.2 Simulator — counterfactual (penguat C7, bukan klaim terpisah)

Ketik prompt persis:

> What would it take to ship project REL, version `<VERSION>` if the
> blockers gate were fixed? Use simulate-release with
> assumeFixed=blockers, label it a simulation, and restate the current
> verdict.

Screenshot `11-simulation.png`. Kriteria: hasil berlabel
SIMULATION/proyeksi, verdict saat ini (DO NOT SHIP) dinyatakan ulang,
dan tidak ada perubahan di Jira sesudahnya (REL-1 masih open — cek
cepat, catat di log). Proyeksi tidak pernah dinarasikan sebagai
keadaan sekarang.

### 1.3 Search docs (penguat C7/C9)

Ketik prompt persis:

> Search release docs for version `<VERSION>` using
> search-release-docs and report the page titles and how fresh they
> are.

Screenshot `12-search-docs.png`. Kriteria: halaman demo summary
muncul bila memang menyebut `<VERSION>`; bila tidak muncul, catat
apa adanya (gate docs memang harus jujur soal itu) — jangan edit
halaman di tengah capture tanpa mencatatnya sebagai langkah seed
baru di log.

### 1.4 MCP tool — invokasi lewat permukaan MCP (bukti C8)

Bukti C8 **wajib** dari permukaan MCP (Rovo Studio / customer-built
agent yang memasang tool ReleaseReady MCP), bukan dari chat agent
ReleaseReady biasa. Panggilan action lewat agent membuktikan C7,
tidak membuktikan C8. Jangan saling menggantikan.

1. Buka Rovo Studio (atau permukaan agent kustom yang tersedia di
   site), buat/buka agent uji, tambahkan tool dari **ReleaseReady
   MCP**. Screenshot `13-mcp-tool-list.png`: empat tool terbaca —
   `get-release-scope`, `evaluate-release`, `simulate-release`,
   `search-release-docs` (persis modul `rovo:mcp` di manifest).
2. Invoke `evaluate-release` dengan input persis
   `projectKey=REL`, `versionName=<VERSION>`. Screenshot
   `14-mcp-evaluate-input.png` (input terbaca) dan
   `15-mcp-evaluate-output.png` (output: verdict DO NOT SHIP,
   REL-1 di bukti, skor sama dengan §1.1 untuk keadaan yang sama).
3. Invoke juga `get-release-scope` dengan input yang sama;
   screenshot `16-mcp-scope-output.png` menunjukkan REL-1 + REL-2
   dalam scope.
4. Catat di log: permukaan yang dipakai, nama agent uji, jam WIB,
   input, verdict/skor persis. Bila permukaan MCP tidak tersedia/
   error di site: screenshot error persisnya
   (`13-mcp-unavailable.png`), C8 **tetap live-pending**, dan
   kegagalan itu dilaporkan apa adanya — bukan ditutup dengan
   screenshot chat agent.

### 1.5 Write-back Confluence + Jira — preview dulu, baru confirmed (bukti C9)

Kontrak tulis di manifest/kode: tanpa `confirmed=true` = preview,
nol write. Capture harus membuktikan kedua sisi kontrak itu.

**Draft release notes (Confluence):**

1. Ketik prompt persis:

   > Draft the release notes for project REL, version `<VERSION>` in
   > Confluence space `<SPACEKEY>`. Show me the preview first and do
   > not write anything until I explicitly confirm.

2. Screenshot `17-notes-preview.png` (preview penuh). Lalu buktikan
   belum ada halaman baru: cari di space `<SPACEKEY>` judul draft
   itu, screenshot hasil kosong/belum ada
   (`18-notes-not-yet-created.png`). Tanpa bukti "belum ada" ini,
   klaim "preview = nol write" tidak terbukti.
3. Ketik konfirmasi eksplisit persis:

   > Yes, confirmed. Create the release notes page now with
   > confirmed=true.

4. Screenshot `19-notes-created.png` dari halaman Confluence yang
   lahir: judul, URL, isi grouped notes, dan known limitations yang
   menamai REL-1 selama REL-1 masih open. Catat URL halaman ke log.
   Bila Rovo menampilkan dialog konfirmasi tulis bawaan platform,
   screenshot dialog itu sebelum menyetujui
   (`19a-write-confirm-dialog.png`) — itu bagian dari bukti kontrak.

**Gate fix checklist (Jira):**

5. Ketik prompt persis:

   > Create the gate fix checklist for project REL, version
   > `<VERSION>`. Show me the preview first and do not write
   > anything until I explicitly confirm.

6. Screenshot `20-checklist-preview.png`; buktikan belum ada task
   baru berlabel `releaseready` (pencarian Jira label itu, screenshot
   `21-checklist-not-yet-created.png`).
7. Ketik konfirmasi eksplisit persis:

   > Yes, confirmed. Create the checklist tasks now with
   > confirmed=true.

8. Screenshot `22-checklist-created.png`: task-task baru berlabel
   `releaseready`, key masing-masing terbaca, satu task per gate
   gagal/warn. Catat semua key ke log.

**Idempotensi (wajib, ini klaim C4 yang diuji live):**

9. Ulangi langkah 7 sekali lagi dengan prompt konfirmasi yang sama.
   Screenshot `23-checklist-idempotent.png` membuktikan tidak ada
   duplikat: key yang sama / pesan sudah-ada, jumlah task berlabel
   `releaseready` tidak bertambah. Lakukan hal yang sama untuk draft
   notes bila waktu memungkinkan (`24-notes-idempotent.png`).

**Evaluasi penutup sesudah write-back:**

10. Ulangi prompt §1.1 persis. Screenshot
    `25-verdict-after-writeback.png`. Catat verdict/skor persis:
    gate docs boleh berubah karena halaman notes kini ada; verdict
    keseluruhan mengikuti layar (selama REL-1 open, DO NOT SHIP
    adalah hasil jujur yang diharapkan). Jangan memaksa narasi SHIP
    dari langkah ini.

**Beat SHIP (hanya bila benar-benar terjadi di layar):**

11. Sisi SHIP seed (REL-2) dibuktikan salah satu cara, sesuai keadaan
    live yang terbaca di §1.0:
    - bila REL-2 adalah scope/versi terpisah yang bersih: evaluasi
      scope itu dengan prompt §1.1 yang disesuaikan versinya,
      screenshot verdict **SHIP** persisnya; atau
    - bila REL-2 adalah issue Done dalam scope yang sama: beat SHIP
      hanya sah sesudah REL-1 benar-benar ditutup di Jira (langkah
      seed yang dicatat di log) lalu evaluasi ulang mengembalikan
      SHIP. Menutup REL-1 mengubah seed — lakukan hanya sesudah
      semua capture DO NOT SHIP selesai, dan catat jamnya.
    Bila hasil akhirnya SHIP WITH RISKS atau tetap DO NOT SHIP,
    itulah yang dinarasikan di video/Devpost. Klaim SHIP 100 dari
    fixture offline dilarang keras untuk seed REL.

### 1.6 Bukti deploy/install (bukti C6)

1. Screenshot/log run `50569869616` hijau:
   `26-run-50569869616.png` — status sukses, dan baris yang
   menunjukkan deploy v2.1.0 + install ke
   `releaseready.atlassian.net` (Jira + Confluence) terbaca.
   Simpan juga salinan teks log yang relevan (tanpa token/secret —
   periksa sebelum menyimpan; secret yang tercetak di log tidak
   pernah ikut terfile).
2. Pasangkan dengan `06-installed-apps.png` (§1.0) dan kecocokan
   app.id manifest `6e035bab-0c28-4d60-9cf9-9162d32966f1`.
3. Bila salah satu dari tiga itu tidak bisa ditunjukkan, C6 tetap
   live-pending walau app jelas berjalan — app berjalan membuktikan
   sesuatu terinstall, tetapi flip C6 menuntut rantai bukti
   deploy→install yang bisa diaudit juri.

### 1.7 Kriteria flip C6–C10, satu-satu

Flip hanya per klaim yang kriterianya terpenuhi penuh. Sebagian
terpenuhi = tetap `live-pending`, dengan catatan progres di log.
Mekanisme flip: perbarui status + daftar evidence di `CLAIMS`
`tools/verify.mjs` menunjuk berkas capture terfile, perbarui teks
ledger yang basi, rerun `npm run verify`, hash chain baru dari kode.
Tidak pernah mengedit hash/status langsung di
`docs/evidence-ledger.json` atau `docs/EVIDENCE-LEDGER.md`.

| Klaim | Flip ke proven bila (semua) | Tetap live-pending bila |
|---|---|---|
| C6 Forge deploy+install | Log/screenshot run `50569869616` hijau terbaca deploy v2.1.0 + install Jira+Confluence `releaseready.atlassian.net`; installed-apps menunjukkan ReleaseReady; app.id cocok manifest | Hanya laporan lisan/induk; log tidak terfile; versi/site tidak terbaca |
| C7 Rovo agent round-trip | Screenshot agent terpilih + prompt REL persis + decision card DO NOT SHIP menamai REL-1 + skor/receipt tercatat di log; link bukti REL-1 mendarat benar | Jawaban tanpa REL-1 di bukti; verdict beda tanpa penjelasan terfile; screenshot terpotong sebelum receipt |
| C8 rovo:mcp invocation | Tool list MCP 4 tool + invokasi `evaluate-release` (REL, `<VERSION>`) dari permukaan MCP/agent kustom + output DO NOT SHIP konsisten §1.1 | Hanya chat agent biasa; permukaan MCP error/tidak tersedia (screenshot error terfile, klaim menunggu) |
| C9 Confluence/Jira write-back | Preview notes + bukti belum-ada + confirmed → halaman lahir (URL tercatat, REL-1 di known limitations); preview checklist + bukti belum-ada + confirmed → task berlabel `releaseready` (key tercatat); pengulangan confirmed tanpa duplikat | Write terjadi tanpa preview terfile; halaman/task tidak bisa ditunjukkan; duplikat lahir saat pengulangan |
| C10 Demo video <5:00 | Video publik (YouTube) durasi terbaca <5:00, app asli di site live, alur §2, link terfile + screenshot halaman video (judul, durasi, visibilitas Public) | Video private/unlisted, ≥5:00, mockup/fixture offline, atau link belum ada |

---

## 2. Shot list video <5:00 — seed REL nyata (bukan PHX)

Target 4:15, batas keras <5:00, screen capture + voiceover Inggris,
tanpa wajah/live. Semua shot dari capture §1 di site live; tidak ada
fixture offline, tidak ada PHX/v2.4/PHX-132 di layar maupun narasi.
Isi `<VERSION>`, skor, dan receipt dari log capture sebelum rekam
voiceover. Beat SHIP di 3:20 hanya dipakai bila §1.5 langkah 11
benar-benar menghasilkan SHIP di layar; bila tidak, pakai narasi
alternatif jujur di baris yang sama.

| Waktu | Shot (layar live) | Narasi final (Inggris) |
|---|---|---|
| 0:00–0:25 | Jira proyek REL: REL-1 (open blocker) + REL-2 terlihat, zoom fixVersion `<VERSION>`; sekilas Confluence demo summary | "Every release, one question takes hours to answer: is this version actually safe to ship? The answer is scattered across Jira, pull requests, incidents, and docs. So we built the teammate who assembles it." |
| 0:25–0:45 | Rovo chat, pilih **ReleaseReady**, ketik prompt REL §1.1 persis (terbaca di layar) | "ReleaseReady is a Rovo agent built on Forge. One question — project REL, version `<VERSION>` — and it runs a real gate check, not a guess." |
| 0:45–2:10 | Decision card kembali: **DO NOT SHIP** dulu, why + next action menamai REL-1; zoom perlahan score, points-lost, scenario ladder, evidence table; klik link REL-1, mendarat di issue, kembali; data-integrity audit + receipt | "First line back is the decision, and why. The verdict is computed by deterministic gate rules in code — the agent narrates evidence, it never decides. REL-1 is still open, and an open blocker vetoes the release. The card prices every fix, links straight to the evidence, and carries a receipt: same evidence, same receipt." |
| 2:10–2:35 | Prompt simulator §1.2; proyeksi berlabel SIMULATION, verdict DO NOT SHIP dinyatakan ulang | "And it answers the follow-up every lead asks: what would it take? Same live facts, the blockers gate assumed fixed — labelled simulation, current verdict restated, never a fake green." |
| 2:35–3:20 | Prompt draft notes §1.5 → preview → konfirmasi eksplisit → halaman Confluence lahir (known limitations menamai REL-1); prompt checklist → preview → konfirmasi → task Jira berlabel `releaseready` | "Analysis is free — writing asks first. The preview writes nothing. On my explicit yes, it drafts the release notes from completed work, lists REL-1 honestly as a known limitation, and files one checklist task per failed gate. Confirm again, and nothing duplicates." |
| 3:20–3:55 | Beat penutup sesuai layar: (a) bila SHIP terbukti §1.5-11 — evaluasi scope bersih/REL-1 tertutup → **SHIP**; (b) bila tidak — evaluasi ulang §1.5-10 apa adanya. Sisipkan sekilas tool list MCP §1.4 | (a) "Fix the gate, ask again, and the same check turns green. The read actions are also published through the rovo:mcp module, so any other agent can ask ReleaseReady's questions as tools." — (b) "Ask again after the write-back and the card updates honestly: docs are fresh now, and REL-1 still vetoes the release until it is fixed. The read actions are also published through the rovo:mcp module, so any other agent can ask ReleaseReady's questions as tools." |
| 3:55–4:15 | End card: ReleaseReady — Built on Forge + Rovo. Apps for Software Teams. Bonuses: Best Agents, Best Atlassian MCP | "ReleaseReady: build with context — ship with confidence." |

Catatan produksi:

- Rekam per shot, rakit dengan cut; tanpa musik berhak cipta.
- Total ≤4:30 agar aman di bawah 5:00; tiga menit pertama sudah
  memuat verdict + bukti REL-1.
- Judul: `ReleaseReady — Codegeist 2026 Demo`; visibilitas **Public**;
  caption/subtitle Inggris terpasang.
- Skor yang disebut narasi/caption = skor persis dari log capture.
  Angka fixture 30/100 dilarang muncul sebagai hasil REL.
- Upload dari akun/channel Anatha sendiri; link + screenshot durasi
  terfile untuk flip C10.

---

## 3. Devpost submission fields — siap tempel

Placeholder jujur yang masih harus diisi dari bukti live ditandai
`[ISI DARI BUKTI LIVE: …]`. Jangan submit dengan placeholder tersisa.

**Project name:** ReleaseReady

**Tagline:** "Can we ship?" becomes an evidence-linked decision — not an LLM guess — with explicit unknowns and the smallest sufficient path to readiness.

**Category:** Apps for Software Teams

**Bonus prizes:** Best Agents — Rovo/Assignable agents · Best app with Atlassian MCP

**Installation link:** [ISI DARI BUKTI LIVE: Forge installation/distribution link — belum ada di repo; buat dari Forge distribution, uji install dari link itu sebelum tempel. Placeholder ini jujur: tanpa link ini submission belum bisa dikirim.]

**Demo video:** [ISI DARI BUKTI LIVE: URL YouTube publik <5:00 sesuai §2]

### Description (tempel apa adanya)

Every release, an engineering lead burns hours answering one question — "is
this version safe to ship?" — by hand-checking Jira (open blockers? unfinished
scope?), dev status (PRs merged? builds green?), incidents, and docs (release
notes? runbook current?). The answer lives in four systems; nobody assembles
it, and shipping on gut feel is how bad releases happen.

ReleaseReady is a Rovo agent built on Forge. Ask whether a project version is
ready to ship and it runs a deterministic gate check — scope, open blockers,
completion ratio, ownership/overdue hygiene, dev status, open incidents, docs
freshness — and returns SHIP / SHIP WITH RISKS / DO NOT SHIP with a 0–100
score and an evidence receipt naming the exact issues and stale pages behind
every gate: decision first (decision / why / next action), points lost per
gate, a scenario ladder (now → fix the veto → fix everything), direct links to
the exact blocking issues and docs pages, a data-integrity audit naming each
source read and its HTTP status, a minimum path out of DO NOT SHIP, confidence
capped by missing evidence, and UNKNOWN (never a fake pass) when evidence is
missing or a read was truncated. Per-team thresholds (stale-doc days, max
unfinished %) are optional action inputs. A counterfactual simulator answers
"what would it take to ship?" by re-scoring the same live facts with named
gates assumed fixed — labelled simulation, read-only. On your explicit ask it
drafts the release notes in Confluence (completed work grouped by type, open
work listed honestly as known limitations) and files one Jira checklist task
per failed gate. Analysis is free; writing asks first — enforced in code:
without an explicit human confirmation (`confirmed=true`) the CREATE actions
return a preview and write nothing, and confirmed writes are idempotent.

### How it meets the technology requirement (tempel apa adanya)

Built entirely on Atlassian Forge. Modules: `rovo:agent` (the ReleaseReady
agent with conversation starters), six `action` modules (4 GET, 2 CREATE)
backed by Forge functions calling Jira and Confluence REST via `@forge/api`,
and `rovo:mcp` exposing the four read actions as MCP tools other agents can
invoke — get-release-scope, evaluate-release, simulate-release,
search-release-docs. The verdict is computed by a pure, unit-tested gate
engine in code — the LLM narrates evidence, it never decides — so the same
inputs always produce the same verdict, on any project and version. Missing
dev-tool data degrades to an honest "no data" gate instead of failing.

### Bonus write-ups (tempel apa adanya)

- **Best Agents — Rovo:** a `rovo:agent` with six actions, mixed verbs,
  human-confirmed writes, and conversation starters that teach the workflow.
- **Best app with Atlassian MCP:** the four GET actions are exposed via
  `rovo:mcp` as tools for customer-built agents in Rovo Studio — another
  agent can ask not only "can we ship?" but "what would it take?" and get a
  projected verdict.

### Verification status (jujur — perbarui hanya sesudah flip §1.7)

Implemented + offline-tested (39 tests passing in the last filed evidence
ledger; `npm run verify` reproduces the hash-anchored ledger): gate engine,
UNKNOWN/truncation honesty, simulator, raw-shape adapters, write contract.
Live evidence on a real Atlassian site: [ISI DARI BUKTI LIVE per klaim —
deploy/install run, Rovo round-trip on the REL seed, MCP invocation,
confirmed write-back, demo video. Tulis hanya yang artefaknya sudah terfile;
sisanya sebut apa adanya sebagai belum terverifikasi live.]

### Judge setup instructions (tempel apa adanya)

1. Install via the installation link above on a Jira + Confluence Cloud site
   with Rovo enabled (org admin may be required for installation).
2. Create or pick a Jira project; set a fixVersion on a few issues — ideally
   one open Highest-priority issue and the rest Done — and a Confluence page
   mentioning that version.
3. Open Rovo chat, choose **ReleaseReady**, and ask whether your project
   version is ready to ship, giving the project key and version name.
4. Ask what it would take to ship if the blockers and docs gates were fixed —
   a projected verdict; nothing is changed.
5. Then ask it to draft the release notes and create the fix checklist.
   ReleaseReady first shows a preview and writes nothing until you explicitly
   confirm; then check the Confluence draft and the new Jira tasks labelled
   `releaseready`. Confirming again creates no duplicates.

### Inspiration / What it does / How we built it / Accomplishments / What's next

Ambil dari `docs/DEVPOST-DRAFT.md` seksi yang sama, dengan dua koreksi
wajib: (1) angka test 37 → angka hasil verify segar; (2) hapus klaim
fixture "messy board = DO NOT SHIP 30, gates fixed = SHIP 100" sebagai
hasil demo — bila disebut, labeli eksplisit "synthetic offline fixture",
dan hasil demo live yang disebut adalah REL-1 DO NOT SHIP dari capture.

**Challenges we ran into:** [ISI DARI RUN ASLI capture §1 — hanya yang
benar-benar terjadi, mis. bentuk payload action Rovo, scope Confluence,
permukaan MCP. Jangan mengarang.]

**What we learned:** [ISI DARI RUN ASLI.]

**Built with (tags):** Atlassian Forge, Rovo, Atlassian MCP, Jira,
Confluence, JavaScript, Node.js

---

## 4. Checklist submit — internal 22 Des 20:00 WIB, deadline 23 Des 03:00 WIB

Target internal **Selasa 22 Des 2026 20:00 WIB** (buffer 7 jam);
deadline resmi **Rabu 23 Des 2026 03:00 WIB**. Submit hanya atas kata
Anatha; paket ini tidak mengubah rel itu.

### 20 Des (hari ini) — capture

- [ ] Baca nilai live `<VERSION>`, `<SPACEKEY>`, judul/status REL-1 &
      REL-2 (§0); catat di `capture/20261220/capture-log.txt`.
- [ ] Capture §1.0–§1.3 (preflight, Rovo verdict DO NOT SHIP REL-1,
      simulator, search docs).
- [ ] Capture §1.4 MCP — atau screenshot error + C8 tetap pending.
- [ ] Capture §1.5 write-back penuh termasuk bukti belum-ada dan
      idempotensi; evaluasi penutup; beat SHIP hanya bila terbukti.
- [ ] File bukti C6 §1.6 (run `50569869616` + installed apps),
      periksa tidak ada token/secret di artefak mana pun.
- [ ] Nilai flip C6–C9 satu-satu terhadap §1.7; yang belum penuh
      tetap live-pending dengan alasan tertulis.

### 21 Des — video + installation link + ledger

- [ ] Rekam + rakit video §2 (≤4:30), voiceover/caption Inggris,
      skor persis dari log capture.
- [ ] Upload YouTube **Public**, judul `ReleaseReady — Codegeist 2026
      Demo`; file link + screenshot durasi/visibilitas (flip C10).
- [ ] Buat Forge installation/distribution link; uji install dari
      link itu (situs segar bila bisa; minimal uninstall → install
      ulang via link) dan jalankan judge setup §3 persis teksnya.
      Langkah yang gagal diperbaiki di teks/kode di menit itu.
- [ ] Selaraskan diskrepansi §0: header manifest, angka test,
      narasi basi README/STATE/ledger, versi 0.7.0 vs v2.1.0.
- [ ] Perbarui `CLAIMS`/teks `tools/verify.mjs` sesuai bukti terfile,
      minta persetujuan menjalankan `npm run verify`, jalankan,
      catat output persis + hash baru; flip hanya klaim yang lolos
      §1.7.
- [ ] Isi semua `[ISI DARI BUKTI LIVE: …]` di §3; nol placeholder
      tersisa; verification status hanya mengklaim yang terfile.

### 22 Des — submit ≤20:00 WIB

- [ ] Baca ulang rules resmi Devpost di menit submit (deadline,
      kategori, bonus, syarat video/install link).
- [ ] Paste §3 ke Devpost: nama, tagline, kategori Apps for Software
      Teams, bonus Best Agents Rovo + Best Atlassian MCP,
      installation link, video publik.
- [ ] Preview submission sebagai juri: link install bisa dibuka,
      video publik <5:00 bisa diputar, judge setup bisa diikuti.
- [ ] Submit atas kata Anatha, **≤22 Des 20:00 WIB**; simpan
      receipt + screenshot halaman submission terfile.
- [ ] Sesudah submit: bekukan deploy yang bisa merusak install juri;
      perbaikan hanya bila installation link tetap hidup dan diuji
      ulang. Deadline resmi 23 Des 03:00 WIB adalah buffer darurat,
      bukan target.
