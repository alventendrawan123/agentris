# Kontrak API — Agentris

Dokumen ini adalah acuan bersama komunikasi data antara **Frontend (`apps/client`)**, **Backend (`apps/server`)**, dan **AI Service (`apps/ai-service`)**.

> **Catatan Sinkronisasi:** Kontrak ini memakai format response sederhana yang seragam dengan `apps/server/src/utils/response.js` dan `apps/server/src/middlewares/error.js`, disinkronkan dengan endpoint aktual di `apps/server` (`Menus` & `Catatan`), skema database di [DATABASE_SCHEMA.md](DATABASE_SCHEMA.md), struktur folder di [START.md](START.md), serta implementasi aktual `apps/ai-service/app/main.py`.

---

## 1. Arsitektur & Base URL

```text
Frontend (Vite :5173)  ──▶  Backend API (Express :3000/api)  ──▶  PostgreSQL (Prisma)
                                         │
                                         ▼
                             AI Service (FastAPI :8000)
```

| Service | Folder | Base URL (Development) | Akses |
| :--- | :--- | :--- | :--- |
| **Frontend** | `apps/client` | `http://localhost:5173` | Browser / User |
| **Backend API** | `apps/server` | `http://localhost:3000/api` | Publik (diakses Frontend via CORS) |
| **AI Service** | `apps/ai-service` | `http://localhost:8000` | Internal (hanya diakses Backend) |

> **Aturan Integrasi, Struktur & Keamanan:**
> 1. Frontend **tidak** memanggil AI Service secara langsung. Seluruh permintaan database & AI melewati Backend (`http://localhost:3000/api`).
> 2. Di Frontend (`apps/client`), seluruh fungsi HTTP Axios wajib ditempatkan di `apps/client/src/apis/` (jangan membuat `src/services/`). Di Backend (`apps/server`), setiap endpoint wajib diimplementasikan di `apps/server/src/services/<NamaDomain>/` (4 lapisan: `routes`, `validation`, `controller`, `repositories`) dan didaftarkan di `src/routes/index.js`. Lihat aturan lengkap di [START.md](START.md).
> 3. Field sensitif seperti `sumberData` (`"aplikasi"` vs `"chat"`), harga menu resmi (`price`), dan kalkulasi `subtotal`/`total` **selalu ditentukan di Backend**.
> 4. Mutasi transaksi via AI ChatBot (`pemasukan` / `pengeluaran`) **wajib melalui konfirmasi pengguna** (`POST /api/chat` → `POST /api/chat/confirm`) sebelum disimpan ke database.
> 5. Pengelolaan & verifikasi JWT (`accessToken`, `refreshToken`) sepenuhnya ditangani di Backend (`src/security/tokenManager.js`, `src/middlewares/auth.js`, `src/services/Authentication/`). Frontend **tidak** menyimpan atau membaca token.

---

## 2. Konvensi & Template Request / Response

### Header Standar
```http
Content-Type: application/json
Accept: application/json
```
> **Autentikasi:** Memakai **cookie `HttpOnly`** (`accessToken` & `refreshToken`) yang diatur dan diverifikasi penuh oleh Backend. Frontend wajib memakai `withCredentials: true` dan tidak menyimpan token di JavaScript (`localStorage`/`sessionStorage`). *(Untuk pengujian di Postman/cURL, `authenticateToken` juga tetap menerima header `Authorization: Bearer <accessToken>`.)*

### Format Data
- **Tanggal:** `YYYY-MM-DD` (WIB / `Asia/Jakarta`), contoh `"2026-12-03"`.
- **Jam:** `HH:mm` (24 jam, WIB), contoh `"12:20"`.
- **Timestamp:** ISO 8601 UTC, contoh `"2026-12-03T05:20:00.000Z"`.
- **Nominal Rupiah:** `integer` tanpa desimal, contoh `15000`.
- **Naming Field:** `camelCase` di seluruh JSON Backend API. *(Mapping dari `snake_case` database/AI Service dilakukan di Backend.)*

### Template Request Body (`req.body`)
Request body cukup berisi **payload inti** yang dibutuhkan endpoint (tidak dibungkus `status`/`message`), contoh:
```json
{
  "text": "Terjual 3 soto ayam & 2 teh es"
}
```

### Template Response Backend (Sederhana & Seragam)

Seluruh endpoint Backend (`apps/server`) **hanya** menggunakan 3 bentuk JSON berikut (sesuai `src/utils/response.js` dan `src/middlewares/error.js`):

**1. Sukses dengan Data (`200` / `201`):**
```json
{
  "status": "success",
  "message": "Daftar catatan berhasil diambil",
  "data": {
    "balance": {},
    "transactions": []
  }
}
```

**2. Sukses tanpa Data (`200`, mis. logout):**
```json
{
  "status": "success",
  "message": "Logout berhasil"
}
```

**3. Gagal / Error (`4xx` → `"fail"`, `5xx` → `"error"`):**
```json
{
  "status": "fail",
  "message": "Pesan kesalahan yang jelas"
}
```
*(Tidak ada field tambahan di top-level seperti `meta`, `errors`, atau `code`. Untuk error validasi Joi `400`, rincian kesalahan digabung ke dalam string `message`.)*

