# WFH Attendance System

## Technology

| Bagian | Teknologi |
|---|---|
| Frontend | React 19, TypeScript, Vite, React Router, Axios, Tailwind CSS, Zustand, React Hook Form + Zod |
| Backend | NestJS (monorepo), TypeScript |
| Database | MySQL 8 dengan Prisma |
| Autentikasi | JWT (cookie HttpOnly), bcrypt |
| Upload file | Multer (penyimpanan foto di disk lokal) |
| Container | Docker dan Docker Compose untuk MySQL, backend, dan frontend |
| Web server | nginx |

## Architecture

```mermaid
flowchart TD
    FE["Browser (Aplikasi Web React)"]

    subgraph DOCKER["Docker Compose Network"]
        NGINX["Nginx :8080<br/>web + proxy /api"]
        GW["API Gateway :3000"]
        AE["Identity & Access Service :3001"]
        ATT["Attendance Service :3002"]

        FILES[("Volume uploads (foto presensi)")]

        subgraph MYSQL_AE["Container MySQL identity-access :3306"]
            DB_AE[("Database identity_access")]
        end

        subgraph MYSQL_ATT["Container MySQL attendance :3307"]
            DB_ATT[("Database attendance")]
        end
    end

    FE -->|"HTTP request"| NGINX
    NGINX -->|"/api/*"| GW
    GW --> AE
    GW --> ATT

    AE --> DB_AE
    ATT --> DB_ATT
    ATT --> FILES
    ATT -.->|"/internal/*"| AE
```

| Komponen | Peran |
|---|---|
| Aplikasi Web | Tampilan untuk karyawan dan HRD. Berjalan di browser dan dimuat dari Nginx. |
| API Gateway | Single entry point. Memeriksa JWT dari cookie lalu meneruskan permintaan.  |
| Identity & Access Service | Login, logout, ganti dan reset password, data karyawan, dan endpoint internal data karyawan |
| Attendance Service | Presensi, riwayat, monitoring |
| Nginx | Web server di container frontend (port 8080). Menyajikan file aplikasi web dan meneruskan `/api/*` ke API Gateway |
| Folder uploads | Tempat foto presensi disimpan. Di-mount ke container Attendance Service |

Aturan utama:

- Frontend hanya berkomunikasi dengan API Gateway.
- Gateway memverifikasi JWT, lalu meneruskan identitas pengguna ke service lewat header `x-user-id` dan `x-user-role`. Header dari klien selalu dibuang lebih dulu.
- Setiap service memeriksa ulang hak aksesnya dari header tersebut.
- Endpoint `/internal/*` hanya untuk komunikasi antar-service. Gateway memblokirnya dari luar dengan respons `404`.
- Foto presensi disimpan di disk lokal server, di folder yang ditentukan `UPLOAD_DIR` (default `./uploads`).

## Use Case

Hasil analisis requirement dan edge case ada di file `requirement-analysis.md`.

Role: Karyawan (`EMPLOYEE`) dan Admin HRD (`HRD`).

| Use Case  Utama | Aktor | Tujuan |
|---|---|---|
| Presensi | Employee | Mencatat presensi harian |
| Riwayat dan monitoring | Employee (riwayat sendiri), HRD (semua presensi) | Melihat daftar presensi karyawan  |
| Tambah karyawan | Admin HRD | Tambah data karyawan dan akun login secara bersamaan |

### Presensi Clock-In (Karyawan)

Karyawan memilih foto dari kamera atau galeri. Foto di atas 2 MB dikecilkan di browser lalu dikirim ke `POST /attendances`. Attendance Service memeriksa isi file (JPG atau PNG), mencatat waktu server, lalu menyimpan foto dan data presensi. Jika karyawan sudah presensi hari itu maka respons `409 ALREADY_CHECKED_IN` dikirim. Jika penyimpanan ke database gagal, foto yang sudah terunggah dihapus dan tidak ada presensi yang tersimpan.

```mermaid
sequenceDiagram
    actor K as Karyawan
    participant FE as Aplikasi Web
    participant GW as API Gateway
    participant ATT as Attendance Service
    participant FILES as Penyimpanan Foto
    participant DB as Database Attendance

    K->>FE: Memilih foto dan menekan tombol presensi
    FE->>FE: Mengecilkan ukuran foto bila perlu
    FE->>GW: POST /attendances (multipart + Cookie)
    GW->>ATT: Meneruskan
    ATT->>ATT: Memeriksa validitas foto dan mencatat waktu server
    alt Belum presensi hari ini
        ATT->>FILES: Menyimpan file foto
        FILES-->>ATT: Mengembalikan photo_path
        ATT->>DB: Menyimpan data presensi
        DB-->>ATT: Berhasil tersimpan
        ATT-->>GW: 201 Created
        GW-->>FE: Meneruskan respons
    else Sudah presensi hari ini
        ATT-->>GW: 409 ALREADY_CHECKED_IN
        GW-->>FE: Meneruskan respons error
    end
```

