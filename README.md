# Heatmap Irisan Jadwal Tim

Aplikasi web ringan (single-file HTML) untuk memantau bentrok jadwal anggota tim, menemukan **Sweet Spot** waktu rapat terbaik, dan mengelola ketersediaan tim secara interaktif.

Semua perubahan data disimpan secara lokal di browser (`localStorage`), sehingga aman digunakan secara publik tanpa backend/database.

## Fitur Utama
- **Heatmap Ketersediaan Interaktif:** Visualisasi slot waktu per 30 menit dengan warna status (*Available*, *Tentatif*, *Sibuk*).
- **Pengaturan Rentang Waktu:** Atur jam mulai dan jam selesai heatmap secara dinamis (default `07:00 – 22:00`).
- **Jabatan Opsional & Sorting:** Tambah jabatan/role per anggota dan urutkan daftar berdasarkan Nama, Jabatan, Jam Kosong Terbanyak, atau Status di Jam Terpilih.
- **Import & Export CSV / JSON:** Upload jadwal dari file `.csv` (atau `.json`) dan unduh jadwal saat ini ke `.csv` untuk diedit di Excel/Google Sheets.
- **Mode Presentasi & Tema Gelap/Terang:** Tampilan bersih untuk kebutuhan rapat/screen-sharing.

Lihat daftar fitur lengkapnya di [FEATURES.md](./FEATURES.md).

## Cara Menjalankan Secara Lokal
1. Buka file `index.html` langsung di browser (klik dua kali).
2. Untuk mencoba data contoh, gunakan data bawaan atau import `template_jadwal_tim.csv`.

## Format Template CSV
Gunakan `template_jadwal_tim.csv` atau `template_jadwal_tim.xlsx` sebagai acuan. Struktur kolom:
- `name` *(wajib)*: Nama anggota. Jika memiliki lebih dari satu slot waktu, tulis baris baru dengan `name` yang sama.
- `role` *(opsional)*: Jabatan atau divisi anggota.
- `reason` *(opsional)*: Alasan/kegiatan (misal: `Kelas`, `Meeting`, `Shift Kerja`).
- `start` *(wajib)*: Jam mulai format `HH:MM` (contoh: `09:00`).
- `end` *(wajib)*: Jam selesai format `HH:MM` (contoh: `11:30`).
- `status` *(opsional)*: `busy` (default) atau `tentative`.

## Deploy ke Vercel
1. Push repository ini ke GitHub (pastikan hanya `index.html`, `template_jadwal_tim.csv`, `template_jadwal_tim.xlsx`, `README.md`, dan `FEATURES.md` yang di-push).
2. Buka [vercel.com](https://vercel.com) → **Add New... → Project** → pilih repository ini → klik **Deploy**.
3. Atau jalankan langsung dari terminal:
   ```bash
   npx vercel --prod
   ```
