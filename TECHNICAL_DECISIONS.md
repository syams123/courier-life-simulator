# Keputusan teknis

| Keputusan | Alasan |
| --- | --- |
| React 19, Vite 7, TypeScript strict | Menyediakan shell SPA statis dan pemeriksaan kontrak saat pengembangan |
| Three.js, Fiber, Drei, React Three Rapier | Menyiapkan integrasi render dan fisika saat adegan Phase 1 tersedia |
| Zustand dan IndexedDB | Memisahkan status UI dari penyimpanan preferensi asinkron dan menyediakan titik migrasi skema |
| PWA dengan precache saat build | Memungkinkan shell produksi dimuat offline setelah kunjungan pertama |
| Persetujuan melalui tombol untuk versi baru | Memberi pengguna kendali atas reload ketika service worker baru menunggu aktivasi |
| Cloudflare Pages | Mendistribusikan shell sebagai aset statis melalui HTTPS |

Tempatkan aturan permainan dalam domain masing-masing. Komposisi adegan dan adaptor input dapat menggunakan aturan domain melalui kontrak TypeScript. Simpan tipe Three.js, Rapier, React, dan IndexedDB di batas integrasi saat domain mulai berbagi data. Pertahankan preferensi perangkat terpisah dari save game.

`overrides.workbox-build.glob` membatasi versi Glob yang dipakai Workbox pada cabang yang telah mendapat perbaikan audit. Override hanya berlaku untuk Workbox. Verifikasi kembali kebutuhan override dan hasil precache ketika memperbarui Workbox.