### Riwayat dan monitoring (Karyawan & Admin HRD)

Terdapat dua jalur:

A) **Riwayat per karyawan** (Granted role : HRD & Employee).
Karyawan melihat riwayatnya sendiri dan HRD melihat riwayat karyawan mana pun. Permintaan dikirim ke `GET /attendances/employees/:employeeId`. Jika bukan pemilik atau bukan HRD maka respons `403 FORBIDDEN` dikirim. Jika karyawan tidak ditemukan maka respons `404 EMPLOYEE_NOT_FOUND` dikirim.

B) **Monitoring seluruh presensi** (Granted role : HRD). 
HRD melihat presensi semua karyawan dari yang terbaru. Permintaan dikirim ke `GET /attendances` dan bisa difilter satu tanggal.  

```mermaid
sequenceDiagram
    actor U as Karyawan / Admin HRD
    participant GW as API Gateway
    participant ATT as Attendance Service
    participant EMP as Identity & Access Service

    U->>GW: GET /attendances atau GET /attendances/employees/:employeeId
    GW->>ATT: Meneruskan permintaan + x-user-id, x-user-role
    ATT->>ATT: Memeriksa hak akses
    alt Riwayat per karyawan (Granted Role : HRD & Employee)
        ATT->>EMP: POST /internal/employees/batchGet (employeeIds: [employeeId])
        EMP-->>ATT: Profil karyawan
        alt Karyawan tidak ditemukan
            ATT-->>GW: 404 EMPLOYEE_NOT_FOUND
        else Ditemukan
            ATT->>ATT: Query presensi milik employee_id tersebut + pagination
        end
    else Seluruh presensi (Granted Role : HRD)
        ATT->>ATT: Query presensi terbaru, filter attendance_date bila ada, + pagination
        opt Hasil tidak kosong
            ATT->>EMP: POST /internal/employees/batchGet (employeeIds unik)
            EMP-->>ATT: Profil karyawan
        end
    end
    ATT->>ATT: Menggabungkan data presensi dengan profil karyawan
    ATT-->>GW: 200 OK (data + metadata pagination)
    GW-->>U: Meneruskan respons
```

### Tambah karyawan (Admin HRD)

Form dikirim ke `POST /employees`. Identity & Access Service memvalidasi data dan menghash password lalu menyimpan akun (`users`) dan profil (`employees`) dalam satu transaksi. Jika email sudah dipakai maka transaksi dibatalkan dan respons `409 EMAIL_ALREADY_EXISTS` dikirim.

```mermaid
sequenceDiagram
    actor H as Admin HRD
    participant FE as Aplikasi Web
    participant GW as API Gateway
    participant EMP as Identity & Access Service
    participant DB as Database Identity & Access

    H->>FE: Mengisi form karyawan baru & klik Simpan
    FE->>GW: POST /employees + Cookie
    GW->>EMP: Meneruskan (x-user-id, x-user-role)
    EMP->>EMP: Validasi, hash password, jabatan & departemen jadi huruf kapital
    EMP->>DB: Mulai transaksi
    EMP->>DB: INSERT users (email, password_hash, role, created_by)
    EMP->>DB: INSERT employees (id = users.id, name, position, department, created_by)
    alt Berhasil
        DB-->>EMP: Commit
        EMP-->>GW: 201 Created
    else Email sudah terdaftar (unique index users.email)
        DB-->>EMP: Pelanggaran unique, transaksi dibatalkan
        EMP-->>GW: 409 EMAIL_ALREADY_EXISTS
    end
    GW-->>FE: Meneruskan respons
```

## Database

Ada dua database MySQL terpisah, masing-masing berjalan di container MySQL sendiri. Pemisahan ini sesuai dengan aturan bahwa setiap service memiliki datanya sendiri.

- `identity_access`: data akun (`users`) dan profil karyawan (`employees`).
- `attendance`: data presensi (`attendances`).

### ERD

```mermaid
erDiagram
    users |o--|| employees : "1 akun punya 1 profil (ID sama)"
    employees ||..o{ attendances : "1 karyawan punya banyak presensi (tanpa FK, beda database)"

    users {
        string id PK "UUID"
        string email UK "unik"
        string password_hash "bcrypt"
        enum role "HRD atau EMPLOYEE"
        string created_by
        string updated_by
        datetime created_at
        datetime updated_at
    }
    employees {
        string id PK "sama dengan users.id"
        string name
        string position "disimpan huruf kapital"
        string department "disimpan huruf kapital"
        string created_by
        string updated_by
        datetime created_at
        datetime updated_at
    }
    attendances {
        string id PK "UUID"
        string employee_id 
        date attendance_date "tanggal WIB"
        datetime checked_in_at "waktu server, UTC"
        string photo_path
        datetime created_at
    }
```



