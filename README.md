# MasKurir: Life Simulator 3D

**MasKurir Express** · Dari Antar Paket, Jadi Bos Ekspedisi.

MasKurir adalah proyek simulator kehidupan kurir dan bisnis ekspedisi berbahasa Indonesia. Phase 0 menyediakan shell web mobile-first, preferensi lokal, dan fondasi PWA. Phase 1 akan menambahkan adegan 3D dan mekanisme yang bisa dimainkan.

## Menjalankan proyek

Gunakan Node.js dari `.nvmrc` dan npm. Jalankan perintah dari root checkout.

```bash
nvm use
npm ci
npm run dev
```

Untuk memeriksa output PWA, jalankan `npm run build` lalu `npm run preview`. Service worker tersedia pada build produksi di HTTPS atau localhost. Buka aplikasi sekali saat online dan tunggu service worker aktif agar shell dapat dibuka kembali saat offline. Preferensi disimpan per origin dan profil browser.

## Pemeriksaan

```bash
npm run typecheck
npm run lint
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

Playwright menjalankan build yang sudah dibuat pada Chromium dengan profil desktop dan emulasi Pixel 7. Jika Chromium sudah tersedia, set `MASKURIR_CHROMIUM_PATH` ke lokasi biner yang kompatibel.

## Struktur

| Lokasi | Isi |
| --- | --- |
| `src/app` | Shell React dan store preferensi Zustand |
| `src/design` | Token warna dan gaya antarmuka mobile-first |
| `src/platform/storage` | Adaptor IndexedDB dengan skema berversi |
| `src/platform/pwa` | Pendaftaran service worker dan pembaruan PWA |
| `src/game` | Direktori domain world, vehicles, warehouse, parcels, npcs, delivery, economy, career, company |
| `public/icons` | Ikon paket orisinal untuk shell dan PWA |
| `tests` | Unit Vitest dan pemeriksaan browser Playwright |

## Cloudflare Pages

Untuk integrasi Git, pilih branch produksi `main`, root repositori sebagai direktori kerja, perintah build `npm run build`, dan output `dist`. Gunakan `NODE_VERSION=24.22.3` pada pengaturan build. `wrangler.toml` mencatat direktori output Pages dan `public/_headers` mengatur cache aset. Build ini tidak memerlukan kredensial, variabel runtime, atau server aplikasi.

Target perangkat mencakup browser desktop dan seluler serta pemasangan melalui PWA. Lihat [QA_REPORT.md](QA_REPORT.md) untuk cakupan verifikasi.