### Kode Status HTTP

| HTTP Status | `status` | Keterangan |
| :---: | :--- | :--- |
| `200` | `success` | Request berhasil (`GET`, update, delete, logout). |
| `201` | `success` | Resource baru berhasil dibuat (`POST` transaksi/menu/ulasan/register). |
| `400` | `fail` | Validasi input gagal / format salah / rentang tanggal terbalik. |
| `401` | `fail` | Tidak terautentikasi (token tidak ada, salah, atau kedaluwarsa). |
| `403` | `fail` | Tidak memiliki izin akses (*role* tidak sesuai). |
| `404` | `fail` | Resource atau ID tidak ditemukan. |
| `409` | `fail` | Konflik data (email/nama menu sudah terdaftar, atau konfirmasi chat sudah diproses). |
| `500` | `error` | Kesalahan tak terduga di server. |
| `503` | `error` | Layanan AI sedang tidak tersedia / model belum siap. |

---

## 3. Ringkasan Seluruh Endpoint

| Service | Method | Endpoint | Auth | Status | Modul Backend / Keterangan |
| :--- | :---: | :--- | :--- | :---: | :--- |
| Backend | `GET` | `/` | Publik | Aktif | `src/index.js` — Cek server hidup |
| Backend | `GET` | `/api/health` | Publik | Rencana | Cek status server, DB, & AI Service |
| Backend | `POST` | `/api/auth/register` | Publik | Aktif | `services/Users` — Registrasi akun |
| Backend | `POST` | `/api/auth/login` | Publik | Aktif | `services/Authentication` — Login JWT |
| Backend | `POST` | `/api/auth/refresh` | Cookie `refreshToken` | Aktif | `services/Authentication` — Perbarui cookie `accessToken` |
| Backend | `POST` | `/api/auth/logout` | Cookie `accessToken` | Aktif | `services/Authentication` — Hapus cookie & cabut refresh token |
| Backend | `GET` | `/api/auth/me` | Cookie `accessToken` | Aktif | `services/Users` — Profil user aktif |
| Backend | `GET` | `/api/menus` | Cookie* | Aktif | `services/Menus` — Daftar menu (`?search=&kategori=&aktif=`) |
| Backend | `GET` | `/api/menus/name/:name` | Cookie* | Aktif | `services/Menus` — Cari menu berdasarkan nama |
| Backend | `GET` | `/api/menus/:id` | Cookie* | Aktif | `services/Menus` — Detail menu berdasarkan ID |
| Backend | `POST` | `/api/menus` | Cookie* | Aktif | `services/Menus` — Tambah menu baru |
| Backend | `PUT` | `/api/menus/:id` | Cookie* | Aktif | `services/Menus` — Perbarui menu |
| Backend | `DELETE` | `/api/menus/:id` | Cookie* | Aktif | `services/Menus` — Hapus menu |
| Backend | `GET` | `/api/catatan` | Cookie* | Aktif | `services/Catatan` — Gabungan pemasukan & pengeluaran + `balance` |
| Backend | `GET` | `/api/penjualan` | Cookie* | Aktif | `services/Catatan` — Daftar pemasukan / nota penjualan |
| Backend | `POST` | `/api/penjualan` | Cookie* | Aktif | `services/Catatan` — Simpan nota pemasukan |
| Backend | `GET` | `/api/pengeluaran` | Cookie* | Aktif | `services/Catatan` — Daftar pengeluaran |
| Backend | `POST` | `/api/pengeluaran` | Cookie* | Aktif | `services/Catatan` — Simpan pengeluaran (mendukung multi-item) |
| Backend | `GET` | `/api/dashboard` | Cookie `accessToken` | Rencana | `services/Dashboard` — Saldo, grafik adaptif, top menu, transaksi terbaru, sentimen |
| Backend | `GET` | `/api/riwayat` | Cookie `accessToken` | Rencana | `services/Dashboard` — Riwayat terfilter periode & tipe + pagination |
| Backend | `GET` | `/api/ulasan` | Cookie `accessToken` | Rencana | `services/Ulasan` — Daftar ulasan & ringkasan sentimen |
| Backend | `POST` | `/api/ulasan` | Cookie `accessToken` | Rencana | `services/Ulasan` — Simpan ulasan + analisis sentimen AI |
| Backend | `DELETE` | `/api/ulasan/:id` | Cookie (`owner`) | Rencana | `services/Ulasan` — Hapus ulasan |
| Backend | `GET` | `/api/chat/history` | Cookie `accessToken` | Rencana | `services/ChatBot` — Riwayat percakapan & status konfirmasi |
| Backend | `POST` | `/api/chat` | Cookie `accessToken` | Rencana | `services/ChatBot` — Kirim pesan AI (task konfirmasi atau jawaban pertanyaan) |
| Backend | `POST` | `/api/chat/confirm` | Cookie `accessToken` | Rencana | `services/ChatBot` — Setujui / batalkan konfirmasi eksekusi tool |
| AI Service | `GET` | `/health` | Internal | Aktif | Cek proses FastAPI |
| AI Service | `POST` | `/classify` | Internal | Aktif | Klasifikasi 4 intent (`pemasukan`, `pengeluaran`, `rekap`, `di_luar_konteks`) |
| AI Service | `POST` | `/extract` | Internal | Rencana | Ekstraksi item transaksi / parameter query rekap |
| AI Service | `POST` | `/sentiment` | Internal | Rencana | Klasifikasi sentimen ulasan (`positif`, `netral`, `negatif`) |

