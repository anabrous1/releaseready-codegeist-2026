# Seed data demo — persis yang direkam (jangan mengarang di video)

Fixture offline yang sama: `fixtures/phx-v24.json` (`node tools/rehearse.mjs`
membuktikan BEFORE = DO NOT SHIP 30, AFTER = SHIP 100 untuk Track A).

## Jira — proyek "Phoenix", key PHX, fixVersion `v2.4` di kelima issue
| Issue | Tipe | Ringkasan | Status | Prioritas | Assignee | Due | Label |
|---|---|---|---|---|---|---|---|
| PHX-101 | Story | Faster search results | Done | High | (diri) | — | — |
| PHX-118 | Bug | Fix login loop on Safari | Done | High | (diri) | — | — |
| PHX-121 | Story | Export release report as CSV | Done | Medium | (diri) | — | — |
| PHX-125 | Task | Upgrade billing SDK | Done | Medium | (diri) | — | — |
| PHX-132 | Bug | Payment webhook retries duplicate charges | In Progress | Highest | **kosong** | **kemarin** | `blocked` |

Catatan jujur seed:
- Nomor issue asli di situs baru mulai dari PHX-1; nomor di atas adalah
  target cerita. Bila nomor asli berbeda, **edit narasi/caption mengikuti
  nomor asli** — video wajib menggambarkan yang app benar-benar lakukan.
- Assignee issue Done boleh akun sendiri semua (fixture memakai nama contoh).
- Tidak ada issue tipe Incident terbuka di proyek (gate incidents PASS).
  Jangan membuat Incident seed kecuali memang ingin vonis lebih merah.

## Confluence — sengaja KOSONG di awal
- Space seed (mis. key `PHX`/`ENG`) tanpa halaman menyebut `v2.4` →
  gate docs WARN "No release notes / runbook pages found".
- Halaman "stale 31 hari" TIDAK bisa di-seed di situs baru (lastmodified
  tidak bisa dimundurkan) — cerita lama itu sudah dicabut dari script.
- Beat perbaikan yang elegan: action **draft-release-notes** sendiri yang
  menciptakan halaman segar menyebut v2.4 → gate docs berbalik PASS.
  Produk memperbaiki gate-nya sendiri, di kamera.

## Track A (diutamakan, +±30 menit) — dev data nyata → SHIP 100
1. Workspace Bitbucket gratis (tanpa kartu; kartu diminta → Track B).
2. Repo kecil, branch `fix/PHX-132-webhook-idempotency`, commit menyebut
   PHX-132, buka PR **jangan di-merge** → gate dev WARN "unmerged PRs".
3. Hubungkan Bitbucket ↔ Jira site (dev info) sampai PR tampil di issue.
4. Fix beat: merge PR + PHX-132 Done → tanya lagi → **SHIP 100**.

## Track B (fallback sah) — tanpa dev tool → SHIP WITH RISKS 95
- Gate dev WARN "No linked dev data" −5 adalah kejujuran produk, bukan cacat.
- Narasi penutup diganti: "…and the one remaining warning is honest: no dev
  tool is linked yet, so ReleaseReady says SHIP WITH RISKS instead of
  pretending. Connect Bitbucket and that gate goes green too."
- Jangan mengklaim SHIP 100 di Devpost/video bila yang terekam Track B.
