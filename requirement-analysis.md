# Analisis Requirement dan Edge Case

Dokumen ini merangkum requirement dan edge case dari tiga domain yaitu  **Auth**, **Employee**, dan **Attendance**.

- ✅ tertulis jelas di soal
- ⚠️ disebut di soal namun perlu detail lanjutan
- ❌ tidak tertulis di soal

---

## Zona Waktu Aplikasi

- Waktu presensi dicatat oleh server dan disimpan dalam UTC.
- Tanggal presensi yang dipakai untuk aturan satu presensi per hari dihitung berdasarkan tanggal WIB (Asia/Jakarta).
- Semua tanggal dan jam yang ditampilkan ke user (Employee dan HRD) memakai WIB.

---

## 1. Auth

### Requirement

| ID | Requirement | Tertulis? | Asumsi |
|---|---|---|---|
| R-01 | Karyawan bisa login | ✅ | Ya, dengan email dan password |
| R-02 | Lupa password | ❌ | Tidak ada fitur lupa password. Admin HRD mengetik password baru untuk karyawan dan memberitahunya langsung. Password HRD tidak bisa direset oleh HRD lain |
| R-03 | Ganti password | ❌ | Bisa. Password lama wajib diisi, dan password baru tidak boleh sama dengan yang lama |
| R-04 | Durasi sesi | ❌ | 24 jam. Setelah itu pengguna harus login ulang. Tidak ada perpanjangan otomatis |
| R-05 | Logout | ❌ | Bisa. Pengguna keluar dari perangkat tersebut dan diarahkan ke halaman Login |
| R-06 | Aturan password | ❌ | 8 sampai 72 karakter. Tidak ada aturan huruf, angka, atau simbol. Spasi tidak dipotong. Berlaku untuk password awal, ganti, dan reset |
| R-07 | Password awal | ❌ | HRD menentukan password awal saat menambah karyawan. Tidak ada kewajiban ganti saat login pertama. Pengingat ganti password muncul di halaman Profil selama pengguna belum pernah mengganti password sendiri |
| R-08 | Halaman setelah login | ❌ | Karyawan ke halaman Presensi, HRD ke halaman Monitoring Presensi |
| R-09 | Hak akses halaman | ❌ | Pengguna yang belum login diarahkan ke Login. Pengguna yang membuka halaman peran lain diarahkan ke halaman utamanya. Pembatasan yang sebenarnya tetap berlaku di sisi server |
| R-10 | Isi halaman Profil | ⚠️ "melihat profil sendiri" | Nama, email, jabatan, departemen, dan peran (hanya lihat). Ada form ganti password dan pengingat ganti password |

### Edge case

| ID | Kondisi | Penanganan |
|---|---|---|
| E-01 | Password salah atau email tidak terdaftar | Pesan yang sama: "Email atau password salah". Pengguna tidak tahu mana yang salah |
| E-02 | Login di dua perangkat | Boleh. Kedua perangkat tetap bisa dipakai bersamaan |
| E-03 | Ganti atau reset password saat sesi di perangkat lain masih aktif | Sesi di perangkat lain tidak diakhiri. Tetap aktif sampai habis masa berlakunya |
| E-04 | Email diketik dengan huruf besar atau ada spasi di awal atau akhir | Dianggap sama dengan email yang tersimpan, baik saat login maupun saat disimpan |
| E-05 | Salah password berkali-kali | Tidak ada batas percobaan dan akun tidak dikunci.  |
| E-06 | Ganti password gagal | Password lama salah: ditolak dengan pesan "Password lama salah". Password baru sama dengan yang lama: ditolak. Konfirmasi tidak cocok: tombol simpan tidak bisa diklik |
| E-07 | HRD mencoba mereset password HRD lain, atau dirinya sendiri | Ditolak. Akun HRD tidak bisa direset lewat fitur reset. Jika akun tidak ditemukan, pesan "Data karyawan tidak ditemukan" muncul |
| E-08 | HRD lupa password | Tidak ada pemulihan dari aplikasi. Pemulihan dilakukan oleh pengelola sistem |

---

## 2. Employee

### Requirement

| ID | Requirement | Tertulis? | Asumsi |
|---|---|---|---|
| R-11 | HRD bisa menambah karyawan | ✅ | Ya |
| R-12 | HRD bisa membuat akun login karyawan | ⚠️ "penambahan data karyawan" | Ya. Akun login dan data karyawan dibuat sekaligus dalam satu langkah. Password awal diisi HRD |
| R-13 | HRD bisa mengubah data karyawan | ✅ | Ya. Yang bisa diubah hanya nama, jabatan, dan departemen |
| R-14 | Isi data karyawan | ⚠️ "data master karyawan" | Nama, email, jabatan, departemen, dan peran. Peran wajib dipilih, dan form menampilkan pilihan awal EMPLOYEE. Jabatan dan departemen ditampilkan dengan huruf kapital |
| R-15 | Isian yang bisa diubah | ❌ | Hanya nama, jabatan, dan departemen. Email dan role tidak bisa diubah, termasuk oleh HRD untuk datanya sendiri |
| R-16 | Hapus atau nonaktifkan karyawan | ❌ | Tidak ada. Akun yang sudah dibuat tetap aktif |
| R-17 | HRD membuat HRD lain | ❌ | Bisa, dengan memilih peran HRD saat menambah karyawan. Tidak ada batas jumlah HRD. Peran tidak bisa diubah setelah dibuat. HRD pertama dibuat saat proyek pertama kali dijalankan |
| R-18 | Batas panjang isian | ❌ | Nama, jabatan, dan departemen maksimal 100 karakter. Email maksimal 150 karakter. Password 8 sampai 72 karakter. Spasi di awal dan akhir nama, jabatan, dan departemen dibuang |
| R-19 | Karyawan melihat profilnya sendiri | ⚠️ "melihat profil sendiri" | Bisa, hanya data miliknya. Karyawan tidak bisa mengubah profilnya sendiri |
| R-20 | Menampilkan karyawan yang belum presensi | ❌ | Tidak. Yang ditampilkan hanya presensi yang sudah tercatat |
| R-21 | HRD melihat foto presensi | ⚠️ "view only terhadap absensi" | Ya, untuk setiap presensi |
| R-22 | Ekspor laporan | ❌ | Tidak ada. Di luar lingkup tugas ini |
| R-23 | Pemulihan HRD yang lupa password | ❌ | Tidak ada jalur di aplikasi. Pemulihan dilakukan oleh pengelola sistem. Risiko diterima |