> `*` Middleware `authenticateToken` dipasang pada route `Menus` & `Catatan` setelah service `Authentication` aktif.

---

## 4. Alur Kerja AI ChatBot (Ringkas)

Endpoint `POST /api/chat` menangani **2 jenis masukan utama**:

1. **Input berupa Task (Perintah Pencatatan: `pemasukan` atau `pengeluaran`):**
   - Backend tidak langsung menyimpan ke tabel transaksi.
   - Backend menyimpan draft ke `chat_logs` (`status_konfirmasi = 'pending'`) dan mengembalikan:
     - `data.reply`: pesan pengantar dari AI.
     - `data.confirmation`: objek konfirmasi menjalankan tool (`actionId`, `tool`, `title`, `description`, `summary`, `status: "pending"`, `draft`) yang langsung dirender oleh `ChatConfirmation.jsx`.
   - Eksekusi tool simpan transaksi baru dijalankan saat pengguna menekan **Konfirmasi** (`POST /api/chat/confirm` dengan `decision: "approved"`). Jika menekan **Batal** (`decision: "rejected"`), transaksi tidak disimpan.

2. **Input berupa Pertanyaan / Non-Task (`rekap`, butuh klarifikasi, atau `di_luar_konteks`):**
   - Untuk pertanyaan rekap: Backend mengambil angka aktual dari PostgreSQL lalu menyusun jawabannya di `data.reply`.
   - Untuk pesan ambigu / di luar konteks: Backend mengembalikan permintaan klarifikasi / penolakan sopan di `data.reply`.
   - `data.confirmation` bernilai `null`.

```mermaid
sequenceDiagram
    actor User as Pak Tommy (Client)
    participant BE as Backend (/api/chat)
    participant AI as AI Service (:8000)
    participant DB as PostgreSQL

    User->>BE: POST /api/chat { text }
    BE->>AI: POST /classify { text }
    AI-->>BE: { intent, confidence, perlu_konfirmasi }

    alt Input berupa Task (pemasukan / pengeluaran jelas)
        BE->>AI: POST /extract { text, intent, reference_date, menus }
        AI-->>BE: { tanggal, items[], needs_clarification }
        BE->>DB: INSERT chat_logs (action_id, draft_payload, status='pending')
        BE-->>User: { status, message, data: { reply, confirmation } }
        User->>BE: POST /api/chat/confirm { actionId, decision }
        alt decision = approved
            BE->>DB: Simpan ke penjualan/pengeluaran + update chat_logs ('approved')
            BE-->>User: 201 { status, message, data: { actionId, status, reply, transaction } }
        else decision = rejected
            BE->>DB: Update chat_logs ('rejected')
            BE-->>User: 200 { status, message, data: { actionId, status, reply, transaction: null } }
        end
    else Input berupa Pertanyaan (rekap / klarifikasi / di_luar_konteks)
        opt intent = rekap
            BE->>AI: POST /extract { text, intent: "rekap", reference_date }
            AI-->>BE: { period, start_date, end_date, metric }
            BE->>DB: Query data rekap aktual
        end
        BE->>DB: INSERT chat_logs (status='none')
        BE-->>User: { status, message, data: { reply, confirmation: null } }
    end
```

---

## 5. Spesifikasi Backend API (`http://localhost:3000/api`)

---

### 5.1 Health Check

#### `GET /` *(Aktif)*
**Response `200 OK`:**
```json
{
  "status": "ok",
  "message": "Agentris API is running"
}
```

#### `GET /api/health` *(Rencana)*
**Response `200 OK`:**
```json
{
  "status": "success",
  "message": "Agentris API berjalan normal",
  "data": {
    "server": "ok",
    "database": "ok",
    "aiService": "ok"
  }
}
```

---

### 5.2 Pengguna & Autentikasi (`services/Users` & `services/Authentication`)

Role pengguna: `owner` (akses penuh) dan `staff` (tanpa hapus ulasan).

#### `POST /api/auth/register`
**Request Body:**
```json
{
  "nama": "Pak Tommy",
  "email": "tommy@agentris.id",
  "password": "Password123"
}
```
- Validasi: `nama` (2–100 karakter), `email` (valid & unik, lowercase), `password` (8–100 karakter).

**Response `201 Created`:**
```json
{
  "status": "success",
  "message": "Registrasi berhasil",
  "data": {
    "user": {
      "id": "USR-001",
      "nama": "Pak Tommy",
      "initials": "PT",
      "email": "tommy@agentris.id",
      "role": "owner",
      "createdAt": "2026-12-01T01:55:00.000Z"
    }
  }
}
```
**Error:** `400` (validasi gagal) atau `409` (`{ "status": "fail", "message": "Email sudah terdaftar" }`).

---

#### `POST /api/auth/login`
**Request Body:**
```json
{
  "email": "tommy@agentris.id",
  "password": "Password123"
}
```

