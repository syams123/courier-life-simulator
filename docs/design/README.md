# Panduan visual MasKurir

## Status referensi

Master branding, master UI/UX, dan gambar karakter tidak tersedia dalam lampiran atau workspace saat review Phase 1.1. Panduan ini mencatat identitas tertulis yang disetujui dan keputusan visual sementara yang terlihat di build. Kesesuaian terhadap gambar resmi masih menunggu gambar tersebut.

## Branding dan tipografi

Nama produk **MasKurir: Life Simulator 3D**, brand **MasKurir Express**, dan tagline **Dari Antar Paket, Jadi Bos Ekspedisi.** Logo paket asli proyek dipakai pada header, splash, dan ikon PWA.

| Peran | Warna |
| --- | --- |
| Aksi utama, sasaran, dan aksen | Oranye `#FF9E19` |
| Latar peramban dan panel gelap | Hitam `#141414` |
| Teks utama | Putih `#FFFFFF` |
| Aksi sekunder | Abu-abu `#343A40` |

Gunakan font sistem dengan judul tebal, label aksi ringkas, dan fokus keyboard yang terlihat. Aksi utama berwarna oranye dengan teks gelap. Aksi sekunder memakai latar abu-abu dengan garis tepi. Menu bergerak dari satu kolom ke dua panel ketika ruang cukup.

## Splash dan UI

Splash menampilkan logo, fase pemuatan yang sedang berjalan, dan Batal. Indikator menunggu modul, lalu kesiapan adegan dan fisika. Jika loader melaporkan aset, indikator memakai progresnya. Tombol Mulai Baru meminta konfirmasi saat akan mengganti profil. Lanjutkan tersedia setelah checkpoint berhasil dibaca. Pengaturan grafis, pengurangan gerak, dan kredit berada di menu.

## HUD dan kontrol

Minimap dan jarak pelanggan di kiri atas. Saldo, XP, paket, dan jeda di kanan atas. Panel misi di kiri bawah pada desktop dan di bawah minimap pada ponsel, dengan imbalan tampil setelah serah terima. Pada ponsel landscape, panel misi menyempit dan berada di atas joystick. Speedometer dan BBM tampil saat berkendara. Margin memakai safe area, ukuran tombol sentuh minimal 44 piksel CSS, dan jalur tengah kamera disisakan untuk pemain dan jalan.

## Karakter, kendaraan, dan lingkungan

- Avatar kurir memakai jaket oranye dan siluet prosedural. Supervisor dan pelanggan dibedakan lewat warna pakaian. Simpan foto referensi pribadi di luar Git. Pengganti publik memerlukan model GLB yang disetujui, atribusi bila diperlukan, dan verifikasi pemilik. Adaptor GLB mendukung klip idle, walk, run, dan ride.
- Motor matic memakai bodi oranye dan boks ekspedisi. Model sementara memakai rig dan collider sederhana untuk pengendalian arcade.
- Gudang, Graha Kenanga, rumah fiktif, pohon, marka, lampu, dan pagar memakai geometri serta tekstur prosedural. Desain saat ini mengarah ke distrik permukiman Jawa Timur. Material dan model produksi menunggu referensi yang tersedia.

[Lihat tangkapan layar aktual build](../screenshots/README.md)
