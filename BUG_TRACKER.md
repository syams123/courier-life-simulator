# Pelacak bug

| ID | Temuan | Lingkungan | Status |
| --- | --- | --- | --- |
| MK-001 | Service worker belum mengendalikan halaman pada kunjungan pertama | Phase 0, Chromium | Diperbaiki dengan `clientsClaim`. Tes regresi offline tetap dijalankan. |
| MK-002 | Workbox menolak bundel 3D Phase 1 karena melewati batas default 2 MiB | Build Vite produksi | Diperbaiki dengan pemisahan bundel Rapier dan batas precache 3 MiB. Dibuktikan dengan membuka 3D dan memuat save secara offline. |
| MK-003 | Tanda jeda tampil sebagai kotak pada font runner Linux | Chromium Linux | Diperbaiki dengan ikon CSS dua garis. Tombol tetap memiliki nama aksesibel Jeda. |

Belum ada cacat penghalang yang terkonfirmasi pada cakupan [QA_REPORT.md](QA_REPORT.md). Model wajah, perangkat fisik, dan pengukuran performa masih memerlukan validasi sesuai laporan.

| ID | Temuan Phase 1.1 | Status |
| --- | --- | --- |
| MK-004 | Titik turun dapat berada di sisi lain penghalang tipis jika hanya posisi akhir diperiksa | Diperbaiki menggunakan sapuan collider dari motor ke titik turun. |
| MK-005 | BBM berkurang ketika gas dan rem ditahan bersamaan | Diperbaiki. Tes unit memeriksa bahwa rem diprioritaskan dan BBM tetap. |
| MK-006 | Panel misi di tengah bawah menutupi sebagian motor dalam chase camera | Dipindah ke tepi layar. Layout landscape diuji dan ditangkap ulang. |
| MK-007 | Canvas tetap merender terus ketika permainan dijeda | Mode on-demand digunakan ketika jeda. |