**Response `200 OK`:**
Backend juga mengirim header `Set-Cookie: accessToken=...; HttpOnly` dan `Set-Cookie: refreshToken=...; HttpOnly; Path=/api/auth`. Token tidak dikembalikan di JSON body:
```json
{
  "status": "success",
  "message": "Login berhasil",
  "data": {
    "user": {
      "id": "USR-001",
      "nama": "Pak Tommy",
      "initials": "PT",
      "email": "tommy@agentris.id",
      "role": "owner"
    }
  }
}
```
**Error `401`:** `{ "status": "fail", "message": "Email atau password salah" }`.

---

#### `POST /api/auth/refresh` *(Cookie `refreshToken`)*
Tidak membutuhkan request body; Backend membaca cookie `refreshToken` dan menerbitkan cookie `accessToken` baru.

**Response `200 OK`:**
```json
{
  "status": "success",
  "message": "Token berhasil diperbarui"
}
```

---

#### `POST /api/auth/logout` *(Cookie `accessToken`)*
Tidak membutuhkan request body; Backend menghapus cookie `accessToken` & `refreshToken` serta mencabut sesi di tabel `refresh_tokens`.

**Response `200 OK`:**
```json
{
  "status": "success",
  "message": "Logout berhasil"
}
```

---

#### `GET /api/auth/me` *(Cookie `accessToken`)*
**Response `200 OK`:**
```json
{
  "status": "success",
  "message": "Profil berhasil diambil",
  "data": {
    "id": "USR-001",
    "nama": "Pak Tommy",
    "initials": "PT",
    "email": "tommy@agentris.id",
    "role": "owner"
  }
}
```

---

### 5.3 Katalog Menu (`services/Menus`) *(Aktif)*

#### `GET /api/menus`
Query opsional: `search` (substring nama menu), `kategori`, `aktif` (`true`/`false`).

**Response `200 OK`:**
```json
{
  "status": "success",
  "message": "Daftar menu berhasil diambil",
  "data": [
    {
      "id": "M001",
      "name": "Soto Ayam",
      "kategori": "Soto",
      "price": 10000,
      "image": null,
      "aktif": true,
      "createdAt": "2026-12-03T05:00:00.000Z",
      "updatedAt": "2026-12-03T05:00:00.000Z"
    }
  ]
}
```

#### `GET /api/menus/name/:name`
Mencari daftar menu berdasarkan substring nama (case-insensitive). Mengembalikan `200 OK` dengan `data: [...]` atau `404` jika kosong.

#### `GET /api/menus/:id`
Mengambil detail 1 menu berdasarkan `idMenu`. Mengembalikan `200 OK` dengan `data: { id, name, kategori, price, image, aktif, createdAt, updatedAt }` atau `404`.

#### `POST /api/menus`
**Request Body:**
```json
{
  "name": "Soto Ayam",
  "kategori": "Soto",
  "price": 10000,
  "image": null,
  "aktif": true
}
```
- Validasi: `name` (wajib, 1–100 karakter, unik), `kategori` (wajib, 1–50 karakter), `price` (wajib, integer `>= 0`), `image` (opsional), `aktif` (opsional, default `true`).

**Response `201 Created`:**
```json
{
  "status": "success",
  "message": "Menu berhasil ditambahkan",
  "data": {
    "id": "M001",
    "name": "Soto Ayam",
    "kategori": "Soto",
    "price": 10000,
    "image": null,
    "aktif": true,
    "createdAt": "2026-12-03T05:00:00.000Z",
    "updatedAt": "2026-12-03T05:00:00.000Z"
  }
}
```

#### `PUT /api/menus/:id`
**Request Body** *(minimal 1 field)*:
```json
{
  "price": 12000,
  "aktif": true
}
```
**Response `200 OK`:** `{ "status": "success", "message": "Menu berhasil diperbarui", "data": { ... } }`.

#### `DELETE /api/menus/:id`
**Response `200 OK`:** `{ "status": "success", "message": "Menu berhasil dihapus", "data": { ... } }`.

---

### 5.4 Catatan Transaksi (`services/Catatan`) *(Aktif)*

#### `GET /api/catatan`
Mengambil gabungan seluruh catatan pemasukan & pengeluaran beserta ringkasan `balance`.
Query opsional: `startDate` (`YYYY-MM-DD`), `endDate` (`YYYY-MM-DD`), `sumberData` (`aplikasi` | `chat` | `sintetis` | `primer`).

**Response `200 OK`:**
```json
{
  "status": "success",
  "message": "Daftar catatan berhasil diambil",
  "data": {
    "balance": {
      "pemasukan": 8501500,
      "pengeluaran": 3691500,
      "selisih": 4810000
    },
    "transactions": [
      {
        "id": "PJ-01148-01",
        "transaksiId": "PJ-01148",
        "tanggal": "2026-12-03",
        "jam": "12:20",
        "namaItem": "Soto Ayam",
        "jumlah": 3,
        "totalHarga": 30000,
        "tipe": "pemasukan",
        "createdAt": "2026-12-03T05:20:00.000Z"
      },
      {
        "id": "PG-00457",
        "transaksiId": "PG-00457",
        "tanggal": "2026-12-03",
        "jam": "07:20",
        "namaItem": "Ayam 4 kg",
        "jumlah": 1,
        "totalHarga": 148000,
        "tipe": "pengeluaran",
        "createdAt": "2026-12-03T00:20:00.000Z"
      }
    ]
  }
}
```

