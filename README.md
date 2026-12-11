# Website Tim Manguyung Maratua 2027

Website tim KKN-PPM UGM Manguyung Maratua 2027: profil Maratua, program kerja dan progresnya, serta jurnal/galeri kegiatan. Dikelola tim lewat panel admin (headless CMS) dan diwariskan ke tim berikutnya.

## Status

| Fase | Dokumen | Status |
|---|---|---|
| 0. Setup | README | selesai |
| 1. Discovery | [docs/00-PELAJARAN.md](docs/00-PELAJARAN.md) | selesai |
| 2. PRD | [docs/PRD.md](docs/PRD.md) | selesai |
| 3. Design system | [docs/DESIGN.md](docs/DESIGN.md), [design/tokens.css](design/tokens.css), [design/tokens-preview.html](design/tokens-preview.html) | selesai |
| 4. UI/UX (pen.dev) | [design/manguyung.pen](design/manguyung.pen), [docs/catatan-landing.md](docs/catatan-landing.md) | selesai (transisi 6 ke 7 di storyboard menyusul) |
| 5. Tech spec | [docs/TECH-SPEC.md](docs/TECH-SPEC.md), [docs/CONTRIBUTING.md](docs/CONTRIBUTING.md) | review |
| 6. Development | [docs/DEV-PLAN.md](docs/DEV-PLAN.md), [web/](web/) | 6.0 fondasi selesai di branch, menunggu env Vercel/Neon |
| 7. Konten, launch, handover | docs/CONTENT-GUIDE.md, docs/HANDOVER.md | belum |

## Cara kerja

Setiap fase: plan singkat, diskusi, dokumen, disetujui, baru lanjut. Setiap dokumen punya bagian **Keputusan** dan **Pertanyaan terbuka**.

## Struktur

```
docs/     dokumen perencanaan
design/   file Pencil (.pen) dan export
web/      aplikasi Next.js (mulai Fase 6)
```
