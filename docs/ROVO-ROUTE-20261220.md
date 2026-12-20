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

Run yang ditembak pass ini dicatat di docs/STATE.md sesudah hasil
terbaca dari log GHA (bukan dari niat).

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
  Teks siap host: `docs/PRIVACY-SUPPORT.md`. Hosting publik =
  langkah browser induk (Vercel/GitHub publik) sebelum Distribution
  diisi; jangan jadikan repo publik tanpa kata Anatha.
- Sesudah link lahir: uji sebagai juri (sesi bersih, install dari
  link, judge setup sampai verdict), lalu bekukan — regenerate link
  membunuh link lama; deploy production pengubah scope sesudah
  submit dilarang tanpa uji ulang.

## Browser requirement persis (induk)

1. Demo site host dari log GHA → login → Rovo Chat → Browse Agents →
   Enable ReleaseReady → capture C7 (prompt REL v2.4.0), C8 (Rovo
   Studio MCP tool), C9 (preview→confirmed write-back) sesuai
   CAPTURE-SUBMIT-PACKAGE §1. Bila Rovo tetap tidak tampil di demo
   site: screenshot persis + redeploy/reinstall (ROVO-1239), lalu
   laporkan; jangan klaim C7–C9.
2. Host PRIVACY-SUPPORT publik → developer console Distribution →
   Sharing → installation link Jira (+Confluence bila per-produk) →
   uji install sebagai juri.
3. Video publik <5:00 (C10) + Devpost submit ≤22 Des 20:00 WIB atas
   kata Anatha. Deadline resmi 23 Des 03:00 WIB.
