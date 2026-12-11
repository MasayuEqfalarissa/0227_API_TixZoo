# 0227_API_TixZoo
Nama    : Masayu Eqfalarissa
Nim     : 20240140227
Kelas   : E


## Teknologi yang Digunakan

- Node.js
- Express.js
- Sequelize (ORM)
- MySQL
- JWT untuk Access Token dan Refresh Token
- bcryptjs untuk enkripsi password


## Struktur Folder

- src/config : koneksi database
- src/controllers : menerima request dan mengirim response
- src/middlewares : pengecekan access token dan role
- src/models : model tabel dan relasi antar tabel
- src/routes : daftar endpoint
- src/seeders : data awal (admin, tiket, zona, satwa)
- src/services : logika utama setiap fitur
- src/utils : fungsi bantu tanggal (aturan H+10)
- src/validations : validasi input
- src/index.js : file utama untuk menjalankan server
- .env.example : contoh isi file .env


## Cara Menjalankan

1. Clone repository ini
```
git clone https://github.com/MasayuEqfalarissa/0227_API_TixZoo.git
cd 0227_API_TixZoo
```

2. Install library
```
npm install
```

3. Buat database MySQL dengan nama tixzoo (bisa lewat phpMyAdmin)

4. Salin file .env.example menjadi .env, lalu isi DB_PASSWORD (kalau ada) dan kedua kunci JWT dengan teks acak

5. Jalankan seeder untuk mengisi data awal (tabel akan dibuat otomatis)
```
npm run seed
```

6. Jalankan server
```
npm run dev
```
Server berjalan di http://localhost:3000

Akun admin dari seeder:
- Email: admin@tixzoo.id
- Password: admin123


## Database

Database terdiri dari 7 tabel sesuai RAT di SRS, yaitu user, zone, satwa, ticket, booking, booking_detail, dan feedback.


## Catatan Request dan Response

Endpoint yang membutuhkan login harus mengirim header:
```
Authorization: Bearer <access_token>
```

Semua response dikirim dalam bentuk JSON dengan format success, message, dan data.


## Daftar Endpoint

Base URL: http://localhost:3000/api

1. Autentikasi dan Manajemen Akun
- POST /auth/register : registrasi pengunjung
- POST /auth/login : login pengunjung dan admin
- POST /auth/refresh-token : meminta access token baru
- POST /auth/logout : logout (menonaktifkan refresh token)
- PUT /auth/profile : ubah profil (pengunjung: nama, no telepon, password, admin: email, password)

2. Zona dan Satwa
- GET /zones : melihat daftar zona
- GET /zones?search=kata : mencari zona berdasarkan nama
- GET /zones/:id : melihat detail zona beserta satwanya
- POST /zones : menambah zona dan daftar satwa (admin)
- PUT /zones/:id : mengubah zona (admin)
- DELETE /zones/:id : menghapus zona (admin)

3. Jenis Tiket
- GET /tickets : melihat daftar tiket dan sisa kuota hari ini
- GET /tickets?tanggal=YYYY-MM-DD : cek ketersediaan tiket per tanggal (hari ini sampai H+10)
- POST /tickets : menambah jenis tiket Anak/Dewasa (admin)
- PUT /tickets/:id : mengubah harga dan kuota harian (admin)
- DELETE /tickets/:id : menghapus jenis tiket, ditolak jika masih ada pesanan aktif (admin)

4. Pemesanan Tiket
- POST /bookings : memesan tiket (pengunjung)
- PUT /bookings/:id/pay : simulasi pembayaran dan terbit e-ticket QR Code (pengunjung)
- GET /bookings/me : melihat riwayat pesanan (pengunjung)
- GET /bookings/:id : melihat detail pesanan dan e-ticket (pengunjung pemilik pesanan dan admin)
- PUT /bookings/:id/reschedule : reschedule pesanan (pengunjung)
- PUT /bookings/:id/cancel : membatalkan pesanan (pengunjung)
- GET /bookings?tanggal=&status= : memantau transaksi dengan filter tanggal dan status pesanan (admin)

5. Ulasan dan Rating
- GET /feedbacks : melihat daftar ulasan
- GET /feedbacks?zone_id=1 : melihat ulasan per zona
- POST /feedbacks : mengirim ulasan dan rating (pengunjung)


## Status Fitur Backend

1. Autentikasi dan Manajemen Akun (RBAC) - Selesai
2. Manajemen Zona dan Area Satwa - Selesai
3. Manajemen Jenis Tiket - Selesai
4. Pemesanan Tiket (Booking) - Selesai
5. Ulasan dan Rating Rekreasi (Feedback) - Selesai