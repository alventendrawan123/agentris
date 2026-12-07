# Agentris Backend API (`apps/server`)

Backend REST API untuk aplikasi **Agentris**, dibangun dengan **Node.js (ESM)**, **Express 5**, **Prisma ORM 7** (`@prisma/adapter-pg` + `pg`), **PostgreSQL**, dan **Joi**.

---

## 1. Struktur Project

```text
apps/server/
├── prisma/
│   ├── migrations/
│   │   ├── 20261203094458_init/
│   │   │   └── migration.sql        # DDL awal 8 tabel database
│   │   └── migration_lock.toml      # Pengunci provider database (postgresql)
│   └── schema.prisma                # Definisi model & relasi Prisma
│
├── src/
│   ├── cache/                       # Modul caching (jika diperlukan)
│   ├── exceptions/                  # Custom error classes (HTTP 4xx)
│   │   ├── ClientError.js           # Base class exception
│   │   ├── InvariantError.js        # 400 Bad Request / validasi
│   │   ├── AuthenticationError.js   # 401 Unauthorized
│   │   ├── AuthorizationError.js    # 403 Forbidden
│   │   ├── NotFoundError.js         # 404 Not Found
│   │   ├── ConflictError.js         # 409 Conflict
│   │   └── index.js                 # Barrel export semua exception
│   │
│   ├── middlewares/
│   │   ├── auth.js                  # authenticateToken (cek access token dari cookie/Bearer)
│   │   ├── error.js                 # Global error handler Express
│   │   └── validate.js              # Middleware validasi request berbasis Joi
│   │
│   ├── routes/
│   │   └── index.js                 # Agregasi seluruh router service (/api)
│   │
│   ├── security/
│   │   ├── cookieOptions.js         # Konfigurasi cookie HttpOnly accessToken & refreshToken
│   │   └── tokenManager.js          # Generate & verifikasi JWT access/refresh token
│   │
│   ├── services/                    # Modul fitur berbasis domain
│   │   ├── Authentication/          # Fitur autentikasi sesi (login, refreshToken, logout)
│   │   ├── Catatan/                 # Fitur pencatatan pemasukan & pengeluaran
│   │   │   ├── controller/
│   │   │   │   └── catatanController.js
│   │   │   ├── repositories/
│   │   │   │   └── catatanRepository.js
│   │   │   ├── routes/
│   │   │   │   └── index.js
│   │   │   └── validation/
│   │   │       └── schema.js
│   │   ├── ChatBot/                 # Fitur asisten AI Chat
│   │   ├── Dashboard/               # Fitur ringkasan dashboard & riwayat
│   │   ├── Menus/                   # Fitur manajemen katalog menu
│   │   │   ├── controller/
│   │   │   │   └── menuController.js
│   │   │   ├── repositories/
│   │   │   │   └── menuRepository.js
│   │   │   ├── routes/
│   │   │   │   └── index.js
│   │   │   └── validation/
│   │   │       └── schema.js
│   │   ├── Ulasan/                  # Fitur ulasan & sentimen pelanggan
│   │   └── Users/                   # Fitur akun pengguna (register & profil /auth/me)
│   │
│   ├── utils/
│   │   ├── prisma.js                # Singleton PrismaClient dengan PrismaPg adapter
│   │   └── response.js              # Template helper response JSON seragam
│   │
│   └── index.js                     # Entry point Express server
│
├── .env                             # Konfigurasi environment lokal (jangan di-commit)
├── .env.example                     # Template variabel environment
├── .gitignore
├── package.json
└── prisma.config.js                 # Konfigurasi Prisma CLI & datasource URL
```

### Peran Folder & Lapisan Arsitektur

| Folder / Layer | Fungsi |
| :--- | :--- |
| `src/index.js` | Inisialisasi Express, middleware global (`cors`, `express.json`), mounting `/api`, dan `errorHandler`. |
| `src/routes/index.js` | Menghubungkan seluruh route dari setiap folder di `src/services/`. |
| `src/middlewares/` | Middleware lintas fitur (validasi Joi, `authenticateToken`, dan penanganan error global). |
| `src/security/` | Pembuatan/verifikasi token JWT (`tokenManager.js`) dan konfigurasi cookie `HttpOnly` (`cookieOptions.js`). |
| `src/exceptions/` | Kumpulan class error terstruktur agar controller cukup `throw new ...Error()` tanpa kirim manual `res.status()`. |
| `src/utils/` | Utilitas bersama (`prisma.js` untuk koneksi DB, `response.js` untuk format JSON sukses/error). |
| `prisma/` | Skema database (`schema.prisma`) dan riwayat migrasi SQL (`migrations/`). |

