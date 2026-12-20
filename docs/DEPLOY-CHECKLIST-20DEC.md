# Codegeist — checklist deploy menit-pertama (Minggu 20 Des 2026, 07:00 WIB)

Deadline resmi: **Rabu 23 Des 2026 03:00 WIB** (Selasa 22 Des 12:00 PT).
Target submit internal: **22 Des 20:00 WIB** (buffer 7 jam).
Pool $120.000 ≈ Rp2.208.000.000; juara 1 kategori $15.000 ≈ Rp276.000.000;
bonus $1.500 ≈ Rp27.600.000 (target: Best Agents Rovo + Best Atlassian MCP).
Kurs acuan paket ini Rp18.400/$.

## Rel berhenti (berlaku di setiap langkah)
- Layar meminta **kartu / pembayaran / upgrade berbayar** → BERHENTI, screenshot,
  lapor Anatha. Rute sah hanya gratis: Atlassian Cloud Developer License gratis,
  trial Standard (Rovo) tanpa kartu. Forge LLM TIDAK dipakai (berbayar per
  panggilan, tanpa kredit hackathon) — kode kita memang tidak memanggilnya.
- Publish/submit/daftar akun hanya atas kata Anatha. Checklist ini urutan kerja
  sesudah kata itu turun.

## 07:00–07:20 — Akun + dev site (tangan Anatha / browser induk)
1. [ ] Devpost: join Codegeist 2026 (akun Anatha), baca ulang rules resmi
       di menit itu juga (deadline/kategori/bonus bisa berubah).
2. [ ] Atlassian: buat akun + **free Cloud developer site** (Jira + Confluence)
       via jalur developer license; catat URL situs `https://<site>.atlassian.net`.
3. [ ] Aktifkan trial Standard agar **Rovo** hidup. Kartu diminta? → rel berhenti.
4. [ ] Buat API token Atlassian (profil → security) — simpan di vault, JANGAN
       ditulis ke repo/chat/log.

## 07:20–08:00 — Forge CLI + deploy pertama
5. [ ] Di VM: `node --version` (≥22 terverifikasi v24.22.1), lalu
       `npm i -g @forge/cli` (install global pihak ketiga — perlu izin induk).
6. [ ] `cd ~/workspace/codegeist-2026 && npm test && node tools/validate.mjs
       && node tools/rehearse.mjs` — ketiganya harus hijau sebelum deploy.
7. [ ] `forge login` (email Anatha + API token dari vault).
8. [ ] `forge register` (atau `forge create` lalu salin `app.id`) — ganti
       placeholder `REPLACE-WITH-REAL-APP-ID` di manifest.yml dengan ID asli.
9. [ ] `npm install` (@forge/api), `forge lint` — perbaiki scope yang
       ditolak lint di menit itu (kandidat: nama scope Confluence); catat
       perubahan scope final ke STATE.md.
10. [ ] `forge deploy` lalu `forge install` ke dev site (Jira + Confluence).
11. [ ] `forge tunnel` untuk iterasi cepat bila action error; log error
        pertama disimpan apa adanya (bukti, bukan ditebak).

## 08:00–09:00 — Seed + uji end-to-end (docs/SEED-DATA.md)
12. [ ] Seed proyek PHX + fixVersion v2.4 persis SEED-DATA (5 issue).
13. [ ] Track A (diutamakan): workspace Bitbucket gratis + repo + PR terbuka
        menyebut PHX-132, hubungkan ke Jira (dev info). Gagal/berbayar →
        Track B (narasi SHIP WITH RISKS 95), jangan memaksa.
14. [ ] Rovo chat → ReleaseReady → "Is v2.4 ready to ship?" (PHX, v2.4).
        Vonis wajib **DO NOT SHIP** dengan PHX-132 di tabel bukti.
        Payload action kosong? → cek bentuk `payload.inputs` (sudah ditangani
        di kode) lalu log tunnel.
15. [ ] "Draft the release notes" (spaceKey seed) → halaman Confluence lahir.
        "Create the fix checklist" → Task berlabel `releaseready` lahir.
        Ulangi sekali: tidak boleh duplikat (idempotensi sudah di kode).
16. [ ] Fix beat: PHX-132 → Done, PR di-merge (Track A), tanya lagi →
        **SHIP 100** (Track A) / **SHIP WITH RISKS 95** (Track B).

## 09:00–10:00 — Installation link + uji situs segar
17. [ ] Forge distribution: buat **installation link** (sharing) untuk juri.
18. [ ] Uji install dari link itu (situs kedua gratis bila bisa; minimal
        uninstall → install ulang via link) + jalankan judge setup persis
        teks DEVPOST-DRAFT. Langkah yang gagal = perbaiki teks/kode menit itu.

## Sesudahnya (20–22 Des)
19. [ ] Rekam demo persis DEMO-VIDEO-SCRIPT.md (target 4:15, keras <5:00;
        3 menit pertama memuat vonis + bukti — juri boleh berhenti di 5:00,
        sebagian ringkasan menyebut 3:00, jadi depan harus sudah menang).
20. [ ] Upload YouTube **public** (akun Anatha), judul + caption dari script.
21. [ ] Devpost: paste DEVPOST-DRAFT, isi installation link + video,
        kategori Apps for Software Teams, bonus Rovo + MCP, submit ≤22 Des
        20:00 WIB. Simpan receipt/screenshot submisi.
22. [ ] Sesudah submit: jangan deploy perubahan yang merusak install juri;
        perbaikan hanya bila install link tetap hidup, lalu uji ulang langkah 18.

## Fallback bernama
- Rovo tidak hidup di trial → cek admin Rovo di situs; bila tetap mati,
  app tetap Forge+Jira/Confluence (kategori sah), bonus Rovo gugur jujur,
  demo memakai action lewat... tidak ada UI cadangan: prioritas perbaiki Rovo
  sebelum 21 Des 07:00, eskalasi ke Anatha dengan screenshot persis.
- Dev-status API kosong → gate dev WARN jujur (bukan crash); Track B.
- Scope Confluence ditolak → ikuti saran `forge lint`, deploy ulang, catat.
- Video gagal upload → upload ulang lebih awal; jangan submit tanpa video
  public <5:00 (syarat keras).
