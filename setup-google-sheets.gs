/**
 * ============================================================
 *  SETUP GOOGLE SHEETS UNTUK DASHBOARD PEKERJAAN TIM
 * ============================================================
 *  Cara pakai (sekali saja):
 *  1. Di Google Sheets: Ekstensi → Apps Script
 *  2. Hapus isi editor, tempel seluruh kode ini, klik Simpan (ikon disket)
 *  3. Pilih fungsi "siapkanDashboard" lalu klik ▶ Jalankan
 *  4. Izinkan akses saat diminta (akun Anda sendiri)
 *
 *  Yang dilakukan:
 *  - Menambah kolom "Bagian" (CRM / BRM / RPR) bila belum ada
 *  - Membuat sheet "Pilihan" berisi daftar isian (bisa Anda ubah nanti)
 *  - Dropdown untuk Bagian, PIC, Status, Prioritas + kalender untuk Deadline
 *  - Merapikan isian lama (mis. "urgent" → "Tinggi", "selesai" → "Selesai")
 *  - Warna otomatis untuk Status & Prioritas, baris judul dikunci
 *  - Menambah menu "Dashboard" di Google Sheets
 * ============================================================
 */

const PILIHAN_AWAL = {
  Bagian: ["CRM", "BRM", "RPR"],
  Status: ["To Do", "Proses", "Review", "Selesai"],
  Prioritas: ["Tinggi", "Sedang", "Rendah"],
};

const SINONIM = {
  Status: {
    "todo": "To Do", "to do": "To Do", "to-do": "To Do", "belum": "To Do", "belum mulai": "To Do", "rencana": "To Do",
    "proses": "Proses", "progress": "Proses", "on progress": "Proses", "in progress": "Proses", "dikerjakan": "Proses", "berjalan": "Proses",
    "review": "Review", "cek": "Review", "menunggu approval": "Review", "approval": "Review",
    "selesai": "Selesai", "done": "Selesai", "beres": "Selesai", "complete": "Selesai", "completed": "Selesai",
  },
  Prioritas: {
    "tinggi": "Tinggi", "urgent": "Tinggi", "high": "Tinggi", "penting": "Tinggi", "mendesak": "Tinggi",
    "sedang": "Sedang", "biasa": "Sedang", "normal": "Sedang", "medium": "Sedang",
    "rendah": "Rendah", "low": "Rendah",
  },
};

const URUTAN_KOLOM = ["Tugas", "Bagian", "PIC", "Status", "Prioritas", "Deadline", "Catatan"];
const BULAN = { jan: 0, feb: 1, mar: 2, apr: 3, mei: 4, may: 4, jun: 5, jul: 6, agu: 7, aug: 7, agt: 7, sep: 8, okt: 9, oct: 9, nov: 10, des: 11, dec: 11 };

function onOpen() {
  SpreadsheetApp.getUi().createMenu("Dashboard")
    .addItem("Siapkan / perbarui dropdown", "siapkanDashboard")
    .addToUi();
}