### Edge case

| ID | Kondisi | Penanganan |
|---|---|---|
| E-09 | Email sudah dipakai karyawan lain | Ditolak dengan pesan bahwa Email sudah terdaftar. Email yang beda huruf besar-kecil atau beda spasi dianggap sama |
| E-10 | Dua admin mengubah data yang sama bersamaan | Tidak ada pengecekan. Perubahan yang disimpan terakhir yang berlaku |
| E-11 | Penyimpanan gagal di tengah proses | Akun dan data karyawan disimpan bersama. Jika gagal, keduanya tidak tersimpan, sehingga tidak ada akun tanpa data karyawan. Pesan gagal muncul dan isian tidak hilang |
| E-12 | Peran terlanjur salah | Peran dan email tidak bisa diubah dari aplikasi. Akun juga tidak bisa dihapus. Perbaikan dilakukan oleh pengelola sistem |
| E-13 | Karyawan tidak ditemukan | Munculkan pesan "Data karyawan tidak ditemukan" |
| E-14 | HRD mengubah datanya sendiri | Boleh untuk nama, jabatan, dan departemen. Role tetap tidak bisa diubah  |
| E-15 | Teks dengan spasi ganda atau karakter khusus | Diterima. Nama disimpan apa adanya. Jabatan dan departemen ditampilkan dengan huruf kapital |
| E-16 | Karyawan mengganti nama (perubahan/update dilakukan oleh HRD) | Riwayat presensi menampilkan nama yang terbaru |
| E-17 | Foto presensi tidak tersedia | Muncul teks "Foto tidak tersedia" di tempat foto. Data presensinya tetap tampil |
| E-18 | HRD baru ingin mengganti password | Bisa, dari halaman Profil. Password HRD tidak bisa direset HRD lain |
| E-19 | Dua HRD mendaftarkan email yang sama pada saat bersamaan | Hanya satu yang berhasil. Yang kedua mendapat pesan "Email sudah terdaftar" |

---

## 3. Attendance

### Requirement

| ID | Requirement | Tertulis? | Asumsi |
|---|---|---|---|
| R-24 | Karyawan bisa presensi dengan tanggal dan waktu | ✅ | Tanggal dan waktu dicatat oleh server |
| R-25 | Presensi wajib disertai foto | ✅ | Ya. Presensi tanpa foto ditolak dengan pesan "Foto wajib diunggah" |
| R-26 | Jenis presensi: masuk saja atau pulang juga | ⚠️ | Hanya masuk. Tidak ada presensi pulang |
| R-27 | Frekuensi presensi | ❌ | Satu kali per hari, berdasarkan tanggal WIB (Asia/Jakarta) |
| R-28 | Status terlambat dan batas jam | ❌ | Tidak ada status terlambat dan tidak ada batas jam |
| R-29 | Presensi di hari libur | ❌ | Boleh |
| R-30 | Presensi bisa diubah atau dihapus | ❌ | Tidak, oleh siapa pun |
| R-31 | Karyawan bisa melihat riwayat presensinya | ❌ | Bisa, hanya miliknya sendiri |
| R-32 | HRD bisa melihat riwayat presensi karyawan | ❌ | Bisa, baik daftar seluruh presensi terbaru maupun riwayat per karyawan |
| R-33 | Sumber foto: kamera atau galeri | ⚠️ "upload foto" | Keduanya bisa |
| R-34 | Format dan ukuran foto | ❌ | JPG atau PNG. Foto di atas 2 MB dikecilkan otomatis di browser. Batas akhir 2 MB |
| R-35 | Lama penyimpanan foto | ❌ | Tanpa batas waktu |
| R-36 | HRD melakukan presensi | ❌ | Tidak. HRD hanya memantau |

### Edge case

| ID | Kondisi | Penanganan |
|---|---|---|
| E-20 | Koneksi putus saat presensi | Muncul pesan gagal dan boleh coba lagi. Jika ternyata sudah tersimpan, percobaan ulang ditolak |
| E-21 | Karyawan membuka presensi milik orang lain | Ditolak. Hanya HRD yang boleh melihat presensi orang lain |
| E-22 | Karyawan baru presensi di hari akunnya dibuat | Boleh, langsung bisa presensi sejak akun dibuat |
| E-23 | Unggah foto gagal | Presensi tidak tersimpan. Tidak ada presensi tanpa foto |
| E-24 | Foto masih terlalu besar setelah dikecilkan | Ditolak |
| E-25 | File berekstensi .jpg tapi bukan gambar | Ditolak. Jenis file dicek dari isinya, bukan dari nama file |
| E-26 | Penyimpanan presensi gagal di tengah proses | Foto yang sudah diunggah ikut dihapus. Tidak ada presensi yang tersimpan |
| E-27 | Data karyawan tidak bisa diambil saat daftar presensi dibuka | Daftar presensi tidak ditampilkan dan muncul pesan gagal. Data presensi tanpa nama karyawan tidak ditampilkan |