### Relation

| Relasi | Kardinalitas | Foreign key | Keterangan |
|---|---|---|---|
| `users` ke `employees` | 1 : 0..1 | Ya, `employees.id` ke `users.id` | Satu akun punya satu profil. Satu profil wajib punya satu akun. Keduanya memakai ID yang sama (shared primary key) |
| `employees` ke `attendances` | 1 : 0..N | Tidak, beda database | Satu karyawan bisa punya banyak presensi dan satu presensi milik satu karyawan. `attendances.employee_id` berisi `employees.id`. |

### Indexing

| Database | Tabel | Index | Kolom | Jenis | Fungsi |
|---|---|---|---|---|---|
| identity_access | users | `users_email_key` | `email` | UNIQUE | Email hanya boleh dipakai satu akun |
| attendance | attendances | `attendances_employee_id_attendance_date_key` | `employee_id`, `attendance_date` | UNIQUE | Satu presensi per karyawan dalam hari. Dipakai juga untuk menangani dua tombol ditekan bersamaan (race condition) |
| attendance | attendances | `attendances_checked_in_at_idx` | `checked_in_at` | INDEX | Daftar monitoring terbaru |
| attendance | attendances | `attendances_employee_id_checked_in_at_idx` | `employee_id`, `checked_in_at` | INDEX | Riwayat presensi per karyawan yang diurutkan berdasarkan waktu clockk-in  |


## Endpoints

Semua endpoint diakses lewat API Gateway dengan base URL `http://localhost:3000/api`.

| Hal | Aturan |
|---|---|
| Format | JSON. Pengecualian: upload presensi (`multipart/form-data`) dan foto (binary) |
| Autentikasi | Cookie `token` (HttpOnly) berisi JWT. Semua endpoint wajib login kecuali `POST /auth/login` |
| Waktu | ISO 8601 UTC, contoh `2026-12-05T01:30:00.000Z` |
| Tanggal presensi | Berformat `YYYY-MM-DD`, berdasarkan Asia/Jakarta |

### Daftar endpoint

| Method | Endpoint | Akses | Fungsi |
|---|---|---|---|
| POST | `/auth/login` | Publik | Login, mengatur cookie `token` |
| POST | `/auth/logout` | Login | Menghapus cookie `token` |
| GET | `/auth/me` | Login | Melihat profil sendiri |
| PATCH | `/auth/password` | Login | Ganti password sendiri |
| PATCH | `/auth/users/:id/password` | HRD | Reset password karyawan |
| GET | `/employees` | HRD | Daftar karyawan, pagination dan pencarian nama atau email |
| GET | `/employees/:id` | HRD | Detail karyawan |
| POST | `/employees` | HRD | Tambah karyawan beserta akun login |
| PATCH | `/employees/:id` | HRD | Ubah nama, jabatan, atau departemen |
| POST | `/attendances` | EMPLOYEE | Kirim presensi hari ini dengan foto |
| GET | `/attendances` | HRD | Seluruh presensi diurutkan dari yang paling baru, dapat di filter dengan satu tanggal  |
| GET | `/attendances/employees/:employeeId` | Pemilik atau HRD | Riwayat presensi per karyawan, bisa difilter satu tanggal (`attendanceDate`) |
| GET | `/attendances/:id/photo` | Pemilik atau HRD | Foto presensi |
| POST | `/internal/employees/batchGet` | Internal | Ambil data karyawan berdasarkan daftar ID. Hanya dapat di akses dari services, tidak dapat diakses dari luar. |

## How to install

### Prequesites

- Docker Desktop
- Node.js 22 (untuk seed)

### Steps

1. Clone repo lalu masuk ke folder project:

   ```bash
   git clone <url-repo>
   cd wfh-attendance-system
   ```

2. Salin contoh env backend:

   ```bash
   cp backend/.env.example backend/.env
   ```

3. Jalankan semua service:

   ```bash
   docker compose up -d --build
   ```


4. Install dependensi lalu isi data contoh:

   ```bash
   cd backend
   npm install
   npm run seed
   cd ..
   ```

5. Buka `http://localhost:8080` lalu login dengan salah satu akun berikut:

   | Role | Email | Password |
   |---|---|---|
   | HRD | `admin@perusahaan.com` | `Admin12345` |
   | Karyawan | `budi@perusahaan.com` | `Karyawan123` |
   | Karyawan | `siti@perusahaan.com` | `Karyawan123` |
   | Karyawan | `andi@perusahaan.com` | `Karyawan123` |
   | Karyawan | `dewi@perusahaan.com` | `Karyawan123` |




# wfh-attendance-system