---

#### `GET /api/penjualan`
Query opsional: `startDate`, `endDate`, `sumberData`.

**Response `200 OK`:**
```json
{
  "status": "success",
  "message": "Daftar pemasukan berhasil diambil",
  "data": {
    "totalPemasukan": 26000,
    "totalTransaksi": 1,
    "pemasukan": [
      {
        "idTransaksi": "PJ-01149",
        "tanggal": "2026-12-03",
        "jam": "12:20",
        "namaPembeli": "Umum",
        "sumberData": "aplikasi",
        "totalItem": 4,
        "totalTransaksi": 26000,
        "items": [
          { "idDetail": "PJ-01149-01", "menuId": "M001", "name": "Soto Ayam", "price": 10000, "quantity": 2, "subtotal": 20000 },
          { "idDetail": "PJ-01149-02", "menuId": "M012", "name": "Teh Es", "price": 3000, "quantity": 2, "subtotal": 6000 }
        ],
        "createdAt": "2026-12-03T05:20:00.000Z"
      }
    ]
  }
}
```

---

#### `POST /api/penjualan`
Menyimpan 1 nota penjualan. Backend otomatis mengambil `name` & `price` resmi dari tabel `menus`, menghitung `subtotal` & `totalTransaksi`, serta mengisi `sumberData = "aplikasi"`.

**Request Body:**
```json
{
  "tanggal": "2026-12-03",
  "namaPembeli": "Umum",
  "items": [
    { "menuId": "M001", "quantity": 2 },
    { "menuId": "M012", "quantity": 2 }
  ]
}
```
- Validasi: `tanggal` (wajib, `YYYY-MM-DD`), `namaPembeli` (opsional, default `"Umum"`, maks. 100 karakter), `items` (minimal 1 elemen; `menuId` wajib ada & aktif; `quantity` integer `>= 1`).

**Response `201 Created`:**
```json
{
  "status": "success",
  "message": "Pesanan berhasil disimpan",
  "data": {
    "idTransaksi": "PJ-01149",
    "tanggal": "2026-12-03",
    "jam": "12:20",
    "namaPembeli": "Umum",
    "sumberData": "aplikasi",
    "totalItem": 4,
    "totalTransaksi": 26000,
    "items": [
      { "idDetail": "PJ-01149-01", "menuId": "M001", "name": "Soto Ayam", "price": 10000, "quantity": 2, "subtotal": 20000 },
      { "idDetail": "PJ-01149-02", "menuId": "M012", "name": "Teh Es", "price": 3000, "quantity": 2, "subtotal": 6000 }
    ],
    "createdAt": "2026-12-03T05:20:00.000Z"
  }
}
```

---

#### `GET /api/pengeluaran`
Query opsional: `startDate`, `endDate`, `sumberData`.

**Response `200 OK`:**
```json
{
  "status": "success",
  "message": "Daftar pengeluaran berhasil diambil",
  "data": {
    "totalPengeluaran": 91000,
    "totalItem": 2,
    "pengeluaran": [
      {
        "idPengeluaran": "PG-00458",
        "batchId": "BATCH-20261203-1234",
        "tanggal": "2026-12-03",
        "jam": "08:15",
        "item": "Ayam 2 kilo",
        "keterangan": null,
        "harga": 74000,
        "sumberData": "aplikasi",
        "createdAt": "2026-12-03T01:15:00.000Z"
      }
    ]
  }
}
```

---

#### `POST /api/pengeluaran`
Menyimpan 1 atau beberapa item pengeluaran dalam 1 transaksi atomik. Jika lebih dari 1 item, Backend otomatis membuat `batchId`.

**Request Body:**
```json
{
  "tanggal": "2026-12-03",
  "items": [
    { "item": "Ayam 2 kilo", "harga": 74000 },
    { "item": "Bumbu racik", "harga": 15000 }
  ]
}
```
- Validasi: `tanggal` (wajib, `YYYY-MM-DD`), `items` (minimal 1 elemen; `item` 1–150 karakter; `harga` integer `>= 1`; `keterangan` opsional).

**Response `201 Created`:**
```json
{
  "status": "success",
  "message": "Pengeluaran berhasil disimpan",
  "data": {
    "batchId": "BATCH-20261203-1234",
    "tanggal": "2026-12-03",
    "jam": "08:15",
    "sumberData": "aplikasi",
    "totalItem": 2,
    "totalBelanja": 89000,
    "records": [
      {
        "idPengeluaran": "PG-00458",
        "batchId": "BATCH-20261203-1234",
        "tanggal": "2026-12-03",
        "jam": "08:15",
        "item": "Ayam 2 kilo",
        "keterangan": null,
        "harga": 74000,
        "sumberData": "aplikasi",
        "createdAt": "2026-12-03T01:15:00.000Z"
      },
      {
        "idPengeluaran": "PG-00459",
        "batchId": "BATCH-20261203-1234",
        "tanggal": "2026-12-03",
        "jam": "08:15",
        "item": "Bumbu racik",
        "keterangan": null,
        "harga": 15000,
        "sumberData": "aplikasi",
        "createdAt": "2026-12-03T01:15:00.000Z"
      }
    ]
  }
}
```

