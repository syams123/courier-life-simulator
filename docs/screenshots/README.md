# Screenshot QA Phase 1.1

Tangkapan layar berasal dari build produksi yang dimainkan di Chromium melalui Playwright. Pengambilan splash menahan satu permintaan chunk asli lewat rute jaringan Playwright agar layar saat menunggu dapat tertangkap. Kode produksi tidak memakai penunda. Gambar mobile menggunakan emulasi Pixel 7 landscape. Karakter dan kendaraan menggunakan model prosedural.

| Tahap | Bukti |
| --- | --- |
| Splash saat modul belum diterima | [01-splash.png](01-splash.png) |
| Menu utama | [02-main-menu.png](02-main-menu.png) |
| Gudang MasKurir Express | [03-gudang.png](03-gudang.png) |
| Karakter berjalan | [04-berjalan.png](04-berjalan.png) |
| Berkendara | [05-berkendara.png](05-berkendara.png) |
| HUD landscape dengan motor dan kontrol sentuh | [06-hud-landscape.png](06-hud-landscape.png) |
| Interaksi pelanggan | [07-pelanggan.png](07-pelanggan.png) |
| Misi selesai dan imbalan | [08-reward.png](08-reward.png) |

Untuk mengulang pada runner Linux dengan Chromium sistem, jalankan `npm run build`, lalu `MASKURIR_SCREENSHOTS=docs/screenshots MASKURIR_CHROMIUM_PATH=/usr/bin/chromium MASKURIR_SOFTWARE_WEBGL=1 npm run test:e2e -- delivery.spec.ts`.
