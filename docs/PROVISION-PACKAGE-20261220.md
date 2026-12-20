# Codegeist — paket siap provision (20 Des 2026, tanpa token di berkas ini)

Deadline resmi **Rabu 23 Des 2026 03:00 WIB**; submit internal **22 Des
20:00 WIB**. Juara 1 kategori $15.000 ≈ Rp276.000.000; bonus $1.500 ≈
Rp27.600.000 (target dua: Best Agents Rovo + Best Atlassian MCP; maks
1 Grand + 1 Bonus = $16.500 ≈ Rp303.600.000). Kurs acuan Rp18.400/$.
Registrasi Devpost SUDAH berhasil 20 Des ±07:05 WIB (akun adjiginting1,
solo) — lihat RUN-20261220.md. Nol kartu/bayar: layar minta kartu =
BERHENTI, screenshot, lapor Anatha.

## Bedah juri (bukti lokal: README + BUILD-PLAN, rules dibaca 15 Des)
Stage 1 pass/fail tema+tech; Stage 2 lima kriteria sama berat 20%:
Technological Implementation · Design · Potential Impact · Innovation ·
Presentation. Kategori **Apps for Software Teams** ("deployment
awareness"). Bonus: `rovo:agent` → Best Agents Rovo; `rovo:mcp` →
Best app with Atlassian MCP (GET saja, CREATE tetap konfirmasi manusia).
Pola juara 2025 (bukti lokal BUILD-PLAN): pemenang kategori = produk
penuh, pemenang Rovo kebanyakan juga podium kategori; agent-toy tidak
podium. Lapangan 2026: ±11.889 peserta terdaftar (RUN 20 Des) — galeri
belum terbaca lokal, klaim lapangan lain = hipotesis berlabel.

## Konsep fresh 2x (SUMBU JURI DIBIDIK per elemen)
- Vonis terhitung deterministik 7 gerbang, LLM hanya menarasikan →
  Tech Implementation (anti "shallow wrapper/hardcoded demo path").
- **Baru 20 Des: simulator counterfactual** `simulate-release` ("what
  would it take to ship?") + fix-plan peringkat pemulihan skor +
  data-coverage jujur → Innovation + Impact + Design; tetangga
  "release-notes generator" tidak menjawab pertanyaan kedua ini.
- Write-back idempoten atas kata manusia (notes Confluence + checklist
  Jira) → Impact + Design; produk memperbaiki gate docs-nya sendiri.
- MCP read-only 4 tool → bonus MCP + Tech; agent lain bisa bertanya
  "can we ship?" DAN "what would it take?".
- Demo before/after satu pertanyaan → Presentation (script 4:15).
Kejujuran 2x: skala juri berplafon; keunggulan diklaim pada sumbu
pembeda (kedalaman mekanisme teruji 17 test), BUKAN skor karangan.

## Langkah persis sesudah token tersedia di jalur aman/vault
Forge CLI 16.2.0 sudah terinstall: `~/workspace/tools/forge-cli/node_modules/.bin/forge`
(perintah di bawah diverifikasi dari `--help` CLI itu 20 Des; token
TIDAK pernah ditulis ke chat/repo/log — masuk via stdin/vault saja).

1. `cd ~/workspace/codegeist-2026 && npm test && node tools/validate.mjs && node tools/rehearse.mjs`
   → wajib 17/17 + konsisten (WARN tunggal app.id placeholder) + DO NOT SHIP 30 → SHIP 100.
2. Login (token dari vault, stdin): `forge login --email adjiginting1@gmail.com --read-token`
   lalu `forge whoami` — buktikan akun benar sebelum apa pun.
3. Provision dev site gratis 90 hari: `forge site provision`
   (Jira+Confluence+JSM+Rovo Enterprise+Studio+seeded demo data per
   Resources Devpost). Catat URL situs. Kartu diminta → BERHENTI.
4. Register app: `forge register ReleaseReady --accept-terms`
   → app.id asli menggantikan placeholder di manifest.yml; baca ulang
   manifest sesudahnya, `node tools/validate.mjs` harus WARN-nol.
5. `npm install && forge lint` — scope Confluence ditolak? ikuti saran
   lint menit itu, catat scope final ke STATE.md, jangan menebak.
6. `forge deploy` lalu install ke demo site dua produk:
   `forge install --demo-site --product Jira --confirm-scopes`
   `forge install --demo-site --product Confluence --confirm-scopes`
   (bila --demo-site menolak: `--site <site>.atlassian.net`).
   Bukti: `forge install list`.
7. Seed PHX persis docs/SEED-DATA.md (fixVersion v2.4, 5 issue, blocker
   Highest terbuka unassigned overdue label blocked; Confluence kosong
   soal v2.4). Track A Bitbucket gratis bila tanpa kartu → SHIP 100;
   gagal → Track B SHIP WITH RISKS 95, narasi jujur siap di SEED-DATA.
8. Uji hidup berurutan, catat hasil apa adanya:
   a. Rovo → ReleaseReady → "Is v2.4 ready to ship?" (PHX, v2.4)
      → wajib DO NOT SHIP, blocker di tabel, coverage + fix-plan tampil.
   b. "What would it take to ship if blockers and docs were fixed?"
      → proyeksi naik, Jira tidak berubah.
   c. "Draft the release notes" (spaceKey seed) + "Create the fix
      checklist" → halaman + Task `releaseready` lahir; ulangi → nol duplikat.
   d. Fix beat: blocker Done (+merge PR Track A) → tanya lagi →
      SHIP 100 (A) / SHIP WITH RISKS 95 (B).
   Error action → `forge tunnel` + `forge logs`, simpan log pertama
   apa adanya; cek payload `inputs` (sudah ditangani kode).
9. Installation link juri: Forge distribution/sharing dari developer
   console (`forge console` membuka tautannya) → buat link, uji
   uninstall → install ulang via link + judge setup DEVPOST-DRAFT
   kata-per-kata. Langkah gagal = perbaiki teks/kode menit itu.
10. Video persis docs/DEMO-VIDEO-SCRIPT.md (target 4:15, keras <5:00,
    app asli berfungsi, English, tanpa wajah/live) → upload YouTube
    **public** akun Anatha. Nomor issue asli menggantikan PHX-132 di
    narasi bila berbeda.
11. Submit Devpost ≤22 Des 20:00 WIB: paste DEVPOST-DRAFT (isi
    Challenges/Learned dari run asli, bukan karangan), installation
    link + video, kategori Apps for Software Teams, bonus Rovo + MCP.
    Simpan receipt/screenshot. Sesudah submit jangan deploy yang
    merusak install juri; perbaikan wajib uji ulang langkah 9.

## Fallback bernama
- Rovo mati di site → cek admin Rovo; bonus Rovo gugur jujur bila tetap
  mati, kategori tetap sah; eskalasi screenshot sebelum 21 Des 07:00.
- Dev-status kosong → gate dev WARN jujur, Track B, jangan klaim 100.
- Scope/payload/applicationType hanya terbukti hidup — LIVE-VERIFY di
  src/index.js, masing-masing ada cek + fallback di checklist deploy.