---

### 5.5 Dashboard & Riwayat (`services/Dashboard`)

#### `GET /api/dashboard`
Query: `period` (`"hari"` | `"minggu"` | `"bulan"` | `"tahun"` | `"custom"`, default `"minggu"`), serta `startDate` & `endDate` (wajib jika `period=custom`).

**Aturan Grafik Adaptif (`data.chart`):**
- `hari` (atau `custom` 1 hari) → `type: "bar"`, `granularity: "time_slot"` (`Pagi`, `Siang`, `Sore`, `Malam`)
- `minggu` (atau `custom` 2–14 hari) → `type: "bar"`, `granularity: "day"`
- `bulan` (atau `custom` 15–62 hari) → `type: "area"`, `granularity: "day"`
- `tahun` (atau `custom` > 62 hari) → `type: "bar"`, `granularity: "month"` (`Jan`–`Des`)

**Response `200 OK`:**
```json
{
  "status": "success",
  "message": "Ringkasan dashboard berhasil diambil",
  "data": {
    "filter": {
      "period": "minggu",
      "startDate": "2026-11-27",
      "endDate": "2026-12-03"
    },
    "balance": {
      "pemasukan": 3180000,
      "pengeluaran": 1119000,
      "selisih": 2061000
    },
    "chart": {
      "type": "bar",
      "granularity": "day",
      "series": [
        { "key": "2026-11-27", "label": "Jum", "fullDate": "Jumat, 27 Nov 2026", "pemasukan": 483000, "pengeluaran": 240000 },
        { "key": "2026-12-03", "label": "Kam", "fullDate": "Kamis, 3 Des 2026", "pemasukan": 791000, "pengeluaran": 224000 }
      ]
    },
    "topMenus": [
      { "rank": 1, "menuId": "M001", "name": "Soto Ayam", "sold": 86, "revenue": 860000 },
      { "rank": 2, "menuId": "M012", "name": "Teh Es", "sold": 79, "revenue": 237000 }
    ],
    "recentTransactions": [
      { "id": "PJ-01149-01", "transaksiId": "PJ-01149", "tanggal": "2026-12-03", "jam": "20:10", "namaItem": "Teh Es", "jumlah": 12, "totalHarga": 36000, "tipe": "pemasukan" }
    ],
    "sentiment": {
      "total": 8,
      "positif": 5,
      "negatif": 2,
      "netral": 1,
      "positifPct": 63,
      "negatifPct": 25,
      "netralPct": 12
    }
  }
}
```

---

#### `GET /api/riwayat`
Query: `period` (default `"bulan"`), `startDate`, `endDate`, `type` (`"semua"` | `"pemasukan"` | `"pengeluaran"`, default `"semua"`), `page` (default `1`), `limit` (default `50`, maks. `200`).

**Response `200 OK`:**
```json
{
  "status": "success",
  "message": "Riwayat transaksi berhasil diambil",
  "data": {
    "filter": {
      "period": "bulan",
      "startDate": "2026-11-04",
      "endDate": "2026-12-03",
      "type": "semua"
    },
    "balance": {
      "pemasukan": 8501500,
      "pengeluaran": 3691500,
      "selisih": 4810000
    },
    "transactions": [
      {
        "id": "PJ-01148-01",
        "transaksiId": "PJ-01148",
        "tanggal": "2026-12-03",
        "jam": "12:20",
        "namaItem": "Soto Ayam",
        "jumlah": 3,
        "totalHarga": 30000,
        "tipe": "pemasukan"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 50,
      "total": 142,
      "totalPages": 3
    }
  }
}
```

---

### 5.6 Ulasan Pelanggan & Sentimen (`services/Ulasan`)

#### `GET /api/ulasan`
Query opsional: `period`, `startDate`, `endDate`, `sentimen` (`semua` | `positif` | `netral` | `negatif`), `sumber` (`semua` | `google_maps` | `gofood` | `shopeefood` | `manual`), `search`, `page`, `limit`.

**Response `200 OK`:**
```json
{
  "status": "success",
  "message": "Daftar ulasan berhasil diambil",
  "data": {
    "summary": {
      "total": 12,
      "positif": 8,
      "netral": 1,
      "negatif": 3,
      "positifPct": 67,
      "netralPct": 8,
      "negatifPct": 25,
      "averageRating": 4.2
    },
    "reviews": [
      {
        "id": "REV-001",
        "sumber": "google_maps",
        "namaPelanggan": "Budi Santoso",
        "rating": 5,
        "isiUlasan": "Soto ayamnya gurih dan porsinya pas.",
        "sentimen": "positif",
        "confidence": 0.94,
        "tanggal": "2026-12-03"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 12,
      "totalPages": 1
    }
  }
}
```

---

#### `POST /api/ulasan`
Backend meneruskan teks ulasan ke AI Service (`POST /sentiment`) untuk melabeli `sentimen` & `confidence` sebelum disimpan.

