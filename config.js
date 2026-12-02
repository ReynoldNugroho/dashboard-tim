// ============================================================
//  PENGATURAN DASHBOARD — cukup ubah file ini saja
// ============================================================
window.DASHBOARD_CONFIG = {
  // Judul yang tampil di bagian atas dashboard
  judul: "Dashboard Pekerjaan Tim",

  // Link CSV dari Google Sheets (File > Bagikan > Publikasikan ke web > pilih CSV)
  // Contoh: "https://docs.google.com/spreadsheets/d/e/2PACX-xxxx/pub?gid=0&single=true&output=csv"
  // Kosongkan ("") untuk melihat data contoh.
  csvUrl: "https://docs.google.com/spreadsheets/d/e/2PACX-1vSVdgOhVhUyEtbhd837ntz3Bxfp7OCXR7s0ON_y-kSl6uUg2ZT99XzEpMbRm5O3wZanUsuL_XFNCsCW/pub?output=csv",

  // Link Google Sheets biasa (untuk tombol "Edit Data")
  // Contoh: "https://docs.google.com/spreadsheets/d/xxxx/edit"
  editUrl: "https://docs.google.com/spreadsheets/d/1WvueUvvwqLnE7unzxWIqvqFWuLkoApjLj3MuiDQI73M/edit",

  // Urutan kolom Kanban — harus sama dengan isi kolom "Status" di Sheets
  kolomStatus: ["To Do", "Proses", "Review", "Selesai"],

  // Daftar bagian — tampil sebagai tombol filter cepat di dashboard
  daftarBagian: ["CRM", "BRM", "RPR"],

  // Status yang dianggap "selesai" (tidak dihitung terlambat)
  statusSelesai: "Selesai",

  // Muat ulang data otomatis setiap N detik
  refreshDetik: 60,
};
