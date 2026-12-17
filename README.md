# ROOMIFY — Classroom Booking System

Website simulasi peminjaman ruang kelas untuk proyek individu mata kuliah Pemrograman Web 1.

## Identitas Mahasiswa
- Nama: Mozakiah
- NIM: 241091700341
- Nomor absensi: 12
- Tema: Website Peminjaman Ruang Kelas

## Deskripsi dan Tujuan
ROOMIFY merupakan website informasi dan simulasi pengajuan peminjaman ruang kelas. Website membantu pengguna melihat daftar ruangan, kapasitas, fasilitas, jadwal penggunaan, serta mengirim dan mengelola pengajuan peminjaman. Data pengajuan disimpan menggunakan `localStorage` pada browser yang digunakan. Dan proyek ini tidak menggunakan backend atau database.

## Fitur Utama
- Dashboard ringkasan jumlah ruangan, kapasitas, dan pengajuan.
- Daftar ruangan dengan informasi kapasitas, fasilitas, dan pencarian/filter.
- Jadwal penggunaan ruang dari file JSON.
- Formulir peminjaman dengan validasi nama, email, nomor telepon, tanggal, jam, dan keperluan.
- Pemeriksaan benturan jadwal dengan data jadwal JSON dan pengajuan tersimpan.
- Daftar pengajuan, pencarian, hapus satu data, dan hapus seluruh data.
- Penyimpanan data pengajuan menggunakan `localStorage`.
- Desain responsif untuk desktop, tablet, dan smartphone.

## Teknologi yang Digunakan
- HTML5 
- CSS3 
- JavaScript 
- jQuery
- AJAX 
- JSON 
- localStorage 

## Struktur Folder
roomify-booking/
├── index.html
├── style.css
├── script.js
├── README.md
├── screenshots/
│   ├── dashboard.jpg
│   ├── ruangan.jpg
│   └── peminjaman.jpg
└── data/
    └── ruangan.json

## Cara Menjalankan
1. Unduh atau clone repository ini.
2. Buka folder proyek menggunakan Visual Studio Code.
3. Jalankan `index.html` menggunakan ekstensi Live Server. Alternatifnya, jalankan server lokal dari folder proyek.
4. Pastikan perangkat terhubung ke internet agar Google Fonts dan library jQuery CDN dapat dimuat.
5. Buka website melalui alamat server lokal yang diberikan Live Server.

> AJAX mengambil `data/ruangan.json`. Karena itu, jangan membuka file HTML langsung melalui `file://`; gunakan Live Server atau web server.

## Publikasi Website
- URL GitHub Pages: **[Isi setelah GitHub Pages aktif]**
- Repository GitHub: **[Isi tautan repository]**

## Dokumentasi

### Screenshot Website

**Dashboard ROOMIFY**

![Dashboard ROOMIFY](dashboard.jpg)

**Daftar Ruangan**

![Daftar Ruangan](ruangan.jpg)

**Form Peminjaman**

![Form Peminjaman](peminjaman.jpg)

### Video Tutorial
Tautan video: (akan ditambahkan setelah video selesai dibuat)

## Catatan Penggunaan
Data ruangan dan jadwal pada `data/ruangan.json` merupakan data contoh/simulasi, bukan data resmi kampus. Pengajuan yang dibuat di website tersimpan di localStorage browser dan tidak dikirim ke pengelola kampus. Jika ingin menggunakan data nyata, sesuaikan isi JSON dan prosedur peminjaman dengan ketentuan institusi.