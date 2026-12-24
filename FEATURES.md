# Daftar Fitur — Heatmap Irisan Jadwal Tim

## 1. Visualisasi Heatmap & KPI
- **Matriks Slot 30 Menit:** Menampilkan ketersediaan setiap anggota pada rentang jam yang dipilih, lengkap dengan indikator **Jam Tidak Bisa (merah) / Jam Bisa (hijau)** per anggota.
- **Ringkasan KPI:** Menampilkan jumlah anggota, waktu terbaik (*Sweet Spot*), dan waktu paling padat (*Worst Time*).
- **Detail Slot Interaktif:** Klik kolom jam mana saja untuk melihat daftar anggota yang *Available*, *Tentatif*, dan *Sibuk* beserta alasannya.
- **Mode Tentatif:** Opsi untuk menghitung status *Tentatif* sebagai *Available* dalam perhitungan KPI dan heatmap.
- **Floating Tooltip:** Arahkan kursor ke sel mana saja untuk melihat ringkasan status dan alasan tanpa harus mengklik.

## 2. Manajemen Anggota & Jadwal
- **Tambah, Edit, dan Hapus Anggota:** Kelola nama, jabatan (opsional), alasan/kegiatan, dan banyak slot waktu sekaligus untuk setiap anggota.
- **Penyimpanan Lokal (`localStorage`):** Setiap browser menyimpan sesi datanya masing-masing tanpa mengganggu pengguna lain.
- **Kosongkan & Reset:** Hapus semua data untuk mulai dari nol, atau reset kembali ke data contoh awal.

## 3. Pengaturan Tampilan & Pengurutan
- **Rentang Jam Dinamis:** Ubah jam mulai dan jam selesai heatmap (`00:00 – 23:00`) langsung dari header.
- **Sorting Anggota:**
  - *Urutan Asli*
  - *Nama (A–Z)*
  - *Jabatan (A–Z)*
  - *Jam Kosong Terbanyak*
  - *Status di Jam Terpilih* (Available → Tentatif → Sibuk)
- **Dark / Light Mode:** Dukungan tema gelap dan terang yang tersimpan otomatis.
- **Mode Presentasi:** Menyembunyikan tombol-tombol edit agar tampilan lebih bersih saat dibagikan di layar rapat.

## 4. Import & Export Data
- **Import CSV / JSON:** Mendukung pemisah koma (`,`) maupun titik koma (`;`) dari Excel/Google Sheets.
- **Export CSV:** Mengunduh jadwal aktif menjadi file `jadwal-tim.csv`.
- **Template Siap Pakai:** Tersedia `template_jadwal_tim.csv` dan `template_jadwal_tim.xlsx`.