function siapkanDashboard() {
  const ss = SpreadsheetApp.getActive();
  const sh = ss.getSheets()[0]; // sheet data = sheet paling kiri (yang dipublikasikan)
  if (sh.getName() === "Pilihan") throw new Error("Sheet data harus berada paling kiri, sebelum sheet 'Pilihan'.");

  // ---------- 1. Pastikan semua kolom ada ----------
  let head = bacaHeader(sh);
  if (!cari(head, "Bagian")) {
    const iTugas = cari(head, "Tugas") || 1;
    sh.insertColumnAfter(iTugas);
    sh.getRange(1, iTugas + 1).setValue("Bagian");
    head = bacaHeader(sh);
  }
  URUTAN_KOLOM.forEach(k => {
    if (!cari(head, k)) { sh.getRange(1, Math.max(sh.getLastColumn(), 0) + 1).setValue(k); head = bacaHeader(sh); }
  });
  const C = {}; URUTAN_KOLOM.forEach(k => C[k] = cari(head, k));

  // Sediakan minimal 500 baris isian
  if (sh.getMaxRows() < 501) sh.insertRowsAfter(sh.getMaxRows(), 501 - sh.getMaxRows());
  const nBaris = sh.getMaxRows() - 1;
  const lastRow = sh.getLastRow();

  // ---------- 2. Rapikan isian lama ----------
  if (lastRow > 1) {
    const n = lastRow - 1;
    ["Status", "Prioritas"].forEach(k => {
      const r = sh.getRange(2, C[k], n);
      r.setValues(r.getValues().map(([v]) => [SINONIM[k][String(v).trim().toLowerCase()] || v]));
    });
    // Bagian: huruf besar; jika kosong tapi PIC berisi nama bagian, salin ke Bagian
    const rB = sh.getRange(2, C.Bagian, n), rP = sh.getRange(2, C.PIC, n);
    const bag = rB.getValues(), pic = rP.getValues();
    const set = PILIHAN_AWAL.Bagian.map(b => b.toUpperCase());
    rB.setValues(bag.map(([b], i) => {
      const bb = String(b).trim().toUpperCase();
      if (bb) return [set.includes(bb) ? bb : b];
      const pp = String(pic[i][0]).trim().toUpperCase();
      return [set.includes(pp) ? pp : ""];
    }));
    // Deadline teks → tanggal sungguhan
    const rD = sh.getRange(2, C.Deadline, n);
    rD.setValues(rD.getValues().map(([v]) => [v instanceof Date ? v : (keTanggal(String(v)) || v)]));
  }

  // ---------- 3. Sheet "Pilihan" ----------
  let p = ss.getSheetByName("Pilihan");
  if (!p) {
    p = ss.insertSheet("Pilihan", ss.getSheets().length);
    const anggota = lastRow > 1
      ? [...new Set(sh.getRange(2, C.PIC, lastRow - 1).getValues().map(([v]) => String(v).trim())
          .filter(v => v && !PILIHAN_AWAL.Bagian.map(b => b.toUpperCase()).includes(v.toUpperCase())))].sort()
      : [];
    const kolom = [PILIHAN_AWAL.Bagian, PILIHAN_AWAL.Status, PILIHAN_AWAL.Prioritas, anggota];
    p.getRange(1, 1, 1, 4).setValues([["Bagian", "Status", "Prioritas", "Anggota (PIC)"]]);
    kolom.forEach((list, i) => { if (list.length) p.getRange(2, i + 1, list.length).setValues(list.map(v => [v])); });
    p.getRange(1, 1, 1, 4).setFontWeight("bold").setBackground("#1f3a5f").setFontColor("#ffffff");
    p.setFrozenRows(1);
    p.setColumnWidths(1, 4, 160);
    p.getRange("F1").setValue("Catatan:").setFontWeight("bold");
    p.getRange("F2:F5").setValues([
      ["• Tambahkan nama anggota baru di kolom D agar muncul di dropdown PIC."],
      ["• Bagian baru cukup ditambah di kolom A."],
      ["• Jika mengubah nama Status, ubah juga 'kolomStatus' di config.js dashboard."],
      ["• Jangan pindahkan sheet ini ke paling kiri."],
    ]);
    p.getRange("F2:F5").setFontColor("#555555");
  }

  // ---------- 4. Dropdown & validasi ----------
  const dropdown = (kolom, rangeList, bantuan) => sh.getRange(2, kolom, nBaris).setDataValidation(
    SpreadsheetApp.newDataValidation().requireValueInRange(p.getRange(rangeList), true)
      .setAllowInvalid(false).setHelpText(bantuan).build());
  dropdown(C.Bagian, "A2:A100", "Pilih bagian dari daftar (CRM / BRM / RPR).");
  dropdown(C.Status, "B2:B100", "Pilih status dari daftar.");
  dropdown(C.Prioritas, "C2:C100", "Pilih prioritas: Tinggi, Sedang, atau Rendah.");
  dropdown(C.PIC, "D2:D300", "Pilih nama PIC. Nama baru ditambahkan di sheet 'Pilihan' kolom D.");
  sh.getRange(2, C.Deadline, nBaris)
    .setDataValidation(SpreadsheetApp.newDataValidation().requireDate().setAllowInvalid(false)
      .setHelpText("Isi tanggal, mis. 20/12/2026. Klik dua kali untuk membuka kalender.").build())
    .setNumberFormat("dd/mm/yyyy");

  // ---------- 5. Tampilan ----------
  const lastCol = sh.getLastColumn();
  sh.getRange(1, 1, 1, lastCol).setFontWeight("bold").setBackground("#1f3a5f").setFontColor("#ffffff").setVerticalAlignment("middle");
  sh.setRowHeight(1, 32);
  sh.setFrozenRows(1);
  sh.setColumnWidth(C.Tugas, 280); sh.setColumnWidth(C.Catatan, 280);
  [C.Bagian, C.Status, C.Prioritas].forEach(c => sh.setColumnWidth(c, 110));
  sh.setColumnWidth(C.PIC, 140); sh.setColumnWidth(C.Deadline, 110);
  sh.getRange(2, C.Tugas, nBaris).setWrap(true);
  sh.getRange(2, C.Catatan, nBaris).setWrap(true);

  const warna = (kolom, map) => Object.entries(map).map(([teks, [bg, fg]]) =>
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo(teks).setBackground(bg).setFontColor(fg)
      .setRanges([sh.getRange(2, kolom, nBaris)]).build());
  const kolomKita = [C.Status, C.Prioritas];
  const lama = sh.getConditionalFormatRules().filter(r => !r.getRanges().some(g => kolomKita.includes(g.getColumn())));
  sh.setConditionalFormatRules(lama.concat(
    warna(C.Status, { "To Do": ["#eceff3", "#44505f"], "Proses": ["#dbeafe", "#1d4ed8"], "Review": ["#ede9fe", "#5b21b6"], "Selesai": ["#dcfce7", "#166534"] }),
    warna(C.Prioritas, { "Tinggi": ["#fee2e2", "#b91c1c"], "Sedang": ["#fef3c7", "#92400e"], "Rendah": ["#f1f5f9", "#475569"] })
  ));

  // Kunci baris judul (peringatan saja, supaya tidak terhapus tidak sengaja)
  sh.getProtections(SpreadsheetApp.ProtectionType.RANGE).filter(pr => pr.getDescription() === "Judul kolom dashboard").forEach(pr => pr.remove());
  sh.getRange(1, 1, 1, lastCol).protect().setDescription("Judul kolom dashboard").setWarningOnly(true);

  ss.toast("Dropdown Bagian, PIC, Status, Prioritas & kalender Deadline sudah aktif.", "Dashboard siap ✔", 8);
}

function bacaHeader(sh) {
  const n = Math.max(sh.getLastColumn(), 1);
  return sh.getRange(1, 1, 1, n).getValues()[0].map(h => String(h).trim());
}
function cari(head, nama) { return head.findIndex(h => h.toLowerCase() === nama.toLowerCase()) + 1; }

function keTanggal(s) {
  s = s.trim(); if (!s) return null;
  let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (m) return new Date(+m[1], m[2] - 1, +m[3]);
  m = s.match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{2,4})$/);
  if (m) return new Date(+m[3] < 100 ? 2000 + +m[3] : +m[3], m[2] - 1, +m[1]);
  m = s.toLowerCase().match(/^(\d{1,2})\s+([a-z]+)\.?\s+(\d{4})$/);
  if (m && BULAN[m[2].slice(0, 3)] !== undefined) return new Date(+m[3], BULAN[m[2].slice(0, 3)], +m[1]);
  return null;
}