**Request Body:**
```json
{
  "reviews": [
    {
      "sumber": "google_maps",
      "namaPelanggan": "Budi Santoso",
      "rating": 5,
      "isiUlasan": "Soto ayamnya gurih dan porsinya pas.",
      "tanggal": "2026-12-03"
    }
  ]
}
```

**Response `201 Created`:**
```json
{
  "status": "success",
  "message": "1 ulasan berhasil disimpan dan dianalisis",
  "data": {
    "saved": [
      {
        "id": "REV-013",
        "sumber": "google_maps",
        "namaPelanggan": "Budi Santoso",
        "rating": 5,
        "isiUlasan": "Soto ayamnya gurih dan porsinya pas.",
        "sentimen": "positif",
        "confidence": 0.94,
        "tanggal": "2026-12-03"
      }
    ]
  }
}
```

---

#### `DELETE /api/ulasan/:id` *(Bearer Token — khusus `owner`)*
**Response `200 OK`:**
```json
{
  "status": "success",
  "message": "Ulasan berhasil dihapus"
}
```

---

### 5.7 AI ChatBot (`services/ChatBot`)

#### `POST /api/chat`
Mengirim teks pesan ke asisten Agentris.

**Request Body:**
```json
{
  "text": "Terjual 3 soto ayam & 2 teh es"
}
```
*(Field opsional: `"tanggal": "2026-12-03"`, default hari ini WIB. Validasi: `text` wajib, 1–500 karakter.)*

##### Kasus 1 — Input berupa Task (Pencatatan Pemasukan / Pengeluaran → Perlu Konfirmasi Tool)
Contoh `pemasukan`:
```json
{
  "status": "success",
  "message": "Draft transaksi siap dikonfirmasi",
  "data": {
    "reply": "Sebelum dicatat, mohon konfirmasi detail pemasukan berikut:",
    "confirmation": {
      "actionId": "ACT-00125",
      "tool": "create_penjualan",
      "title": "Tambah catatan pemasukan?",
      "description": "3x Soto Ayam (Rp30.000), 2x Teh Es (Rp6.000) • Total Rp36.000",
      "summary": "Catatan pemasukan (Rp36.000)",
      "status": "pending",
      "draft": {
        "tanggal": "2026-12-03",
        "items": [
          { "menuId": "M001", "name": "Soto Ayam", "quantity": 3, "price": 10000, "subtotal": 30000 },
          { "menuId": "M012", "name": "Teh Es", "quantity": 2, "price": 3000, "subtotal": 6000 }
        ],
        "total": 36000
      }
    }
  }
}
```

Contoh `pengeluaran` (`"Belanja ayam 2 kg 74rb"`):
```json
{
  "status": "success",
  "message": "Draft transaksi siap dikonfirmasi",
  "data": {
    "reply": "Sebelum dicatat, mohon konfirmasi detail pengeluaran berikut:",
    "confirmation": {
      "actionId": "ACT-00126",
      "tool": "create_pengeluaran",
      "title": "Tambah catatan pengeluaran?",
      "description": "Ayam 2 kg • Rp74.000 (2026-12-03)",
      "summary": "Catatan pengeluaran Ayam 2 kg (Rp74.000)",
      "status": "pending",
      "draft": {
        "tanggal": "2026-12-03",
        "items": [
          { "item": "Ayam 2 kg", "harga": 74000 }
        ],
        "total": 74000
      }
    }
  }
}
```

##### Kasus 2 — Input berupa Pertanyaan (Rekap, Klarifikasi, atau Di Luar Konteks)
Contoh pertanyaan rekap (`"Rekap pemasukan hari ini"`):
```json
{
  "status": "success",
  "message": "Jawaban asisten berhasil diambil",
  "data": {
    "reply": "Ringkasan hari ini (3 Des 2026):\n\n- Total pemasukan: Rp791.000\n- Total pengeluaran: Rp224.000\n- Untung kotor: Rp567.000",
    "confirmation": null
  }
}
```

Contoh pesan ambigu / di luar konteks:
```json
{
  "status": "success",
  "message": "Jawaban asisten berhasil diambil",
  "data": {
    "reply": "Maaf, saya hanya bisa membantu mencatat pemasukan, pengeluaran, dan melihat rekap warung.",
    "confirmation": null
  }
}
```

**Error `503 Service Unavailable`:**
```json
{
  "status": "error",
  "message": "Layanan AI sedang tidak tersedia, silakan gunakan pencatatan manual"
}
```

---

#### `POST /api/chat/confirm`
Menjalankan atau membatalkan tool transaksi berdasarkan `actionId` yang tersimpan di `chat_logs`.

**Request Body:**
```json
{
  "actionId": "ACT-00125",
  "decision": "approved"
}
```
- Validasi: `actionId` wajib, `decision` wajib (`"approved"` atau `"rejected"`).

**Response `201 Created` (`decision: "approved"`):**
```json
{
  "status": "success",
  "message": "Transaksi dari chat berhasil disimpan",
  "data": {
    "actionId": "ACT-00125",
    "status": "approved",
    "reply": "Pemasukan berhasil dicatat untuk 3 Des 2026:\n\n- 3x Soto Ayam (Rp30.000)\n- 2x Teh Es (Rp6.000)\n\nTotal pemasukan: Rp36.000.",
    "transaction": {
      "refId": "PJ-01150",
      "tanggal": "2026-12-03",
      "total": 36000
    }
  }
}
```

