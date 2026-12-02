# Panduan Setup Dashboard Kanban (100% Gratis)

> **Dashboard online:** https://reynoldnugroho.github.io/dashboard-tim/
> **Kode sumber:** https://github.com/ReynoldNugroho/dashboard-tim
> Untuk mengubah `config.js` nanti: buka repository di atas → klik `config.js` → ikon pensil (Edit) → **Commit changes**. Dashboard diperbarui otomatis dalam ±1 menit.

Cara kerjanya:
- **Google Sheets** = tempat Anda & rekan mengisi/mengubah data tugas.
- **GitHub Pages** = website dashboard gratis yang membaca Sheets secara otomatis.

Rekan cukup mengedit Sheets; dashboard ikut berubah (jeda ±1–5 menit dari Google).

---

## Dropdown otomatis di Google Sheets (disarankan)

File [`setup-google-sheets.gs`](setup-google-sheets.gs) menyiapkan Sheets dalam sekali jalan: kolom **Bagian** (CRM/BRM/RPR), dropdown **Bagian, PIC, Status, Prioritas**, kalender untuk **Deadline**, warna status, dan sheet **Pilihan** untuk mengubah daftar isian.

1. Buka Google Sheets → **Ekstensi → Apps Script**.
2. Hapus isi editor → tempel seluruh isi `setup-google-sheets.gs` → klik **Simpan** (ikon disket).
3. Pastikan fungsi terpilih **siapkanDashboard** → klik **▶ Jalankan**.
4. Saat muncul *Otorisasi diperlukan*: **Tinjau izin** → pilih akun Anda → **Lanjutan** → **Buka (tidak aman)** → **Izinkan**. (Ini script milik Anda sendiri, hanya bekerja di spreadsheet ini.)
5. Kembali ke Sheets — muncul notifikasi *"Dashboard siap ✔"* dan menu baru **Dashboard**.

Menambah anggota/bagian baru: isi di sheet **Pilihan** (kolom D untuk nama PIC, kolom A untuk bagian).

---

## Langkah 1 — Siapkan Google Sheets

1. Buka https://sheets.new (membuat spreadsheet baru).
2. **File → Impor → Upload** → pilih `template-data.csv` → *Ganti spreadsheet*.
3. Baris pertama (judul kolom) **jangan diubah namanya**:
   `Tugas | PIC | Status | Prioritas | Deadline | Catatan`
4. (Disarankan) Buat dropdown agar isian konsisten:
   - Pilih kolom **C (Status)** → **Data → Validasi data** → *Dropdown* → isi: `To Do`, `Proses`, `Review`, `Selesai`.
   - Pilih kolom **D (Prioritas)** → dropdown: `Tinggi`, `Sedang`, `Rendah`.
   - Pilih kolom **E (Deadline)** → *Validasi data* → *Tanggal valid* (muncul kalender saat diklik).
5. **Bagikan ke rekan**: tombol **Bagikan** → masukkan email rekan → peran **Editor**.

## Langkah 2 — Publikasikan data sebagai CSV

1. **File → Bagikan → Publikasikan ke web**.
2. Pilih sheet (mis. `Sheet1`) dan format **Nilai yang dipisahkan koma (.csv)** → **Publikasikan**.
3. Salin link yang muncul (berakhiran `output=csv`).

> Link ini hanya bisa **dibaca**, tidak bisa dipakai untuk mengedit. Siapa pun yang punya link bisa melihat isinya, jadi jangan simpan data rahasia di sheet ini.

## Langkah 3 — Isi `config.js`

Buka `config.js` dengan Notepad, lalu isi:

```js
csvUrl: "https://docs.google.com/spreadsheets/d/e/2PACX-.../pub?gid=0&single=true&output=csv",
editUrl: "https://docs.google.com/spreadsheets/d/xxxx/edit",
```

Coba buka `index.html` di browser — data dari Sheets Anda seharusnya sudah tampil.

## Langkah 4 — Online-kan di GitHub Pages (gratis)

1. Buat akun di https://github.com (gratis).
2. Klik **+ → New repository** → nama mis. `dashboard-tim` → **Public** → **Create repository**.
3. Klik **uploading an existing file** → seret `index.html` dan `config.js` → **Commit changes**.
4. Buka **Settings → Pages** → *Source*: **Deploy from a branch** → Branch **main**, folder **/(root)** → **Save**.
5. Tunggu 1–2 menit. Dashboard tersedia di:
   `https://NAMA-AKUN-ANDA.github.io/dashboard-tim/`

Bagikan link itu ke rekan. Mereka membuka dashboard di link tersebut, dan mengupdate pekerjaan lewat tombol **✎ Edit Data** (Google Sheets).

---

## Pemakaian sehari-hari

| Ingin… | Caranya |
|---|---|
| Menambah tugas | Tambah baris baru di Sheets |
| Memindah kartu ke kolom lain | Ubah isi kolom **Status** |
| Menandai selesai | Ubah Status menjadi `Selesai` |
| Menghapus tugas | Hapus barisnya |
| Menambah kolom Kanban (mis. `Ditunda`) | Tambahkan di `kolomStatus` pada `config.js`, lalu upload ulang ke GitHub |

Fitur dashboard:
- **3 tampilan**: Kanban, Tabel (bisa diurutkan dengan klik judul kolom), dan Per Orang (beban kerja & progres tiap anggota).
- **Ringkasan**: total, berjalan, selesai (dengan % progres), terlambat, dan jatuh tempo ≤ 3 hari. Klik kartu *Terlambat* / *Jatuh tempo* untuk memfilter.
- **Pencarian & filter** per orang dan prioritas.
- **Klik tugas** untuk melihat detail dan langsung membuka barisnya di Google Sheets.
- **Mode terang/gelap**, tampilan rapi di HP, tombol **?** berisi panduan singkat untuk rekan.
- Data dimuat ulang otomatis tiap 60 detik dan saat tab dibuka kembali.

## Jika ada masalah

- **"Gagal memuat data"** → pastikan link di `csvUrl` adalah link *Publikasikan ke web* format CSV, bukan link edit biasa.
- **Perubahan belum muncul** → Google memperbarui CSV terbitan setiap beberapa menit; tunggu sebentar lalu klik **⟳ Muat ulang**.
- **Tanggal salah terbaca** → tulis deadline dengan format `2026-12-05` atau `05/12/2026` (hari/bulan/tahun).