Setiap fitur di `src/services/<NamaService>/` dibagi menjadi 4 lapisan:
1. **`routes/index.js`** — Menentukan path HTTP, memasang middleware `authenticateToken` dan `validate(...)`, lalu meneruskan ke controller.
2. **`validation/schema.js`** — Skema validasi payload **Joi**.
3. **`controller/`** — Pelaksana alur bisnis: memproses input, memanggil repository, melempar exception bila ada kondisi gagal, dan mengirim response lewat `utils/response.js`.
4. **`repositories/`** — Satu-satunya tempat melakukan query ke database menggunakan **Prisma Client**.

> **Aturan Kolaborasi:** Setiap fitur backend baru **wajib** mengikuti pola 4 lapisan di `src/services/<NamaService>/` dan didaftarkan di `src/routes/index.js`. Lihat batas arsitektur lengkap di [Panduan Memulai (`docs/START.md`)](../../docs/START.md).

---

## 2. Prasyarat

Pastikan perangkat sudah terpasang:
- **Node.js (LTS)** & **npm**
- **PostgreSQL** (lokal atau layanan cloud seperti Prisma Postgres / Supabase / Neon)

---

## 3. Cara Memulai (di Path `apps/server`)

Semua perintah berikut dijalankan dari dalam direktori **`apps/server`**:

### Langkah 1 — Masuk ke folder `apps/server` & install dependencies
```bash
cd apps/server
npm install
```

### Langkah 2 — Siapkan file `.env`
Salin file `.env.example` menjadi `apps/server/.env`, lalu sesuaikan nilainya:
```env
NODE_ENV=development
HOST=localhost
PORT=3000
CLIENT_URL=http://localhost:5173
AI_SERVICE_URL=http://localhost:8000

DATABASE_URL_PRISMA="postgresql://USER:PASSWORD@HOST:5432/NAMA_DB?sslmode=require"

ACCESS_TOKEN_KEY=ganti_dengan_secret_access_token_acak
REFRESH_TOKEN_KEY=ganti_dengan_secret_refresh_token_acak
ACCESS_TOKEN_AGE=1h
REFRESH_TOKEN_AGE=7d
```
> **Catatan:** Jangan pernah melakukan `commit` file `.env` yang berisi kredensial/password asli ke Git.

### Langkah 3 — Terapkan migrasi & generate Prisma Client
Jalankan perintah berikut untuk membuat tabel di PostgreSQL sesuai riwayat di `prisma/migrations/` dan menyiapkan `@prisma/client`:
```bash
npm run prisma:deploy
npm run prisma:generate
```

### Langkah 4 — Jalankan server
- **Mode Development** (auto-reload dengan `nodemon`):
  ```bash
  npm run dev
  ```
- **Mode Production / Normal**:
  ```bash
  npm start
  ```

### Langkah 5 — Cek server aktif
Buka `http://localhost:3000/` di browser atau Postman/cURL. Jika berhasil, server akan merespons:
```json
{
  "status": "ok",
  "message": "Agentris API is running"
}
```

---

## 4. Daftar Script (`package.json`)

| Script | Perintah Asli | Kegunaan |
| :--- | :--- | :--- |
| `npm start` | `node src/index.js` | Menjalankan server Express secara normal. |
| `npm run dev` | `nodemon src/index.js` | Menjalankan server dengan auto-reload saat file berubah. |
| `npm run prisma:generate` | `prisma generate` | Membangun ulang `@prisma/client` sesuai isi `prisma/schema.prisma`. |
| `npm run prisma:migrate` | `prisma migrate dev` | Membuat file migrasi baru saat development setelah mengubah `schema.prisma`. |
| `npm run prisma:deploy` | `prisma migrate deploy` | Menerapkan migrasi yang sudah ada di `prisma/migrations/` ke database. |
| `npm run prisma:studio` | `prisma studio` | Membuka antarmuka web lokal untuk melihat & mengelola isi tabel database. |

---

## 5. Endpoint yang Tersedia Saat Ini

