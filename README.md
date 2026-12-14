# UNYIL INVITATION

UNYIL INVITATION adalah APK pembuat undangan website. Pemilik acara menggunakan APK/halaman pembuat untuk mengisi data, memilih tema, dan membuat tautan khusus setiap tamu. Penerima cukup membuka tautan melalui browser; mereka tidak perlu memasang APK.

## Fitur awal
- Tema Jawa Klasik, Jawa Wayang, Jawa Gebyok, Batik Parang, Jawa Keraton, Jawa Jogja, Sunda, Bali, Islami, dan Minimal Modern.
- Data pasangan/acara, tanggal, waktu, tempat, alamat, Google Maps, foto sampul, dan pesan.
- Impor daftar nama dengan cara menempelkan banyak nama (satu nama per baris).
- Tautan unik dan QR undangan untuk setiap tamu.
- QRIS opsional dan informasi rekening dengan tombol salin.
- Tidak menampilkan nomor WhatsApp atau tombol WhatsApp di halaman undangan.

## Deploy website di Railway
1. Buat project baru di Railway dan pilih Deploy from GitHub Repo.
2. Pilih repositori `unyilkepohbaru-crypto/unyil-invitation`.
3. Pastikan service menjalankan `npm install` saat build dan `npm start` saat start.
4. Tambahkan Railway Volume dan mount ke folder `/data`.
5. Tambahkan variable `DATA_DIR=/data`.
6. Hubungkan domain `www.unyilprinting.com` ke service Railway dan aktifkan HTTPS.
7. Tes alamat `/health`; hasil yang diharapkan adalah JSON dengan status `ok`.

## APK Android
Konfigurasi Capacitor memakai ID aplikasi `com.unyil.invitation` dan nama `UNYIL INVITATION`. Setelah domain website aktif, sinkronkan proyek dengan Capacitor 7.4.3 dan build APK melalui Android Studio. APK adalah alat pembuat; tautan yang dibagikan kepada tamu tetap berupa halaman website.

## Catatan
Versi awal ini menerima foto dan QRIS sebagai URL gambar publik. Simpan data menggunakan Railway Volume agar data undangan tidak hilang saat service dibuat ulang. Jaga akses akun Railway dan domain Anda.
