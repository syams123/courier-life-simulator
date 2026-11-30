# Status pengembangan

## Phase 0

- Shell Indonesia, token visual MasKurir, dan ikon paket orisinal.
- Preferensi pengurangan gerak tersimpan di IndexedDB melalui store Zustand.
- Manifest, service worker, dukungan offline untuk shell, dan konfigurasi Cloudflare Pages.
- Three.js, React Three Fiber, Drei, dan React Three Rapier tersedia sebagai dependensi fondasi.
- Domain gameplay memiliki direktori dan batas tanggung jawab terdokumentasi.

## Phase 1 — Playable Foundation

- Menu memuat 3D dan Rapier saat pemain memilih Mulai Baru atau Lanjutkan. Pengaturan, kredit, dan dukungan PWA Phase 0 tetap tersedia.
- Graha Kenanga mencakup gudang, parkir motor, jaringan jalan, rumah pelanggan, dan perlengkapan jalan yang dibuat secara prosedural.
- Kurir dan motor dapat dikendalikan melalui keyboard, mouse, atau layar sentuh. HUD menunjukkan peta, tujuan, paket, saldo, XP, dan status motor.
- Misi pertama membawa satu paket dari supervisor ke pelanggan dan memberi Rp25.000 serta 40 XP sekali per profil. Progres pulih melalui checkpoint IndexedDB.
- Model wajah pemilik, rig produksi, dan penyesuaian ke dokumen visual menunggu aset acuan. Avatar prosedural aktif dan adaptor GLB tersedia.
- Pengujian dan cakupan perangkat tercatat di [QA_REPORT.md](QA_REPORT.md). Ekonomi, karier, dan manajemen perusahaan di luar misi pertama masih dalam pengembangan.

## Phase 1.1 — Review dan playable preview

Gameplay pengiriman siap direview melalui build produksi. Screenshot, dokumentasi visual, dan konfigurasi preview Pages tersedia di [docs](docs/PLAYABLE_PREVIEW.md). Model karakter final dan verifikasi perangkat fisik masih terbuka.
