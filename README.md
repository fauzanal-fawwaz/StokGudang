# Monitoring Stok dan Suhu Gudang

Prototipe akademik untuk studi kasus PT Segar Distribusi Nusantara. Perusahaan, barang, transaksi, bacaan suhu, dan peringatan dalam demo ini bersifat fiktif. Kisaran 2–8 °C berlaku untuk contoh studi kasus ini.

## Cara membuka web

1. Buka folder `demo-gudang`.
2. Klik dua kali `index.html`. Jika diperlukan, klik kanan dan pilih **Buka Dengan → Google Chrome** atau **Safari**.
3. Pastikan tulisan **Mode Demonstrasi — Data Simulasi** terlihat.

Web dapat dibuka tanpa internet, server, atau pemasangan tambahan. Gaya Tailwind CSS 3.4.18 sudah disusun dan disimpan bersama gaya dashboard di `style.css`. Simpan kelima file dalam folder yang sama. Menyegarkan halaman atau menekan **Reset Demo** mengembalikan kondisi awal.

## Urutan demonstrasi sekitar 4 menit

Buka menu **Visual Gudang** untuk melihat denah rak dan lokasi sensor. Kontrol, peringatan, serta data tetap sama saat berpindah antara **Visual Gudang** dan **Ringkasan**.

| Waktu | Yang ditampilkan |
| --- | --- |
| 0:00–0:40 | Buka **Ringkasan**. Perkenalkan studi kasus, lima jenis barang, dua sensor, dan penanda data simulasi. Tunjukkan stok awal Susu Dingin Kemasan, 70 karton dengan batas minimum 46. |
| 0:40–1:40 | Buka **Visual Gudang**, lalu tekan **Mulai Simulasi** untuk melihat suhu pada denah diperbarui setiap 2 detik. Tekan **Simulasikan Suhu Tinggi**. Sensor Dekat Pintu langsung menunjukkan 9,0 °C. Tunggu sekitar 3 detik hingga peringatan muncul. Di **Peringatan**, tekan **Tandai Sudah Diperiksa** dan tunjukkan bahwa kondisi masih tinggi. |
| 1:40–2:20 | Kembali ke kontrol dan tekan **Pulihkan Suhu**. Suhu turun ke 6,0 °C dan peringatan menunjukkan **Suhu kembali normal** setelah sekitar 3 detik. Tekan **Jeda Simulasi** dan tunjukkan waktu bacaan berhenti berubah. |
| 2:20–3:20 | Tekan **Simulasikan Barang Keluar**. Tunjukkan rak susu yang berubah warna, angka 40 karton, status **Perlu Ditambah**, dan peringatan stok rendah. Buka **Barang Masuk dan Keluar**. Di formulir, pilih Susu Dingin Kemasan, pilih **Barang Keluar**, masukkan 41, lalu tekan **Simpan Transaksi** untuk memperlihatkan penolakan. |
| 3:20–4:00 | Ubah jenis transaksi menjadi **Barang Masuk** dan jumlah menjadi 10. Simpan dan tunjukkan stok susu naik menjadi 50 karton. Buka **Riwayat Kegiatan**, perlihatkan kedua transaksi yang berhasil, lalu tekan **Reset Demo** untuk menutup demonstrasi. |

## File web

- `index.html` memuat struktur dan teks halaman.
- `style.css` memuat Tailwind CSS yang sudah dikompilasi dan gaya dashboard.
- `data.js` memuat contoh barang, suhu, dan pengaturan waktu demo.
- `app.js` mengatur transaksi, tombol simulasi, peringatan, dan riwayat sesi.
