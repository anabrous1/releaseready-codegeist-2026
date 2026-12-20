# Rovo route + production/distribution — bukti 20 Des 2026

## Diagnosis (sumber resmi, dibaca 20 Des 2026)

- `studio.atlassian.com`: "You don't have Rovo yet" di organisasi
  releaseready.atlassian.net. Ini BUKAN toggle yang terlewat: Atlassian
  staff di Developer Community menyatakan **"The Cloud developer site
  does not include Rovo. We recommend using a demo site instead"**
  (community.developer.atlassian.com/t/104157; gejala identik di
  t/103668, t/103526, t/104595, t/104876 — peserta Codegeist 2026 lain).
- Rovo hanya termasuk plan berbayar Standard/Premium/Enterprise
  (atlassian.com/software/rovo/guides/admin-guide/rovo-activation);
  tidak ada free tier Rovo, dan tidak ada API/CLI untuk mengaktifkan
  Rovo di organisasi — aktivasi adalah langkah admin di Atlassian
  Administration sesudah plan memenuhi syarat. Trial plan berbayar
  adalah rute browser + berpotensi kartu; TIDAK diambil.
- **Rute sah gratis tanpa kartu (dokumen resmi Forge): demo site.**
  `forge site provision` memberi situs Atlassian penuh dengan
  **enterprise editions of Jira, Confluence, Jira Service Management,
  and Rovo**, seeded demo data, aktif 90 hari, satu per developer;
  perintah yang sama mengembalikan situs aktif yang sudah ada.
  Lalu `forge install --demo-site` (tidak bisa digabung `--site`).
  Sumber: developer.atlassian.com/platform/forge/provision-a-demo-development-site
  dan codegeist2026.devpost.com/resources (dev site gratis 90 hari
  termasuk Rovo Enterprise + Studio). Pool penuh → retry nanti
  (dokumen resmi troubleshooting).
- Sesudah install di demo site, agent belum tampil sampai di-enable:
  Rovo Chat → agent selector → Browse Agents → ReleaseReady → Enable
  (community t/104157; workaround ROVO-1239: redeploy/reinstall bila
  agent tidak muncul). Langkah enable + capture C7–C9 = browser induk.

## Eksekusi via GitHub Actions (secret yang sudah ada)

Workflow `.github/workflows/forge-deploy.yml` diperluas 20 Des:
input `environment` (development|production), `target`
(site|demo-site), `provision_demo`, `seed_demo`. Urutan satu run:
verify → whoami → `forge site provision` (host demo diparse ke
DEMO_HOST) → lint → `forge deploy -e <environment>` → install
Jira+Confluence ke target → seed REST idempoten
(`tools/seed-demo.mjs`: REL-1 v2.4.0 Highest open, REL-2 v2.3.1 Done,
space ReleaseRea + demo summary; mirror-seed terdeteksi, nol duplikat)
→ `forge install list` sebagai bukti.

Hasil terbaca dari log GHA 20 Des 2026:
- Run **50572763980**: provision RUNNING (CLI watch timeout, lanjut
  background), **deploy production v2.0.0** sukses, install production
  Jira+Confluence ke **one-atlas-i3a3h.atlassian.net** sukses; seed
  gagal karena host belum terparse dari output provision.
- Perbaikan workflow (commit ecca937): seed me-reveal host via
  provision ulang, input `do_deploy`, proof selalu jalan.
- Run **50573329456 hijau penuh**: demo site active, expires
  **2027-03-20**; seed REL-1 To Do Highest v2.4.0, REL-2 Done v2.3.1,
  space ReleaseRea, demo summary pageId 2555905; `forge install list`
  4 instalasi up-to-date (production demo Jira+Confluence versi 2,
  development releaseready Jira+Confluence versi 2).

## Production + distribution sharing + installation link

- Production deploy = CLI: `forge deploy -e production`
  (developer.atlassian.com/platform/forge/cli-reference/deploy).
  Dijalankan via GHA di atas. Scope tidak berubah (5 scope sama),
  jadi tidak ada major-version approval yang diharapkan; bila CLI
  meminta `--approve`, run gagal terang dan dilaporkan apa adanya.
- **Distribution sharing TIDAK punya verb CLI/API.** Dokumen resmi
  distribute-your-apps: (1) deploy production via CLI, (2) developer
  console → app → Distribution → Distribution controls → Edit →
  **Sharing** → isi app details → Save, (3) pilih produk, copy
  installation link. Status "Not sharing" = hanya kontributor via
  CLI; juri non-kontributor butuh **Sharing**.
- Privacy/support URL wajib bisa dibuka tanpa login. Repo
  anabrous1/releaseready-codegeist-2026 berstatus **PRIVATE**
  (terbaca gh 20 Des), jadi URL GitHub repo itu TIDAK bisa dipakai.
  Teks `docs/PRIVACY-SUPPORT.md` kini ter-host publik di
  **https://releaseready-privacy.vercel.app/** (Vercel project
  releaseready-privacy, deployment dpl_CsnXrHSTZ4HDrgSujXsU9u779JFg
  READY production; curl tanpa login HTTP 200, judul terbaca).
  URL inilah yang diisi ke Distribution (privacy + support).
- Sesudah link lahir: uji sebagai juri (sesi bersih, install dari
  link, judge setup sampai verdict), lalu bekukan — regenerate link
  membunuh link lama; deploy production pengubah scope sesudah
  submit dilarang tanpa uji ulang.

## Browser requirement persis (induk)

1. Login https://one-atlas-i3a3h.atlassian.net → Rovo Chat → Browse Agents →
   Enable ReleaseReady → capture C7 (prompt REL v2.4.0), C8 (Rovo
   Studio MCP tool), C9 (preview→confirmed write-back) sesuai
   CAPTURE-SUBMIT-PACKAGE §1. Bila Rovo tetap tidak tampil di demo
   site: screenshot persis + redeploy/reinstall (ROVO-1239), lalu
   laporkan; jangan klaim C7–C9.
2. Developer console Distribution (URL persis dari log deploy:
   https://developer.atlassian.com/console/myapps/6e035bab-0c28-4d60-9cf9-9162d32966f1/manage/distribution)
   → Edit → Sharing → company/department + support URL +
   privacy URL (keduanya https://releaseready-privacy.vercel.app/) +
   stores-personal-data No → Save → installation link Jira
   (+Confluence bila per-produk) → uji install sebagai juri.
3. Video publik <5:00 (C10) + Devpost submit ≤22 Des 20:00 WIB atas
   kata Anatha. Deadline resmi 23 Des 03:00 WIB.