**Response `200 OK` (`decision: "rejected"`):**
```json
{
  "status": "success",
  "message": "Pencatatan dibatalkan",
  "data": {
    "actionId": "ACT-00125",
    "status": "rejected",
    "reply": "Baik, pencatatan pemasukan dibatalkan.",
    "transaction": null
  }
}
```

**Error `409 Conflict`:** `{ "status": "fail", "message": "Konfirmasi transaksi ini sudah pernah diproses sebelumnya" }`.

---

#### `GET /api/chat/history`
Query opsional: `limit` (default `30`, maks. `100`).

**Response `200 OK`:**
```json
{
  "status": "success",
  "message": "Riwayat chat berhasil diambil",
  "data": {
    "messages": [
      {
        "id": "msg-101-user",
        "role": "user",
        "content": "Terjual 3 soto ayam & 2 teh es",
        "createdAt": "2026-12-03T05:10:00.000Z"
      },
      {
        "id": "msg-101-assistant",
        "role": "assistant",
        "content": "Sebelum dicatat, mohon konfirmasi detail pemasukan berikut:",
        "confirmation": {
          "actionId": "ACT-00125",
          "tool": "create_penjualan",
          "title": "Tambah catatan pemasukan?",
          "description": "3x Soto Ayam (Rp30.000), 2x Teh Es (Rp6.000) • Total Rp36.000",
          "summary": "Catatan pemasukan (Rp36.000)",
          "status": "approved"
        },
        "createdAt": "2026-12-03T05:10:01.000Z"
      }
    ]
  }
}
```

---

## 6. Spesifikasi AI Service Internal (`http://localhost:8000`)

Kontrak internal antara **Backend (`apps/server`)** dan **AI Service (`apps/ai-service`)**. Endpoint `/health` dan `/classify` mengikuti implementasi aktual di `apps/ai-service/app/main.py`.

### 6.1 `GET /health` *(Aktif)*
```json
{
  "status": "ok"
}
```

### 6.2 `POST /classify` *(Aktif)*
**Request:**
```json
{
  "text": "laku soto ayam 3 porsi 30rb"
}
```
**Response `200 OK`:**
```json
{
  "intent": "pemasukan",
  "confidence": 0.924,
  "perlu_konfirmasi": false
}
```
**Error aktual FastAPI:** `422` (`VALIDATION_ERROR`), `503` (`MODEL_NOT_READY`), `500` (`INTERNAL_ERROR`) — Backend menormalisasinya menjadi `{ "status": "fail" | "error", "message": "..." }` sebelum dikirim ke Frontend.

### 6.3 `POST /extract` *(Rencana)*
**Request (contoh `pemasukan`):**
```json
{
  "text": "Terjual 3 soto ayam & 2 es teh",
  "intent": "pemasukan",
  "reference_date": "2026-12-03",
  "menus": [
    { "id": "M001", "name": "Soto Ayam", "price": 10000 },
    { "id": "M012", "name": "Teh Es", "price": 3000 }
  ]
}
```
**Response `200 OK`:**
- `pemasukan`: `{ "intent": "pemasukan", "tanggal": "2026-12-03", "items": [{ "menu_id": "M001", "menu_name": "Soto Ayam", "quantity": 3 }], "needs_clarification": false }`
- `pengeluaran`: `{ "intent": "pengeluaran", "tanggal": "2026-12-03", "items": [{ "item": "Ayam 2 kg", "harga": 74000 }], "needs_clarification": false }`
- `rekap`: `{ "intent": "rekap", "period": "minggu", "start_date": "2026-11-27", "end_date": "2026-12-03", "metric": "ringkasan", "needs_clarification": false }`

### 6.4 `POST /sentiment` *(Rencana)*
**Request:**
```json
{
  "reviews": [
    { "id": "REV-001", "text": "Kuah sotonya segar banget, harga ramah di kantong." }
  ]
}
```
**Response `200 OK`:**
```json
{
  "results": [
    { "id": "REV-001", "sentiment": "positif", "confidence": 0.94 }
  ],
  "summary": { "positif": 1, "netral": 0, "negatif": 0 }
}
```

---

## 7. Catatan Environment

- **Backend (`apps/server/.env`, salin dari `apps/server/.env.example`):**
  ```env
  NODE_ENV=development
  HOST=localhost
  PORT=3000
  CLIENT_URL=http://localhost:5173
  AI_SERVICE_URL=http://localhost:8000
  DATABASE_URL_PRISMA="postgresql://user:password@localhost:5432/agentris?schema=public"
  ACCESS_TOKEN_KEY=your_access_secret
  REFRESH_TOKEN_KEY=your_refresh_secret
  ACCESS_TOKEN_AGE=1h
  REFRESH_TOKEN_AGE=7d
  ```
- **Frontend (`apps/client/.env`, salin dari `apps/client/.env.example`):**
  ```env
  VITE_API_BASE_URL=http://localhost:3000/api
  # Bypass sementara sebelum backend Authentication selesai (set false setelah login aktif)
  VITE_DISABLE_AUTH_GUARD=true
  ```
