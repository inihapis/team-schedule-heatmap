# Heatmap Irisan Jadwal Tim

Aplikasi web ringan (single-file HTML) untuk memantau bentrok jadwal anggota tim, menemukan **Sweet Spot** waktu rapat terbaik, dan mengelola ketersediaan tim secara interaktif.

Semua perubahan data disimpan secara lokal di browser (`localStorage`), sehingga aman digunakan secara publik tanpa backend/database.

## Fitur Utama
- **Heatmap Ketersediaan Interaktif:** Visualisasi slot waktu per 30 menit dengan warna status (*Available*, *Tentatif*, *Sibuk*).
- **Pengaturan Rentang Waktu:** Atur jam mulai dan jam selesai heatmap secara dinamis (default `07:00 – 22:00`).
- **Jabatan Opsional & Sorting:** Tambah jabatan/role per anggota dan urutkan daftar berdasarkan Nama, Jabatan, Jam Kosong Terbanyak, atau Status di Jam Terpilih.
- **Import & Export CSV / JSON:** Upload jadwal dari file `.csv` (atau `.json`) dan unduh jadwal saat ini ke `.csv` untuk diedit di Excel/Google Sheets.
- **Shareable Short Link:** Bagikan jadwal lewat link pendek (`?id=...`) yang disimpan di Upstash Redis (dengan fallback `LZString` untuk penggunaan offline).
- **Mode Presentasi & Tema Gelap/Terang:** Tampilan bersih untuk kebutuhan rapat/screen-sharing (otomatis *fullscreen landscape* di mobile).

Lihat daftar fitur lengkapnya di [FEATURES.md](./FEATURES.md).

## Cara Menjalankan Secara Lokal
1. **Mode Statis (Cepat):** Buka `index.html` langsung di browser (klik dua kali). Fitur *Bagikan* akan menggunakan link terkompresi (`?d=...`).
2. **Mode Fullstack (Dengan Short Link API):**
   - Salin `.env.example` menjadi `.env.local` dan isi kredensial Upstash Redis dari Vercel.
   - Jalankan `npx vercel dev` di terminal, lalu buka `http://localhost:3000`.

## Format Template CSV & XLSX
Gunakan `template_jadwal_tim.csv` atau `template_jadwal_tim.xlsx` sebagai acuan. Panduan lengkap cara mengisi anggota yang **Free seharian** maupun **lebih dari 1 jadwal** tersedia di [PANDUAN_IMPORT.md](./PANDUAN_IMPORT.md).

## Deploy ke Vercel
1. Push repository ini ke GitHub (`.env.local` dan file pribadi otomatis diabaikan oleh `.gitignore`).
2. Buka [vercel.com](https://vercel.com) → **Add New... → Project** → pilih repository ini.
3. Hubungkan database **Upstash (Redis)** di tab **Storage** agar environment variables (`KV_REST_API_URL`, `KV_REST_API_TOKEN`, dll.) terisi otomatis, lalu klik **Deploy**.
