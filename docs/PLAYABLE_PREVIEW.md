# Playable preview Phase 1.1

## Cloudflare Pages

Repositori memiliki konfigurasi `wrangler.toml` dan aturan cache `public/_headers` yang ikut masuk ke `dist/`. Gunakan Git integration pada Cloudflare Pages dengan pengaturan berikut.

| Pengaturan | Nilai |
| --- | --- |
| Repositori | `syams123/courier-life-simulator` |
| Production branch | `main` |
| Preview branch control | Sertakan `feature/phase-1-playable-foundation` |
| Root | Root repositori |
| Build command | `npm run build` |
| Build output | `dist` |
| Build variable | `NODE_VERSION=24.22.3` |

Ambil URL preview dari detail deployment setelah Cloudflare menyelesaikan build. Buka URL aktual, verifikasi logo, Mulai Baru, dunia 3D, dan serah terima paket. DevTools Network dapat menampilkan `Content-Encoding` untuk permintaan JavaScript yang dikompresi oleh host. Cloudflare Pages memakai origin terpisah untuk preview, sehingga IndexedDB preview terpisah dari produksi.

## Smoke test build

Jalankan `npm ci`, `npm run build`, lalu `npm run preview -- --host 0.0.0.0 --port 4173 --strictPort`. Uji Mulai Baru, satu pengiriman, dan Lanjutkan. Server lokal sudah diuji melalui Playwright. Runtime review menyediakan portal SSH saja, sehingga URL HTTP interaktif untuk pengguna belum tersedia. Deployment Cloudflare belum diverifikasi.
