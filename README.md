# MasKurir: Life Simulator 3D

**MasKurir Express** · Dari Antar Paket, Jadi Bos Ekspedisi.

MasKurir adalah proyek simulator kehidupan kurir dan bisnis ekspedisi berbahasa Indonesia. Phase 1 menambahkan satu rute pengiriman yang dapat dimainkan. Mulai dari gudang MasKurir Express, ambil paket, kendarai motor ke Graha Kenanga, dan serahkan paket kepada pelanggan.

## Menjalankan proyek

Gunakan Node.js dari `.nvmrc` dan npm. Jalankan perintah dari root checkout.

```bash
nvm use
npm ci
npm run dev
```

Untuk memeriksa output PWA, jalankan `npm run build` lalu `npm run preview`. Service worker tersedia pada build produksi di HTTPS atau localhost. Buka aplikasi sekali saat online dan tunggu service worker aktif agar permainan dan menu dapat dibuka kembali saat offline. Gunakan browser dengan WebGL 2. Progres dan pengaturan disimpan di IndexedDB per origin dan profil browser.

## Cara bermain

| Aksi | Desktop | Seluler |
| --- | --- | --- |
| Jalan atau berlari | WASD dan tahan Shift | Joystick dan tahan Lari |
| Putar kamera | Seret pada dunia 3D dengan mouse | Seret pada dunia 3D dengan jari |
| Interaksi, naik, atau turun | E | Interaksi |
| Gas dan rem motor | W dan S | Tahan Gas atau Rem |
| Belok saat mengendarai motor | A dan D | Joystick mendatar |
| Ubah jarak kamera motor | C | Kamera |
| Jeda | Escape atau tombol jeda | Tombol jeda |

Ikuti petunjuk misi di HUD. Motor harus melambat hingga kecepatan aman sebelum kurir dapat turun. Checkpoint diperbarui saat tahapan misi berubah, saat turun dari motor, dan saat kembali ke menu dengan berjalan kaki. Lanjutkan membuka checkpoint terakhir. Mulai Baru meminta konfirmasi jika sudah ada progres.

Pilih Low, Medium, atau High dari menu sebelum masuk dunia. Low menonaktifkan bayangan dan antialiasing. Semua preset membatasi resolusi render pada perangkat seluler. Jika konteks WebGL terputus, permainan dijeda dan dapat dilanjutkan setelah dipulihkan.

## Pemeriksaan

```bash
npm run typecheck
npm run lint
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

Playwright menjalankan build yang sudah dibuat pada Chromium dengan profil desktop dan emulasi Pixel 7. Jika Chromium sudah tersedia, set `MASKURIR_CHROMIUM_PATH` ke lokasi biner yang kompatibel. Pada runner Linux tanpa GPU, tambahkan `MASKURIR_SOFTWARE_WEBGL=1` agar Playwright memakai SwiftShader.

## Struktur

| Lokasi | Isi |
| --- | --- |
| `src/app` | Menu, sesi gameplay, dan preferensi Zustand |
| `src/design` | Token warna dan gaya menu, HUD, serta kontrol sentuh |
| `src/platform/storage` | Migrasi IndexedDB, preferensi, dan checkpoint |
| `src/platform/pwa` | Pendaftaran service worker dan pembaruan PWA |
| `src/game` | Dunia prosedural, kontrol, avatar, motor, dan state machine pengiriman |
| `public/icons` | Ikon paket orisinal untuk shell dan PWA |
| `tests` | Unit Vitest dan pemeriksaan browser Playwright |

## Mengganti model karakter

Isi `protagonist` di `src/game/player/assets.ts` dengan URL model GLB yang disajikan dari origin game, serta nama klip `idle`, `walk`, `run`, dan `ride` jika tersedia. Gunakan satuan meter, pusat model di telapak kaki, dan arah depan lokal −Z. Gunakan GLB tanpa kompresi yang memerlukan decoder eksternal. Aset dalam distribusi harus mematuhi batas precache 3 MiB per berkas. Animasi dan bentuk fisika dikonfigurasi terpisah.

## Cloudflare Pages

Untuk integrasi Git, pilih branch produksi `main`, root repositori sebagai direktori kerja, perintah build `npm run build`, dan output `dist`. Gunakan `NODE_VERSION=24.22.3` pada pengaturan build. `wrangler.toml` mencatat direktori output Pages dan `public/_headers` mengatur cache aset. Build ini tidak memerlukan kredensial, variabel runtime, atau server aplikasi.

Target perangkat mencakup browser desktop dan seluler serta pemasangan melalui PWA. Lihat [QA_REPORT.md](QA_REPORT.md) untuk cakupan verifikasi.

Untuk pengaturan branch preview, dokumentasi visual, dan bukti gameplay Phase 1.1, lihat [playable preview](docs/PLAYABLE_PREVIEW.md), [panduan visual](docs/design/README.md), dan [screenshot QA](docs/screenshots/README.md).
