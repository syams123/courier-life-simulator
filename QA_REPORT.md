# Laporan QA

## Baseline Phase 0

Sebelum perubahan, commit `9e8f1fe` diverifikasi ulang pada Node.js 24.22.3 dan Chromium 156. Typecheck, lint, build, dua unit test, dan empat tes Playwright lulus. Pengujian mencakup shell Indonesia, preferensi IndexedDB, dan kunjungan offline.

## Phase 1 — Playable Foundation

Runner Linux menggunakan Node.js 24.22.3, npm 11.19.1, dan Chromium 156. Tes WebGL memakai SwiftShader. Pengujian seluler menggunakan emulasi Pixel 7. Pada putaran akhir, instalasi, typecheck, lint, dan build lulus. Vitest lulus 7 tes. Playwright lulus 7 skenario dan melewati 3 penugasan yang sengaja dibatasi ke profil input yang sesuai.

| Pemeriksaan | Cakupan |
| --- | --- |
| `npm ci` | Instalasi dari lockfile yang sama dengan Phase 0 |
| `npm run typecheck` dan `npm run lint` | TypeScript strict dan ESLint |
| `npm test` | Tujuh unit test meliputi aturan tahapan, lokasi, paket, reward tunggal, batas turun motor, kontrol, migrasi, dan save/load |
| `npm run build` | Build produksi dan precache PWA. Vite memperingatkan ukuran bundel 3D dan Rapier. Bundel menu dimuat terpisah dari scene sekitar 1,01 MB dan Rapier sekitar 2,24 MB sebelum kompresi. |
| Playwright desktop | Berlari sampai tertahan dinding, mengambil dan memuat paket, menaiki motor, menolak turun ketika bergerak, mengerem, parkir, serah terima, Rp25.000 dan 40 XP, pemuatan ulang checkpoint offline, dan konfirmasi Mulai Baru |
| Playwright Pixel 7 | Alur pengiriman lengkap lewat joystick dan tombol sentuh. Minimap, jeda, dan interaksi terlihat setelah beralih ke viewport landscape. |
| Playwright WebGL | Memicu kehilangan konteks di Chromium desktop, memeriksa jeda, memulihkan konteks, lalu berinteraksi kembali |
| Smoke render Low, Medium, High | Low pada Playwright. High membuka 3D desktop dan Medium membuka 3D emulasi Pixel 7 dengan DPR sekitar 1,25 tanpa exception halaman. |
| Regresi Phase 0 | Menu, preferensi setelah reload, dan shell offline di Chromium desktop dan Pixel 7 |

### Belum diverifikasi

- Safari dan perangkat Android atau iOS fisik, termasuk notch perangkat, instalasi PWA, pembaruan antarversi, dan performa GPU.
- Pengujian per-frame atau target FPS. Profil SwiftShader menguji perilaku.
- Deployment Cloudflare Pages, substitusi GLB dengan wajah pemilik, dan kecocokan terhadap master branding atau UI/UX yang tidak tersedia di workspace.

## Phase 1.1 — Review

- Diff Phase 1 terhadap `main` ditinjau, termasuk cleanup event listener, controller Rapier, tekstur, lifecycle canvas, input, collision, save dan reward.
- Typecheck, ESLint, dan build produksi lulus. Vitest lulus 7 tes. Playwright lulus 7 skenario dengan 3 penugasan sengaja dilewati sesuai profil input. Playwright memakai Chromium dan SwiftShader.
- Misi lulus melalui keyboard dan sentuh. Pengujian mencakup collider dinding gudang, validasi turun saat bergerak, checkpoint offline, reward tunggal, dan pemulihan konteks WebGL.
- Emulasi landscape Pixel 7 dan viewport ringkas 568 × 320 memeriksa batas panel dan kontrol. Delapan screenshot berasal dari aksi nyata di build produksi.
- Smoke test tiga siklus masuk, jeda, dan keluar mencatat nol draw call dalam setiap jendela 750 ms setelah jeda stabil serta nol canvas tertinggal setelah kembali ke menu. Ini pemeriksaan lifecycle. Heap dan GPU memory belum diprofilkan.
- Satu slot save masih dibagi antartab. Safari, perangkat fisik, FPS perangkat, aset GLB pemilik, dan deployment Cloudflare masih belum diverifikasi.

[Bukti screenshot](docs/screenshots/README.md) · [Panduan visual](docs/design/README.md) · [Pengaturan preview Pages](docs/PLAYABLE_PREVIEW.md)
