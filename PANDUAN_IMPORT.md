# Panduan Penulisan File Import (CSV & XLSX)

Aplikasi mendukung import jadwal dari file **`.csv`**, **`.xlsx` / `.xls`**, dan **`.json`** melalui menu **Data → Import CSV / XLSX / JSON**.

## Struktur Kolom
Baris pertama (header) wajib menggunakan nama kolom berikut:

| Kolom | Wajib? | Keterangan | Contoh |
| :--- | :---: | :--- | :--- |
| `name` | **Ya** | Nama anggota tim | `Raka` |
| `role` | Tidak | Jabatan / divisi | `PM`, `UI/UX` |
| `reason` | Tidak | Alasan / kegiatan | `Meeting Klien` |
| `start` | **Ya*** | Jam mulai (`HH:MM`) | `09:00` |
| `end` | **Ya*** | Jam selesai (`HH:MM`) | `11:30` |
| `status` | Tidak | `busy` (default) atau `tentative` | `busy` |

*\*Kolom `start` dan `end` wajib ada di header, tetapi **boleh dikosongkan** isinya jika anggota tersebut **Free seharian**.*

---

## Aturan Khusus

### 1. Memasukkan Anggota yang **Free Seharian**
Cukup tulis nama anggota (dan `role` / `reason` jika perlu), lalu **kosongkan** kolom `start` dan `end`:

```csv
name,role,reason,start,end,status
Budi,Frontend,Free seharian,,,
```

### 2. Memasukkan **Lebih dari 1 Jadwal** untuk Nama yang Sama
Tulis **baris baru** dengan `name` yang sama persis (tidak sensitif huruf besar/kecil). Sistem akan otomatis menggabungkan semua slot tersebut ke **1 orang yang sama** tanpa menambah jumlah anggota:

```csv
name,role,reason,start,end,status
Raka,PM,Meeting Klien,09:00,11:30,busy
Raka,PM,Review Desain,14:00,15:30,busy
```

### 3. Menandai Jadwal **Tentatif / Mengambang**
Isi kolom `status` dengan `tentative`:

```csv
name,role,reason,start,end,status
Dewi,Frontend,Menunggu konfirmasi,13:00,17:00,tentative
```

---

## File Template
Anda bisa langsung menyalin atau mengedit salah satu template berikut:
- `template_jadwal_tim.xlsx` (untuk Excel / Google Sheets)
- `template_jadwal_tim.csv` (format CSV ringan)