| Modul | Method | Endpoint | Keterangan |
| :--- | :---: | :--- | :--- |
| Health | `GET` | `/` | Cek status server aktif |
| Users | `POST` | `/api/auth/register` | Registrasi akun baru |
| Auth | `POST` | `/api/auth/login` | Login & set cookie `HttpOnly` (`accessToken` + `refreshToken`) |
| Auth | `POST` | `/api/auth/refresh` | Perbarui cookie `accessToken` memakai cookie `refreshToken` |
| Auth | `POST` | `/api/auth/logout` | Cabut refresh token & hapus cookie sesi |
| Users | `GET` | `/api/auth/me` | Ambil profil pengguna aktif (terproteksi `authenticateToken`) |
| Catatan | `GET` | `/api/catatan` | Gabungan pemasukan & pengeluaran per item + `balance` (`?startDate=&endDate=&sumberData=`) |
| Catatan | `GET` | `/api/penjualan` | Daftar nota pemasukan |
| Catatan | `POST` | `/api/penjualan` | Tambah nota pemasukan (`namaPembeli`: Umum/GoFood/ShopeeFood) |
| Catatan | `GET` | `/api/penjualan/:id` | Detail 1 nota |
| Catatan | `PUT` | `/api/penjualan/:id` | Ubah nota (item lama pakai `idDetail`, item baru pakai `menuId`) |
| Catatan | `DELETE` | `/api/penjualan/:id` | Hapus nota beserta detailnya |
| Catatan | `GET` | `/api/pengeluaran` | Daftar pengeluaran |
| Catatan | `POST` | `/api/pengeluaran` | Tambah pengeluaran multi-item (`kategori`: Umum/GoFood/ShopeeFood) |
| Catatan | `PUT` | `/api/pengeluaran/:id` | Ubah 1 item pengeluaran |
| Catatan | `DELETE` | `/api/pengeluaran/:id` | Hapus 1 item pengeluaran |
| Menus | `GET` | `/api/menus` | Ambil semua menu (`?search=`, `?kategori=`, `?aktif=`) |
| Menus | `GET` | `/api/menus/name/:name` | Cari menu berdasarkan nama |
| Menus | `GET` | `/api/menus/:id` | Detail menu berdasarkan ID |
| Menus | `POST` | `/api/menus` | Tambah menu baru *(owner)* |
| Menus | `PUT` | `/api/menus/:id` | Perbarui menu *(owner)* |
| Menus | `DELETE` | `/api/menus/:id` | Hapus menu *(owner)* |
| Ulasan | `GET` | `/api/ulasan` | Daftar ulasan + ringkasan sentimen (`?startDate=&endDate=&sentimen=&sumber=&search=`) |
| Ulasan | `POST` | `/api/ulasan` | Simpan ulasan; sentimen dari AI Service `/sentiment` bila tersedia, jika tidak `null` |
| Ulasan | `DELETE` | `/api/ulasan/:id` | Hapus ulasan *(owner)* |

Seluruh endpoint selain `/`, `/api/auth/register`, `/api/auth/login`, `/api/auth/refresh`, dan `/api/auth/logout` memakai `authenticateToken`. Tanda *(owner)* berarti juga memakai `authorizeRole('owner')`. Modul `Dashboard` dan `ChatBot` masih berupa file kosong (rencana).

> **Migrasi baru:** `prisma/migrations/20261207000000_add_pengeluaran_kategori` menambah kolom `pengeluaran.kategori`. Jalankan `npm run prisma:migrate` (development) atau `npm run prisma:deploy` lalu `npm run prisma:generate`.

Untuk spesifikasi kontrak request/response lengkap dan skema tabel database, lihat dokumentasi utama:
- [Kontrak API (`docs/API_CONTRACT.md`)](../../docs/API_CONTRACT.md)
- [Skema Database (`docs/DATABASE_SCHEMA.md`)](../../docs/DATABASE_SCHEMA.md)

---

## 6. Alur Kerja Pengembangan & Prisma

- **Setelah `git pull` perubahan terbaru:**
  1. Jika `package.json` berubah: `npm install`
  2. Sinkronkan migrasi database & client:
     ```bash
     npm run prisma:deploy
     npm run prisma:generate
     ```
- **Jika mengubah struktur tabel di `prisma/schema.prisma`:**
  ```bash
  npm run prisma:migrate -- --name nama_perubahan
  npm run prisma:generate
  ```
  Pastikan file `prisma/schema.prisma` dan seluruh folder `prisma/migrations/` ikut di-commit ke Git agar struktur database tim tetap seragam.
