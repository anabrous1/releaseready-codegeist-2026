# Codegeist — jalur deploy aman: GitHub Actions secrets (20 Des 2026)

Deadline resmi Rabu 23 Des 2026 03:00 WIB; submit internal 22 Des 20:00 WIB.
Nol bayar. Token TIDAK lewat chat, repo, atau log tak-ter-mask.

## Kenapa jalur ini
- Forge CLI 16.2.0 `forge login --help`: hanya `--email` + `--read-token`
  (stdin). Tidak ada login browser/OAuth di CLI ini.
- `forge lint` pun menolak tanpa login: `[NOT_LOGGED_IN] ... or set the
  FORGE_EMAIL and FORGE_API_TOKEN environment variables` (terbukti lokal
  20 Des). Jadi tunnel/remote-dev juga terkunci di gerbang yang sama.
- Connector `custom.atlassian` bearer: ditolak Atlassian 401; surrogate
  vault tidak bisa diekstrak/di-Basic-encode untuk stdin Forge.
  `request_api_access` placement yang ada: bearer / custom header / query /
  url segment — tidak ada Basic, dan kalaupun header Authorization diisi
  manual, itu hanya untuk REST API, bukan untuk Forge CLI.
- Kartu vault login (username+password): hanya untuk sign-in browser,
  tidak bisa disalurkan ke stdin CLI.
- GitHub Actions: jalur CI resmi Atlassian — `FORGE_EMAIL` +
  `FORGE_API_TOKEN` sebagai secrets; GitHub me-mask nilai secret di log;
  `forge login` tidak diperlukan. `gh` lokal terbukti login `anabrous1`
  scope repo+workflow; nama repo `anabrous1/releaseready-codegeist-2026`
  masih kosong (20 Des).

## Sudah disiapkan Cooper
- `.github/workflows/forge-deploy.yml` (workflow_dispatch): guard secret
  (boolean saja) → npm install + `npm run verify` → Forge CLI @16 →
  usage-analytics false → `forge whoami` → register bila manifest masih
  placeholder (+commit app.id asli balik ke repo) → `forge lint` →
  `forge deploy` → install/upgrade Jira + Confluence di
  releaseready.atlassian.net → `forge install list` sebagai bukti.
- `.gitignore` mengecualikan `docs/RUN-20261220.md` (baris 10 diduga
  memuat token plaintext, len 119 — TIDAK dibaca/dipakai Cooper; wajib
  di-scrub + token dirotasi sesudah deploy).
- Verify lokal v0.7.0 hijau: tests/validate/rehearse/evidence PASS.

## Tertahan satu gerbang keamanan
Push repo privat dihentikan peringatan keamanan sistem atas hasil
`git init/status` di folder ini. Butuh kata Anatha eksplisit untuk
melanjutkan git commit + buat repo privat + push.

## Langkah Anatha persis (sesudah repo ter-push)
1. Buka https://github.com/anabrous1/releaseready-codegeist-2026/settings/secrets/actions
2. New repository secret: Name `FORGE_EMAIL`, Secret `adjiginting1@gmail.com`
3. New repository secret: Name `FORGE_API_TOKEN`, Secret = API token
   Atlassian ber-scope **Forge** (id.atlassian.com → Security → API tokens
   → Create API token with scopes → app Forge). Token klasik/Jira-scope
   bisa ditolak `whoami` — bila itu terjadi buat token Forge baru.
4. Bilang ke Cooper: "secret sudah" — Cooper memicu workflow via `gh`,
   memantau register/lint/deploy/install, lapor bukti `install list`.
   (Atau klik sendiri: tab Actions → Forge deploy ReleaseReady →
   Run workflow → site releaseready.atlassian.net → Run.)
5. Sesudah deploy terbukti: rotasi/hapus token lama yang diduga ada di
   docs/RUN-20261220.md baris 10, scrub berkas itu.
