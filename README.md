# Link in One

Aplikasi web personal untuk menyimpan, mengelompokkan, dan mengelola kumpulan tautan dalam satu tempat. Dibangun dengan **React**, **Vite**, dan **CSS** murni — tanpa akun, tanpa server, dan tanpa API key.

## Cara Menjalankan Aplikasi

1. Pastikan **Node.js** sudah terpasang di komputer kamu.
2. Buka terminal di folder proyek ini, lalu pasang dependensi:
   ```bash
   npm install
   ```
3. Jalankan server pengembangan lokal:
   ```bash
   npm run dev
   ```
4. Buka alamat yang tampil di terminal (biasanya `http://localhost:5173`) menggunakan Google Chrome atau browser lainnya.

Untuk membuat versi produksi:
```bash
npm run build
npm run preview
```

## Cara Kerja Penyimpanan

Semua tautan, kategori kustom, dan preferensi tema disimpan secara lokal di browser menggunakan **`localStorage`**.

- Data tetap ada meskipun tab atau browser ditutup, selama kamu membukanya kembali di **browser dan alamat aplikasi yang sama**.
- Tidak ada data yang dikirim ke server mana pun.
- **Catatan:** Jika data situs/browser (cache & site data) dihapus, semua tautan yang tersimpan juga akan ikut terhapus.

## Cara Mencadangkan & Memindahkan Data

1. Klik ikon **Pengaturan** (gir) di pojok kanan atas.
2. Pilih **Ekspor JSON** untuk mengunduh file cadangan (`link-in-one-backup-YYYY-MM-DD.json`).
3. Untuk memulihkan atau memindahkan data ke browser/perangkat lain, buka **Pengaturan** lalu pilih **Impor JSON** dan pilih file cadangan tersebut.
4. Aplikasi akan memvalidasi format file terlebih dahulu dan meminta konfirmasi sebelum menimpa data yang sudah ada.
