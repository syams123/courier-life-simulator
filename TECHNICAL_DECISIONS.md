# Keputusan teknis

| Keputusan | Alasan |
| --- | --- |
| React 19, Vite 7, TypeScript strict | Menyediakan shell SPA statis dan pemeriksaan kontrak saat pengembangan |
| Three.js, Fiber, Drei, React Three Rapier | Fiber merender adegan dengan instancing dan adaptor aset dari Drei. Rapier menangani collision |
| Zustand dan IndexedDB | Memisahkan sesi dan pengaturan dari IndexedDB serta mendukung migrasi data |
| PWA dengan precache saat build | Memungkinkan shell produksi dimuat offline setelah kunjungan pertama |
| Persetujuan melalui tombol untuk versi baru | Memberi pengguna kendali atas reload ketika service worker baru menunggu aktivasi |
| Cloudflare Pages | Mendistribusikan shell sebagai aset statis melalui HTTPS |

Tempatkan aturan permainan dalam domain masing-masing. Komposisi adegan dan adaptor input dapat menggunakan aturan domain melalui kontrak TypeScript. Simpan tipe Three.js, Rapier, React, dan IndexedDB di batas integrasi saat domain mulai berbagi data. Pertahankan preferensi perangkat terpisah dari save game.

`overrides.workbox-build.glob` membatasi versi Glob yang dipakai Workbox pada cabang yang telah mendapat perbaikan audit. Override hanya berlaku untuk Workbox. Verifikasi kembali kebutuhan override dan hasil precache ketika memperbarui Workbox.

## Fondasi gameplay Phase 1

| Keputusan | Implementasi |
| --- | --- |
| Controller kinematik pada langkah tetap 1/60 detik | Capsule dan character controller Rapier menangani gravitasi, penghalang, dan gerak menyusuri dinding. Motor memakai proxy capsule yang lebih lebar dengan akselerasi dan belok arcade. |
| Masukan terpadu | Keyboard dan pointer/touch menghasilkan sumbu gerak dan aksi melalui kanal input imperatif. HUD mengambil posisi dunia sekitar 11 kali per detik. |
| Sumber koordinat yang sama | Peta HUD, markah misi, dan model lingkungan membaca layout dunia yang sama. Kamera lacak memakai raycast terhadap penghalang. |
| State machine paket | Paket berganti lokasi dari depot, pemain, dan kendaraan hingga pelanggan. Posisi dan tahap menjadi prasyarat transaksi. Saldo dan XP berubah sekali pada transisi selesai. |
| Checkpoint tunggal | Database versi 2 menambah store profil dan mempertahankan pengaturan Phase 0. Payload profil berversi 1. Penulisan berurutan per sesi dan hanya dilakukan di posisi aman. Tab simultan berbagi satu slot lokal. |
| Aset prosedural dan adaptor GLB | Placeholder aktif tanpa unduhan model atau decoder. Model pengganti memakai kontrak orientasi dan nama klip yang terpisah dari collider serta misi. |
| Kualitas grafis | Low mematikan antialias dan bayangan. Medium memakai peta bayangan 1024 dan High memakai 2048. DPR maksimal 1,25 pada pointer kasar. Pepohonan dan marka jalan menggunakan instancing. |
| Bundel 3D terpisah | Menu memuat Three/Fiber dan WASM Rapier secara lazy. Workbox mencache distribusi dengan batas 3 MiB per berkas agar permainan dapat dibuka saat offline. |

## Phase 1.1 — Performa preview

Scene gameplay tetap diimpor saat Mulai Baru atau Lanjutkan. Rapier berada di chunk terpisah. Service worker memuat kedua chunk ke cache di latar agar permainan dapat dibuka pertama kali dari menu yang sudah siap offline. Aset prosedural tidak membutuhkan unduhan model.

| Chunk | Raw baseline → review | Gzip baseline → review | Brotli baseline → review |
| --- | ---: | ---: | ---: |
| Menu JS | 241.602 → 242.007 B | 76.583 → 76.737 B | 66.244 → 66.305 B |
| Scene gameplay | 1.012.328 → 1.012.352 B | 278.839 → 278.905 B | 229.627 → 229.709 B |
| Rapier | 2.237.128 → 2.237.128 B | 830.285 → 830.285 B | 615.480 → 615.480 B |

Ukuran diukur dari output produksi dengan Node zlib. Ukuran terkompresi merupakan hasil pengukuran lokal. Encoding HTTP Cloudflare baru dapat diperiksa ketika deployment tersedia. Peringatan ukuran Vite tetap terlihat. Versi Rapier dan target build dipertahankan untuk menjaga perilaku fisika.

Rendering masuk mode on-demand saat jeda. Geometri instanced untuk pohon, marka, dan kisi gudang membatasi draw calls aktif. Preset Low melewatkan render bayangan. Collider lingkungan tetap berupa bentuk primitif dan kueri tambahan hanya dijalankan saat mencoba turun dari motor. Perubahan versi Rapier atau pemisahan WASM memerlukan pengujian ulang PWA, cache, dan determinisme fisika.
