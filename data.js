'use strict';

const dataAwalGudang = {
  batasSuhu: { minimum: 2, maksimum: 8 },
  jedaBacaan: 2000,
  jedaPeringatan: 3000,
  barang: [
    { id: 'susu', nama: 'Susu Dingin Kemasan', stok: 70, satuan: 'karton', minimum: 46 },
    { id: 'yogurt', nama: 'Yogurt Kemasan Cup', stok: 64, satuan: 'karton', minimum: 30 },
    { id: 'jus', nama: 'Jus Jeruk Botol', stok: 36, satuan: 'karton', minimum: 25 },
    { id: 'keju', nama: 'Keju Lembar Kemasan', stok: 18, satuan: 'karton', minimum: 15 },
    { id: 'teh', nama: 'Teh Siap Minum Kemasan', stok: 52, satuan: 'karton', minimum: 40 }
  ],
  sensor: [
    { nama: 'Sensor Dekat Pintu', suhu: 5.2, pola: [5.4, 5.6, 5.3, 5.1, 5.2, 5.5] },
    { nama: 'Sensor Bagian Belakang', suhu: 4.9, pola: [5.0, 4.8, 4.9, 5.1, 5.2, 4.9] }
  ],
  riwayatSuhuAwal: [[5.1, 5.0], [5.0, 5.1]],
  pengeluaranDemo: { barang: 'susu', jumlah: 30 },
  suhuTinggiDemo: 9,
  suhuPulihDemo: 6
};
