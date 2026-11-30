# Pelacak bug

| ID | Temuan | Lingkungan | Status |
| --- | --- | --- | --- |
| MK-001 | Service worker belum mengendalikan halaman pada kunjungan pertama | Phase 0, Chromium | Diperbaiki dengan `clientsClaim`. Tes regresi offline tetap dijalankan. |
| MK-002 | Workbox menolak bundel 3D Phase 1 karena melewati batas default 2 MiB | Build Vite produksi | Diperbaiki dengan pemisahan bundel Rapier dan batas precache 3 MiB. Dibuktikan dengan membuka 3D dan memuat save secara offline. |
| MK-003 | Tanda jeda tampil sebagai kotak pada font runner Linux | Chromium Linux | Diperbaiki dengan ikon CSS dua garis. Tombol tetap memiliki nama aksesibel Jeda. |

Belum ada cacat penghalang yang terkonfirmasi pada cakupan [QA_REPORT.md](QA_REPORT.md). Model wajah, perangkat fisik, dan pengukuran performa masih memerlukan validasi sesuai laporan.
