# ReleaseReady — Devpost fields final + installation-link plan (20 Des 2026)

Status bukti diperbarui 22 Des 2026: **C1–C10 proven (10/10)** —
production v3 demo one-atlas-i3a3h, Rovo DO NOT SHIP 30/100 receipt
RR-3999e6c7, write-back REL-3/4/5 + Confluence page 2490707 idempotent,
installation link regenerated sesudah v3 + teruji valid (full link di
tangan induk / re-copy Distribution page menit submit, jangan
regenerate sesudah masuk Devpost). Video publik 2:00
https://youtu.be/9veQDARE9qY (C10 proven-live; evidence deck dari
capture live, berlabel jujur, bukan screen recording). C8 MCP-surface
proven-live 21 Des 06:46 WIB (OAuth initialize/tools/list/tools/call,
docs/C8-MCP-OAUTH-EVIDENCE.json, proven:true). Bukti:
docs/CAPTURE-EVIDENCE-20261220.md + docs/VIDEO-EVIDENCE-20261220.md.
Verify 39/39, claims 10/10 proven, live-pending 0 (ledger head
terbaru di docs/EVIDENCE-LEDGER.md hasil npm run verify).
Deadline 23 Des 03:00 WIB; submit internal 22 Des 20:00 WIB.
Pot: juara kategori $15.000 ≈ Rp276.000.000; maks +bonus $16.500 ≈
Rp303.600.000 (kurs Rp18.400/$).

## 1. Installation link — rencana persis (langkah induk/browser + GHA)

Fakta mekanisme (sumber: developer.atlassian.com/platform/forge/
staging-and-production-apps + panduan distribusi Forge, dibaca 20 Des):
installation link lahir dari **developer console → app → Distribution**,
dan app yang dibagikan ke non-kontributor harus ter-deploy di
**production environment**; status "Not sharing"/sharing-dalam-organisasi
membuat juri kena access-denied. Link yang di-regenerate membunuh link lama.

Urutan eksekusi (jangan dibalik):
1. **Deploy production**: `forge deploy -e production` (via GHA route yang
   sama dengan run 50569869616; nol scope baru — manifest saat ini 5 scope:
   read/write jira-work, read:confluence-content.summary,
   search:confluence, write:confluence-content). Catat versi production
   yang lahir (bisa ≠2.1.0; sebut apa adanya di Devpost bila beda).
2. **Install production ke site demo**: `forge install -e production`
   ke releaseready.atlassian.net (Jira + Confluence), supaya video/capture
   dan yang juri install adalah build yang sama. Bila install production
   menimpa development, capture C7–C9 sesudah langkah ini = bukti build
   production. Urutan ideal: langkah 1–2 DULU, baru capture final.
3. **Distribution**: developer console → ReleaseReady → Distribution →
   Distribution controls → Edit → **Sharing** (BUKAN "within organization").
   Isi wajib: company/department, support contact URL, privacy policy URL,
   stores-personal-data = **No** (app tidak menyimpan data; baca-tulis
   langsung via REST asUser, nol storage Forge). Teks privacy/support
   siap-hosting: `docs/PRIVACY-SUPPORT.md` — host di GitHub repo publik
   (raw/blob URL) atau Vercel; URL harus bisa dibuka tanpa login.
4. **Generate link**: bagian Installation link → pilih produk **Jira** →
   copy link. Ulangi untuk **Confluence** bila console memberi link
   per-produk (app memakai kedua produk; judge setup menyebut keduanya).
5. **Uji sebagai juri**: buka link di sesi bersih (bukan akun owner),
   install ke site uji, jalankan judge setup §2 persis teksnya sampai
   verdict keluar. Link yang hanya jalan untuk owner = belum jadi.
6. **Bekukan**: sesudah link masuk Devpost, JANGAN regenerate link dan
   jangan deploy production yang mengubah scope (major version bump bisa
   memaksa reinstall juri). Perbaikan kode sesudah submit hanya bila link
   tetap hidup + diuji ulang.

Risiko bernama: (a) privacy/support URL belum ter-host = langkah 3 macet;
(b) Rovo butuh site berbayar/trial — judge setup sudah menyebutnya;
(c) deploy production pertama bisa meminta approve major-version rules —
jawab eksplisit di GHA, jangan bypass diam-diam.

## 2. Devpost fields — final, placeholder hanya yang memang belum ada buktinya

**Project name:** ReleaseReady
**Tagline:** "Can we ship?" becomes an evidence-linked decision — not an LLM guess — with explicit unknowns and the smallest sufficient path to readiness.
**Category:** Apps for Software Teams
**Bonus prizes:** Best Agents — Rovo/Assignable agents · Best app with Atlassian MCP
**Installation link:** [paste full link valid sesudah-v3 dari induk/Distribution page menit submit — signature AYABeEhI…, teruji membuka install page Jira+Confluence]
**Demo video:** https://youtu.be/9veQDARE9qY (2:00, Public, judul "ReleaseReady — Codegeist 2026 Demo")
**Built with:** Atlassian Forge, Rovo, Atlassian MCP, Jira, Confluence, JavaScript, Node.js

Description / technology requirement / bonus write-ups / verification
status / judge setup / inspiration / what it does / how we built it /
challenges / accomplishments / what we learned / what's next:
**tempel dari `docs/DEVPOST-DRAFT.md`** (sudah diselaraskan 20 Des:
39 tests, C6 proven-live, challenges+learned terisi dari run asli,
fixture 30/100 berlabel synthetic offline). Nol placeholder tersisa di
draft selain installation link di atas (video sudah terisi).

Verification status yang boleh diklaim di menit submit = persis klaim
C1–C10 yang statusnya proven di `docs/EVIDENCE-LEDGER.md` sesudah
`npm run verify` terakhir. C7–C10 naik hanya dengan artefak capture
terfile (kriteria flip: CAPTURE-SUBMIT-PACKAGE §1.7).

## 3. Checklist sisa menuju submit 22 Des 20:00 WIB

- [x] Capture C7 Rovo + C9 write-back idempotent (CAPTURE-EVIDENCE)
- [x] Deploy production v3 + Distribution Sharing + link valid teruji
- [x] Privacy/support publik https://releaseready-privacy.vercel.app/
- [ ] Uji install link di site segar non-owner (gap bernama, bila bisa)
- [x] Capture C8 MCP-surface proven-live 21 Des (OAuth, evidence JSON)
- [x] Video publik 2:00 https://youtu.be/9veQDARE9qY → C10 proven-live
- [x] Submitted Devpost 1356407; edit window s.d. 23 Des 03:00 WIB
