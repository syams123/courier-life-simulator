# Laporan QA Phase 0

Pengujian dilakukan pada mesin cloud Linux dengan Node.js 24.22.3, npm 11.19.1, dan Chromium 156.

| Pemeriksaan | Hasil |
| --- | --- |
| `npm ci` | Berhasil dari lockfile |
| `npm run dev` | Halaman dan entry React dilayani oleh Vite |
| `npm run typecheck` | Lulus dengan TypeScript strict |
| `npm run lint` | Lulus |
| `npm test` | 2 lulus. Nilai default dan persistensi melintasi pembukaan ulang database |
| `npm run build` | Lulus. Menghasilkan halaman, bundel, manifest, service worker, serta lisensi |
| `npm run test:e2e` | 4 skenario lulus dalam 5 pengulangan, total 20 eksekusi. Chromium desktop dan emulasi Pixel 7 memeriksa shell, penyimpanan setelah reload, dan akses offline |
| `npm audit` | 0 kerentanan dilaporkan pada audit lockfile saat pengujian |

Pemeriksaan offline awal menemukan service worker belum mengambil kendali pada kunjungan pertama. Build akhir mengaktifkan `clientsClaim` dan skenario offline lulus ulang pada kedua profil. Pengujian juga menunggu perubahan checkbox setelah penyimpanan asinkron selesai.

Instalasi PWA pada perangkat fisik Android dan iOS, Safari, alur pembaruan antarversi, deployment di Cloudflare, serta rendering dan fisika 3D belum diuji. Profil Pixel 7 adalah emulasi browser desktop.
